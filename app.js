// Importações dos SDKs do Firebase v11 Modular (via CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// 1. CONFIGURAÇÃO E INICIALIZAÇÃO DO SEU FIRESTORE
const firebaseConfig = {
  apiKey: "AIzaSyBi95ChJvWB5fWI82Kzz6LpRDAgP_AX3gM",
  authDomain: "bibliotech-92788.firebaseapp.com",
  projectId: "bibliotech-92788",
  storageBucket: "bibliotech-92788.firebasestorage.app",
  messagingSenderId: "217092287410",
  appId: "1:217092287410:web:29e352a52c27ef197ed2ab"
};

const appId = 'bibliotech-app';
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Lista de 20 Livros Famosos cadastrados localmente para preenchimento automático
const famousBooks = [
  {
    title: "O Alquimista",
    author: "Paulo Coelho",
    year: 1988,
    description: "A jornada do jovem pastor Santiago em busca de seu tesouro pessoal nas pirâmides do Egito."
  },
  {
    title: "Ao Farol",
    author: "Virginia Woolf",
    year: 1927,
    description: "Romance clássico do modernismo que explora a vida e a memória da família Ramsay nas Ilhas Hébridas."
  },
  {
    title: "Dom Casmurro",
    author: "Machado de Assis",
    year: 1899,
    description: "A clássica narrativa de Bentinho sobre sua história com Capitu e a eterna dúvida sobre a traição."
  },
  {
    title: "1984",
    author: "George Orwell",
    year: 1949,
    description: "Distopia futurista sobre o totalitarismo do Grande Irmão e o controle absoluto da sociedade."
  },
  {
    title: "O Pequeno Príncipe",
    author: "Antoine de Saint-Exupéry",
    year: 1943,
    description: "A poética história da amizade entre um piloto perdido no deserto e um pequeno príncipe de outro asteroide."
  },
  {
    title: "A Hora da Estrela",
    author: "Clarice Lispector",
    year: 1977,
    description: "A comovente e trágica história de Macabéa, uma datilógrafa nordestina vivendo de forma invisível no Rio de Janeiro."
  },
  {
    title: "Grande Sertão: Veredas",
    author: "João Guimarães Rosa",
    year: 1956,
    description: "O monólogo do ex-jagunço Riobaldo sobre o sertão, as lutas, o amor por Diadorim e as angústias humanas."
  },
  {
    title: "Cem Anos de Solidão",
    author: "Gabriel García Márquez",
    year: 1967,
    description: "A épica saga da família Buendía na fictícia aldeia de Macondo, um marco do realismo mágico."
  },
  {
    title: "O Senhor dos Anéis: A Sociedade do Anel",
    author: "J.R.R. Tolkien",
    year: 1954,
    description: "A jornada inesquecível de Frodo Bolseiro para destruir o Um Anel e salvar a Terra-média do Senhor do Escuro."
  },
  {
    title: "Orgulho e Preconceito",
    author: "Jane Austen",
    year: 1813,
    description: "Os conflitos de classe, orgulho e afeição entre Elizabeth Bennet e o misterioso Sr. Darcy."
  },
  {
    title: "O Cortiço",
    author: "Aluísio Azevedo",
    year: 1890,
    description: "Obra-prima do naturalismo brasileiro que retrata as paixões e transformações em uma habitação coletiva."
  },
  {
    title: "Capitães da Areia",
    author: "Jorge Amado",
    year: 1937,
    description: "A vida, as aventuras e a luta pela sobrevivência de um grupo de meninos de rua em Salvador."
  },
  {
    title: "O Hobbit",
    author: "J.R.R. Tolkien",
    year: 1937,
    description: "A aventura do calmo hobbit Bilbo Bolseiro na companhia de treze anões e do mago Gandalf."
  },
  {
    title: "Harry Potter e a Pedra Filosofal",
    author: "J.K. Rowling",
    year: 1997,
    description: "O garoto órfão descobre ser bruxo e inicia seus estudos na famosa Escola de Magia e Bruxaria de Hogwarts."
  },
  {
    title: "Fahrenheit 451",
    author: "Ray Bradbury",
    year: 1953,
    description: "Uma sociedade distópica onde a leitura é proibida e bombeiros têm a função de queimar todos os livros."
  },
  {
    title: "A Metamorfose",
    author: "Franz Kafka",
    year: 1915,
    description: "Gregor Samsa acorda uma manhã transformado em um inseto monstruoso e enfrenta a rejeição familiar."
  },
  {
    title: "O Sol é para Todos",
    author: "Harper Lee",
    year: 1960,
    description: "A infância de Scout Finch e a corajosa defesa do advogado Atticus Finch em um caso de injustiça racial."
  },
  {
    title: "O Retrato de Dorian Gray",
    author: "Oscar Wilde",
    year: 1890,
    description: "O jovem Dorian Gray permanece belo e jovem enquanto seu retrato pintado envelhece e reflete seus pecados."
  },
  {
    title: "Vidas Secas",
    author: "Graciliano Ramos",
    year: 1938,
    description: "A dura travessia da família de Fabiano, Sinhá Vitória e seus filhos lutando contra a seca no sertão nordestino."
  },
  {
    title: "Memórias Póstumas de Brás Cubas",
    author: "Machado de Assis",
    year: 1881,
    description: "A bem-humorada e irônica autobiografia de um defunto autor narrando seus fracassos e observações sociais."
  }
];

