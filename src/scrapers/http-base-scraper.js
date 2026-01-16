import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * HTTP-based Base Scraper (Lightweight alternative to Playwright)
 * Uses Axios + Cheerio for sites that don't require JavaScript rendering
 */
export class HttpBaseScraper {
  constructor(siteName) {
    this.siteName = siteName;
    this.baseUrl = '';

    // Configure axios with browser-like headers
    this.client = axios.create({
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 30000,
      maxRedirects: 5
    });
  }

  /**
   * Initialize scraper (no-op for HTTP scraper, here for compatibility)
   */
  async initBrowser() {
    // No initialization needed for HTTP-based scraping
    return Promise.resolve();
  }

  /**
   * Fetch HTML content
   */
  async fetchHtml(url) {
    try {
      const response = await this.client.get(url);
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.statusText}`);
      } else if (error.request) {
        throw new Error('Network error: No response received');
      } else {
        throw new Error(`Request failed: ${error.message}`);
      }
    }
  }

  /**
   * Load HTML into Cheerio
   */
  loadHtml(html) {
    return cheerio.load(html);
  }

  /**
   * Random delay to mimic human behavior
   */
  async randomDelay(min = 1000, max = 3000) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Safe text extraction
   */
  safeExtractText($, element, selector = null) {
    try {
      if (selector) {
        const text = $(element).find(selector).first().text().trim();
        return text || null;
      }
      return $(element).text().trim() || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Safe attribute extraction
   */
  safeExtractAttribute($, element, selector, attribute) {
    try {
      if (selector) {
        return $(element).find(selector).first().attr(attribute) || null;
      }
      return $(element).attr(attribute) || null;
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
   * Try multiple selectors and return first match
   */
  trySelectors($, element, selectors) {
    for (const selector of selectors) {
      const result = this.safeExtractText($, element, selector);
      if (result) return result;
    }
    return null;
  }

  /**
   * Try multiple selectors for attributes
   */
  tryAttributeSelectors($, element, selectors, attribute) {
    for (const selector of selectors) {
      const result = this.safeExtractAttribute($, element, selector, attribute);
      if (result) return result;
    }
    return null;
  }

  /**
   * Close scraper (no-op for HTTP scraper, here for compatibility)
   */
  async close() {
    // No cleanup needed
    return Promise.resolve();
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
