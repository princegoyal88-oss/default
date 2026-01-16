#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { PriceComparatorHttp } from './price-comparator-http.js';

const program = new Command();

/**
 * Format currency
 */
function formatPrice(price) {
  if (price === null || price === undefined) {
    return chalk.gray('Price N/A');
  }
  return chalk.green(`₹${price.toLocaleString('en-IN')}`);
}

/**
 * Display results in a nice format
 */
function displayResults(results, category) {
  console.log('\n' + '='.repeat(80));
  console.log(chalk.bold.cyan(`  Price Comparison Results for: "${category}"`));
  console.log('='.repeat(80));

  console.log(chalk.yellow(`\n📊 Summary:`));
  console.log(`  Total products found: ${results.totalFound}`);
  console.log(`  Products with prices: ${results.withPrices}`);
  console.log(`  Products without prices: ${results.withoutPrices}`);

  if (results.stats) {
    console.log(chalk.yellow(`\n💰 Price Statistics:`));
    console.log(`  Lowest Price:  ${formatPrice(results.stats.lowest)}`);
    console.log(`  Highest Price: ${formatPrice(results.stats.highest)}`);
    console.log(`  Average Price: ${formatPrice(results.stats.average)}`);
  }

  // Display best deals
  console.log(chalk.yellow(`\n🏆 Best Deals (Top 10):`));
  console.log('─'.repeat(80));

  const bestDeals = results.products.filter(p => p.price).slice(0, 10);

  if (bestDeals.length === 0) {
    console.log(chalk.red('  No products with prices found.'));
  } else {
    bestDeals.forEach((product, index) => {
      console.log(chalk.bold(`\n${index + 1}. ${product.title}`));
      console.log(`   ${formatPrice(product.price)} | ${chalk.blue(product.source)} | ${product.availability}`);
      if (product.link) {
        console.log(chalk.gray(`   🔗 ${product.link}`));
      }
    });
  }

  // Site comparison
  console.log(chalk.yellow(`\n🏪 By Store:`));
  console.log('─'.repeat(80));

  const comparator = new PriceComparatorHttp();
  const bySite = comparator.compareBySite(results);

  for (const [site, data] of Object.entries(bySite)) {
    console.log(chalk.bold(`\n${site}:`));
    console.log(`  Products: ${data.products.length}`);
    if (data.lowestPrice) {
      console.log(`  Lowest Price: ${formatPrice(data.lowestPrice)}`);
      console.log(`  Average Price: ${formatPrice(data.avgPrice)}`);
    }
  }

  console.log('\n' + '='.repeat(80) + '\n');
}

/**
 * Main search command
 */
async function searchCommand(category, options) {
  const comparator = new PriceComparatorHttp();

  try {
    // Initialize scrapers
    await comparator.init();

    // Search
    const results = await comparator.search(category);

    // Display results
    displayResults(results, category);

  } catch (error) {
    console.error(chalk.red(`\n❌ Error: ${error.message}`));
    console.error(error.stack);
  } finally {
    await comparator.close();
  }
}

// CLI Setup
program
  .name('price-compare')
  .description('Compare prices across Indian ecommerce websites')
  .version('1.0.0');

program
  .command('search <category>')
  .description('Search for products by category (e.g., "NVMe SSD", "RTX 4090", "Intel i9")')
  .action(searchCommand);

// Parse arguments
program.parse();