// Estado da Aplicação
let booksData = [];
let currentUser = null;
let bookToDeleteId = null;
let unsubscribeFirestore = null;
let debounceTimer = null;

// Elementos do DOM
const bookForm = document.getElementById('bookForm');
const bookIdInput = document.getElementById('bookId');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const yearInput = document.getElementById('year');
const statusSelect = document.getElementById('status');
const descriptionInput = document.getElementById('description');
const formTitle = document.getElementById('formTitle');
const btnSubmitText = document.getElementById('btnSubmitText');
const btnCancelEdit = document.getElementById('btnCancelEdit');
const searchInput = document.getElementById('searchInput');
const btnClearSearch = document.getElementById('btnClearSearch');
const booksTableBody = document.getElementById('booksTableBody');
const deleteModal = document.getElementById('deleteModal');
const deleteBookTitle = document.getElementById('deleteBookTitle');
const btnCancelDelete = document.getElementById('btnCancelDelete');
const btnConfirmDelete = document.getElementById('btnConfirmDelete');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

const btnSearchGoogleBooks = document.getElementById('btnSearchGoogleBooks');
const btnOpenCharts = document.getElementById('btnOpenCharts');
const chartsModal = document.getElementById('chartsModal');
const btnCloseCharts = document.getElementById('btnCloseCharts');
const btnDismissCharts = document.getElementById('btnDismissCharts');
const chartColumnsContainer = document.getElementById('chartColumnsContainer');

const btnOpenFamousBooks = document.getElementById('btnOpenFamousBooks');
const famousBooksModal = document.getElementById('famousBooksModal');
const btnCloseFamousBooks = document.getElementById('btnCloseFamousBooks');
const btnDismissFamousBooks = document.getElementById('btnDismissFamousBooks');
const famousBooksListContainer = document.getElementById('famousBooksListContainer');

// 2. UTILITÁRIOS E SANITIZAÇÃO
function sanitizeHTML(str) {
  if (!str) return '';
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function findInLocalFamousBooks(query) {
  if (!query) return null;
  const normalizedQuery = query.toLowerCase().trim();
  
  return famousBooks.find(b => 
    b.title.toLowerCase() === normalizedQuery ||
    (normalizedQuery.length >= 3 && b.title.toLowerCase().includes(normalizedQuery))
  );
}

// 3. MODAL E SELEÇÃO DE LIVROS
function renderFamousBooksList() {
  if (!famousBooksListContainer) return;

  famousBooksListContainer.innerHTML = famousBooks.map((book, index) => {
    return `
      <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-amber-50/50 hover:border-amber-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full">#${index + 1}</span>
            <h4 class="text-sm font-bold text-slate-800">${sanitizeHTML(book.title)}</h4>
            <span class="text-xs text-slate-500 font-mono">(${book.year})</span>
          </div>
          <p class="text-xs text-slate-600 font-medium mt-0.5">Autor: ${sanitizeHTML(book.author)}</p>
          <p class="text-xs text-slate-500 mt-1 line-clamp-2">${sanitizeHTML(book.description)}</p>
        </div>
        <button 
          type="button" 
          data-index="${index}"
          class="btnSelectFamousBook px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap">
          <i data-lucide="check" class="w-3.5 h-3.5"></i>
          <span>Usar este livro</span>
        </button>
      </div>
    `;
  }).join('');

  refreshIcons();

  document.querySelectorAll('.btnSelectFamousBook').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.dataset.index;
      const selectedBook = famousBooks[idx];

      if (selectedBook) {
        titleInput.value = selectedBook.title;
        authorInput.value = selectedBook.author;
        yearInput.value = selectedBook.year;
        if (descriptionInput) descriptionInput.value = selectedBook.description;

        closeFamousBooksModal();
        titleInput.focus();
      }
    });
  });
}

