/*
  Verdant Market Admin Dashboard

  Important:
  This is a browser-local demonstration.
  Production admin access must use server-side authentication
  and role-based authorization.
*/

const DB = 'verdant_demo_v1';

const seed = [
  {
    id: 1,
    name: 'Heirloom Tomatoes',
    category: 'Fruits',
    price: 89,
    oldPrice: 109,
    unit: '500 g',
    stock: 28,
    featured: true,
    description: 'Juicy, sun-ripened tomatoes.',
    image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=80'
  }
];

function load() {
  try {
    return JSON.parse(localStorage.getItem(DB)) || {
      products: seed,
      orders: [],
      customers: [],
      settings: {
        delivery: 39,
        freeDelivery: 499
      }
    };
  } catch {
    return {
      products: seed,
      orders: [],
      customers: [],
      settings: {
        delivery: 39,
        freeDelivery: 499
      }
    };
  }
}

let db = load();
let view = 'overview';

const $ = selector => document.querySelector(selector);

const money = amount =>
  '₹' + Number(amount || 0).toLocaleString('en-IN');

function persist() {
  localStorage.setItem(DB, JSON.stringify(db));
}

function safe(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function notify(message) {
  const element = $('#dashToast');

  element.textContent = message;
  element.classList.add('show');

  setTimeout(() => {
    element.classList.remove('show');
  }, 2200);
}

/* NAVIGATION */

function go(selectedView) {
  view = selectedView;

  $('#sideNav').querySelectorAll('button').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.view === selectedView
    );
  });

  $('#pageName').textContent = selectedView.toUpperCase();

  $('#pageTitle').textContent = ({
    overview: 'Good morning, Admin.',
    products: 'Your product collection',
    orders: 'Orders, all in one place',
    customers: 'Your customer community',
    settings: 'Store preferences'
  })[selectedView];

  render();
}

$('#sideNav').onclick = event => {
  const button = event.target.closest('[data-view]');

  if (button) {
    go(button.dataset.view);
  }
};

/* DASHBOARD OVERVIEW */

