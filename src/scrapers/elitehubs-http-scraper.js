import { HttpBaseScraper } from './http-base-scraper.js';

/**
 * EliteHubs.com HTTP Scraper (Lightweight)
 */
export class EliteHubsHttpScraper extends HttpBaseScraper {
  constructor() {
    super('EliteHubs');
    this.baseUrl = 'https://elitehubs.com';
  }

  /**
   * Build search URL for EliteHubs
   */
  buildSearchUrl(category) {
    return `${this.baseUrl}/search?q=${encodeURIComponent(category)}`;
  }

  /**
   * Search for products on EliteHubs
   */
  async search(category) {
    const results = [];

    try {
      const searchUrl = this.buildSearchUrl(category);
      console.log(`  Fetching: ${searchUrl}`);

      // Fetch HTML
      const html = await this.fetchHtml(searchUrl);
      const $ = this.loadHtml(html);

      // Wait a bit to be respectful
      await this.randomDelay(1000, 2000);

      // Try multiple possible selectors for product cards
      const productSelectors = [
        '.product-item',
        '.product-card',
        '.product',
        '[data-product]',
        '.grid-item',
        '.item-product',
        'article.product',
        '.product-grid-item'
      ];

      let products = null;
      let selectorUsed = null;

      for (const selector of productSelectors) {
        const elements = $(selector);
        if (elements.length > 0) {
          products = elements;
          selectorUsed = selector;
          console.log(`  Found ${elements.length} products using selector: ${selector}`);
          break;
        }
      }

      if (!products || products.length === 0) {
        console.log('  No products found with standard selectors, trying generic approach...');

        // Try to find product links
        const productLinks = $('a[href*="product"], a[href*="item"]');

        if (productLinks.length === 0) {
          console.log('  No product links found. Site may have different structure.');
          return results;
        }

        // Extract from links
        productLinks.slice(0, 10).each((i, link) => {
          const text = $(link).text().trim();
          const href = $(link).attr('href');

          if (text && text.length > 5) {
            results.push({
              title: text,
              price: null,
              link: href?.startsWith('http') ? href : `${this.baseUrl}${href}`,
              image: null,
              source: this.siteName,
              availability: 'Unknown'
            });
          }
        });

        return results;
      }

      // Extract product information
      products.slice(0, 15).each((i, productEl) => {
        try {
          // Title selectors
          const titleSelectors = [
            '.product-title',
            '.product-name',
            'h2 a',
            'h3 a',
            'h4 a',
            '.title',
            'a.product-link',
            '.product-item-name',
            '.name'
          ];

          const title = this.trySelectors($, productEl, titleSelectors);

          // Price selectors
          const priceSelectors = [
            '.price',
            '.product-price',
            '[class*="price"]',
            '.amount',
            '.cost',
            '.price-new'
          ];

          const priceText = this.trySelectors($, productEl, priceSelectors);
          const price = this.parsePrice(priceText);

          // Link selectors
          const linkSelectors = ['a', '[href]'];
          const link = this.tryAttributeSelectors($, productEl, linkSelectors, 'href');

          // Image selectors
          const imageSelectors = ['img', '.product-image img', '.image img'];
          const image = this.tryAttributeSelectors($, productEl, imageSelectors, 'src');

          // Availability
          const availabilityText = this.safeExtractText($, productEl, '.availability, .stock-status, .in-stock');
          const availability = availabilityText?.toLowerCase().includes('out') ? 'Out of Stock' : 'In Stock';

          if (title) {
            results.push({
              title,
              price,
              link: link?.startsWith('http') ? link : `${this.baseUrl}${link}`,
              image: image?.startsWith('http') ? image : (image ? `${this.baseUrl}${image}` : null),
              source: this.siteName,
              availability
            });
          }
        } catch (e) {
          console.log(`  Error extracting product: ${e.message}`);
        }
      });

      console.log(`  Extracted ${results.length} products from ${this.siteName}`);

    } catch (error) {
      console.error(`  Error scraping ${this.siteName}: ${error.message}`);
    }

    return results;
  }
}