function openFamousBooksModal() {
  renderFamousBooksList();
  if (famousBooksModal) {
    famousBooksModal.classList.remove('hidden');
    refreshIcons();
  }
}

function closeFamousBooksModal() {
  if (famousBooksModal) {
    famousBooksModal.classList.add('hidden');
  }
}

if (btnOpenFamousBooks) btnOpenFamousBooks.addEventListener('click', openFamousBooksModal);
if (btnCloseFamousBooks) btnCloseFamousBooks.addEventListener('click', closeFamousBooksModal);
if (btnDismissFamousBooks) btnDismissFamousBooks.addEventListener('click', closeFamousBooksModal);

// 4. INTEGRAÇÃO GOOGLE BOOKS API
async function fetchBookInfoFromGoogle(title, isAuto = false) {
  if (!title || title.trim().length < 3) return;

  const localMatch = findInLocalFamousBooks(title);
  if (localMatch) {
    authorInput.value = localMatch.author;
    yearInput.value = localMatch.year;
    if (descriptionInput) descriptionInput.value = localMatch.description;
    if (!isAuto) titleInput.value = localMatch.title;
    return;
  }

  if (btnSearchGoogleBooks) {
    btnSearchGoogleBooks.disabled = true;
    btnSearchGoogleBooks.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>A consultar Google Books...</span>`;
    refreshIcons();
  }

  try {
    const keyParam = firebaseConfig.apiKey ? `&key=${firebaseConfig.apiKey}` : '';
    const apiUrl = `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(title)}&printType=books&maxResults=1${keyParam}`;
    
    let response = await fetch(apiUrl);
    
    if (!response.ok) {
      const fallbackUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(title)}&maxResults=1`;
      response = await fetch(fallbackUrl);
    }

    if (!response.ok) {
      throw new Error(`Erro na API (${response.status})`);
    }

    const data = await response.json();

    if (data.items && data.items.length > 0) {
      const bookInfo = data.items[0].volumeInfo;

      if (bookInfo.authors && bookInfo.authors.length > 0) {
        authorInput.value = bookInfo.authors.join(', ');
      }

      if (bookInfo.publishedDate) {
        const publishedYear = parseInt(bookInfo.publishedDate.substring(0, 4), 10);
        if (!isNaN(publishedYear)) {
          yearInput.value = publishedYear;
        }
      }

      if (descriptionInput && bookInfo.description) {
        descriptionInput.value = bookInfo.description;
      }

      if (bookInfo.title && !isAuto) {
        titleInput.value = bookInfo.title;
      }
    } else if (!isAuto) {
      alert("Nenhum livro correspondente foi encontrado na base de dados. Pode preencher os dados manualmente.");
    }
  } catch (error) {
    console.error("Erro ao consultar a Google Books API:", error);
    if (!isAuto) {
      alert("Não foi possível obter os dados do livro via API. Por favor, insira as informações manualmente.");
    }
  } finally {
    if (btnSearchGoogleBooks) {
      btnSearchGoogleBooks.disabled = false;
      btnSearchGoogleBooks.innerHTML = `<i data-lucide="sparkles" class="w-3.5 h-3.5"></i><span>Verificar / Preencher via Google Books API</span>`;
      refreshIcons();
    }
  }
}

