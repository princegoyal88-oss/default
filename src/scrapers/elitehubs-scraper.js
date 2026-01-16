import { BaseScraper } from './base-scraper.js';

/**
 * EliteHubs.com Scraper
 */
export class EliteHubsScraper extends BaseScraper {
  constructor() {
    super('EliteHubs');
    this.baseUrl = 'https://elitehubs.com';
  }

  /**
   * Build search URL for EliteHubs
   */
  buildSearchUrl(category) {
    // EliteHubs search URL format
    return `${this.baseUrl}/search?q=${encodeURIComponent(category)}`;
  }

  /**
   * Search for products on EliteHubs
   */
  async search(category) {
    const page = await this.context.newPage();
    const results = [];

    try {
      const searchUrl = this.buildSearchUrl(category);
      console.log(`  Navigating to: ${searchUrl}`);

      // Navigate to search page
      await page.goto(searchUrl, {
        waitUntil: 'networkidle',
        timeout: 30000
      });

      // Wait a bit for dynamic content to load
      await this.randomDelay(2000, 3000);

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

      let productElements = [];
      for (const selector of productSelectors) {
        productElements = await page.$$(selector);
        if (productElements.length > 0) {
          console.log(`  Found ${productElements.length} products using selector: ${selector}`);
          break;
        }
      }

      // If no products found, try to extract any visible products
      if (productElements.length === 0) {
        console.log('  No products found with standard selectors, trying generic approach...');

        // Extract all links that might be products
        const allLinks = await page.$$('a[href*="product"], a[href*="item"]');

        if (allLinks.length === 0) {
          console.log('  No product links found. The site may have different structure or requires login.');
          return results;
        }

        // Try to extract information from links
        for (const link of allLinks.slice(0, 10)) {
          try {
            const href = await link.getAttribute('href');
            const text = await link.textContent();

            if (text && text.trim().length > 5) {
              results.push({
                title: text.trim(),
                price: null,
                link: href?.startsWith('http') ? href : `${this.baseUrl}${href}`,
                image: null,
                source: this.siteName,
                availability: 'Unknown'
              });
            }
          } catch (e) {
            // Skip invalid elements
          }
        }

        return results;
      }

      // Extract product information
      for (const productEl of productElements.slice(0, 15)) {
        try {
          // Try various selectors for title
          const titleSelectors = [
            '.product-title',
            '.product-name',
            'h2 a',
            'h3 a',
            '.title',
            'a.product-link',
            '.product-item-name'
          ];

          let title = null;
          for (const selector of titleSelectors) {
            title = await this.safeExtractText(productEl, selector);
            if (title) break;
          }

          // Try various selectors for price
          const priceSelectors = [
            '.price',
            '.product-price',
            '[class*="price"]',
            '.amount',
            '.cost'
          ];

          let priceText = null;
          for (const selector of priceSelectors) {
            priceText = await this.safeExtractText(productEl, selector);
            if (priceText && priceText.match(/[0-9]/)) break;
          }

          const price = this.parsePrice(priceText);

          // Try to get product link
          const linkSelectors = ['a', '[href]'];
          let link = null;
          for (const selector of linkSelectors) {
            link = await this.safeExtractAttribute(productEl, selector, 'href');
            if (link) break;
          }

          // Try to get image
          const imageSelectors = ['img', '.product-image img'];
          let image = null;
          for (const selector of imageSelectors) {
            image = await this.safeExtractAttribute(productEl, selector, 'src');
            if (image) break;
          }

          // Check availability
          const availabilityText = await this.safeExtractText(productEl, '.availability, .stock-status');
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
          // Continue with next product
        }
      }

      console.log(`  Extracted ${results.length} products from ${this.siteName}`);

    } catch (error) {
      console.error(`  Error scraping ${this.siteName}: ${error.message}`);
    } finally {
      await page.close();
    }

    return results;
  }
}
