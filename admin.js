const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'ukrainka2026';
const ORDER_STORAGE_KEY = 'sewing_orders';

function initAdmin() {
  const loginForm = document.getElementById('login-form');
  const dashboardPanel = document.getElementById('admin-dashboard');
  const loginPanel = document.getElementById('login-panel');

  if (!loginForm || !dashboardPanel || !loginPanel) return;

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    const errorBox = document.getElementById('login-error');

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      errorBox.textContent = '';
      loginPanel.classList.add('hidden');
      dashboardPanel.classList.remove('hidden');
      await refreshOrders();
      return;
    }

    errorBox.textContent = 'Невірний логін або пароль. Спробуйте ще раз.';
  });
}

async function refreshOrders() {
  console.log('Refreshing orders...');
  const orders = await loadOrders();
  console.log('Loaded orders:', orders);
  renderOrders(orders);
  renderSummary(orders);
}

async function loadOrders() {
  // For now, always use localStorage since fetch doesn't work without server
  return loadOrdersFromStorage();
}

function loadOrdersFromStorage() {
  const saved = localStorage.getItem(ORDER_STORAGE_KEY);
  console.log('LocalStorage saved:', saved);
  if (!saved) {
    console.log('No saved orders, creating test orders');
    // Return test orders for development
    const testOrders = [
      {
        id: 1,
        client_name: 'Тестовий Клієнт',
        company_name: 'Тестова Компанія',
        email: 'test@example.com',
        phone_number: '+380501234567',
        product_name: 'Комбінезони',
        size: 'L',
        fabric_type: 'Українська',
        fabric_density: '100% бавовна',
        branding: 'Вишивка логотипу',
        batch_size: '50 одиниць',
        direct_print: '',
        patches: '',
        quantity: 50,
        details: 'Тестове замовлення для перевірки адмін-панелі',
        cart_items_json: '[]',
        order_date: new Date().toISOString(),
        status: 'new'
      },
      {
        id: 2,
        client_name: 'Інший Клієнт',
        company_name: 'Інша Компанія',
        email: 'other@example.com',
        phone_number: '+380671234567',
        product_name: 'Футболки',
        size: 'M',
        fabric_type: 'Імпортна',
        fabric_density: '50/50',
        branding: 'Друк логотипу',
        batch_size: '100 одиниць',
        direct_print: '',
        patches: '',
        quantity: 100,
        details: 'Ще одне тестове замовлення',
        cart_items_json: '[]',
        order_date: new Date(Date.now() - 86400000).toISOString(),
        status: 'processed'
      }
    ];
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(testOrders));
    return testOrders;
  }
  const parsed = JSON.parse(saved);
  console.log('Parsed orders:', parsed);
  return parsed;
}

function renderOrders(orders) {
  console.log('Rendering orders:', orders);
  console.log('Orders length:', orders.length);
  const tbody = document.getElementById('orders-body');
  if (!tbody) {
    console.error('orders-body element not found');
    return;
  }

  const validOrders = orders.filter(order => {
    const isValid = order && order.id && order.client_name && order.product_name;
    if (!isValid) {
      console.warn('Skipping invalid order:', order);
    }
    return isValid;
  });

  if (!validOrders.length) {
    console.log('No valid orders to display');
    tbody.innerHTML = '<tr><td colspan="11" class="empty-state">Замовлень поки немає або вони мають неправильну структуру.</td></tr>';
    return;
  }

  console.log('Rendering', orders.length, 'orders');
  console.log('Valid orders:', validOrders.length);

  tbody.innerHTML = validOrders.map((order, index) => {
    console.log('Rendering order', index, ':', order);
    const orderDate = formatDate(order.order_date);
    const statusClass = order.status === 'processed' ? 'status-completed' : 'status-new';
    const statusLabel = order.status === 'processed' ? 'Завершено' : 'Новий';
    const orderDetails = renderOrderDetails(order);

    return `
      <tr>
        <td><input type="checkbox" class="order-checkbox" data-order-id="${order.id}"></td>
        <td>${escapeHtml(order.client_name || 'Невідомо')}</td>
        <td>${escapeHtml(order.company_name || '-')}</td>
        <td><a href="tel:${escapeHtml(order.phone_number || '')}">${escapeHtml(order.phone_number || '')}</a></td>
        <td>${escapeHtml(order.product_name || '')}</td>
        <td>${escapeHtml(order.size || '-')}</td>
        <td>${escapeHtml(order.quantity || '')}</td>
        <td>${orderDate}</td>
        <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
        <td>${orderDetails}</td>
        <td><button class="btn-delete" data-order-id="${order.id}">Видалити</button></td>
      </tr>
    `;
  }).join('');

  console.log('Orders rendered successfully');
}

async function deleteOrder(orderId) {
  if (!confirm('Ви впевнені, що хочете видалити це замовлення?')) return;

  try {
    const response = await fetch('delete-order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId })
    });

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Не вдалося видалити замовлення');
    }
  } catch (error) {
    console.warn('Не вдалося видалити з сервера:', error);
    // Continue with local storage deletion
  }

  // Always update local storage
  const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
  const updated = stored.filter(order => order.id !== orderId);
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updated));

  // Refresh the orders display
  refreshOrders();
}

