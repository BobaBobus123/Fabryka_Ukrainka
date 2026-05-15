// ============================================
// Intersection Observer для fade-in-up анімацій
// ============================================

const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -80px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.getAttribute('data-delay') || '0';
      entry.target.style.setProperty('--animation-delay', delay + 'ms');
      entry.target.classList.add('fade-in-up');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

const ORDER_STORAGE_KEY = 'ukrainka_orders';

function setupCatalogFilters() {
  const filterButtons = document.querySelectorAll('.filter-pill');
  const galleryCards = document.querySelectorAll('.gallery-card');

  if (!filterButtons.length) return;

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');

      galleryCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        const visible = filterValue === 'all' || cardCategory === filterValue;
        card.style.display = visible ? 'block' : 'none';
      });
    });
  });
}

function setupAdvancedCatalogFilters() {
  const productSearch = document.getElementById('productSearch');
  const categoryFilters = document.querySelectorAll('.category-filter');
  const businessFilters = document.querySelectorAll('.business-filter');
  const fabricFilters = document.querySelectorAll('.fabric-filter');
  const featureFilters = document.querySelectorAll('.feature-filter');
  const clearFiltersBtn = document.getElementById('clearFilters');
  const productsContainer = document.getElementById('productsContainer');
  const resultsCount = document.getElementById('resultsCount');

  if (!productSearch || !productsContainer) return;

  function updateFilters() {
    const productCards = document.querySelectorAll('.product-card');
    const searchTerm = productSearch.value.toLowerCase().trim();
    const selectedCategory = Array.from(categoryFilters).filter(cb => cb.checked).map(cb => cb.value);
    const selectedBusiness = Array.from(businessFilters).filter(cb => cb.checked).map(cb => cb.value);
    const selectedFabric = Array.from(fabricFilters).filter(cb => cb.checked).map(cb => cb.value);
    const selectedFeatures = Array.from(featureFilters).filter(cb => cb.checked).map(cb => cb.value);

    let visibleCount = 0;

    productCards.forEach(card => {
      const name = card.getAttribute('data-name')?.toLowerCase() || '';
      const category = card.getAttribute('data-category') || '';
      const business = card.getAttribute('data-business') || '';
      const fabric = card.getAttribute('data-fabric') || '';
      const features = card.getAttribute('data-features')?.split(',') || [];

      const matchesSearch = !searchTerm || name.includes(searchTerm);
      const matchesCategory = selectedCategory.length === 0 || selectedCategory.includes('all') || selectedCategory.includes(category);
      const matchesBusiness = selectedBusiness.length === 0 || selectedBusiness.includes('all') || selectedBusiness.includes(business);
      const matchesFabric = selectedFabric.length === 0 || selectedFabric.includes('all') || selectedFabric.includes(fabric);
      const matchesFeatures = selectedFeatures.length === 0 || selectedFeatures.some(feature => features.includes(feature));

      const visible = matchesSearch && matchesCategory && matchesBusiness && matchesFabric && matchesFeatures;
      card.style.display = visible ? 'block' : 'none';

      if (visible) visibleCount++;
    });

    if (resultsCount) {
      resultsCount.textContent = visibleCount === productCards.length ? 'Показано всі товари' : `Показано ${visibleCount} з ${productCards.length} товарів`;
    }
  }

  function handleFilterChange(e) {
    const filterGroup = e.target.className;
    const checkboxes = document.querySelectorAll(`.${filterGroup}`);

    if (e.target.value === 'all') {
      if (e.target.checked) {
        checkboxes.forEach(cb => cb.checked = cb.value === 'all');
      }
    } else {
      const allCheckbox = document.querySelector(`.${filterGroup}[value="all"]`);
      if (allCheckbox) allCheckbox.checked = false;
    }

    updateFilters();
  }

  productSearch.addEventListener('input', updateFilters);
  categoryFilters.forEach(cb => cb.addEventListener('change', handleFilterChange));
  businessFilters.forEach(cb => cb.addEventListener('change', handleFilterChange));
  fabricFilters.forEach(cb => cb.addEventListener('change', handleFilterChange));
  featureFilters.forEach(cb => cb.addEventListener('change', handleFilterChange));

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      productSearch.value = '';
      document.querySelectorAll('.category-filter, .business-filter, .fabric-filter, .feature-filter').forEach(cb => {
        cb.checked = cb.value === 'all';
      });
      updateFilters();
    });
  }

  updateFilters(); // Initialize
}

