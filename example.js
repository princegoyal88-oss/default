/**
 * Example Usage of E-commerce Price Comparison Tool
 *
 * This file demonstrates different ways to use the tool programmatically
 */

import { PriceComparatorHttp } from './src/index.js';

/**
 * Basic Example - Simple search
 */
async function basicExample() {
  console.log('\n=== BASIC EXAMPLE ===\n');

  const comparator = new PriceComparatorHttp();

  try {
    await comparator.init();
    const results = await comparator.search('NVMe SSD');

    console.log(`Found ${results.totalFound} products`);
    console.log(`Products with prices: ${results.withPrices}`);

    if (results.stats) {
      console.log(`\nPrice Range: ₹${results.stats.lowest} - ₹${results.stats.highest}`);
      console.log(`Average Price: ₹${results.stats.average.toFixed(2)}`);
    }
  } finally {
    await comparator.close();
  }
}

/**
 * Best Deals Example - Get cheapest products
 */
async function bestDealsExample() {
  console.log('\n=== BEST DEALS EXAMPLE ===\n');

  const comparator = new PriceComparatorHttp();

  try {
    await comparator.init();
    const results = await comparator.search('Graphics Card');

    const topDeals = comparator.getBestDeals(results, 3);

    console.log('Top 3 Best Deals:\n');
    topDeals.forEach((product, index) => {
      console.log(`${index + 1}. ${product.title}`);
      console.log(`   Price: ₹${product.price}`);
      console.log(`   Store: ${product.source}`);
      console.log(`   Link: ${product.link}\n`);
    });
  } finally {
    await comparator.close();
  }
}

/**
 * Site Comparison Example - Compare prices by store
 */
async function siteComparisonExample() {
  console.log('\n=== SITE COMPARISON EXAMPLE ===\n');

  const comparator = new PriceComparatorHttp();

  try {
    await comparator.init();
    const results = await comparator.search('DDR5 RAM');

    const bySite = comparator.compareBySite(results);

    console.log('Price Comparison by Store:\n');
    for (const [site, data] of Object.entries(bySite)) {
      console.log(`${site}:`);
      console.log(`  Products found: ${data.products.length}`);
      if (data.lowestPrice) {
        console.log(`  Lowest price: ₹${data.lowestPrice}`);
        console.log(`  Average price: ₹${data.avgPrice.toFixed(2)}`);
      }
      console.log('');
    }
  } finally {
    await comparator.close();
  }
}

/**
 * Export Results Example - Save results to JSON
 */
async function exportResultsExample() {
  console.log('\n=== EXPORT RESULTS EXAMPLE ===\n');

  const comparator = new PriceComparatorHttp();

  try {
    await comparator.init();
    const results = await comparator.search('Intel Processor');

    // Convert to JSON
    const jsonResults = JSON.stringify(results, null, 2);

    // Save to file (uncomment to actually save)
    // import fs from 'fs';
    // fs.writeFileSync('results.json', jsonResults);

    console.log('Results can be exported to JSON:');
    console.log(jsonResults.substring(0, 500) + '...\n');
  } finally {
    await comparator.close();
  }
}

/**
 * Multiple Searches Example - Search for multiple categories
 */
async function multipleSearchesExample() {
  console.log('\n=== MULTIPLE SEARCHES EXAMPLE ===\n');

  const categories = ['NVMe SSD', 'Gaming Mouse', 'Mechanical Keyboard'];
  const comparator = new PriceComparatorHttp();

  try {
    await comparator.init();

    for (const category of categories) {
      console.log(`\nSearching for: ${category}`);
      const results = await comparator.search(category);

      console.log(`  Found: ${results.withPrices} products with prices`);

      if (results.stats) {
        console.log(`  Cheapest: ₹${results.stats.lowest}`);
      }
    }
  } finally {
    await comparator.close();
  }
}

// Run examples
async function main() {
  const examples = [
    basicExample,
    bestDealsExample,
    siteComparisonExample,
    exportResultsExample,
    multipleSearchesExample
  ];

  // You can run all examples or comment out the ones you don't want
  console.log('Choose which example to run:');
  console.log('1. Basic Example');
  console.log('2. Best Deals Example');
  console.log('3. Site Comparison Example');
  console.log('4. Export Results Example');
  console.log('5. Multiple Searches Example');
  console.log('\nRunning: Basic Example (modify main() to run others)\n');

  // Run basic example by default
  await basicExample();

  // To run all examples, uncomment:
  // for (const example of examples) {
  //   await example();
  // }
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export {
  basicExample,
  bestDealsExample,
  siteComparisonExample,
  exportResultsExample,
  multipleSearchesExample
};
