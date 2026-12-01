// ===== Config =====
const CURRENCY = "$"; // change to "Le " for Leones, etc.

// ===== Book data (edit or replace with your own) =====
const books = [
  { id: 1, title: "Pride and Prejudice", author: "Jane Austen", category: "Fiction", price: 9.99, rating: 4.7, color: "#8e4a49" },
  { id: 2, title: "Things Fall Apart", author: "Chinua Achebe", category: "Fiction", price: 11.5, rating: 4.8, color: "#a0622d" },
  { id: 3, title: "1984", author: "George Orwell", category: "Fiction", price: 10.25, rating: 4.7, color: "#3d4a5c" },
  { id: 4, title: "Clean Code", author: "Robert C. Martin", category: "Technology", price: 34.0, rating: 4.6, color: "#2f6b6b" },
  { id: 5, title: "The Pragmatic Programmer", author: "Hunt & Thomas", category: "Technology", price: 36.5, rating: 4.7, color: "#3b5b92" },
  { id: 6, title: "Introduction to Algorithms", author: "Cormen et al.", category: "Technology", price: 59.0, rating: 4.5, color: "#4a4a6a" },
  { id: 7, title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", category: "Business", price: 13.99, rating: 4.4, color: "#5a7a3a" },
  { id: 8, title: "The Lean Startup", author: "Eric Ries", category: "Business", price: 16.0, rating: 4.3, color: "#2e7d5b" },
  { id: 9, title: "Atomic Habits", author: "James Clear", category: "Self-Help", price: 14.5, rating: 4.8, color: "#b5532a" },
  { id: 10, title: "Man's Search for Meaning", author: "Viktor Frankl", category: "Self-Help", price: 12.0, rating: 4.7, color: "#6b4a7a" },
  { id: 11, title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", price: 15.75, rating: 4.5, color: "#27425e" },
  { id: 12, title: "Sapiens", author: "Yuval Noah Harari", category: "History", price: 17.99, rating: 4.6, color: "#7a5a2a" },
];

// ===== State =====
let cart = loadCart();
let state = { category: "All", query: "", sort: "featured" };

// ===== Helpers =====
const $ = (sel) => document.querySelector(sel);
const money = (n) => CURRENCY + n.toFixed(2);

function loadCart() {
  try { return JSON.parse(localStorage.getItem("cart")) || []; }
  catch { return []; }
}
function saveCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}
function stars(r) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full) + ` ${r.toFixed(1)}`;
}

// ===== Rendering =====
function renderCategories() {
  const cats = ["All", ...new Set(books.map((b) => b.category))];
  $("#categories").innerHTML = cats
    .map((c) => `<button class="chip ${c === state.category ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
}

function getVisibleBooks() {
  const q = state.query.trim().toLowerCase();
  let list = books.filter((b) =>
    (state.category === "All" || b.category === state.category) &&
    (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
  );
  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    title: (a, b) => a.title.localeCompare(b.title),
    rating: (a, b) => b.rating - a.rating,
  };
  if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);
  return list;
}

function renderBooks() {
  const list = getVisibleBooks();
  $("#result-info").textContent = `${list.length} book${list.length === 1 ? "" : "s"} found`;
  $("#book-grid").innerHTML = list.length
    ? list.map((b) => `
      <article class="book-card">
        <div class="cover" style="background:${b.color}">
          <strong>${b.title}</strong><span>${b.author}</span>
        </div>
        <div class="book-info">
          <h3>${b.title}</h3>
          <div class="author">${b.author}</div>
          <div class="rating">${stars(b.rating)}</div>
          <div class="book-bottom">
            <span class="price">${money(b.price)}</span>
            <button class="add-btn" data-add="${b.id}">Add</button>
          </div>
        </div>
      </article>`).join("")
    : `<p class="empty">No books match your search.</p>`;
}

function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
  $("#cart-count").textContent = count;
  $("#cart-total").textContent = money(total);
  $("#cart-items").innerHTML = cart.length
    ? cart.map((i) => `
      <div class="cart-item">
        <div>
          <div class="t">${i.title}</div>
          <div class="author">${money(i.price)} each</div>
          <div class="qty">
            <button data-dec="${i.id}" aria-label="Decrease">−</button>
            <span>${i.qty}</span>
            <button data-inc="${i.id}" aria-label="Increase">+</button>
          </div>
        </div>
        <div style="text-align:right">
          <strong>${money(i.price * i.qty)}</strong><br />
          <button class="remove" data-remove="${i.id}">Remove</button>
        </div>
      </div>`).join("")
    : `<p class="muted" style="padding:20px 0">Your cart is empty.</p>`;
}

// ===== Cart actions =====
function addToCart(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty++;
  else cart.push({ id: book.id, title: book.title, price: book.price, qty: 1 });
  saveCart(); renderCart();
  toast(`Added "${book.title}"`);
}
function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart(); renderCart();
}
function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart(); renderCart();
}

// ===== Drawer / modal =====
function openCart(open) {
  $("#cart").classList.toggle("open", open);
  $("#overlay").classList.toggle("show", open);
  $("#cart").setAttribute("aria-hidden", String(!open));
}
function openModal(open) {
  $("#modal").classList.toggle("open", open);
  $("#modal").setAttribute("aria-hidden", String(!open));
}

// ===== Events =====
$("#categories").addEventListener("click", (e) => {
  const cat = e.target.dataset.cat;
  if (!cat) return;
  state.category = cat;
  renderCategories(); renderBooks();
});
$("#search").addEventListener("input", (e) => { state.query = e.target.value; renderBooks(); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderBooks(); });
$("#book-grid").addEventListener("click", (e) => {
  const id = e.target.dataset.add;
  if (id) addToCart(Number(id));
});
$("#cart-items").addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.inc) changeQty(Number(d.inc), 1);
  if (d.dec) changeQty(Number(d.dec), -1);
  if (d.remove) removeItem(Number(d.remove));
});
$("#cart-btn").addEventListener("click", () => openCart(true));
$("#close-cart").addEventListener("click", () => openCart(false));
$("#overlay").addEventListener("click", () => openCart(false));
$("#clear-btn").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });
$("#checkout-btn").addEventListener("click", () => {
  if (!cart.length) return toast("Your cart is empty");
  openCart(false); openModal(true);
});
$("#cancel-checkout").addEventListener("click", () => openModal(false));
$("#checkout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = new FormData(e.target).get("name");
  cart = []; saveCart(); renderCart();
  e.target.reset(); openModal(false);
  toast(`Thank you ${name}! Your order was placed.`);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { openCart(false); openModal(false); }
});

// ===== Init =====
$("#year").textContent = new Date().getFullYear();
renderCategories();
renderBooks();
renderCart();