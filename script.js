/* 
  Verdant Market Storefront
  Browser-local demonstration only.
  Never store real passwords or payment information here.
*/

const KEY = 'verdant_demo_v1';
const CART = 'verdant_cart_v1';
const SESSION = 'verdant_session_v1';

const seedProducts = [
  {
    id: 1,
    name: 'Heirloom Tomatoes',
    category: 'Fruits',
    price: 89,
    oldPrice: 109,
    unit: '500 g',
    stock: 28,
    featured: true,
    description: 'Juicy, sun-ripened tomatoes with a beautiful balance of sweetness and tang.',
    image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 2,
    name: 'Garden Carrots',
    category: 'Roots',
    price: 59,
    oldPrice: 69,
    unit: '500 g',
    stock: 42,
    featured: true,
    description: 'Naturally sweet, crisp carrots—lovely for salads, soups and everyday cooking.',
    image: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 3,
    name: 'Green Broccoli',
    category: 'Greens',
    price: 119,
    oldPrice: 139,
    unit: '1 pc',
    stock: 17,
    featured: true,
    description: 'Fresh green florets packed with texture and goodness.',
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 4,
    name: 'Bell Peppers',
    category: 'Fruits',
    price: 99,
    oldPrice: 119,
    unit: '3 pcs',
    stock: 31,
    featured: false,
    description: 'Colourful, crunchy peppers that brighten up any meal.',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 5,
    name: 'Baby Spinach',
    category: 'Greens',
    price: 49,
    oldPrice: 59,
    unit: '200 g',
    stock: 9,
    featured: true,
    description: 'Tender leaves, washed and ready for your favourite recipes.',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 6,
    name: 'Purple Cabbage',
    category: 'Greens',
    price: 69,
    oldPrice: 79,
    unit: '1 pc',
    stock: 21,
    featured: false,
    description: 'A crisp, vibrant addition to slaws, stir-fries and wraps.',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 7,
    name: 'Fresh Cucumbers',
    category: 'Fruits',
    price: 39,
    oldPrice: 49,
    unit: '500 g',
    stock: 36,
    featured: false,
    description: 'Cool, refreshing cucumbers with a delicate crunch.',
    image: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 8,
    name: 'Red Onions',
    category: 'Roots',
    price: 45,
    oldPrice: 55,
    unit: '1 kg',
    stock: 55,
    featured: false,
    description: 'Kitchen essentials with a balanced, savoury flavour.',
    image: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=700&q=80'
  }
];

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let state = read(KEY, {
  products: seedProducts,
  orders: [],
  customers: [],
  settings: {
    delivery: 39,
    freeDelivery: 499
  }
});

let cart = read(CART, {});
let session = read(SESSION, null);

const $ = selector => document.querySelector(selector);

const money = amount =>
  '₹' + Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2
  });

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  localStorage.setItem(CART, JSON.stringify(cart));
}

function toast(message) {
  const element = $('#toast');

  element.textContent = message;
  element.classList.add('show');

  setTimeout(() => {
    element.classList.remove('show');
  }, 2300);
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

/* PRODUCT DISPLAY */

function renderProducts() {
  let products = state.products.filter(product => product.stock > 0);

  const search = $('#searchInput').value.toLowerCase();
  const category = $('#categoryFilter').value;
  const sort = $('#sortFilter').value;

  products = products.filter(product =>
    (
      product.name + ' ' +
      product.description + ' ' +
      product.category
    ).toLowerCase().includes(search) &&
    (category === 'all' || product.category === category)
  );

  if (sort === 'low') {
    products.sort((a, b) => a.price - b.price);
  }

  if (sort === 'high') {
    products.sort((a, b) => b.price - a.price);
  }

  if (sort === 'name') {
    products.sort((a, b) => a.name.localeCompare(b.name));
  }

  $('#productGrid').innerHTML = products.length
    ? products.map(product => `
      <article class="product-card">

        <div class="product-image" data-detail="${product.id}">
          <img
            src="${safe(product.image)}"
            alt="${safe(product.name)}"
            loading="lazy">

          ${
            product.oldPrice > product.price
              ? `<span class="tag">
                  SAVE ${Math.round(
                    (1 - product.price / product.oldPrice) * 100
                  )}%
                </span>`
              : ''
          }
        </div>

        <div class="product-info">
          <small>
            ${safe(product.category)} · ${safe(product.unit)}
          </small>

          <h3>${safe(product.name)}</h3>

          <p>${safe(product.description)}</p>

          <div class="product-bottom">

            <span class="price">
              ${money(product.price)}

              <del>
                ${product.oldPrice > product.price
                  ? money(product.oldPrice)
                  : ''}
              </del>
            </span>

            <button class="add-btn" data-add="${product.id}">
              ＋ Add
            </button>

          </div>
        </div>

      </article>
    `).join('')
    : '<div class="empty">No vegetables match your search. Try another name or category.</div>';

  const categories = [
    ...new Set(state.products.map(product => product.category))
  ];

  $('#categoryFilter').innerHTML =
    '<option value="all">All categories</option>' +
    categories.map(category =>
      `<option>${safe(category)}</option>`
    ).join('');
}

/* CART */

function cartQty() {
  return Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0
  );
}