if (titleInput) {
  titleInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    clearTimeout(debounceTimer);

    if (!bookIdInput.value && query.length >= 3) {
      const localMatch = findInLocalFamousBooks(query);
      if (localMatch) {
        authorInput.value = localMatch.author;
        yearInput.value = localMatch.year;
        if (descriptionInput) descriptionInput.value = localMatch.description;
        return;
      }

      debounceTimer = setTimeout(() => {
        fetchBookInfoFromGoogle(query, true);
      }, 600);
    }
  });
}

if (btnSearchGoogleBooks) {
  btnSearchGoogleBooks.addEventListener('click', () => {
    const query = titleInput.value.trim();
    if (!query) {
      alert("Por favor, digite o título do livro para realizar a consulta.");
      titleInput.focus();
      return;
    }
    fetchBookInfoFromGoogle(query, false);
  });
}

// 5. GRÁFICOS
function openChartsModal() {
  renderColumnChart();
  if (chartsModal) {
    chartsModal.classList.remove('hidden');
    refreshIcons();
  }
}

function closeChartsModal() {
  if (chartsModal) {
    chartsModal.classList.add('hidden');
  }
}

function renderColumnChart() {
  if (!chartColumnsContainer) return;

  const total = booksData.length;
  const available = booksData.filter(b => b.status === 'Disponível').length;
  const borrowed = booksData.filter(b => b.status === 'Emprestado').length;

  const maxVal = total > 0 ? total : 1;
  const hTotal = total > 0 ? Math.round((total / maxVal) * 100) : 5;
  const hAvailable = total > 0 ? Math.round((available / maxVal) * 100) : 5;
  const hBorrowed = total > 0 ? Math.round((borrowed / maxVal) * 100) : 5;

  chartColumnsContainer.innerHTML = `
    <div class="flex flex-col items-center h-full justify-end group w-16 sm:w-20">
      <span class="text-xs font-bold text-indigo-700 mb-1 opacity-90 group-hover:scale-110 transition-transform">${total}</span>
      <div style="height: ${hTotal}%" class="w-full bg-indigo-600 rounded-t-lg transition-all duration-500 shadow-sm group-hover:bg-indigo-700 flex items-center justify-center"></div>
      <span class="text-[11px] font-semibold text-slate-600 mt-2">Total</span>
    </div>

    <div class="flex flex-col items-center h-full justify-end group w-16 sm:w-20">
      <span class="text-xs font-bold text-emerald-700 mb-1 opacity-90 group-hover:scale-110 transition-transform">${available}</span>
      <div style="height: ${hAvailable}%" class="w-full bg-emerald-500 rounded-t-lg transition-all duration-500 shadow-sm group-hover:bg-emerald-600 flex items-center justify-center"></div>
      <span class="text-[11px] font-semibold text-slate-600 mt-2">Disponíveis</span>
    </div>

    <div class="flex flex-col items-center h-full justify-end group w-16 sm:w-20">
      <span class="text-xs font-bold text-amber-700 mb-1 opacity-90 group-hover:scale-110 transition-transform">${borrowed}</span>
      <div style="height: ${hBorrowed}%" class="w-full bg-amber-500 rounded-t-lg transition-all duration-500 shadow-sm group-hover:bg-amber-600 flex items-center justify-center"></div>
      <span class="text-[11px] font-semibold text-slate-600 mt-2">Emprestados</span>
    </div>
  `;
}

if (btnOpenCharts) btnOpenCharts.addEventListener('click', openChartsModal);
if (btnCloseCharts) btnCloseCharts.addEventListener('click', closeChartsModal);
if (btnDismissCharts) btnDismissCharts.addEventListener('click', closeChartsModal);

// 6. AUTENTICAÇÃO E CONEXÃO COM SEU FIRESTORE
async function initAuthentication() {
  try {
    await signInAnonymously(auth);
  } catch (error) {
    console.error("Erro ao autenticar no Firebase:", error);
    updateStatusIndicator('error', 'Erro de autenticação');
  }
}

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    updateStatusIndicator('online', 'Ligado ao Firestore');
    listenToBooksCollection();
  } else {
    updateStatusIndicator('offline', 'Desligado');
    if (unsubscribeFirestore) unsubscribeFirestore();
  }
});

function updateStatusIndicator(state, message) {
  if (!statusText || !statusDot) return;
  statusText.textContent = message;
  if (state === 'online') {
    statusDot.className = "w-2 h-2 rounded-full bg-emerald-400";
  } else if (state === 'error') {
    statusDot.className = "w-2 h-2 rounded-full bg-rose-500";
  } else {
    statusDot.className = "w-2 h-2 rounded-full bg-amber-400 animate-pulse";
  }
}

