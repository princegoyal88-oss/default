# E-commerce Price Comparison Tool

A powerful web scraping tool that compares prices across popular Indian ecommerce websites. Search by category (e.g., "NVMe SSD", "RTX 4090") and find the best deals instantly.

## 🎯 Features

- **Category-wise Search**: Search for products by category across multiple sites
- **Parallel Scraping**: Scrapes multiple sites simultaneously for fast results
- **Price Statistics**: Get lowest, highest, and average prices
- **Best Deals**: Automatically sorts results by price to show you the best deals
- **Store Comparison**: Compare pricing strategies across different stores
- **Two Modes**:
  - **HTTP Mode** (Lightweight, fast, no browser needed) - Recommended
  - **Playwright Mode** (Full browser automation, handles JavaScript-heavy sites)

## 🛒 Supported Websites

- **EliteHubs.com** - Computer hardware and peripherals
- **MDComputers.in** - Computer components and gaming gear

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## 🚀 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd default
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) For Playwright mode, install browser binaries:
```bash
npx playwright install chromium
```

## 💻 Usage

### Command Line Interface

Search for products by category:

```bash
npm run search search "NVMe SSD"
```

Or use node directly:

```bash
node src/cli.js search "RTX 4090"
```

### Example Searches

```bash
# Graphics Cards
npm run search search "RTX 4090"
npm run search search "RX 7900 XTX"

# Storage
npm run search search "NVMe SSD"
npm run search search "Samsung 980 Pro"

# Processors
npm run search search "Intel i9"
npm run search search "AMD Ryzen 9"

# Memory
npm run search search "DDR5 RAM"

# Monitors
npm run search search "144Hz Monitor"
```

### Programmatic Usage

```javascript
import { PriceComparatorHttp } from './src/index.js';

async function main() {
  const comparator = new PriceComparatorHttp();

  try {
    // Initialize scrapers
    await comparator.init();

    // Search for products
    const results = await comparator.search('NVMe SSD');

    // Get best deals
    const bestDeals = comparator.getBestDeals(results, 5);
    console.log('Top 5 Best Deals:', bestDeals);

    // Get price comparison by site
    const bySite = comparator.compareBySite(results);
    console.log('Comparison by Site:', bySite);

  } finally {
    await comparator.close();
  }
}

main();
```

## 📊 Output Format

The tool provides comprehensive results:

```
🔍 Searching for: "NVMe SSD"

📡 Scraping EliteHubs...
✓ EliteHubs: Found 15 products

📡 Scraping MDComputers...
✓ MDComputers: Found 12 products

================================================================================
  Price Comparison Results for: "NVMe SSD"
================================================================================

📊 Summary:
  Total products found: 27
  Products with prices: 22
  Products without prices: 5

💰 Price Statistics:
  Lowest Price:  ₹3,499
  Highest Price: ₹24,999
  Average Price: ₹12,450

🏆 Best Deals (Top 10):

1. Samsung 980 PRO 1TB NVMe SSD
   ₹3,499 | EliteHubs | In Stock
   🔗 https://elitehubs.com/...

2. WD Black SN850X 1TB NVMe SSD
   ₹4,299 | MDComputers | In Stock
   🔗 https://mdcomputers.in/...

...

🏪 By Store:
────────────────────────────────────────────────────────────────────────────────

EliteHubs:
  Products: 15
  Lowest Price: ₹3,499
  Average Price: ₹11,234

MDComputers:
  Products: 12
  Lowest Price: ₹4,299
  Average Price: ₹13,567

================================================================================
```

## 🏗️ Architecture