function setupOrderForm() {
  const form = document.getElementById('order-form');
  if (!form) return;

  // Populate product select
  const productSelect = document.getElementById('product');
  if (productSelect) populateProductSelect(productSelect);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get size and custom size
    const sizeSelect = document.getElementById('size');
    const customSize = document.getElementById('custom-size');
    let size = sizeSelect?.value || '';
    
    // If custom size selected and field filled
    if (size === 'Індивідуальний' && customSize?.value.trim()) {
      size = customSize.value.trim();
    }

    const orderData = {
      client_name: document.getElementById('name')?.value.trim() || '',
      company_name: document.getElementById('company_name')?.value.trim() || '',
      email: document.getElementById('email')?.value.trim() || '',
      phone_number: document.getElementById('phone')?.value.trim() || '',
      product_name: document.getElementById('product')?.value || '',
      size: size,
      quantity: parseInt(document.getElementById('quantity')?.value || '0', 10),
      details: document.getElementById('notes')?.value.trim() || ''
    };

    if (!orderData.client_name) {
      alert('Будь ласка, введіть ваше ім\'я.');
      return;
    }

    if (orderData.email && !validateEmail(orderData.email)) {
      alert('Введіть коректну електронну адресу.');
      return;
    }

    if (!validatePhone(orderData.phone_number)) {
      alert('Будь ласка, введіть номер у форматі +380XXXXXXXXX.');
      return;
    }

    if (!orderData.product_name) {
      alert('Оберіть товар із списку.');
      return;
    }

    // Проверяем, что товар существует в каталоге
    const product = getProductByName(orderData.product_name);
    if (!product) {
      alert('Обраний товар не знайдено в каталозі.');
      return;
    }

    if (!orderData.size) {
      alert('Оберіть розмір або вкажіть індивідуальний розмір.');
      return;
    }

    if (orderData.quantity < 1) {
      alert('Вкажіть коректну кількість.');
      return;
    }

    const backendResult = await submitOrderToBackend(orderData);

    orderData.order_date = new Date().toISOString();
    orderData.status = 'new';
    saveOrderToLocal(orderData);

    // Выводим статистику заказов
    const orderStats = getOrderStats();
    console.log('Статистика заказов:', orderStats);

    if (backendResult && backendResult.success) {
      showSuccessModal(orderData);
      form.reset();
      return;
    }

    showSuccessModal(orderData);
    form.reset();
  });
}

function setupSizeSelector() {
  const sizeSelect = document.getElementById('size');
  const customSizeGroup = document.getElementById('custom-size-group');
  
  if (!sizeSelect || !customSizeGroup) return;

  // Show/hide custom size input based on selection
  sizeSelect.addEventListener('change', (e) => {
    if (e.target.value === 'Індивідуальний') {
      customSizeGroup.style.display = 'block';
    } else {
      customSizeGroup.style.display = 'none';
    }
  });
}

function setupSizeTableToggle() {
  if (!selectElement) return;

  // Очищаем существующие опции кроме первой
  selectElement.innerHTML = '<option value="">-- Оберіть продукт --</option>';

  // Добавляем товары из каталога
  PRODUCTS_CATALOG.forEach(product => {
    const option = document.createElement('option');
    option.value = product.name;
    option.textContent = product.name;
    selectElement.appendChild(option);
  });
}

function validatePhone(phone) {
  const phoneRegex = /^\+380(?:[\s\-]?\d){9}$/;
  return phoneRegex.test(phone);
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

async function submitOrderToBackend(orderData) {
  try {
    const response = await fetch('submit-order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(orderData)
    });

    if (!response.ok) {
      throw new Error('омилка мережі');
    }

    return await response.json();
  } catch (error) {
    console.warn('е вдалося надіслати на сервер:', error);
    return null;
  }
}