// 7. SINCRONIZAÇÃO EM TEMPO REAL
function listenToBooksCollection() {
  if (!currentUser) return;

  // Coleção ajustada para o seu Firestore
  const booksCollectionRef = collection(db, 'books');

  unsubscribeFirestore = onSnapshot(booksCollectionRef, 
    (snapshot) => {
      booksData = [];
      snapshot.forEach((docSnap) => {
        booksData.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });

      booksData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      renderBooksTable();
      updateCounters();

      if (chartsModal && !chartsModal.classList.contains('hidden')) {
        renderColumnChart();
      }
    },
    (error) => {
      console.error("Erro ao sincronizar com o Firestore:", error);
      if (booksTableBody) {
        booksTableBody.innerHTML = `
          <tr>
            <td colspan="5" class="text-center py-8 text-rose-500 font-medium">
              Erro ao carregar dados do acervo. Verifique as regras do Firestore.
            </td>
          </tr>
        `;
      }
    }
  );
}

// 8. RENDERIZAÇÃO DA TABELA
function renderBooksTable() {
  if (!booksTableBody) return;
  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
  
  const filteredBooks = booksData.filter(book => {
    const titleMatch = book.title && book.title.toLowerCase().includes(searchTerm);
    const authorMatch = book.author && book.author.toLowerCase().includes(searchTerm);
    const descMatch = book.description && book.description.toLowerCase().includes(searchTerm);
    return titleMatch || authorMatch || descMatch;
  });

  if (filteredBooks.length === 0) {
    booksTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-12 text-slate-400">
          <div class="flex flex-col items-center justify-center gap-2">
            <i data-lucide="book-x" class="w-8 h-8 text-slate-300"></i>
            <p class="font-medium">${searchTerm ? 'Nenhum livro encontrado para essa pesquisa.' : 'Nenhum livro registado no acervo.'}</p>
          </div>
        </td>
      </tr>
    `;
    refreshIcons();
    return;
  }

  booksTableBody.innerHTML = filteredBooks.map(book => {
    const isAvailable = book.status === 'Disponível';
    const badgeClass = isAvailable 
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
      : 'bg-amber-100 text-amber-800 border-amber-200';
    
    const badgeIcon = isAvailable ? 'check' : 'clock';
    const descriptionText = book.description 
      ? `<p class="text-xs text-slate-500 font-normal line-clamp-1 mt-0.5" title="${sanitizeHTML(book.description)}">${sanitizeHTML(book.description)}</p>` 
      : '';

    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3.5 px-4 font-semibold text-slate-800">
          ${sanitizeHTML(book.title)}
          ${descriptionText}
        </td>
        <td class="py-3.5 px-4 text-slate-600">
          ${sanitizeHTML(book.author)}
        </td>
        <td class="py-3.5 px-4 text-center text-slate-500 font-mono text-xs">
          ${sanitizeHTML(String(book.year))}
        </td>
        <td class="py-3.5 px-4 text-center">
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}">
            <i data-lucide="${badgeIcon}" class="w-3 h-3"></i>
            ${sanitizeHTML(book.status)}
          </span>
        </td>
        <td class="py-3.5 px-4 text-right space-x-1">
          <button 
            data-action="edit" 
            data-id="${book.id}" 
            title="Editar Livro"
            class="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all cursor-pointer inline-flex items-center">
            <i data-lucide="pencil" class="w-4 h-4 pointer-events-none"></i>
          </button>
          <button 
            data-action="delete" 
            data-id="${book.id}" 
            data-title="${sanitizeHTML(book.title)}" 
            title="Eliminar Livro"
            class="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer inline-flex items-center">
            <i data-lucide="trash-2" class="w-4 h-4 pointer-events-none"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  refreshIcons();
}

function updateCounters() {
  const total = booksData.length;
  const available = booksData.filter(b => b.status === 'Disponível').length;
  const borrowed = booksData.filter(b => b.status === 'Emprestado').length;

  const elemTotal = document.getElementById('totalBooksCount');
  const elemAvail = document.getElementById('availableBooksCount');
  const elemBorr = document.getElementById('borrowedBooksCount');

  if (elemTotal) elemTotal.textContent = total;
  if (elemAvail) elemAvail.textContent = available;
  if (elemBorr) elemBorr.textContent = borrowed;
}

// 9. OPERAÇÕES DE CRIAÇÃO E ATUALIZAÇÃO NO FIRESTORE
if (bookForm) {
  bookForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!currentUser) {
      alert("A autenticar com o servidor... Aguarde um momento.");
      return;
    }

    const id = bookIdInput.value;
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const year = parseInt(yearInput.value, 10);
    const status = statusSelect.value;
    const description = descriptionInput ? descriptionInput.value.trim() : '';

    if (!title || !author || isNaN(year)) return;

    const bookDataPayload = {
      title: title,
      author: author,
      year: year,
      status: status,
      description: description,
      updatedAt: Date.now()
    };

    try {
      if (id) {
        const bookDocRef = doc(db, 'books', id);
        await updateDoc(bookDocRef, bookDataPayload);
      } else {
        bookDataPayload.createdAt = Date.now();
        const booksCollectionRef = collection(db, 'books');
        await addDoc(booksCollectionRef, bookDataPayload);
      }

      resetForm();
    } catch (error) {
      console.error("Erro ao salvar o livro no Firestore:", error);
      alert("Erro ao guardar dados do livro. Verifique as permissões no console do Firebase.");
    }
  });
}

function resetForm() {
  if (bookForm) bookForm.reset();
  if (bookIdInput) bookIdInput.value = '';
  if (formTitle) formTitle.textContent = 'Adicionar Novo Livro';
  if (btnSubmitText) btnSubmitText.textContent = 'Adicionar Livro';
  if (btnCancelEdit) btnCancelEdit.classList.add('hidden');
}

if (btnCancelEdit) {
  btnCancelEdit.addEventListener('click', resetForm);
}

// 10. EDITAR E EXCLUIR NA TABELA
if (booksTableBody) {
  booksTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === 'edit') {
      const book = booksData.find(b => b.id === id);
      if (book) {
        bookIdInput.value = book.id;
        titleInput.value = book.title || '';
        authorInput.value = book.author || '';
        yearInput.value = book.year || '';
        statusSelect.value = book.status || 'Disponível';
        if (descriptionInput) descriptionInput.value = book.description || '';

        if (formTitle) formTitle.textContent = 'Editar Livro';
        if (btnSubmitText) btnSubmitText.textContent = 'Atualizar Livro';
        if (btnCancelEdit) btnCancelEdit.classList.remove('hidden');

        titleInput.focus();
      }
    } else if (action === 'delete') {
      bookToDeleteId = id;
      if (deleteBookTitle) deleteBookTitle.textContent = btn.dataset.title || 'este livro';
      if (deleteModal) deleteModal.classList.remove('hidden');
    }
  });
}

if (btnConfirmDelete) {
  btnConfirmDelete.addEventListener('click', async () => {
    if (!bookToDeleteId) return;

    try {
      const bookDocRef = doc(db, 'books', bookToDeleteId);
      await deleteDoc(bookDocRef);
      closeDeleteModal();
    } catch (error) {
      console.error("Erro ao eliminar o livro:", error);
      alert("Erro ao eliminar o livro. Tente novamente.");
    }
  });
}

function closeDeleteModal() {
  bookToDeleteId = null;
  if (deleteModal) deleteModal.classList.add('hidden');
}

if (btnCancelDelete) btnCancelDelete.addEventListener('click', closeDeleteModal);

// 11. CAMPO DE BUSCA
if (searchInput) {
  searchInput.addEventListener('input', () => {
    renderBooksTable();
    if (btnClearSearch) {
      if (searchInput.value.trim().length > 0) {
        btnClearSearch.classList.remove('hidden');
      } else {
        btnClearSearch.classList.add('hidden');
      }
    }
  });
}

if (btnClearSearch) {
  btnClearSearch.addEventListener('click', () => {
    searchInput.value = '';
    btnClearSearch.classList.add('hidden');
    renderBooksTable();
    searchInput.focus();
  });
}

// Inicializa a autenticação
initAuthentication();
refreshIcons();