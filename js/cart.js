document.addEventListener("DOMContentLoaded", function () {
  const CART_KEY = "trend_aura_cart";

  const cartBody = document.querySelector("#desktopOffcanvas-3 .offcanvas-body");
  const subtotalEl = document.getElementById("cartSubtotal");
  const totalEl = document.getElementById("cartTotal");
  const badgeEls = document.querySelectorAll(".ri-shopping-cart-line .badge");

  // === Load & Save ===
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  // === Format Price ===
  function fmtPKR(price) {
    const n = parseFloat(price) || 0;
    return "PKR. " + n.toLocaleString("en-PK");
  }

  // === Render Cart ===
  function renderCart() {
    const cart = loadCart();

    // Update badge count (for all cart icons)
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    badgeEls.forEach(badge => {
      badge.textContent = totalQty;
      badge.style.display = "inline-block";

    });

    // Empty cart view
    if (!cart.length) {
      cartBody.innerHTML = `
        <div class="text-center py-4 text-muted">
          <i class="ri-shopping-cart-line fs-1"></i>
          <p>Your cart is empty</p>
        </div>`;
      subtotalEl.textContent = "PKR. 0";
      totalEl.textContent = "PKR. 0";
      return;
    }

    // Render cart items
    const html = cart.map(item => `
      <div class="cart-item d-flex align-items-center mb-3 border-top p-2" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" 
             style="width:100px;height:100px;object-fit:cover;margin-right:15px;border-radius:8px;">
        <div class="flex-grow-1">
          <p class="m-0 fw-semibold">${item.name}</p>
          <p class="m-0">${fmtPKR(item.price)} x ${item.qty} = 
            <span class="fw-bold">${fmtPKR(item.price * item.qty)}</span></p>
          <div class="d-flex gap-2 mt-1 align-items-center">
            <button class="btn btn-sm btn-outline-dark dec">-</button>
            <span>${item.qty}</span>
            <button class="btn btn-sm btn-outline-dark inc">+</button>
            <button class="btn btn-sm btn-danger remove ms-4">🗑</button>
          </div>
        </div>
      </div>
    `).join("");

    cartBody.innerHTML = html;

    const total = cart.reduce((sum, x) => sum + x.price * x.qty, 0);
    subtotalEl.textContent = fmtPKR(total);
    totalEl.textContent = fmtPKR(total);
  }

  // === Add to Cart ===
  function addToCart(product) {
    const cart = loadCart();
    const existing = cart.find(x => x.name === product.name);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCart(cart);
    renderCart();
  }

  // === Update / Remove ===
  function updateQty(id, type) {
    const cart = loadCart();
    const item = cart.find(x => x.id === id);
    if (!item) return;

    if (type === "inc") item.qty++;
    if (type === "dec") item.qty = Math.max(1, item.qty - 1);

    saveCart(cart);
    renderCart();
  }

  function removeItem(id) {
    const updated = loadCart().filter(x => x.id !== id);
    saveCart(updated);
    renderCart();
  }

  // === Clear Cart ===
  function clearCart() {
    localStorage.removeItem(CART_KEY);
    renderCart();
  }

  // === Checkout ===
  function checkout() {
    const cart = loadCart();
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }
    clearCart();
    window.location.href = "checkout.html";
  }

  // === Events ===
  document.body.addEventListener("click", e => {
    // Add to cart button
    const btn = e.target.closest("#btn button");
    if (btn) {
      const product = {
        id: Date.now().toString(),
        name: btn.dataset.name,
        price: parseInt(btn.dataset.price.replace(/[^0-9]/g, ""), 10) || 0,
        image: btn.dataset.image
      };
      addToCart(product);

      // Open offcanvas automatically
      const cartCanvas = new bootstrap.Offcanvas(document.getElementById("desktopOffcanvas-3"));
      cartCanvas.show();
    }

    // Cart item actions
    const item = e.target.closest(".cart-item");
    if (item) {
      const id = item.dataset.id;
      if (e.target.classList.contains("inc")) updateQty(id, "inc");
      if (e.target.classList.contains("dec")) updateQty(id, "dec");
      if (e.target.classList.contains("remove")) removeItem(id);
    }

    // Buttons inside cart
    if (e.target.id === "clearCartBtn") clearCart();
    if (e.target.id === "checkoutBtn") checkout();
  });

  // === Initial Render ===
  renderCart();
});
