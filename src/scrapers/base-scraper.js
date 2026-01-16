/**
 * Base Scraper Class
 * Provides common functionality for all site-specific scrapers
 */
export class BaseScraper {
  constructor(siteName) {
    this.siteName = siteName;
    this.browser = null;
    this.context = null;
  }

  /**
   * Initialize browser with stealth settings
   */
  async initBrowser(playwright) {
    this.browser = await playwright.chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
        '--disable-dev-shm-usage'
      ]
    });

    // Create context with realistic settings
    this.context = await this.browser.newContext({
      viewport: {
        width: 1920 + Math.floor(Math.random() * 100),
        height: 1080 + Math.floor(Math.random() * 100)
      },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      }
    });
  }

  /**
   * Add random delay to mimic human behavior
   */
  async randomDelay(min = 1000, max = 3000) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Safe text extraction with fallback
   */
  async safeExtractText(element, selector) {
    try {
      const el = selector ? await element.$(selector) : element;
      return el ? (await el.textContent()).trim() : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Safe attribute extraction
   */
  async safeExtractAttribute(element, selector, attribute) {
    try {
      const el = selector ? await element.$(selector) : element;
      return el ? await el.getAttribute(attribute) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Parse price from text
   */
  parsePrice(priceText) {
    if (!priceText) return null;

    // Remove currency symbols and commas, extract number
    const cleanPrice = priceText.replace(/[₹,\s]/g, '');
    const price = parseFloat(cleanPrice);

    return isNaN(price) ? null : price;
  }

  /**
   * Close browser
   */
  async close() {
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }

  /**
   * Abstract method - must be implemented by child classes
   */
  async search(category) {
    throw new Error('search() must be implemented by child class');
  }

  /**
   * Build search URL - must be implemented by child classes
   */
  buildSearchUrl(category) {
    throw new Error('buildSearchUrl() must be implemented by child class');
  }
}
