// Система корзины товаров
const CART_STORAGE_KEY = 'sewing_cart';
const IMAGE_FALLBACK_SVG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23666%22 font-size=%2218%22%3E%D0%86%D0%B7%D0%BE%D0%B1%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D1%8F%20%D0%BD%D0%B5%D0%B4%D0%BE%D1%81%D1%82%D1%83%D0%BF%D0%BD%D0%B5%3C/text%3E%3C/svg%3E';

// Функция для добавления товара в корзину с параметрами
function addToCart(productName, quantity = 1, options = {}) {
  const product = getProductByName(productName);
  if (!product) {
    alert('Товар не знайдено в каталозі');
    return false;
  }

  const cart = getCart();
  
  // Создаем уникальный ID элемента корзины на основе товара и параметров
  const cartItemId = createCartItemId(productName, options);
  
  const existingItem = cart.find(item => item.cartItemId === cartItemId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      cartItemId: cartItemId,
      productName: productName,
      quantity: quantity,
      price: product.price,
      size: options.size || '',
      fabric_type: options.fabric_type || '',
      fabric_density: options.fabric_density || '',
      branding: options.branding || '',
      embroidery: options.embroidery || '',
      direct_print: options.direct_print || '',
      patches: options.patches || '',
      addedAt: new Date().toISOString()
    });
  }

  saveCart(cart);
  updateCartUI();
  showCartNotification(`"${productName}" додано до кошика`);
  return true;
}

// Функция для создания уникального ID элемента корзины
function createCartItemId(productName, options) {
  const parts = [
    productName,
    options.size || '',
    options.fabric_type || '',
    options.fabric_density || '',
    options.branding || '',
    options.embroidery || '',
    options.direct_print || '',
    options.patches || ''
  ];
  return parts.map(part => encodeURIComponent(part)).join('|');
}

function aggregateCartValues(cart, key) {
  return [...new Set(cart.map(item => (item[key] || '').trim()).filter(value => value !== ''))].join(', ');
}

function getCartBrandingSummary(cart) {
  const brandingParts = new Set();
  cart.forEach(item => {
    if (item.branding) brandingParts.add(item.branding);
    if (item.embroidery) brandingParts.add('Вишивка логотипу');
    if (item.direct_print) brandingParts.add('Прямий друк на тканині');
    if (item.patches) brandingParts.add('Нашивки та патчі');
  });
  return Array.from(brandingParts).join(', ');
}

function buildCartDetails(cart) {
  return cart.map(item => {
    const parts = [
      `Продукт: ${item.productName}`,
      item.quantity ? `К-ть: ${item.quantity}` : '',
      item.size ? `Розмір: ${item.size}` : '',
      item.fabric_type ? `Тканина: ${item.fabric_type}` : '',
      item.fabric_density ? `Щільність: ${item.fabric_density}` : '',
      item.embroidery ? `Вишивка: ${item.embroidery}` : '',
      item.direct_print ? `Прямий друк: ${item.direct_print}` : '',
      item.patches ? `Нашивки/патчі: ${item.patches}` : ''
    ].filter(Boolean);
    return parts.join('; ');
  }).join('\n');
}

// Функция для получения корзины
function getCart() {
  return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
}

// Функция для сохранения корзины
function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// Функция для удаления товара из корзины
function removeFromCart(cartItemId) {
  const cart = getCart();
  const item = cart.find(item => item.cartItemId === cartItemId);
  const filteredCart = cart.filter(item => item.cartItemId !== cartItemId);
  saveCart(filteredCart);
  updateCartUI();
  if (item) {
    alert(`"${item.productName}" видалено з кошика`);
  }
  // Refresh modal if open
  const modal = document.getElementById('cart-modal');
  if (modal && modal.classList.contains('active')) {
    showCartModal();
  }
}

// Функция для изменения количества товара в корзине
function updateCartItemQuantity(cartItemId, quantity) {
  if (quantity <= 0) {
    removeFromCart(cartItemId);
    return;
  }

  const cart = getCart();
  const item = cart.find(item => item.cartItemId === cartItemId);
  if (item) {
    item.quantity = quantity;
    saveCart(cart);
    updateCartUI();
    // Refresh modal if open
    const modal = document.getElementById('cart-modal');
    if (modal && modal.classList.contains('active')) {
      showCartModal();
    }
  }
}

// Функция для очистки корзины
function clearCart() {
  saveCart([]);
  updateCartUI();
  showCartNotification('Кошик очищено');
}

// Функция для получения общей стоимости корзины
function getCartTotal() {
  const cart = getCart();
  let total = 0;

  cart.forEach(item => {
    // Извлекаем числовое значение из строки цены (например, "Від 750 грн" -> 750)
    const priceMatch = item.price.match(/(\d+)/);
    if (priceMatch) {
      const price = parseInt(priceMatch[1], 10);
      total += price * item.quantity;
    }
  });

  return total;
}

// Функция для получения количества товаров в корзине
function getCartItemCount() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Функция для обновления UI корзины
function updateCartUI() {
  const cartCountElements = document.querySelectorAll('.cart-count');
  const itemCount = getCartItemCount();

  cartCountElements.forEach(element => {
    element.textContent = itemCount;
    element.style.display = itemCount > 0 ? 'inline' : 'none';
  });
}