```
ecommerce-price-comparison/
├── src/
│   ├── scrapers/
│   │   ├── base-scraper.js              # Playwright base class
│   │   ├── http-base-scraper.js         # HTTP/Axios base class
│   │   ├── elitehubs-scraper.js         # EliteHubs (Playwright)
│   │   ├── elitehubs-http-scraper.js    # EliteHubs (HTTP)
│   │   ├── mdcomputers-scraper.js       # MDComputers (Playwright)
│   │   └── mdcomputers-http-scraper.js  # MDComputers (HTTP)
│   ├── price-comparator.js              # Main comparator (Playwright)
│   ├── price-comparator-http.js         # Main comparator (HTTP)
│   ├── cli.js                           # CLI interface
│   └── index.js                         # Exports
├── package.json
└── README.md
```

## 🔧 Technical Details

### HTTP Mode (Default, Recommended)

- Uses **Axios** for HTTP requests
- Uses **Cheerio** for HTML parsing
- Fast and lightweight
- No browser binaries needed
- Works great for static content
- ~50MB memory usage

### Playwright Mode (Advanced)

- Uses **Playwright** for browser automation
- Handles JavaScript-rendered content
- Stealth mode to avoid detection
- Requires browser installation (~200MB)
- Higher memory usage (~500MB)

### Anti-Detection Measures

Both modes implement:
- Random delays between requests
- Realistic User-Agent headers
- Proper HTTP headers
- Request rate limiting
- Respectful scraping practices

## ⚖️ Legal & Ethical Considerations

**IMPORTANT**: This tool is for educational purposes only.

- Always check a website's `robots.txt` and Terms of Service
- Many sites explicitly prohibit scraping
- Use responsibly and respect rate limits
- Don't overload servers with requests
- Consider using official APIs when available
- You are responsible for how you use this tool

## 🛠️ Customization

### Adding New Websites

1. Create a new scraper class extending `HttpBaseScraper`:

```javascript
import { HttpBaseScraper } from './http-base-scraper.js';

export class NewSiteScraper extends HttpBaseScraper {
  constructor() {
    super('NewSite');
    this.baseUrl = 'https://example.com';
  }

  buildSearchUrl(category) {
    return `${this.baseUrl}/search?q=${encodeURIComponent(category)}`;
  }

  async search(category) {
    // Implement scraping logic
  }
}
```

2. Add the scraper to `price-comparator-http.js`:

```javascript
import { NewSiteScraper } from './scrapers/newsite-scraper.js';

// In init() method:
const newSite = new NewSiteScraper();
await newSite.initBrowser();
this.scrapers.push(newSite);
```

### Configuring Selectors

Edit the selector arrays in each scraper to match the target website's HTML structure:

```javascript
const titleSelectors = [
  '.product-title',    // Try this first
  '.product-name',     // Then this
  'h2 a',              // Then this
  // ... add more fallbacks
];
```

## 📝 Development

### Project Structure

- `src/scrapers/` - Site-specific scrapers
- `src/price-comparator*.js` - Core comparison logic
- `src/cli.js` - Command-line interface

### Adding Features

The codebase is modular and extensible:
- Extend `HttpBaseScraper` for new sites
- Modify `PriceComparatorHttp` for new aggregation logic
- Update `cli.js` for new CLI commands

## 🐛 Troubleshooting

### "No products found"

- The site structure may have changed
- Update the CSS selectors in the scraper
- Check if the site requires authentication

### "HTTP 403" or "Access Denied"

- Site has anti-bot protection
- Try the Playwright mode instead of HTTP mode
- Add delays between requests
- Use proxies if necessary

### Playwright Installation Issues

- Use HTTP mode instead (no browser needed)
- Or manually download browser: `npx playwright install chromium`

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## ⚠️ Disclaimer

This tool is provided as-is for educational purposes. The authors are not responsible for any misuse or violations of website Terms of Service. Always ensure you have permission to scrape a website before doing so.

## 🔮 Future Enhancements

- [ ] Add more Indian ecommerce sites (Amazon.in, Flipkart, Snapdeal)
- [ ] Price history tracking
- [ ] Email alerts for price drops
- [ ] Export results to CSV/JSON
- [ ] Web UI dashboard
- [ ] Caching layer for faster repeated searches
- [ ] Proxy rotation support
- [ ] CAPTCHA solving integration