async function deleteSelectedOrders() {
  const checkedBoxes = document.querySelectorAll('.order-checkbox:checked');
  const orderIds = Array.from(checkedBoxes).map(checkbox => parseInt(checkbox.getAttribute('data-order-id'), 10));

  if (orderIds.length === 0) return;

  if (!confirm(`Ви впевнені, що хочете видалити ${orderIds.length} вибраних замовлень?`)) return;

  let successCount = 0;
  let errorCount = 0;

  for (const orderId of orderIds) {
    try {
      const response = await fetch('delete-order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId })
      });

      const result = await response.json();
      if (result.success) {
        successCount++;
      } else {
        errorCount++;
      }
    } catch (error) {
      console.warn(`Не вдалося видалити замовлення ${orderId}:`, error);
      errorCount++;
    }
  }

  // Always update local storage for all selected orders
  const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
  const updated = stored.filter(order => !orderIds.includes(order.id));
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(updated));

  // Refresh the orders display
  refreshOrders();

  // Show result message
  if (errorCount === 0) {
    alert(`Видалено ${successCount} замовлень.`);
  } else {
    alert(`Видалено ${successCount} замовлень. ${errorCount} помилок.`);
  }
}

function renderSummary(orders) {
  console.log('Rendering summary for', orders.length, 'orders');
  const todayKey = new Date().toISOString().slice(0, 10);
  console.log('Today key:', todayKey);
  const totalToday = orders.filter(order => {
    const orderDate = order.order_date ? order.order_date.slice(0, 10) : '';
    console.log('Order date:', orderDate, 'matches today:', orderDate === todayKey);
    return orderDate === todayKey;
  }).length;
  const activeRequests = orders.filter(order => {
    console.log('Order status:', order.status);
    return order.status === 'new';
  }).length;

  console.log('Total today:', totalToday, 'Active requests:', activeRequests);
  document.getElementById('total-today').textContent = totalToday;
  document.getElementById('active-requests').textContent = activeRequests;

  // Add event listeners for delete buttons
  document.querySelectorAll('.btn-delete').forEach(button => {
    button.addEventListener('click', (e) => {
      const orderId = parseInt(e.target.getAttribute('data-order-id'), 10);
      deleteOrder(orderId);
    });
  });

  // Add event listeners for checkboxes
  const selectAllCheckbox = document.getElementById('select-all');
  const orderCheckboxes = document.querySelectorAll('.order-checkbox');
  const deleteSelectedButton = document.getElementById('delete-selected');

  if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener('change', () => {
      orderCheckboxes.forEach(checkbox => {
        checkbox.checked = selectAllCheckbox.checked;
      });
      updateDeleteButtonState();
    });
  }

  orderCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', updateDeleteButtonState);
  });

  if (deleteSelectedButton) {
    deleteSelectedButton.addEventListener('click', deleteSelectedOrders);
  }

  // Add reset button listener
  const resetButton = document.getElementById('reset-orders');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      if (confirm('Скинути всі замовлення та завантажити тестові дані?')) {
        localStorage.removeItem(ORDER_STORAGE_KEY);
        console.log('LocalStorage cleared');
        refreshOrders();
      }
    });
  }

  // Add debug button listener
  const debugButton = document.getElementById('debug-storage');
  if (debugButton) {
    debugButton.addEventListener('click', () => {
      const saved = localStorage.getItem(ORDER_STORAGE_KEY);
      console.log('Current localStorage:', saved);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          console.log('Parsed orders:', parsed);
          console.log('Orders count:', parsed.length);
          parsed.forEach((order, index) => {
            console.log(`Order ${index}:`, order);
          });
        } catch (e) {
          console.error('Error parsing localStorage:', e);
        }
      } else {
        console.log('No orders in localStorage');
      }
    });
  }

  function updateDeleteButtonState() {
    const checkedBoxes = document.querySelectorAll('.order-checkbox:checked');
    deleteSelectedButton.disabled = checkedBoxes.length === 0;
  }
}

function formatDate(value) {
  try {
    const date = new Date(value);
    return date.toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return value;
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderOrderDetails(order) {
  const details = [];

  if (order.cart_items_json) {
    try {
      const items = typeof order.cart_items_json === 'string' ? JSON.parse(order.cart_items_json) : order.cart_items_json;
      if (Array.isArray(items) && items.length) {
        const itemLines = items.map(item => {
          const parts = [];
          if (item.productName) parts.push(item.productName);
          if (item.quantity) parts.push(`${item.quantity} шт.`);
          if (item.size) parts.push(`Розмір: ${item.size}`);
          if (item.fabric_type) parts.push(`Тканина: ${item.fabric_type}`);
          if (item.branding) parts.push(`Брендинг: ${item.branding}`);
          if (item.embroidery) parts.push(`Вишивка`);
          if (item.direct_print) parts.push(`Прямий друк`);
          if (item.patches) parts.push(`Нашивки`);
          return `<li>${escapeHtml(parts.join(', '))}</li>`;
        }).join('');
        if (itemLines) {
          details.push(`<div><strong>Позиції:</strong><ul class="order-item-list">${itemLines}</ul></div>`);
        }
      }
    } catch (e) {
      console.warn('Не вдалося розпізнати cart_items_json:', e);
    }
  }

  if (order.details) {
    details.push(`<div><strong>Нотатки:</strong> ${escapeHtml(order.details)}</div>`);
  }

  if (!details.length) {
    return '<span class="order-detail-empty">-</span>';
  }

  return `<div class="order-details">${details.join('')}</div>`;
}

function saveOrderToStorage(order) {
  const orders = loadOrdersFromStorage();
  orders.unshift(order);
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(orders));
}

async function submitOrderToBackend(orderData) {
  try {
    const response = await fetch('submit-order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(orderData)
    });

    if (!response.ok) {
      throw new Error('Помилка сервера');
    }

    const payload = await response.json();
    if (!payload.success) {
      throw new Error(payload.message || 'Не вдалося зберегти замовлення');
    }

    return payload;
  } catch (error) {
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initAdmin();
});