// Функция для отображения уведомления о добавлении в корзину
function showCartNotification(message) {
  // Создаем уведомление
  const notification = document.createElement('div');
  notification.className = 'cart-notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #28a745;
    color: white;
    padding: 10px 20px;
    border-radius: 5px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
  `;

  document.body.appendChild(notification);

  // Удаляем уведомление через 3 секунды
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Функция для отображения модального окна корзины
function showCartModal() {
  const cart = getCart();
  const total = getCartTotal();

  let modal = document.getElementById('cart-modal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cart-modal';
    modal.className = 'modal';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCartModal();
    });
    document.body.appendChild(modal);
  }

  const cartItemsHTML = cart.map(item => {
    const product = getProductByName(item.productName);
    const priceMatch = item.price.match(/(\d+)/);
    const unitPrice = priceMatch ? parseInt(priceMatch[1], 10) : 0;
    const itemTotal = unitPrice * item.quantity;

    // Формируем описание параметров
    const params = [];
    if (item.size) params.push(`Розмір: ${item.size}`);
    if (item.fabric_type) params.push(`Тканина: ${item.fabric_type}`);
    if (item.fabric_density) params.push(`Щільність: ${item.fabric_density}`);
    if (item.branding) params.push(`Брендинг: ${item.branding}`);
    if (item.embroidery) params.push(`Вишивка: ${item.embroidery}`);
    if (item.direct_print) params.push(`Прямий друк: ${item.direct_print}`);
    if (item.patches) params.push(`Нашивки/патчі: ${item.patches}`);
    const paramsText = params.length > 0 ? `<p class="cart-item-params">${params.join(', ')}</p>` : '';

    return `
      <div class="cart-item" data-product="${item.cartItemId}">
        <div class="cart-item-info">
          <h4>${item.productName}</h4>
          ${paramsText}
          <p class="cart-item-price">${item.price} × ${item.quantity} = ${itemTotal} грн</p>
        </div>
        <div class="cart-item-controls">
          <button class="quantity-btn" onclick="updateCartItemQuantity('${item.cartItemId}', ${item.quantity - 1})">-</button>
          <span class="quantity">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateCartItemQuantity('${item.cartItemId}', ${item.quantity + 1})">+</button>
          <button class="remove-btn" onclick="removeFromCart('${item.cartItemId}')">×</button>
        </div>
      </div>
    `;
  }).join('');

  modal.innerHTML = `
    <div class="modal-content cart-modal-content">
      <button class="modal-close" onclick="closeCartModal()">✕</button>
      <h2>Кошик товарів</h2>

      ${cart.length === 0 ?
        '<p class="empty-cart">Кошик порожній</p>' :
        `
          <div class="cart-items">
            ${cartItemsHTML}
          </div>
          <div class="cart-total">
            <strong>Загальна вартість: ${total} грн</strong>
            <p class="cart-note">*Ціна приблизна, точна вартість буде розрахована після консультації</p>
          </div>
          <div class="cart-actions">
            <button class="btn btn-secondary" onclick="clearCart()">Очистити кошик</button>
            <button class="btn btn-primary" onclick="checkoutCart()">Оформити замовлення</button>
          </div>
        `
      }
    </div>
  `;

  modal.classList.add('active');
}

// Функция для закрытия модального окна корзины
function closeCartModal() {
  const modal = document.getElementById('cart-modal');
  if (modal) modal.classList.remove('active');
}

// Функция для оформления заказа из корзины
function checkoutCart() {
  const cart = getCart();
  if (cart.length === 0) {
    alert('Кошик порожній');
    return;
  }

  const total = getCartTotal();
  const productsList = cart.map(item => `${item.productName} (${item.quantity} шт.)`).join(', ');

  // Создаем заказ с несколькими товарами
  const orderData = {
    client_name: '',
    phone_number: '',
    product_name: productsList,
    quantity: cart.reduce((total, item) => total + item.quantity, 0),
    details: `Загальна вартість: ${total} грн. Деталі: ${cart.map(item => `${item.productName} - ${item.quantity} шт.`).join(', ')}`,
    cart_items: cart
  };

  closeCartModal();

  // Открываем форму заказа с предзаполненными данными
  showOrderFormWithCart(orderData);
}

// Функция для отображения формы заказа с товарами из корзины
function showOrderFormWithCart(orderData) {
  let modal = document.getElementById('order-form-modal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'order-form-modal';
    modal.className = 'modal';
    document.body.appendChild(modal);
  }

  const cart = orderData.cart_items || [];
  const cartItemsHTML = cart.map(item => {
    const optionLines = [];
    if (item.size) optionLines.push(`Розмір: ${item.size}`);
    if (item.fabric_type) optionLines.push(`Тканина: ${item.fabric_type}`);
    if (item.fabric_density) optionLines.push(`Щільність: ${item.fabric_density}`);
    if (item.branding) optionLines.push(`Брендинг: ${item.branding}`);
    if (item.embroidery) optionLines.push(`Вишивка: ${item.embroidery}`);
    if (item.direct_print) optionLines.push(`Прямий друк: ${item.direct_print}`);
    if (item.patches) optionLines.push(`Нашивки/патчі: ${item.patches}`);

    return `
      <div class="order-item">
        <span><strong>${item.productName}</strong></span>
        ${optionLines.length ? `<span>${optionLines.join(', ')}</span>` : ''}
        <span>${item.quantity} шт. × ${item.price}</span>
      </div>
    `;
  }).join('');

  modal.innerHTML = `
    <div class="modal-content modal-form order-modal-content">
      <button class="modal-close" onclick="closeOrderFormModal()">✕</button>
      <h2>Оформлення замовлення</h2>
      <p class="modal-subtitle">Перевірте товари у замовленні, додайте контактні дані та залиште коментар. Наш менеджер зв&rsquo;яжеться для підтвердження та остаточного прорахунку.</p>

      <div class="order-form-layout">
        <div class="order-summary card-panel">
          <h3>Ваше замовлення</h3>
          <p>Усі обрані позиції зберігаються тут. Ви можете додати коментарі до замовлення перед відправкою.</p>
          <div class="order-items">
            ${cartItemsHTML}
          </div>
          <div class="order-total">
            <strong>Загальна вартість: ${getCartTotal()} грн</strong>
          </div>
          <p class="cart-note">*Ціна орієнтовна. Після підтвердження ми уточнимо остаточну суму, склад тканини та брендування.</p>
        </div>

        <form id="cart-order-form" class="order-form-grid">
          <div class="form-group">
            <label for="order-name">Ваше ім'я *</label>
            <input type="text" id="order-name" required>
          </div>

          <div class="form-group">
            <label for="order-company">Назва компанії</label>
            <input type="text" id="order-company">
          </div>

          <div class="form-group">
            <label for="order-email">Email</label>
            <input type="email" id="order-email">
          </div>

          <div class="form-group">
            <label for="order-phone">Телефон *</label>
            <input type="tel" id="order-phone" placeholder="+380XXXXXXXXX" required>
          </div>

          <div class="form-group">
            <label for="order-sizes">Розміри</label>
            <input type="text" id="order-sizes" placeholder="Наприклад: S, M, L або 48, 50" required>
            <p class="field-help">Вкажіть один або декілька розмірів через кому.</p>
          </div>

          <div class="form-group">
            <label for="order-notes">Додаткові побажання</label>
            <textarea id="order-notes" rows="5">${orderData.details || ''}</textarea>
          </div>

          <button type="submit" class="btn btn-primary">Відправити замовлення</button>
        </form>
      </div>
    </div>
  `;

  const orderForm = modal.querySelector('#cart-order-form');
  orderForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const cartItems = orderData.cart_items || [];

    const sizeInputElem = modal.querySelector('#order-sizes');
    let size = sizeInputElem?.value.trim() || '';

    const aggregatedFabricType = aggregateCartValues(cartItems, 'fabric_type');
    const aggregatedFabricDensity = aggregateCartValues(cartItems, 'fabric_density');
    const aggregatedDirectPrint = aggregateCartValues(cartItems, 'direct_print');
    const aggregatedPatches = aggregateCartValues(cartItems, 'patches');
    const aggregatedEmbroidery = aggregateCartValues(cartItems, 'embroidery');
    const aggregatedBranding = getCartBrandingSummary(cartItems);
    const cartDetails = buildCartDetails(cartItems);
    let orderNotes = document.getElementById('order-notes').value.trim();
    if (cartDetails) {
      orderNotes = orderNotes ? `${orderNotes}\n\nДеталі корзини:\n${cartDetails}` : `Деталі корзини:\n${cartDetails}`;
    }

    const formData = {
      client_name: document.getElementById('order-name').value.trim(),
      company_name: document.getElementById('order-company').value.trim(),
      email: document.getElementById('order-email').value.trim(),
      phone_number: document.getElementById('order-phone').value.trim(),
      product_name: orderData.product_name,
      fabric_type: aggregatedFabricType,
      fabric_density: aggregatedFabricDensity,
      branding: aggregatedBranding,
      embroidery: aggregatedEmbroidery,
      direct_print: aggregatedDirectPrint,
      patches: aggregatedPatches,
      size: size,
      quantity: orderData.quantity,
      details: orderNotes,
      cart_items_json: JSON.stringify(cartItems)
    };

    if (!formData.client_name) {
      alert('Введіть ім\'я.');
      return;
    }
    if (!validatePhoneLocal(formData.phone_number)) {
      alert('Введіть коректний номер +380XXXXXXXXX.');
      return;
    }
    if (!formData.size) {
      alert('Оберіть розмір або вкажіть індивідуальний.');
      return;
    }

    const backendResult = await submitOrderToBackendLocal(formData);

    formData.order_date = new Date().toISOString();
    formData.status = 'new';
    saveOrderToLocalLocal(formData);

    // Очищаем корзину после успешного заказа
    clearCart();

    if (backendResult && backendResult.success) {
      showSuccessModalLocal(formData);
      closeOrderFormModal();
      return;
    }

    showSuccessModalLocal(formData);
    closeOrderFormModal();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeOrderFormModal();
  });

  modal.classList.add('active');
}

// Функция для закрытия формы заказа
function closeOrderFormModal() {
  const modal = document.getElementById('order-form-modal');
  if (modal) modal.classList.remove('active');
}

// Каталог товаров
const PRODUCTS_CATALOG = [
  {
    id: 1,
    name: 'Універсальні комбінезони',
    category: 'Комбінезони',
    business: 'Робочий одяг',
    fabric: 'Українська',
    features: ['Вишивка логотипу', 'Нестандартні розміри'],
    description: 'Практичні комбінезони для виробничих цехів, будівництва та ремонтних бригад. Міцна тканина, зручні кишені, регульовані лямки.',
    recommendedDensity: 'Рекомендована щільність: 240–265 г/м².\n\nЦе золотий стандарт для змішаних тканин (наприклад, "Грета"). Така щільність забезпечує високу зносостійкість для будівництва, але залишається достатньо гнучкою для активних рухів.',
    price: 'Від 450 грн',
    image: 'img/unkomb.png',
    alt: 'Комбінезони універсальні'
  },
  {
    id: 2,
    name: 'Вогнетривкі комбінезони',
    category: 'Комбінезони',
    business: 'Робочий одяг',
    fabric: 'Вогнетривка',
    features: ['Вишивка логотипу'],
    description: 'Спеціалізовані комбінезони з вогнетривкої тканини для роботи зварювачів, металургів та працівників гарячих цехів.',
    recommendedDensity: 'Рекомендована щільність: 300–400 г/м².\n\nДля зварювальних робіт потрібна важка, щільна бавовна зі спеціальним просоченням (наприклад, "Пробан"), щоб витримувати іскри та окалину.',
    price: 'Від 750 грн',
    image: 'img/vohnkomb.png',
    alt: 'Вогнетривкі комбінезони'
  },
  {
    id: 3,
    name: 'Корпоративні куртки',
    category: 'Куртки',
    business: 'Робочий одяг',
    fabric: 'Імпортна',
    features: ['Вишивка логотипу'],
    description: 'Теплі куртки та жилети з синтетичної тканини. Вітрозахист, вологозахист, зручні кишені для брендування логотипу.',
    recommendedDensity: 'Верхня тканина: 110–135 г/м² (плащові тканини типу "Оксфорд" або "Дюспо").\n\nУтеплювач (синтепон/холлофайбер): 150–300 г/м² залежно від сезону.',
    price: 'Від 580 грн',
    image: 'img/korpkurt.png',
    alt: 'Корпоративні куртки'
  },
  {
    id: 4,
    name: 'Куртки з захистом ЗВЗ',
    category: 'Куртки',
    business: 'Робочий одяг',
    fabric: 'ЗВЗ',
    features: ['Вишивка логотипу', 'Нестандартні розміри'],
    description: 'Куртки з матеріалу, що захищає від хімічних забруднень, олій та механічних ушкоджень. Для хімічних виробництв та логістики.',
    recommendedDensity: 'Рекомендована щільність: 210–245 г/м².\n\nКраще використовувати тканини з саржевим плетінням, які мають водовідштовхувальне покриття для захисту від олій та хімікатів.',
    price: 'Від 620 грн',
    image: 'img/zvz.png',
    alt: 'Куртки з захистом ЗВЗ'
  },
  {
    id: 5,
    name: 'Жилет охоронця',
    category: 'Куртки',
    business: 'Охорона',
    fabric: 'Імпортна',
    features: ['Вишивка логотипу'],
    recommendedDensity: 'Рекомендована щільність: 210–240 г/м².\n\nТканина має бути стійкою до розривів, оскільки на жилет часто кріпиться важке спорядження (рації, ліхтарі).',
    description: 'Легкий, але міцний жилет для служб охорони та безпеки з можливістю пришивання емблем і кишень для рації.',
    price: 'Від 720 грн',
    image: 'img/ohorona.png',
    alt: 'Жилет охоронця'
  },
  {
    id: 6,
    name: 'Медичні халати білі',
    category: 'Халати',
    business: 'Медичний',
    fabric: 'Медична',
    features: ['Вишивка логотипу', 'Нестандартні розміри'],
    recommendedDensity: 'Рекомендована щільність: 115–165 г/м².\n\nДля літніх варіантів підійде легка тканина (наприклад, "Еліт" 120 г/м²), а для класичних халатів — 160–165 г/м². Це забезпечує гігієнічність та легкість у догляді.',
    description: 'Традиційні медичні халати білого кольору для лікарів, медсестер та лабораторного персоналу. Гіпоалергенна тканина.',
    price: 'Від 350 грн',
    image: 'img/halwh.png',
    alt: 'Медичні халати білі'
  },
  {
    id: 7,
    name: 'Медичні халати кольорові',
    category: 'Халати',
    business: 'Медичний',
    fabric: 'Медична',
    features: ['Нестандартні розміри'],
    recommendedDensity: 'Рекомендована щільність: 115–165 г/м².\n\nДля літніх варіантів підійде легка тканина (наприклад, "Еліт" 120 г/м²), а для класичних халатів — 160–165 г/м². Це забезпечує гігієнічність та легкість у догляді.',
    description: 'Сучасні медичні халати в різних кольорах для медичних установ. Антимікробна обробка, легкий в пранні та сушці.',
    price: 'Від 380 грн',
    image: 'img/hajgr.png',
    alt: 'Медичні халати кольорові'
  },
  {
    id: 8,
    name: 'Халати для служб обслуговування',
    category: 'Халати',
    business: 'Сфера послуг',
    fabric: 'Українська',
    features: ['Вишивка логотипу'],
    recommendedDensity: 'Рекомендована щільність: 160–190 г/м².\n\nТрохи щільніша тканина за медичну, щоб витримувати інтенсивне тертя та часте промислове прання в готельно-ресторанній сфері.',
    description: 'Практичні халати для персоналу готелів, ресторанів, салонів краси та побутового обслуговування.',
    price: 'Від 320 грн',
    image: 'img/admhot.png',
    alt: 'Халати для служб обслуговування'
  },
  {
    id: 9,
    name: 'Брендовані футболки та кепки',
    category: 'Футболки',
    business: 'Сфера послуг',
    fabric: 'Українська',
    features: ['Вишивка логотипу'],
    recommendedDensity: 'Футболки: 150–180 г/м². Тканина менше 130 г/м² буде занадто прозорою та швидко втратить форму.\n\nКепки: 220–280 г/м² (щільна бавовна або саржа), щоб козирок та купол тримали форму.',
    description: 'Комплекти для промоутерів та торгових представників. Економічна в виробництві та комфортна в носінні.',
    price: 'Від 200 грн',
    image: 'img/kpk.png',
    alt: 'Брендовані футболки'
  },
  {
    id: 10,
    name: 'Рукавички захисні',
    category: 'Рукавички',
    business: 'Робочий одяг',
    fabric: 'Імпортна',
    features: [],
    description: 'Міцні захисні рукавички для роботи з інструментами та матеріалами. Різні розміри та рівні захисту.',
    recommendedDensity: 'Щільність вимірюється класом в\'язки (наприклад, 7 або 10 клас) або вагою пари.\n\nДля роботи з інструментами оптимально обирати варіанти з ПВХ-нанесенням вагою 40–60 г/пара.',
    price: 'Від 45 грн',
    image: 'img/rukavit.png',
    alt: 'Рукавички захисні'
  },
  {
    id: 11,
    name: 'Захисні окуляри',
    category: 'Окуляри',
    business: 'Робочий одяг',
    fabric: 'Імпортна',
    features: [],
    description: 'Професійні захисні окуляри для захисту очей від пилу, іскор та шкідливих випромінювань.',
    price: 'Від 120 грн',
    image: 'img/ochki.png',
    alt: 'Захисні окуляри'
  },
  {
    id: 12,
    name: 'Професійне взуття',
    category: 'Взуття',
    business: 'Робочий одяг',
    fabric: 'Імпортна',
    features: ['Нестандартні розміри'],
    description: 'Спеціалізоване робоче взуття з захистом від ударів, проколів та ковзання. Різні розміри та типи.',
    price: 'Від 850 грн',
    image: 'img/heavyboots.png',
    alt: 'Професійне взуття'
  }
];

// Функция для получения товара по имени
function getProductByName(productName) {
  return PRODUCTS_CATALOG.find(product => product.name === productName);
}

// Функция для отображения товаров
function renderProducts(containerId, limit = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const productsToShow = limit ? PRODUCTS_CATALOG.slice(0, limit) : PRODUCTS_CATALOG;

  container.innerHTML = productsToShow.map(product => `
    <article class="product-card"
             data-category="${product.category}"
             data-business="${product.business}"
             data-fabric="${product.fabric}"
             data-features="${product.features.join(',')}"
             data-name="${product.name}"
             data-animate="fade-in-up">
      <button type="button" class="product-image-btn" data-image="${product.image}" data-alt="${product.alt}" data-name="${product.name}">
        <img src="${product.image}" alt="${product.alt}" onerror="this.onerror=null; this.src='${IMAGE_FALLBACK_SVG}';">
      </button>
      <div class="product-copy">
        <span class="category-badge">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="price-note">Вартість залежить від: Складу тканини, Щільності матеріалу, Брендингу та Розміру партії</p>
        <p class="price">${product.price}</p>
        <button type="button" class="btn btn-secondary order-btn" data-product-name="${product.name}">Додати до кошика</button>
      </div>
    </article>
  `).join('');

  // Обновляем счетчик товаров
  updateProductCount();

  // Привязываем обработчики к кнопкам заказов
  setupProductOrderButtons();
  setupProductImageButtons();
}

// Функция для обновления счетчика товаров
function updateProductCount() {
  const resultsCount = document.getElementById('resultsCount');
  if (resultsCount) {
    const totalProducts = PRODUCTS_CATALOG.length;
    resultsCount.textContent = `Показано всі товари (${totalProducts})`;
  }
}

// Функция для привязки обработчиков к кнопкам заказов товаров
function setupProductOrderButtons() {
  const orderButtons = document.querySelectorAll('.order-btn[data-product-name]');
  if (!orderButtons.length) return;

  orderButtons.forEach(button => {
    button.removeEventListener('click', handleOrderButtonClick);
    button.addEventListener('click', handleOrderButtonClick);
  });
}

// Функция для привязки обработчиков к кнопкам изображений товаров
function setupProductImageButtons() {
  const imageButtons = document.querySelectorAll('.product-image-btn');
  if (!imageButtons.length) return;

  imageButtons.forEach(button => {
    button.removeEventListener('click', handleProductImageClick);
    button.addEventListener('click', handleProductImageClick);
  });
}

function handleProductImageClick() {
  const imageUrl = this.getAttribute('data-image');
  const altText = this.getAttribute('data-alt') || '';
  const productName = this.getAttribute('data-name') || '';
  showProductImageModal(imageUrl, altText, productName);
}

// Обработчик клика по кнопке заказа
function handleOrderButtonClick() {
  const productName = this.getAttribute('data-product-name');
  showQuantityModal(productName);
}

function showProductImageModal(imageUrl, altText, productName) {
  if (!imageUrl) return;

  let modal = document.getElementById('image-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'image-modal';
    modal.className = 'modal image-modal';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProductImageModal();
    });
    document.body.appendChild(modal);
  }

  const fallbackImg = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23666%22 font-size=%2218%22%3E%D0%86%D0%B7%D0%BE%D0%B1%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%BD%D1%8F%20%D0%BD%D0%B5%D0%B4%D0%BE%D1%81%D1%82%D1%83%D0%BF%D0%BD%D0%B5%3C/text%3E%3C/svg%3E';

  modal.innerHTML = `
    <div class="modal-content image-modal-content">
      <button class="modal-close" onclick="closeProductImageModal()">✕</button>
      <div class="image-modal-header">
        <h2>${productName}</h2>
      </div>
      <div class="image-modal-body">
        <img src="${imageUrl}" alt="${altText}" onerror="this.onerror=null; this.src='${fallbackImg}'" style="max-width: 100%; height: auto;">
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function closeProductImageModal() {
  const modal = document.getElementById('image-modal');
  if (modal) modal.classList.remove('active');
}

// Функция для отображения модального окна выбора количества
function showQuantityModal(productName) {
  const product = getProductByName(productName);
  if (!product) {
    alert('Товар не знайдено');
    return;
  }

  let modal = document.getElementById('quantity-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quantity-modal';
    modal.className = 'modal';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeQuantityModal();
    });
    document.body.appendChild(modal);
  }

  const isFootwear = product.category === 'Взуття' || product.name.toLowerCase().includes('взуття');
  const fabricFields = isFootwear ? '' : `
        <label for="fabric-input">Склад тканини:</label>
        <select id="fabric-input">
          <option value="">-- Оберіть --</option>
          <option value="100% бавовна">100% бавовна</option>
          <option value="35% бавовна / 65% поліестер">35% бавовна / 65% поліестер</option>
        </select>

        <label for="density-input">Рекомендована щільність матеріалу:</label>
        <textarea id="density-input" placeholder="Наприклад, 240–265 г/м²" disabled style="min-height: 100px; resize: vertical;"></textarea>

        <label>Обробка та брендинг:</label>
        <div class="checkbox-group">
          <label class="checkbox-option"><input type="checkbox" id="embroidery-checkbox"> Вишивка логотипу</label>
          <label class="checkbox-option"><input type="checkbox" id="direct-print-checkbox"> Прямий друк на тканині</label>
          <label class="checkbox-option"><input type="checkbox" id="patches-checkbox"> Нашивки та патчі</label>
        </div>

  `;
  const batchField = ``;

  const sizeOptions = isFootwear ? [
    '36','37','38','39','40','41','42','43','44','45','46','Індивідуальний'
  ] : [
    'S','M','L','XL','XXL','Індивідуальний'
  ];

  const sizeOptionsHtml = sizeOptions.map(option => `
          <option value="${option}">${option}</option>
        `).join('');

  modal.innerHTML = `
    <div class="modal-content modal-form">
      <button class="modal-close" onclick="closeQuantityModal()">✕</button>
      <h2>Додати до кошика</h2>

      <div class="product-info">
        <img src="${product.image}" alt="${product.alt}" style="max-width: 100px; height: auto; margin-bottom: 1rem;">
        <h3>${product.name}</h3>
        <p class="price">${product.price}</p>
        ${product.fabricDescription ? `<p class="fabric-description">${product.fabricDescription}</p>` : ''}
      </div>

      <form id="quantity-form">
        <label for="quantity-input">Кількість:</label>
        <div class="quantity-controls">
          <button type="button" class="quantity-btn" onclick="changeQuantity(-1)">-</button>
          <input type="number" id="quantity-input" min="1" value="1" inputmode="numeric" pattern="[0-9]*">
          <button type="button" class="quantity-btn" onclick="changeQuantity(1)">+</button>
        </div>

        <label for="size-input">Розмір:</label>
        <select id="size-input">
          <option value="">-- Оберіть розмір --</option>
          ${sizeOptionsHtml}
        </select>

        <div id="custom-size-group" style="display: none; margin-top: 0.75rem;">
          <label for="custom-size-input">Вкажіть індивідуальний розмір:</label>
          <input type="text" id="custom-size-input" placeholder="Наприклад, 48, L-XL, власний розмір">
        </div>

        <button type="button" class="btn btn-outline" onclick="openSizeTableFromQuantityModal()">📏 Таблиця розмірів</button>

        ${fabricFields}
        ${batchField}

        <div class="quantity-total">
          <p>Загальна вартість: <span id="total-price">${product.price}</span></p>
        </div>

        <button type="submit" class="btn btn-primary">Додати до кошика</button>
      </form>
    </div>
  `;

  const quantityInput = modal.querySelector('#quantity-input');
  const sizeSelectElem = modal.querySelector('#size-input');
  const customSizeGroup = modal.querySelector('#custom-size-group');
  const customSizeInput = modal.querySelector('#custom-size-input');
  const densityInput = modal.querySelector('#density-input');

  if (sizeSelectElem && customSizeGroup) {
    sizeSelectElem.addEventListener('change', (e) => {
      if (e.target.value === 'Індивідуальний') {
        customSizeGroup.style.display = 'block';
      } else {
        customSizeGroup.style.display = 'none';
        if (customSizeInput) customSizeInput.value = '';
      }
    });
  }

  if (densityInput && product.recommendedDensity) {
    densityInput.value = product.recommendedDensity;
  }

  // Обработчик изменения количества
  window.changeQuantity = function(delta) {
    const input = document.getElementById('quantity-input');
    const currentValue = parseInt(input.value) || 1;
    const newValue = Math.max(1, currentValue + delta);
    input.value = newValue;
    updateTotalPrice(product.price, newValue);
  };

  quantityInput.addEventListener('input', () => {
    const rawValue = quantityInput.value.trim();
    if (rawValue === '') {
      document.getElementById('total-price').textContent = '0 грн';
      return;
    }

    const value = parseInt(rawValue, 10);
    const validValue = isNaN(value) || value < 1 ? 1 : value;
    quantityInput.value = validValue;
    updateTotalPrice(product.price, validValue);
  });

  // Функция обновления общей стоимости
  function updateTotalPrice(priceString, quantity) {
    const priceMatch = priceString.match(/(\d+)/);
    if (priceMatch) {
      const unitPrice = parseInt(priceMatch[1]);
      const total = unitPrice * quantity;
      document.getElementById('total-price').textContent = `${total} грн`;
    }
  }

  // Обработчик формы
  const quantityForm = modal.querySelector('#quantity-form');
  quantityForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    try {
      const quantityValue = modal.querySelector('#quantity-input').value.trim();
      const quantity = parseInt(quantityValue, 10);
      const sizeValue = modal.querySelector('#size-input').value.trim();
      const customSizeValue = modal.querySelector('#custom-size-input')?.value.trim() || '';
      let finalSize = sizeValue;

      if (sizeValue === 'Індивідуальний') {
        if (!customSizeValue) {
          alert('Вкажіть індивідуальний розмір.');
          return;
        }
        finalSize = customSizeValue;
      }

      if (isNaN(quantity) || quantity < 1) {
        alert('Будь ласка, вкажіть коректну кількість');
        return;
      }

      if (!finalSize) {
        alert('Оберіть розмір або введіть власний.');
        return;
      }
      
      const options = {
        size: finalSize,
        fabric_type: isFootwear ? '' : modal.querySelector('#fabric-input')?.value.trim() || '',
        fabric_density: isFootwear ? '' : (product.recommendedDensity ? 'Рекомендована щільність' : ''),
        embroidery: modal.querySelector('#embroidery-checkbox')?.checked ? 'Так' : '',
        direct_print: modal.querySelector('#direct-print-checkbox')?.checked ? 'Так' : '',
        patches: modal.querySelector('#patches-checkbox')?.checked ? 'Так' : ''
      };
      
      const success = addToCart(productName, quantity, options);
      if (success) {
        closeQuantityModal();
      }
    } catch (error) {
      console.error('Помилка при додаванні товару:', error);
      alert('Сталася помилка при додаванні товару. Спробуйте ще раз.');
    }
  });

  modal.classList.add('active');
}

