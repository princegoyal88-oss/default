/**
 * Ecommerce Price Comparison Tool
 * Main entry point for programmatic usage
 */

// HTTP-based scrapers (lightweight, recommended)
export { PriceComparatorHttp } from './price-comparator-http.js';
export { HttpBaseScraper } from './scrapers/http-base-scraper.js';
export { EliteHubsHttpScraper } from './scrapers/elitehubs-http-scraper.js';
export { MDComputersHttpScraper } from './scrapers/mdcomputers-http-scraper.js';

// Playwright-based scrapers (requires browser installation)
export { PriceComparator } from './price-comparator.js';
export { BaseScraper } from './scrapers/base-scraper.js';
export { EliteHubsScraper } from './scrapers/elitehubs-scraper.js';
export { MDComputersScraper } from './scrapers/mdcomputers-scraper.js';

// Example usage (HTTP version - recommended):
// import { PriceComparatorHttp } from './src/index.js';
//
// const comparator = new PriceComparatorHttp();
// await comparator.init();
// const results = await comparator.search('NVMe SSD');
// console.log(results);
// await comparator.close();
