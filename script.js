const bookForm = document.getElementById("bookForm");
const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const favoritesFilter = document.getElementById("favoritesFilter");
const emptyMessage = document.getElementById("emptyMessage");

let books = [];

try {
  books = JSON.parse(localStorage.getItem("myBooks")) || [];
  if (!Array.isArray(books)) books = [];
} catch {
  books = [];
}

let showFavorites = false;

function saveBooks() {
  localStorage.setItem("myBooks", JSON.stringify(books));
}

bookForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = document.getElementById("bookTitle").value.trim();
  const author = document.getElementById("bookAuthor").value.trim();
  const category = document.getElementById("bookCategory").value;

  if (!title || !author || !category) {
    alert("Please fill all the details!");
    return;
  }

  const exists = books.some(book =>
    book.title.toLowerCase() === title.toLowerCase() &&
    book.author.toLowerCase() === author.toLowerCase()
  );

  if (exists) {
    alert("This book is already in your library!");
    return;
  }

  books.push({
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    title: title,
    author: author,
    category: category,
    favorite: false
  });

  saveBooks();
  bookForm.reset();
  displayBooks();
}

);

function getEmoji(category) {
  const emojis = {
    Fiction: "📖",
    Science: "🔬",
    Technology: "💻",
    Education: "🎓",
    Biography: "👤",
    Other: "📚"
  };

  return emojis[category] || "📚";
}

function makeText(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function displayBooks() {
  bookList.innerHTML = "";

  const search = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;

  const filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search);

    const matchesCategory =
      category === "All" || book.category === category;

    const matchesFavorite =
      !showFavorites || book.favorite;

    return matchesSearch && matchesCategory && matchesFavorite;
  });

  document.getElementById("totalBooks").textContent = books.length;

  document.getElementById("totalFavorites").textContent =
    books.filter(book => book.favorite).length;

  emptyMessage.style.display =
    filteredBooks.length === 0 ? "block" : "none";

  filteredBooks.forEach(book => {
    const card = document.createElement("div");
    card.className = "book-card";

    const cover = makeText("div", getEmoji(book.category), "book-cover");

    const info = document.createElement("div");
    info.className = "book-info";

    const title = makeText("h3", book.title);
    const author = makeText("p", "Author: " + book.author);
    const categoryTag = makeText("span", book.category, "category");

    const actions = document.createElement("div");
    actions.className = "book-actions";

    const favoriteBtn = makeText(
      "button",
      book.favorite ? "❤️ Favourited" : "♡ Favourite",
      "favorite-btn" + (book.favorite ? " active" : "")
    );

    favoriteBtn.addEventListener("click", () => {
      book.favorite = !book.favorite;
      saveBooks();
      displayBooks();
    });

    const deleteBtn = makeText("button", "Delete", "delete-btn");

    deleteBtn.addEventListener("click", () => {
      if (confirm("Do you want to delete this book?")) {
        books = books.filter(item => item.id !== book.id);
        saveBooks();
        displayBooks();
      }
    });

    actions.append(favoriteBtn, deleteBtn);
    info.append(title, author, categoryTag, actions);
    card.append(cover, info);

    bookList.appendChild(card);
  });
}

searchInput.addEventListener("input", displayBooks);
categoryFilter.addEventListener("change", displayBooks);

favoritesFilter.addEventListener("click", () => {
  showFavorites = !showFavorites;

  favoritesFilter.textContent = showFavorites
    ? "📚 Show All Books"
    : "❤️ Favourites";

  displayBooks();
});

displayBooks();
