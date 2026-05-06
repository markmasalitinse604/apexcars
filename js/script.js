// ========== Data ==========
const defaultHypercars = [
  { id: 1, name: "Chiron Super Sport", brand: "Bugatti", year: 2021, horsepower: 1578, top_speed_kmh: 440, price_usd: 3900000, country: "France", limited_edition: true, image: "bugatti-chiron.jpg" },
  { id: 2, name: "Jesko Absolut", brand: "Koenigsegg", year: 2020, horsepower: 1600, top_speed_kmh: 531, price_usd: 3000000, country: "Sweden", limited_edition: true, image: "koenigsegg-jesko.jpg" },
  { id: 3, name: "Nevera", brand: "Rimac", year: 2021, horsepower: 1914, top_speed_kmh: 412, price_usd: 2400000, country: "Croatia", limited_edition: true, image: "rimac-nevera.jpg" },
  { id: 4, name: "Huayra R", brand: "Pagani", year: 2021, horsepower: 850, top_speed_kmh: 370, price_usd: 3100000, country: "Italy", limited_edition: true, image: "pagani-huayra.jpg" },
  { id: 5, name: "Speedtail", brand: "McLaren", year: 2020, horsepower: 1050, top_speed_kmh: 403, price_usd: 2250000, country: "UK", limited_edition: true, image: "mclaren-speedtail.jpg" },
  { id: 6, name: "Sian", brand: "Lamborghini", year: 2020, horsepower: 819, top_speed_kmh: 350, price_usd: 3600000, country: "Italy", limited_edition: true, image: "lamborghini-sian.jpg" },
  { id: 7, name: "SF90 Stradale", brand: "Ferrari", year: 2019, horsepower: 986, top_speed_kmh: 340, price_usd: 507000, country: "Italy", limited_edition: false, image: "ferrari-sf90.jpg" },
  { id: 8, name: "918 Spyder", brand: "Porsche", year: 2013, horsepower: 887, top_speed_kmh: 345, price_usd: 845000, country: "Germany", limited_edition: true, image: "porsche-918.jpg" },
  { id: 9, name: "Valkyrie", brand: "Aston Martin", year: 2021, horsepower: 1160, top_speed_kmh: 402, price_usd: 3200000, country: "UK", limited_edition: true, image: "aston-valkyrie.jpg" },
  { id: 10, name: "AMG One", brand: "Mercedes", year: 2022, horsepower: 1063, top_speed_kmh: 352, price_usd: 2720000, country: "Germany", limited_edition: true, image: "mercedes-amg-one.jpg" }
];

// ========== Storage ==========
const loadFromStorage = () => {
  const data = localStorage.getItem('hypercars');
  if (!data) return defaultHypercars;
  return JSON.parse(data);
};

let hypercars = loadFromStorage();
let nextId = hypercars.reduce((max, c) => c.id > max ? c.id : max, 0) + 1;

// Save Current Hypercars Array to localStorage
const saveToStorage = () => {
  localStorage.setItem('hypercars', JSON.stringify(hypercars));
};

// ========== RENDER ==========

// Builds and Displays All Car Cards Using Handlebars
const renderCars = (list) => {
  const templateSource = document.querySelector('#car-template');
  if (!templateSource) return;

  const template = Handlebars.compile(templateSource.innerHTML);
  const container = document.querySelector('#cars-container');

  if (list.length === 0) {
    container.innerHTML = '<p class="no-results">No cars match your search.</p>';
    return;
  }

  container.innerHTML = template({ cars: list });

  // attach delete listeners after rendering
  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      deleteCar(id);
    });
  });
};

// ========== Filters & Sort ==========

// Combines Text Search and Limited Edition Filter
const filterCars = () => {
  const searchVal = document.querySelector('#search-input').value.toLowerCase();
  const limitedOnly = document.querySelector('#limited-filter').checked;
  const sortVal = document.querySelector('#sort-select').value;

  let filtered = hypercars.filter(car => {
    const matchesSearch = car.name.toLowerCase().includes(searchVal);
    const matchesLimited = limitedOnly ? car.limited_edition === true : true;
    return matchesSearch && matchesLimited;
  });

  const [field, direction] = sortVal.split('-');
  filtered = sortCars(filtered, field, direction);

  updateStats(filtered);
  renderCars(filtered);
};

const sortCars = (list, field, direction) => {
  return [...list].sort((a, b) => {
    if (direction === 'asc') {
      return a[field] - b[field];
    } else {
      return b[field] - a[field];
    }
  });
};

// ========== Form Handlers ==========

const handleFormSubmit = (e) => {
  e.preventDefault();

  const nameVal = document.querySelector('#form-name').value.trim();
  const brandVal = document.querySelector('#form-brand').value.trim();
  const yearVal = parseInt(document.querySelector('#form-year').value);
  const hpVal = parseInt(document.querySelector('#form-hp').value);
  const speedVal = parseInt(document.querySelector('#form-speed').value);
  const priceVal = parseInt(document.querySelector('#form-price').value);
  const countryVal = document.querySelector('#form-country').value.trim();
  const limitedVal = document.querySelector('#form-limited').checked;

  if (!nameVal || !brandVal || !countryVal || !yearVal || !hpVal || !speedVal || !priceVal) {
    return;
  }

  const newCar = {
    id: nextId,
    name: nameVal,
    brand: brandVal,
    year: yearVal,
    horsepower: hpVal,
    top_speed_kmh: speedVal,
    price_usd: priceVal,
    country: countryVal,
    limited_edition: limitedVal,
    image: "default-car.jpg"
  };

  nextId++;
  hypercars.push(newCar);
  saveToStorage();
  filterCars();

  e.target.reset();
};

// Remove a Car by id
const deleteCar = (id) => {
  hypercars = hypercars.filter(c => c.id !== id);
  saveToStorage();
  filterCars();
};

// ========== Stats ==========

// updates the 3 stat boxes above the car list
const updateStats = (list) => {
  const countEl = document.querySelector('#stat-count');
  const avgHpEl = document.querySelector('#stat-avg-hp');
  const fastestEl = document.querySelector('#stat-fastest');

  if (!countEl) return;

  countEl.textContent = list.length;

  if (list.length === 0) {
    avgHpEl.textContent = '--';
    fastestEl.textContent = '--';
    return;
  }

  const totalHp = list.reduce((sum, car) => sum + car.horsepower, 0);
  const avg = Math.round(totalHp / list.length);
  avgHpEl.textContent = avg.toLocaleString() + ' HP';

  const fastest = list.reduce((prev, curr) => curr.top_speed_kmh > prev.top_speed_kmh ? curr : prev);
  fastestEl.textContent = fastest.name;
};

// ========== Init ==========

// runs when the data page is ready
const initDataPage = () => {
  const form = document.querySelector('#add-car-form');
  const searchInput = document.querySelector('#search-input');
  const limitedFilter = document.querySelector('#limited-filter');
  const sortSelect = document.querySelector('#sort-select');

  if (!form) return; // not on data page

  form.addEventListener('submit', handleFormSubmit);
  searchInput.addEventListener('input', filterCars);
  limitedFilter.addEventListener('change', filterCars);
  sortSelect.addEventListener('change', filterCars);

  // initial load
  filterCars();

  // lightbox config
  if (typeof lightbox !== 'undefined') {
    lightbox.option({
      resizeDuration: 200,
      wrapAround: true,
      albumLabel: "Car %1 of %2"
    });
  }
};

document.addEventListener('DOMContentLoaded', initDataPage);