function saveOrderToLocal(orderData) {
  const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
  const newRecord = {
    id: stored.length ? stored[0].id + 1 : 1,
    client_name: orderData.client_name,
    company_name: orderData.company_name || '',
    email: orderData.email || '',
    phone_number: orderData.phone_number,
    product_name: orderData.product_name,
    size: orderData.size || '',
    quantity: orderData.quantity,
    order_date: orderData.order_date,
    details: orderData.details || '',
    status: orderData.status || 'new'
  };
  stored.unshift(newRecord);
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(stored));
}

function showSuccessModal(orderData) {
  let modal = document.getElementById('success-modal');
  const message = `Ваше замовлення на ${orderData.product_name} прийнято.`;

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'success-modal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <button class="modal-close" type="button">✕</button>
        <div class="modal-icon">✓</div>
        <h2>Замовлення прийнято</h2>
        <p>${message}</p>
        <p><strong>Ім'я:</strong> ${orderData.client_name}</p>
        <p><strong>Телефон:</strong> ${orderData.phone_number}</p>
        <button class="btn btn-primary modal-confirm" type="button">Добре</button>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.modal-close').addEventListener('click', closeSuccessModal);
    modal.querySelector('.modal-confirm').addEventListener('click', closeSuccessModal);
  } else {
    modal.querySelector('h2').textContent = 'Замовлення прийнято';
    modal.querySelector('p').textContent = message;
  }

  modal.classList.add('active');
}

function closeSuccessModal() {
  const modal = document.getElementById('success-modal');
  if (modal) modal.classList.remove('active');
}

document.addEventListener('click', (e) => {
  const modal = document.getElementById('success-modal');
  if (modal && e.target === modal) {
    closeSuccessModal();
  }
});


document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSuccessModal();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded fired in app.js');
  setupOrderForm();
  setupSizeSelector();
  setupCatalogFilters();
  setupSizeTableToggle(); // Инициализация toggle для таблицы размеров
  updateCartUI(); // Инициализация корзины

  // Заполняем список товаров в формах заказов
  const productSelects = document.querySelectorAll('#product');
  productSelects.forEach(select => populateProductSelect(select));

  // Загружаем товары на страницу каталога
  if (document.getElementById('productsContainer')) {
    console.log('productsContainer found, calling renderProducts');
    const isIndexPage = window.location.pathname.includes('index.html') || window.location.pathname === '/' || document.querySelector('title').textContent.includes('Головна');
    const isContactsPage = window.location.pathname.includes('contacts.html') || document.querySelector('title').textContent.includes('Контакти');
    const limit = (isIndexPage || isContactsPage) ? 6 : null;
    console.log('Limit:', limit);
    renderProducts('productsContainer', limit);
    setupAdvancedCatalogFilters();
  } else {
    console.log('productsContainer NOT found');
  }
});

// Функция для управления отображением таблицы размеров
function setupSizeTableToggle() {
  const sizeTableGrids = document.querySelectorAll('.size-table-grid');

  sizeTableGrids.forEach(sizeTableGrid => {
    if (sizeTableGrid.previousElementSibling?.classList.contains('size-table-toggle-btn')) {
      return;
    }

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'size-table-toggle-btn';
    toggleBtn.textContent = '📏 Показати таблицю розмірів';

    sizeTableGrid.parentNode.insertBefore(toggleBtn, sizeTableGrid);
    sizeTableGrid.style.display = 'none'; // Hide the inline table

    toggleBtn.addEventListener('click', () => {
      showSizeTableModal(sizeTableGrid);
    });
  });
}

function showSizeTableModal(sizeTableGrid) {
  let modal = document.getElementById('size-table-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'size-table-modal';
    modal.className = 'modal';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSizeTableModal();
    });
    document.body.appendChild(modal);
  }

  const clonedGrid = sizeTableGrid.cloneNode(true);
  clonedGrid.style.display = 'grid';
  clonedGrid.classList.add('show');

  modal.innerHTML = `
    <div class="modal-content size-table-modal-content">
      <button class="modal-close" onclick="closeSizeTableModal()">✕</button>
      <h2>Таблиця розмірів</h2>
      ${clonedGrid.outerHTML}
    </div>
  `;

  modal.classList.add('active');
}

function closeSizeTableModal() {
  const modal = document.getElementById('size-table-modal');
  if (modal) modal.classList.remove('active');
}
