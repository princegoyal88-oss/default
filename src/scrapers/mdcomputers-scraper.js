import { BaseScraper } from './base-scraper.js';

/**
 * MDComputers.in Scraper
 */
export class MDComputersScraper extends BaseScraper {
  constructor() {
    super('MDComputers');
    this.baseUrl = 'https://mdcomputers.in';
  }

  /**
   * Build search URL for MDComputers
   */
  buildSearchUrl(category) {
    // MDComputers search URL format
    return `${this.baseUrl}/search?search=${encodeURIComponent(category)}`;
  }

  /**
   * Search for products on MDComputers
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
        '.product-layout',
        '.product-thumb',
        '.product-item',
        '.product-card',
        '.product',
        '[data-product]',
        '.grid-item',
        'article.product'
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
        const allLinks = await page.$$('a[href*="product"], a[href*="item"], a[href*="/p/"]');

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
            '.product-name',
            '.product-title',
            'h4 a',
            'h3 a',
            'h2 a',
            '.caption h4',
            '.title',
            'a.product-link'
          ];

          let title = null;
          for (const selector of titleSelectors) {
            title = await this.safeExtractText(productEl, selector);
            if (title) break;
          }

          // Try various selectors for price
          const priceSelectors = [
            '.price-new',
            '.price',
            '.product-price',
            '[class*="price"]',
            '.amount',
            '.special-price'
          ];

          let priceText = null;
          for (const selector of priceSelectors) {
            priceText = await this.safeExtractText(productEl, selector);
            if (priceText && priceText.match(/[0-9]/)) break;
          }

          const price = this.parsePrice(priceText);

          // Try to get product link
          const linkSelectors = [
            'a[href*="/product"]',
            'a[href*="/p/"]',
            '.product-name a',
            'h4 a',
            'a'
          ];
          let link = null;
          for (const selector of linkSelectors) {
            link = await this.safeExtractAttribute(productEl, selector, 'href');
            if (link) break;
          }

          // Try to get image
          const imageSelectors = [
            '.image img',
            '.product-image img',
            'img'
          ];
          let image = null;
          for (const selector of imageSelectors) {
            image = await this.safeExtractAttribute(productEl, selector, 'src');
            if (image) break;
          }

          // Check availability
          const availabilitySelectors = [
            '.stock-status',
            '.availability',
            '.in-stock',
            '.out-of-stock'
          ];
          let availabilityText = null;
          for (const selector of availabilitySelectors) {
            availabilityText = await this.safeExtractText(productEl, selector);
            if (availabilityText) break;
          }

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