function overview() {
  const sales = db.orders
    .filter(order => order.status !== 'Cancelled')
    .reduce((sum, order) => sum + order.total, 0);

  const lowStock = db.products.filter(
    product => product.stock < 10
  );

  const monthly = [12, 18, 14, 25, 20, 31, 27]
    .map(value => value + db.orders.length * 2);

  return `
    <div class="stat-grid">

      <div class="stat-card">
        <small>Total sales</small>
        <strong>${money(sales)}</strong>
        <em>↗ Demo lifetime revenue</em>
      </div>

      <div class="stat-card">
        <small>Total orders</small>
        <strong>${db.orders.length}</strong>
        <em>↗ All recorded orders</em>
      </div>

      <div class="stat-card">
        <small>Customers</small>
        <strong>${db.customers.length}</strong>
        <em>↗ Registered demo customers</em>
      </div>

      <div class="stat-card">
        <small>Products</small>
        <strong>${db.products.length}</strong>
        <em>↗ In your catalogue</em>
      </div>

    </div>

    <div class="dashboard-grid">

      <section class="panel">

        <div class="panel-head">
          <h2>Sales activity</h2>
          <small>Illustrative weekly trend</small>
        </div>

        <div class="bars">

          ${monthly.map((value, index) => `
            <div class="bar-col">

              <div
                class="bar ${index === 6 ? 'current' : ''}"
                style="height:${value * 4}px">
              </div>

              <small>
                ${['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}
              </small>

            </div>
          `).join('')}

        </div>

      </section>

      <section class="panel">

        <div class="panel-head">
          <h2>Inventory watch</h2>
          <small>${lowStock.length} low-stock items</small>
        </div>

        ${
          lowStock.length
            ? lowStock.map(product => `
              <p style="font-size:11px;display:flex;justify-content:space-between">
                <b>${safe(product.name)}</b>
                <span class="low-stock">${product.stock} left</span>
              </p>
            `).join('')
            : '<p class="empty-state">All stocked up. Nice work!</p>'
        }

      </section>

    </div>

    <section class="panel" style="margin-top:16px">

      <div class="panel-head">
        <h2>Recent orders</h2>
        <button class="outline" data-go="orders">
          All orders →
        </button>
      </div>

      ${orderTable(db.orders.slice(0, 5))}

    </section>
  `;
}

/* PRODUCT MANAGEMENT */

function productsView() {
  return `
    <div class="toolbar">

      <input
        id="productSearch"
        placeholder="Search products..."
        aria-label="Search products">

      <button class="primary" id="addProduct">
        ＋ Add product
      </button>

    </div>

    <section class="panel">
      <div class="table-wrap" id="productTable">
        ${productTable(db.products)}
      </div>
    </section>
  `;
}

function productTable(products) {
  if (!products.length) {
    return `
      <div class="empty-state">
        No products yet. Add your first vegetable.
      </div>
    `;
  }

  return `
    <table>

      <thead>
        <tr>
          <th>Product</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>

        ${products.map(product => `
          <tr>

            <td>
              <div class="table-product">

                <img
                  src="${safe(product.image)}"
                  alt="">

                <b>${safe(product.name)}</b>

              </div>
            </td>

            <td>${safe(product.category)}</td>

            <td>${money(product.price)}</td>

            <td class="${product.stock < 10 ? 'low-stock' : ''}">
              ${product.stock}
            </td>

            <td>

              <div class="actions">

                <button
                  class="outline"
                  data-edit="${product.id}">
                  Edit
                </button>

                <button
                  class="danger"
                  data-delete="${product.id}">
                  Delete
                </button>

              </div>

            </td>

          </tr>
        `).join('')}

      </tbody>

    </table>
  `;
}

/* ORDER MANAGEMENT */

function ordersView() {
  return `
    <div class="toolbar">

      <input
        id="orderSearch"
        placeholder="Search order, customer or email...">

      <select id="statusFilter">

        <option value="all">All statuses</option>

        ${[
          'Pending',
          'Confirmed',
          'Shipped',
          'Delivered',
          'Cancelled'
        ].map(status => `
          <option>${status}</option>
        `).join('')}

      </select>

    </div>

    <section class="panel">
      <div id="orderTable">
        ${orderTable(db.orders)}
      </div>
    </section>
  `;
}

function orderTable(orders) {
  if (!orders.length) {
    return `
      <div class="empty-state">
        No orders have been placed yet.
      </div>
    `;
  }

  return `
    <div class="table-wrap">

      <table>

        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update</th>
          </tr>
        </thead>

        <tbody>

          ${orders.map(order => `
            <tr>

              <td>
                <b>${safe(order.id)}</b>
              </td>

              <td>
                ${safe(order.customer)}
                <small>${safe(order.email)}</small>
              </td>

              <td>
                ${new Date(order.date).toLocaleDateString()}
              </td>

              <td>${money(order.total)}</td>

              <td>
                <span class="status ${safe(order.status)}">
                  ${safe(order.status)}
                </span>
              </td>

              <td>

                <select data-status="${safe(order.id)}">

                  ${[
                    'Pending',
                    'Confirmed',
                    'Shipped',
                    'Delivered',
                    'Cancelled'
                  ].map(status => `
                    <option
                      ${status === order.status ? 'selected' : ''}>
                      ${status}
                    </option>
                  `).join('')}

                </select>

              </td>

            </tr>
          `).join('')}

        </tbody>

      </table>

    </div>
  `;
}

/* CUSTOMER MANAGEMENT */

function customersView() {
  return `
    <section class="panel">

      <div class="panel-head">
        <h2>Customers</h2>
        <small>${db.customers.length} profiles</small>
      </div>

      ${
        db.customers.length
          ? `
            <div class="table-wrap">

              <table>

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Orders</th>
                    <th>Lifetime spend</th>
                  </tr>
                </thead>

                <tbody>

                  ${db.customers.map(customer => {

                    const orders = db.orders.filter(
                      order => order.email === customer.email
                    );

                    const total = orders.reduce(
                      (sum, order) =>
                        sum + (
                          order.status === 'Cancelled'
                            ? 0
                            : order.total
                        ),
                      0
                    );

                    return `
                      <tr>

                        <td><b>${safe(customer.name)}</b></td>

                        <td>${safe(customer.email)}</td>

                        <td>${safe(customer.phone || '—')}</td>

                        <td>${orders.length}</td>

                        <td>${money(total)}</td>

                      </tr>
                    `;

                  }).join('')}

                </tbody>

              </table>

            </div>
          `
          : `
            <div class="empty-state">
              Customer profiles appear when demo customers
              register or place orders.
            </div>
          `
      }

    </section>
  `;
}

/* STORE SETTINGS */

function settingsView() {
  return `
    <section class="panel">

      <div class="panel-head">
        <h2>Delivery settings</h2>
        <small>Applied to storefront basket totals</small>
      </div>

      <form id="settingsForm" class="settings-grid">

        <label>
          Standard delivery charge (₹)

          <input
            name="delivery"
            type="number"
            min="0"
            value="${db.settings.delivery}">
        </label>

        <label>
          Free delivery threshold (₹)

          <input
            name="freeDelivery"
            type="number"
            min="0"
            value="${db.settings.freeDelivery}">
        </label>

        <div>
          <button class="primary">Save settings</button>
        </div>

      </form>

    </section>

    <section class="panel" style="margin-top:16px">

      <h2>Demo environment</h2>

      <p style="font-size:11px;color:#819087;line-height:1.7">
        Products, orders, customers and delivery settings are
        shared with the storefront through this browser's localStorage.
        This is not authentication or a secure database.
        For production, move all business data and permissions
        to a trusted backend.
      </p>

      <button class="outline" id="exportData">
        Export demo data (JSON)
      </button>

    </section>
  `;
}

/* RENDER DASHBOARD */

function render() {
  const root = $('#viewRoot');

  if (view === 'overview') {
    root.innerHTML = overview();
  }

  if (view === 'products') {
    root.innerHTML = productsView();
  }

  if (view === 'orders') {
    root.innerHTML = ordersView();
  }

  if (view === 'customers') {
    root.innerHTML = customersView();
  }

  if (view === 'settings') {
    root.innerHTML = settingsView();
  }
}

/* PRODUCT EDITOR */

function openEditor(product) {
  const form = $('#productForm');

  form.reset();

  form.elements.id.value = product?.id || '';

  const fields = [
    'name',
    'category',
    'unit',
    'price',
    'oldPrice',
    'stock',
    'featured',
    'image',
    'description'
  ];

  fields.forEach(field => {
    form.elements[field].value =
      product?.[field] ??
      (field === 'featured' ? 'false' : '');
  });

  $('#editorTitle').textContent =
    product ? 'Edit product' : 'Add product';

  $('#productEditor').showModal();
}

/* DASHBOARD INTERACTIONS */

$('#viewRoot').addEventListener('click', event => {

  if (event.target.id === 'addProduct') {
    openEditor();
  }

  const editButton = event.target.closest('[data-edit]');

  if (editButton) {
    openEditor(
      db.products.find(
        product => product.id === Number(editButton.dataset.edit)
      )
    );
  }

  const deleteButton = event.target.closest('[data-delete]');

  if (deleteButton && confirm(
    'Delete this product from the demo catalogue?'
  )) {

    db.products = db.products.filter(
      product => product.id !== Number(deleteButton.dataset.delete)
    );

    persist();
    render();

    notify('Product deleted.');
  }

  if (event.target.dataset.go) {
    go(event.target.dataset.go);
  }

  if (event.target.id === 'exportData') {

    const blob = new Blob(
      [JSON.stringify(db, null, 2)],
      { type: 'application/json' }
    );

    const link = document.createElement('a');

    link.href = URL.createObjectURL(blob);
    link.download = 'verdant-demo-data.json';

    link.click();

    URL.revokeObjectURL(link.href);
  }

});

/* PRODUCT SEARCH */

$('#viewRoot').addEventListener('input', event => {

  if (event.target.id === 'productSearch') {

    const query = event.target.value.toLowerCase();

    const filtered = db.products.filter(product =>
      product.name.toLowerCase().includes(query)
    );

    $('#productTable').innerHTML = productTable(filtered);
  }

});

/* ORDER FILTERING AND STATUS */

$('#viewRoot').addEventListener('change', event => {

  if (event.target.dataset.status) {

    const order = db.orders.find(
      item => item.id === event.target.dataset.status
    );

    if (order) {
      order.status = event.target.value;

      persist();
      render();

      notify('Order status updated.');
    }
  }

  if (
    event.target.id === 'statusFilter' ||
    event.target.id === 'orderSearch'
  ) {

    const query = $('#orderSearch').value.toLowerCase();
    const status = $('#statusFilter').value;

    const filtered = db.orders.filter(order =>
      (status === 'all' || order.status === status) &&
      (
        order.id + ' ' +
        order.customer + ' ' +
        order.email
      ).toLowerCase().includes(query)
    );

    $('#orderTable').innerHTML = orderTable(filtered);
  }

});

/* SAVE PRODUCT */

$('#productForm').onsubmit = event => {

  event.preventDefault();

  const form = new FormData(event.target);

  const id = form.get('id');

  const product = {

    id: id
      ? Number(id)
      : Math.max(0, ...db.products.map(item => item.id)) + 1,

    name: form.get('name').trim(),

    category: form.get('category').trim(),

    unit: form.get('unit').trim(),

    price: Number(form.get('price')),

    oldPrice: Number(form.get('oldPrice')) || 0,

    stock: Number(form.get('stock')),

    featured: form.get('featured') === 'true',

    image: form.get('image').trim(),

    description: form.get('description').trim()

  };

  if (
    !product.name ||
    !product.category ||
    product.price <= 0 ||
    product.stock < 0 ||
    !/^https?:\/\//i.test(product.image)
  ) {
    return notify('Check required fields and image URL.');
  }

  const index = db.products.findIndex(
    item => item.id === product.id
  );

  if (index >= 0) {
    db.products[index] = product;
  } else {
    db.products.push(product);
  }

  persist();

  $('#productEditor').close();

  render();

  notify('Product saved.');
};

/* CLOSE PRODUCT EDITOR */

$('#productEditor').addEventListener('click', event => {

  if (event.target.matches('[data-close]')) {
    $('#productEditor').close();
  }

});

/* SAVE DELIVERY SETTINGS */

$('#viewRoot').addEventListener('submit', event => {

  if (event.target.id === 'settingsForm') {

    event.preventDefault();

    const form = new FormData(event.target);

    db.settings = {

      delivery: Math.max(
        0,
        Number(form.get('delivery'))
      ),

      freeDelivery: Math.max(
        0,
        Number(form.get('freeDelivery'))
      )

    };

    persist();

    notify('Delivery settings saved.');
  }

});

/* EXIT DASHBOARD */

$('#logoutAdmin').onclick = () => {
  location.href = 'index.html';
};

/* START */

go('overview');
