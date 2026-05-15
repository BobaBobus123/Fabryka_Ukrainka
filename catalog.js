// Каталог функціональність - фільтрація

const businessFilters = document.querySelectorAll('.business-filter');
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
  // Отримати вибрані бізнес-сегменти
  const selectedBusinesses = Array.from(businessFilters)
    .filter(cb => cb.checked && cb.value !== 'all')
    .map(cb => cb.value);
  const allBusinessesChecked = businessFilters[0].checked;
  
  // Отримати вибрані типи тканини
  const selectedFabrics = Array.from(fabricFilters)
    .filter(cb => cb.checked && cb.value !== 'all')
    .map(cb => cb.value);
  const allFabricsChecked = fabricFilters[0].checked;
  
  // Отримати вибрані особливості
  const selectedFeatures = Array.from(featureFilters)
    .filter(cb => cb.checked)
    .map(cb => cb.value);
  
  let visibleCount = 0;

  getProductCards().forEach(card => {
    const productName = card.getAttribute('data-name').toLowerCase();
    const business = card.getAttribute('data-business') || card.getAttribute('data-category');
    const fabric = card.getAttribute('data-fabric');
    const features = card.getAttribute('data-features').split(',').map(f => f.trim());

    // Пошук за назвою вимкнено
    const matchesSearch = true;

    // Перевіра бізнес-сегменту
    let matchesBusiness = true;
    if (!allBusinessesChecked && selectedBusinesses.length > 0) {
      matchesBusiness = selectedBusinesses.includes(business);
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
    const isVisible = matchesSearch && matchesBusiness && matchesFabric && matchesFeatures;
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
businessFilters.forEach((filter, idx) => {
  filter.addEventListener('change', () => {
    if (idx === 0 && filter.checked) {
      businessFilters.forEach((cb, i) => {
        if (i > 0) cb.checked = false;
      });
    } else if (idx > 0 && filter.checked) {
      businessFilters[0].checked = false;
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
  businessFilters.forEach((cb, idx) => {
    cb.checked = idx === 0;
  });
  fabricFilters.forEach((cb, idx) => {
    cb.checked = idx === 0;
  });
  featureFilters.forEach(cb => {
    cb.checked = false;
  });
  filterProducts();
});