function cartTotals() {
  const subtotal = Object.entries(cart).reduce(
    (total, [id, quantity]) => {
      const product = state.products.find(
        item => item.id === Number(id)
      );

      return total + (product ? product.price * quantity : 0);
    },
    0
  );

  const delivery = subtotal === 0
    ? 0
    : subtotal >= state.settings.freeDelivery
      ? 0
      : state.settings.delivery;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

function updateCart() {
  const count = cartQty();

  $('#cartCount').textContent = count;

  const rows = Object.entries(cart)
    .filter(([id, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({
      product: state.products.find(item => item.id === Number(id)),
      quantity
    }))
    .filter(item => item.product);

  $('#cartItems').innerHTML = rows.length
    ? rows.map(({ product, quantity }) => `
      <div class="cart-row">

        <img src="${safe(product.image)}" alt="">

        <div>
          <b>${safe(product.name)}</b>

          <small>
            ${money(product.price)} · ${safe(product.unit)}
          </small>

          <div class="qty">
            <button
              data-qty="${product.id}"
              data-delta="-1"
              aria-label="Decrease quantity">−</button>

            <b>${quantity}</b>

            <button
              data-qty="${product.id}"
              data-delta="1"
              aria-label="Increase quantity">+</button>
          </div>
        </div>

        <button
          class="remove-btn"
          data-remove="${product.id}">
          Remove
        </button>

      </div>
    `).join('')
    : '<div class="empty">Your basket is waiting for something fresh.</div>';

  const totals = cartTotals();

  $('#cartSubtotal').textContent = money(totals.subtotal);
  $('#cartDelivery').textContent =
    totals.delivery ? money(totals.delivery) : 'FREE';
  $('#cartTotal').textContent = money(totals.total);

  save();
}

function add(id) {
  const product = state.products.find(
    item => item.id === Number(id)
  );

  if (!product || product.stock <= 0) {
    return toast('This item is currently unavailable.');
  }

  if ((cart[id] || 0) >= product.stock) {
    return toast('You have reached the available stock.');
  }

  cart[id] = (cart[id] || 0) + 1;

  updateCart();

  toast(product.name + ' added to your basket.');
}

/* PRODUCT DETAILS */

function openDialog(id) {
  $('#' + id).showModal();
}

function showProduct(id) {
  const product = state.products.find(
    item => item.id === id
  );

  if (!product) return;

  $('#productDetail').innerHTML = `
    <div class="product-detail-layout">

      <img
        src="${safe(product.image)}"
        alt="${safe(product.name)}">

      <div class="product-detail-copy">

        <span class="eyebrow">
          ${safe(product.category)} · ${safe(product.unit)}
        </span>

        <h2>${safe(product.name)}</h2>

        <div class="price">
          ${money(product.price)}

          ${
            product.oldPrice > product.price
              ? `<del>${money(product.oldPrice)}</del>`
              : ''
          }
        </div>

        <p>${safe(product.description)}</p>

        <p>${product.stock} available in stock</p>

        <button class="btn btn-primary" data-add="${product.id}">
          Add to basket →
        </button>

      </div>
    </div>
  `;

  openDialog('productDialog');
}

/* GLOBAL CLICK HANDLING */

document.addEventListener('click', event => {
  const addButton = event.target.closest('[data-add]');
  const detailButton = event.target.closest('[data-detail]');
  const quantityButton = event.target.closest('[data-qty]');
  const removeButton = event.target.closest('[data-remove]');
  const closeButton = event.target.closest('[data-close]');

  if (addButton) {
    add(addButton.dataset.add);
  }

  if (detailButton) {
    showProduct(Number(detailButton.dataset.detail));
  }

  if (quantityButton) {
    const id = quantityButton.dataset.qty;

    const product = state.products.find(
      item => item.id === Number(id)
    );

    const maximum = product ? product.stock : 99;

    cart[id] = Math.max(
      0,
      Math.min(
        maximum,
        (cart[id] || 0) + Number(quantityButton.dataset.delta)
      )
    );

    if (!cart[id]) {
      delete cart[id];
    }

    updateCart();
  }

  if (removeButton) {
    delete cart[removeButton.dataset.remove];
    updateCart();
  }

  if (closeButton) {
    $('#' + closeButton.dataset.close).close();
  }
});

/* CHECKOUT */

$('#cartOpen').onclick = () => {
  openDialog('cartDialog');
};

$('#checkoutBtn').onclick = () => {
  if (!cartQty()) {
    return toast('Add something to your basket first.');
  }

  $('#checkoutSummary').textContent =
    `${cartQty()} items · Total ${money(cartTotals().total)}`;

  $('#cartDialog').close();

  openDialog('checkoutDialog');
};

$('#checkoutForm').addEventListener('submit', event => {
  event.preventDefault();

  if (!event.currentTarget.reportValidity()) {
    return;
  }

  const form = new FormData(event.currentTarget);
  const totals = cartTotals();

  const order = {
    id: 'VM-' + Date.now().toString().slice(-7),
    date: new Date().toISOString(),

    customer: form.get('name'),
    email: form.get('email'),
    phone: form.get('phone'),
    address: form.get('address'),
    payment: form.get('payment'),

    items: Object.entries(cart).map(([id, quantity]) => ({
      productId: Number(id),
      qty: quantity,
      price: state.products.find(
        product => product.id === Number(id)
      )?.price || 0
    })),

    total: totals.total,
    status: 'Pending'
  };

  state.orders.unshift(order);

  const knownCustomer = state.customers.find(
    customer => customer.email === order.email
  );

  if (!knownCustomer) {
    state.customers.push({
      name: order.customer,
      email: order.email,
      phone: order.phone
    });
  }

  cart = {};

  save();
  updateCart();

  event.currentTarget.reset();

  $('#checkoutDialog').close();

  toast('Order ' + order.id + ' placed. Demo order saved!');
});

/* SEARCH AND FILTER */

$('#searchInput').addEventListener('input', renderProducts);
$('#categoryFilter').addEventListener('change', renderProducts);
$('#sortFilter').addEventListener('change', renderProducts);

/* MOBILE NAVIGATION */

$('#navToggle').onclick = () => {
  const navigation = $('#mainNav');

  const open = navigation.classList.toggle('open');

  $('#navToggle').setAttribute('aria-expanded', open);
};

$('#mainNav').addEventListener('click', event => {
  if (event.target.tagName === 'A') {
    $('#mainNav').classList.remove('open');

    $('#navToggle').setAttribute('aria-expanded', 'false');
  }
});

/* CUSTOMER ACCOUNT DEMONSTRATION */

function accountView(mode = 'login') {
  const user = session;

  if (user) {
    $('#accountContent').innerHTML = `
      <p>
        Signed in as <b>${safe(user.name)}</b>
        (${safe(user.email)})
      </p>

      <h3>Your demo orders</h3>

      ${
        state.orders
          .filter(order => order.email === user.email)
          .map(order => `
            <p>
              ${safe(order.id)} ·
              ${safe(order.status)} ·
              ${money(order.total)}
            </p>
          `).join('') || '<p>No orders yet.</p>'
      }

      <button class="btn btn-primary" id="logoutBtn">
        Sign out
      </button>
    `;

    return;
  }

  $('#accountContent').innerHTML = `
    <div class="account-tabs">

      <button
        data-mode="login"
        class="${mode === 'login' ? 'active' : ''}">
        Sign in
      </button>

      <button
        data-mode="register"
        class="${mode === 'register' ? 'active' : ''}">
        Create account
      </button>

    </div>

    <form id="accountForm" class="stack-form">

      ${
        mode === 'register'
          ? '<input name="name" placeholder="Your name" required minlength="2">'
          : ''
      }

      <input
        name="email"
        type="email"
        placeholder="Email address"
        required>

      <input
        name="password"
        type="password"
        placeholder="Password (demo UI only)"
        required
        minlength="6">

      <button class="btn btn-primary">
        ${mode === 'login' ? 'Sign in' : 'Create demo account'}
      </button>

      <small>
        Demo only: account credentials are not stored.
        Connect secure server-side authentication before launch.
      </small>

    </form>
  `;
}

$('#accountBtn').onclick = () => {
  accountView();
  openDialog('accountDialog');
};

$('#accountContent').addEventListener('click', event => {
  if (event.target.dataset.mode) {
    accountView(event.target.dataset.mode);
  }

  if (event.target.id === 'logoutBtn') {
    session = null;

    localStorage.removeItem(SESSION);

    accountView();

    toast('Signed out.');
  }
});

$('#accountContent').addEventListener('submit', event => {
  if (event.target.id !== 'accountForm') return;

  event.preventDefault();

  const form = new FormData(event.target);

  const email = String(form.get('email'))
    .trim()
    .toLowerCase();

  const name = form.get('name') || email.split('@')[0];

  session = {
    email,
    name
  };

  localStorage.setItem(SESSION, JSON.stringify(session));

  if (!state.customers.some(customer => customer.email === email)) {
    state.customers.push({
      name,
      email
    });
  }

  save();

  accountView();

  toast('Demo account session started.');
});

/* NEWSLETTER */

$('#newsletterForm').onsubmit = event => {
  event.preventDefault();

  toast('Thanks for subscribing! Demo signup recorded.');

  event.target.reset();
};

/* CONTACT FORM */

$('#contactForm').onsubmit = event => {
  event.preventDefault();

  toast('Thanks — your message is ready for the store team.');

  event.target.reset();
};

/* POLICY PLACEHOLDERS */

$('#privacyLink').onclick = event => {
  event.preventDefault();

  alert(
    'Demo privacy notice: this prototype stores cart and demo orders ' +
    'in this browser only. Add a reviewed privacy policy before launch.'
  );
};

$('#termsLink').onclick = event => {
  event.preventDefault();

  alert(
    'Demo terms: orders and payments are simulated. ' +
    'Publish reviewed terms before accepting real orders.'
  );
};

/* INITIALIZATION */

$('#year').textContent = new Date().getFullYear();

renderProducts();
updateCart();
