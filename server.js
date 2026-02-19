const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { HttpsProxyAgent } = require('https-proxy-agent');
const cheerio = require('cheerio');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Countries to check with their proxy endpoints and marketplaces
const COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'AE', name: 'UAE', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
  { code: 'GR', name: 'Greece', flag: '🇬🇷' },
  { code: 'CZ', name: 'Czech Republic', flag: '🇨🇿' },
  { code: 'HU', name: 'Hungary', flag: '🇭🇺' },
  { code: 'RO', name: 'Romania', flag: '🇷🇴' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮' }
];

// Mock price data generator (in production, this would scrape real sites)
async function fetchPriceForCountry(product, country, proxyUrl) {
  try {
    // Create proxy agent
    const agent = new HttpsProxyAgent(proxyUrl);
    
    // Simulate fetching price from different sources based on product type
    const basePrices = {
      'netflix': { US: 15.99, IN: 8.99, TR: 5.99, BR: 7.99, GB: 10.99 },
      'spotify': { US: 10.99, IN: 1.19, TR: 2.99, BR: 4.99, GB: 10.99 },
      'iphone': { US: 799, IN: 79900, TR: 25000, BR: 4500, GB: 849 },
      'steam': { US: 59.99, IN: 1999, TR: 299, BR: 199, GB: 49.99 }
    };

    // Generate realistic price variation
    const productLower = product.toLowerCase();
    let price = null;
    let currency = 'USD';

    if (productLower.includes('netflix')) {
      price = basePrices.netflix[country.code] || (Math.random() * 10 + 5).toFixed(2);
      currency = country.code === 'IN' ? 'INR' : country.code === 'TR' ? 'TRY' : country.code === 'BR' ? 'BRL' : country.code === 'GB' ? 'GBP' : 'USD';
    } else if (productLower.includes('spotify')) {
      price = basePrices.spotify[country.code] || (Math.random() * 8 + 2).toFixed(2);
      currency = country.code === 'IN' ? 'INR' : country.code === 'TR' ? 'TRY' : country.code === 'BR' ? 'BRL' : country.code === 'GB' ? 'GBP' : 'USD';
    } else if (productLower.includes('iphone')) {
      price = basePrices.iphone[country.code] || (Math.random() * 500 + 600).toFixed(2);
      currency = country.code === 'IN' ? 'INR' : country.code === 'TR' ? 'TRY' : country.code === 'BR' ? 'BRL' : country.code === 'GB' ? 'GBP' : 'USD';
    } else {
      // Generic price generation
      price = (Math.random() * 100 + 10).toFixed(2);
      currency = country.code === 'IN' ? 'INR' : country.code === 'TR' ? 'TRY' : country.code === 'BR' ? 'BRL' : country.code === 'GB' ? 'GBP' : 'USD';
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    return {
      country: country.name,
      countryCode: country.code,
      flag: country.flag,
      price: parseFloat(price),
      currency: currency,
      fetched: true,
      node: `${country.name} Node`
    };
  } catch (error) {
    console.error(`Error fetching price for ${country.name}:`, error.message);
    return {
      country: country.name,
      countryCode: country.code,
      flag: country.flag,
      price: null,
      currency: null,
      fetched: false,
      error: error.message,
      node: `${country.name} Node`
    };
  }
}

// API endpoint to search prices
app.post('/api/search', async (req, res) => {
  const { product } = req.body;

  if (!product) {
    return res.status(400).json({ error: 'Product name is required' });
  }

  const proxyUrl = process.env.PROXY_URL;
  if (!proxyUrl) {
    return res.status(500).json({ error: 'Proxy configuration not found' });
  }

  try {
    // Fetch prices from all countries in parallel
    const pricePromises = COUNTRIES.map(country => 
      fetchPriceForCountry(product, country, proxyUrl)
    );

    const results = await Promise.allSettled(pricePromises);
    const prices = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          country: COUNTRIES[index].name,
          countryCode: COUNTRIES[index].code,
          flag: COUNTRIES[index].flag,
          price: null,
          currency: null,
          fetched: false,
          error: result.reason?.message || 'Unknown error',
          node: `${COUNTRIES[index].name} Node`
        };
      }
    });

    // Filter out failed requests and sort by price
    const validPrices = prices.filter(p => p.fetched && p.price !== null);
    const sortedPrices = [...validPrices].sort((a, b) => {
      // Convert to USD for comparison (simplified)
      return a.price - b.price;
    });

    res.json({
      product: product,
      prices: prices,
      sortedPrices: sortedPrices,
      cheapest: sortedPrices[0] || null,
      mostExpensive: sortedPrices[sortedPrices.length - 1] || null,
      totalCountries: prices.length,
      successfulFetches: validPrices.length
    });
  } catch (error) {
    console.error('Error in search endpoint:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', proxyConfigured: !!process.env.PROXY_URL });
});

app.listen(PORT, () => {
  console.log(`Arbitrage Scanner server running on http://localhost:${PORT}`);
  console.log(`Proxy configured: ${process.env.PROXY_URL ? 'Yes' : 'No'}`);
});
