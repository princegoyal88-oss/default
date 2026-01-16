import { EliteHubsHttpScraper } from './scrapers/elitehubs-http-scraper.js';
import { MDComputersHttpScraper } from './scrapers/mdcomputers-http-scraper.js';

/**
 * Price Comparator (HTTP version - lightweight, no browser needed)
 * Orchestrates multiple HTTP-based scrapers and aggregates results
 */
export class PriceComparatorHttp {
  constructor() {
    this.scrapers = [];
  }

  /**
   * Initialize all scrapers
   */
  async init() {
    // Initialize HTTP-based scrapers (no browser needed)
    const eliteHubs = new EliteHubsHttpScraper();
    const mdComputers = new MDComputersHttpScraper();

    await eliteHubs.initBrowser(); // No-op for HTTP scrapers
    await mdComputers.initBrowser();

    this.scrapers = [eliteHubs, mdComputers];

    console.log('✓ Initialized all scrapers (HTTP mode - lightweight)');
  }

  /**
   * Search across all sites
   */
  async search(category) {
    console.log(`\n🔍 Searching for: "${category}"\n`);

    const promises = this.scrapers.map(async scraper => {
      console.log(`📡 Scraping ${scraper.siteName}...`);
      try {
        const results = await scraper.search(category);
        console.log(`✓ ${scraper.siteName}: Found ${results.length} products\n`);
        return results;
      } catch (error) {
        console.error(`✗ ${scraper.siteName}: ${error.message}\n`);
        return [];
      }
    });

    // Run all scrapers in parallel
    const resultsArrays = await Promise.all(promises);

    // Flatten and combine results
    const allResults = resultsArrays.flat();

    return this.processResults(allResults);
  }

  /**
   * Process and sort results
   */
  processResults(results) {
    // Filter out products without prices
    const withPrices = results.filter(p => p.price !== null);
    const withoutPrices = results.filter(p => p.price === null);

    // Sort by price (ascending)
    withPrices.sort((a, b) => a.price - b.price);

    // Calculate statistics
    const stats = this.calculateStats(withPrices);

    return {
      products: [...withPrices, ...withoutPrices],
      stats,
      totalFound: results.length,
      withPrices: withPrices.length,
      withoutPrices: withoutPrices.length
    };
  }

  /**
   * Calculate price statistics
   */
  calculateStats(products) {
    if (products.length === 0) {
      return null;
    }

    const prices = products.map(p => p.price);
    const sum = prices.reduce((a, b) => a + b, 0);

    return {
      lowest: Math.min(...prices),
      highest: Math.max(...prices),
      average: sum / prices.length,
      count: prices.length
    };
  }

  /**
   * Get best deals (lowest prices)
   */
  getBestDeals(results, count = 5) {
    return results.products
      .filter(p => p.price !== null)
      .slice(0, count);
  }

  /**
   * Compare prices by site
   */
  compareBySite(results) {
    const bySite = {};

    for (const product of results.products) {
      if (!bySite[product.source]) {
        bySite[product.source] = {
          products: [],
          avgPrice: 0,
          lowestPrice: Infinity,
          count: 0
        };
      }

      bySite[product.source].products.push(product);

      if (product.price) {
        bySite[product.source].count++;
        bySite[product.source].lowestPrice = Math.min(
          bySite[product.source].lowestPrice,
          product.price
        );
      }
    }

    // Calculate averages
    for (const site in bySite) {
      const siteData = bySite[site];
      const prices = siteData.products
        .filter(p => p.price)
        .map(p => p.price);

      if (prices.length > 0) {
        siteData.avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
      }

      if (siteData.lowestPrice === Infinity) {
        siteData.lowestPrice = null;
      }
    }

    return bySite;
  }

  /**
   * Cleanup - close all scrapers
   */
  async close() {
    console.log('\n🧹 Cleaning up...');
    await Promise.all(this.scrapers.map(s => s.close()));
    console.log('✓ All scrapers closed');
  }
}
