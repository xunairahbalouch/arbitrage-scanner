# The Arbitrage Scanner

A global price comparison tool that scans prices across 50+ countries using Proxyon residential proxies.

## Features

- Compare prices of digital goods (Netflix, Spotify, Video Games, etc.) across 50+ countries
- Beautiful Stripe-style fintech UI
- Interactive bar chart showing Global Price Index
- Price heatmap visualization
- Real-time price fetching via Proxyon residential proxies
- Country-specific badges showing which proxy node fetched each price

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure proxy credentials in `.env`:
```
PROXY_URL=http://user:pass@gate.proxyon.io:port
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

## Usage

1. Enter a product name (e.g., "Netflix Subscription", "iPhone 15", "Spotify Premium")
2. Click Search or press Enter
3. View prices across all countries with visualizations
4. See which Proxyon node fetched each price

## Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JavaScript, Chart.js
- **Proxies**: Proxyon Residential Proxies
- **Styling**: Custom CSS (Stripe-inspired design)

## Links

- Discord: https://discord.gg/eAwTGGTy
- Proxyon Dashboard: https://proxyon.io/dashboard/residential
