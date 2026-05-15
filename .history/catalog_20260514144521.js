// Каталог функціональність - фільтрація

const categoryFilters = document.querySelectorAll('.category-filter');
const fabricFilters = document.querySelectorAll('.fabric-filter');
const featureFilters = document.querySelectorAll('.feature-filter');
const resultsCount = document.getElementById('resultsCount');
const clearFiltersBtn = document.getElementById('clearFilters');

function getProductCards() {
  return document.querySelectorAll('.product-card');
}

function getProductCardCount() {
  return getProductCards().length;
}


// Функція фільтрації
function filterProducts() {
  // Отримати вибрані категорії
  const selectedCategories = Array.from(categoryFilters)
    .filter(cb => cb.checked && cb.value !== 'all')
    .map(cb => cb.value);
  const allCategoriesChecked = categoryFilters[0].checked;
  
  // Отримати вибрані типи тканини
  const selectedFabrics = Array.from(fabricFilters)
    .filter(cb => cb.checked && cb.value !== 'all')
    .map(cb => cb.value);
  const allFabricsChecked = fabricFilters[0].checked;
  
  // Отримати вибрані особливості
  const selectedFeatures = Array.from(featureFilters)
    .filter(cb => cb.checked)
    .map(cb => cb.value);
  
  // Отримати пошуковий запит
  const searchTerm = document.getElementById('productSearch').value.toLowerCase().trim();
  
  let visibleCount = 0;

  getProductCards().forEach(card => {
    const productName = card.getAttribute('data-name').toLowerCase();
    const category = card.getAttribute('data-category');
    const fabric = card.getAttribute('data-fabric');
    const features = card.getAttribute('data-features').split(',').map(f => f.trim());

    // Пошук за назвою
    const matchesSearch = searchTerm === '' || productName.includes(searchTerm);

    // Перевіра категорії
    let matchesCategory = true;
    if (!allCategoriesChecked && selectedCategories.length > 0) {
      matchesCategory = selectedCategories.includes(category);
    }

    // Перевіра тканини
    let matchesFabric = true;
    if (!allFabricsChecked && selectedFabrics.length > 0) {
      matchesFabric = selectedFabrics.includes(fabric);
    }

    // Перевіра особливостей
    let matchesFeatures = true;
    if (selectedFeatures.length > 0) {
      matchesFeatures = selectedFeatures.every(feature => features.includes(feature));
    }

    // Відобразити або приховати картку
    const isVisible = matchesSearch && matchesCategory && matchesFabric && matchesFeatures;
    card.style.display = isVisible ? 'block' : 'none';
    
    if (isVisible) {
      visibleCount++;
    }
  });

  // Оновити кількість результатів
  const totalCards = getProductCardCount();
  if (visibleCount === totalCards) {
    resultsCount.textContent = 'Показано всі товари';
  } else if (visibleCount === 0) {
    resultsCount.textContent = 'Товарів не знайдено';
  } else {
    resultsCount.textContent = `Показано ${visibleCount} з ${totalCards} товарів`;
  }
}

// Слухачі подій
categoryFilters.forEach((filter, idx) => {
  filter.addEventListener('change', () => {
    if (idx === 0 && filter.checked) {
      categoryFilters.forEach((cb, i) => {
        if (i > 0) cb.checked = false;
      });
    } else if (idx > 0 && filter.checked) {
      categoryFilters[0].checked = false;
    }
    filterProducts();
  });
});

fabricFilters.forEach((filter, idx) => {
  filter.addEventListener('change', () => {
    if (idx === 0 && filter.checked) {
      fabricFilters.forEach((cb, i) => {
        if (i > 0) cb.checked = false;
      });
    } else if (idx > 0 && filter.checked) {
      fabricFilters[0].checked = false;
    }
    filterProducts();
  });
});

featureFilters.forEach(filter => {
  filter.addEventListener('change', filterProducts);
});

// Очистити фільтри
clearFiltersBtn.addEventListener('click', () => {
  categoryFilters.forEach((cb, idx) => {
    cb.checked = idx === 0;
  });
  fabricFilters.forEach((cb, idx) => {
    cb.checked = idx === 0;
  });
  featureFilters.forEach(cb => {
    cb.checked = false;
  });
  document.getElementById('productSearch').value = '';
  filterProducts();
});

// Пошук за назвою товару
document.getElementById('productSearch').addEventListener('input', filterProducts);
