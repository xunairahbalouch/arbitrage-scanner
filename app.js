// Arbitrage Scanner Frontend

const API_BASE = window.location.origin;

let barChart = null;
let currentData = null;

// DOM Elements
const productInput = document.getElementById('productInput');
const searchBtn = document.getElementById('searchBtn');
const loadingSection = document.getElementById('loadingSection');
const resultsSection = document.getElementById('resultsSection');
const errorSection = document.getElementById('errorSection');
const errorText = document.getElementById('errorText');

// Summary elements
const cheapestPrice = document.getElementById('cheapestPrice');
const cheapestCountry = document.getElementById('cheapestCountry');
const mostExpensivePrice = document.getElementById('mostExpensivePrice');
const mostExpensiveCountry = document.getElementById('mostExpensiveCountry');
const countriesScanned = document.getElementById('countriesScanned');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Search button click
  searchBtn.addEventListener('click', handleSearch);
  
  // Enter key in input
  productInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });

  // Suggestion chips
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const product = chip.getAttribute('data-product');
      productInput.value = product;
      handleSearch();
    });
  });
});

async function handleSearch() {
  const product = productInput.value.trim();
  
  if (!product) {
    alert('Please enter a product name');
    return;
  }

  // Show loading, hide results/error
  loadingSection.classList.remove('hidden');
  resultsSection.classList.add('hidden');
  errorSection.classList.add('hidden');

  try {
    const response = await fetch(`${API_BASE}/api/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ product }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    currentData = data;
    displayResults(data);
  } catch (error) {
    console.error('Search error:', error);
    showError(error.message || 'Failed to fetch prices. Please try again.');
  }
}

function displayResults(data) {
  loadingSection.classList.add('hidden');
  resultsSection.classList.remove('hidden');

  // Update summary cards
  if (data.cheapest) {
    cheapestPrice.textContent = formatPrice(data.cheapest.price, data.cheapest.currency);
    cheapestCountry.textContent = `${data.cheapest.flag} ${data.cheapest.country}`;
  } else {
    cheapestPrice.textContent = 'N/A';
    cheapestCountry.textContent = 'No data';
  }

  if (data.mostExpensive) {
    mostExpensivePrice.textContent = formatPrice(data.mostExpensive.price, data.mostExpensive.currency);
    mostExpensiveCountry.textContent = `${data.mostExpensive.flag} ${data.mostExpensive.country}`;
  } else {
    mostExpensivePrice.textContent = 'N/A';
    mostExpensiveCountry.textContent = 'No data';
  }

  countriesScanned.textContent = `${data.successfulFetches} / ${data.totalCountries}`;

  // Render charts
  renderBarChart(data.sortedPrices);
  renderHeatmap(data.prices);

  // Render price list
  renderPriceList(data.prices);
}

function formatPrice(price, currency) {
  if (price === null || price === undefined) return 'N/A';
  
  const currencySymbols = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'INR': '₹',
    'JPY': '¥',
    'BRL': 'R$',
    'TRY': '₺',
    'CAD': 'C$',
    'AUD': 'A$',
    'MXN': 'MX$',
  };

  const symbol = currencySymbols[currency] || currency;
  return `${symbol}${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function renderBarChart(prices) {
  const ctx = document.getElementById('barChart').getContext('2d');
  
  // Destroy existing chart
  if (barChart) {
    barChart.destroy();
  }

  // Get top 20 cheapest prices for better visualization
  const topPrices = prices.slice(0, 20).reverse();

  barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topPrices.map(p => `${p.flag} ${p.countryCode}`),
      datasets: [{
        label: 'Price',
        data: topPrices.map(p => p.price),
        backgroundColor: topPrices.map((p, i) => {
          const hue = 200 + (i * 5);
          return `hsla(${hue}, 70%, 60%, 0.8)`;
        }),
        borderColor: topPrices.map((p, i) => {
          const hue = 200 + (i * 5);
          return `hsl(${hue}, 70%, 50%)`;
        }),
        borderWidth: 1,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const price = topPrices[context.dataIndex];
              return `${price.country}: ${formatPrice(price.price, price.currency)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '$' + value.toFixed(2);
            }
          }
        }
      }
    }
  });
}

function renderHeatmap(prices) {
  const heatmap = document.getElementById('heatmap');
  heatmap.innerHTML = '';

  // Filter valid prices
  const validPrices = prices.filter(p => p.fetched && p.price !== null);
  
  if (validPrices.length === 0) {
    heatmap.innerHTML = '<p style="color: var(--text-light);">No price data available</p>';
    return;
  }

  // Normalize prices for color intensity
  const maxPrice = Math.max(...validPrices.map(p => p.price));
  const minPrice = Math.min(...validPrices.map(p => p.price));
  const range = maxPrice - minPrice;

  validPrices.forEach(price => {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    
    // Calculate color intensity (0 = cheapest, 1 = most expensive)
    const intensity = range > 0 ? (price.price - minPrice) / range : 0;
    
    // Use blue-green gradient (green = cheap, blue = expensive)
    const hue = 200 - (intensity * 100); // 200 (blue) to 100 (green)
    const saturation = 70;
    const lightness = 50 + (intensity * 20); // 50 to 70
    
    cell.style.backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    cell.innerHTML = `
      <div style="font-size: 20px; margin-bottom: 4px;">${price.flag}</div>
      <div style="font-size: 10px;">${price.countryCode}</div>
      <div style="font-size: 11px; margin-top: 4px; opacity: 0.9;">${formatPrice(price.price, price.currency)}</div>
    `;

    // Tooltip
    cell.title = `${price.country}: ${formatPrice(price.price, price.currency)}`;

    heatmap.appendChild(cell);
  });
}

function renderPriceList(prices) {
  const priceList = document.getElementById('priceList');
  priceList.innerHTML = '';

  // Sort by price (cheapest first)
  const sorted = [...prices].sort((a, b) => {
    if (!a.fetched || !a.price) return 1;
    if (!b.fetched || !b.price) return -1;
    return a.price - b.price;
  });

  sorted.forEach(price => {
    const item = document.createElement('div');
    item.className = `price-item ${!price.fetched ? 'error' : ''}`;
    
    item.innerHTML = `
      <div class="price-item-info">
        <div class="price-item-flag">${price.flag}</div>
        <div class="price-item-details">
          <div class="price-item-country">${price.country}</div>
          ${price.fetched ? `
            <div class="price-item-badge">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5L6 0Z"/>
              </svg>
              Fetched via Proxyon ${price.node}
            </div>
          ` : `
            <div style="font-size: 11px; color: var(--text-light); margin-top: 4px;">
              Failed to fetch
            </div>
          `}
        </div>
      </div>
      <div class="price-item-value">
        ${price.fetched && price.price !== null ? `
          <div class="price-item-amount">${formatPrice(price.price, price.currency)}</div>
          <div class="price-item-currency">${price.currency}</div>
        ` : `
          <div class="price-item-amount" style="color: var(--text-light);">N/A</div>
        `}
      </div>
    `;

    priceList.appendChild(item);
  });
}

function showError(message) {
  loadingSection.classList.add('hidden');
  resultsSection.classList.add('hidden');
  errorSection.classList.remove('hidden');
  errorText.textContent = message;
}