function openSizeTableFromQuantityModal() {
  const sizeTableGrid = document.querySelector('.size-table-grid');
  if (!sizeTableGrid) {
    alert('Таблиці розмірів наразі недоступні на цій сторінці.');
    return;
  }
  showSizeTableModal(sizeTableGrid);
}

// Функция для закрытия модального окна выбора количества
function closeQuantityModal() {
  const modal = document.getElementById('quantity-modal');
  if (modal) modal.classList.remove('active');
}

// Локальная версия модального окна заказа товара
function showCatalogOrderModalLocal(productName) {
  let modal = document.getElementById('catalog-order-modal');

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'catalog-order-modal';
    modal.className = 'modal';
    modal.dataset.productName = productName;
    modal.innerHTML = `
      <div class="modal-content modal-form">
        <button class="modal-close" type="button">✕</button>
        <h2>Замовити ${productName}</h2>
        <form id="catalog-order-form">
          <label for="modal-name">Ваше ім'я</label>
          <input type="text" id="modal-name" required>

          <label for="modal-phone">Телефон</label>
          <input type="tel" id="modal-phone" placeholder="+380XXXXXXXXX" required>

          <label for="modal-quantity">Кількість</label>
          <input type="number" id="modal-quantity" min="1" value="1" required>

          <button type="submit" class="btn btn-primary">Відправити замовлення</button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('.modal-close').addEventListener('click', closeCatalogOrderModal);
    modal.querySelector('#catalog-order-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const orderData = {
        client_name: document.getElementById('modal-name').value.trim(),
        phone_number: document.getElementById('modal-phone').value.trim(),
        product_name: modal.dataset.productName || productName,
        quantity: parseInt(document.getElementById('modal-quantity').value || '1', 10)
      };

      if (!orderData.client_name) {
        alert('Введіть ім\'я.');
        return;
      }
      if (!validatePhoneLocal(orderData.phone_number)) {
        alert('Введіть коректний номер +380XXXXXXXXX.');
        return;
      }
      if (orderData.quantity < 1) {
        alert('Вкажіть кількість.');
        return;
      }

      const backendResult = await submitOrderToBackendLocal(orderData);

      orderData.order_date = new Date().toISOString();
      orderData.status = 'new';
      saveOrderToLocalLocal(orderData);

      // Выводим статистику заказов
      const orderStats = getOrderStatsLocal();
      console.log('Статистика заказов:', orderStats);

      if (backendResult && backendResult.success) {
        showSuccessModalLocal(orderData);
        closeCatalogOrderModal();
        return;
      }

      showSuccessModalLocal(orderData);
      closeCatalogOrderModal();
    });
  } else {
    modal.querySelector('h2').textContent = `Замовити ${productName}`;
    modal.dataset.productName = productName;
  }

  modal.classList.add('active');
}

function closeCatalogOrderModal() {
  const modal = document.getElementById('catalog-order-modal');
  if (modal) modal.classList.remove('active');
}

// Вспомогательные функции для обработки заказов (локальные версии)
function validatePhoneLocal(phone) {
  const phoneRegex = /^\+380(?:[\s\-]?\d){9}$/;
  return phoneRegex.test(phone);
}

async function submitOrderToBackendLocal(orderData) {
  try {
    const response = await fetch('submit-order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(orderData)
    });

    if (!response.ok) {
      throw new Error('Помилка мережі');
    }

    return await response.json();
  } catch (error) {
    console.warn('Не вдалося надіслати на сервер:', error);
    return null;
  }
}

function saveOrderToLocalLocal(orderData) {
  const ORDER_STORAGE_KEY = 'sewing_orders';
  const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
  const newRecord = {
    id: stored.length ? stored[0].id + 1 : 1,
    client_name: orderData.client_name,
    company_name: orderData.company_name || '',
    email: orderData.email || '',
    phone_number: orderData.phone_number,
    product_name: orderData.product_name,
    size: orderData.size || '',
    fabric_type: orderData.fabric_type || '',
    fabric_density: orderData.fabric_density || '',
    branding: orderData.branding || '',
    embroidery: orderData.embroidery || '',
    direct_print: orderData.direct_print || '',
    patches: orderData.patches || '',
    quantity: orderData.quantity,
    order_date: orderData.order_date,
    details: orderData.details || '',
    status: orderData.status || 'new'
  };
  stored.unshift(newRecord);
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(stored));
}

function getOrderStatsLocal() {
  const ORDER_STORAGE_KEY = 'sewing_orders';
  const stored = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
  const stats = {
    total: stored.length,
    byProduct: {},
    byStatus: {}
  };

  stored.forEach(order => {
    // Статистика по товарам
    if (!stats.byProduct[order.product_name]) {
      stats.byProduct[order.product_name] = 0;
    }
    stats.byProduct[order.product_name] += order.quantity;

    // Статистика по статусам
    if (!stats.byStatus[order.status]) {
      stats.byStatus[order.status] = 0;
    }
    stats.byStatus[order.status]++;
  });

  return stats;
}

function showSuccessModalLocal(orderData) {
  let modal = document.getElementById('success-modal');
  const message = `Ваше замовлення на ${orderData.product_name} прийнято.`;

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'success-modal';
    modal.className = 'modal';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSuccessModalLocal();
    });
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
    modal.querySelector('.modal-close').addEventListener('click', closeSuccessModalLocal);
    modal.querySelector('.modal-confirm').addEventListener('click', closeSuccessModalLocal);
  } else {
    modal.querySelector('h2').textContent = 'Замовлення прийнято';
    modal.querySelector('p').textContent = message;
  }

  modal.classList.add('active');
}

function closeSuccessModalLocal() {
  const modal = document.getElementById('success-modal');
  if (modal) modal.classList.remove('active');
}

// Функция для добавления нового товара
function addProduct(product) {
  const newProduct = {
    id: PRODUCTS_CATALOG.length ? Math.max(...PRODUCTS_CATALOG.map(p => p.id)) + 1 : 1,
    name: product.name,
    category: product.category,
    business: product.business || '',
    fabric: product.fabric || '',
    features: product.features || [],
    description: product.description || '',
    price: product.price || '',
    image: product.image || '',
    alt: product.alt || product.name
  };

  PRODUCTS_CATALOG.push(newProduct);
  console.log(`Товар "${newProduct.name}" добавлен в каталог`);
  return newProduct;
}

// Функция для обновления товара
function updateProduct(id, updates) {
  const index = PRODUCTS_CATALOG.findIndex(p => p.id === id);
  if (index === -1) {
    console.error(`Товар с ID ${id} не найден`);
    return null;
  }

  PRODUCTS_CATALOG[index] = { ...PRODUCTS_CATALOG[index], ...updates };
  console.log(`Товар "${PRODUCTS_CATALOG[index].name}" обновлен`);
  return PRODUCTS_CATALOG[index];
}

// Функция для удаления товара
function deleteProduct(id) {
  const index = PRODUCTS_CATALOG.findIndex(p => p.id === id);
  if (index === -1) {
    console.error(`Товар с ID ${id} не найден`);
    return false;
  }

  const deletedProduct = PRODUCTS_CATALOG.splice(index, 1)[0];
  console.log(`Товар "${deletedProduct.name}" удален из каталога`);
  return true;
}

// Функция для получения всех уникальных значений для фильтров
function getFilterOptions() {
  const categories = [...new Set(PRODUCTS_CATALOG.map(p => p.category))];
  const businesses = [...new Set(PRODUCTS_CATALOG.map(p => p.business))];
  const fabrics = [...new Set(PRODUCTS_CATALOG.map(p => p.fabric))];
  const features = [...new Set(PRODUCTS_CATALOG.flatMap(p => p.features))];

  return { categories, businesses, fabrics, features };
}

// Функция для подсчета заказов по товарам
function getOrderStats() {
  const orders = JSON.parse(localStorage.getItem('ukrainka_orders') || '[]');
  const stats = {};

  orders.forEach(order => {
    if (!stats[order.product_name]) {
      stats[order.product_name] = { count: 0, totalQuantity: 0 };
    }
    stats[order.product_name].count++;
    stats[order.product_name].totalQuantity += order.quantity || 0;
  });

  return stats;
}

// Функция для добавления нового товара
function addProduct(product) {
  const newId = Math.max(...PRODUCTS_CATALOG.map(p => p.id)) + 1;
  const newProduct = { id: newId, ...product };
  PRODUCTS_CATALOG.push(newProduct);
  return newProduct;
}

// Функция для обновления товара
function updateProduct(id, updates) {
  const index = PRODUCTS_CATALOG.findIndex(p => p.id === id);
  if (index !== -1) {
    PRODUCTS_CATALOG[index] = { ...PRODUCTS_CATALOG[index], ...updates };
    return true;
  }
  return false;
}

// Функция для удаления товара
function deleteProduct(id) {
  const index = PRODUCTS_CATALOG.findIndex(p => p.id === id);
  if (index !== -1) {
    PRODUCTS_CATALOG.splice(index, 1);
    return true;
  }
  return false;
}

document.addEventListener('DOMContentLoaded', () => {
  setupProductOrderButtons();
  setupProductImageButtons();
  updateCartUI();
  updateProductCount();
});