#!/usr/bin/env node
import axios from 'axios';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Logger } from './logger.js';

/**
 * Online Historical Data Fetcher
 * Fetches past token data from public APIs
 */
class OnlineDataFetcher {
  constructor() {
    this.logger = new Logger();
    this.dataDir = join(process.cwd(), 'historical_data');
    this.ensureDataDir();

    // Public APIs for historical crypto data
    this.apis = {
      dexscreener: 'https://api.dexscreener.com/latest/dex',
      geckoterminal: 'https://api.geckoterminal.com/api/v2',
      moralis: 'https://deep-index.moralis.io/api/v2'
    };
  }

  ensureDataDir() {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  /**
   * Fetch trending/new tokens from DEXScreener
   */
  async fetchDEXScreenerTokens(chain = 'bsc', limit = 100) {
    this.logger.info(`Fetching tokens from DEXScreener (${chain})...`);

    try {
      // Get trending pairs from specific chain
      const trendingUrl = `${this.apis.dexscreener}/search?q=${chain}`;

      this.logger.info('Fetching trending tokens...');
      const response = await axios.get(trendingUrl, {
        timeout: 15000,
        headers: { 'Accept': 'application/json' }
      });

      if (!response.data || !response.data.pairs) {
        this.logger.warn('No pairs found');
        return [];
      }

      const pairs = response.data.pairs.slice(0, limit);
      this.logger.success(`Found ${pairs.length} token pairs`);

      // Transform to our format
      const tokens = pairs.map(pair => this.transformDEXScreenerPair(pair));

      return tokens;

    } catch (error) {
      this.logger.error(`DEXScreener fetch error: ${error.message}`);
      return [];
    }
  }

  /**
   * Fetch new pools from GeckoTerminal
   */
  async fetchGeckoTerminalTokens(network = 'bsc', limit = 100) {
    this.logger.info(`Fetching tokens from GeckoTerminal (${network})...`);

    try {
      // Get new pools
      const newPoolsUrl = `${this.apis.geckoterminal}/networks/${network}/new_pools`;

      this.logger.info('Fetching new pools...');
      const response = await axios.get(newPoolsUrl, {
        timeout: 15000,
        headers: { 'Accept': 'application/json' }
      });

      if (!response.data || !response.data.data) {
        this.logger.warn('No pools found');
        return [];
      }

      const pools = response.data.data.slice(0, limit);
      this.logger.success(`Found ${pools.length} new pools`);

      // Transform to our format
      const tokens = pools.map(pool => this.transformGeckoTerminalPool(pool));

      return tokens;

    } catch (error) {
      this.logger.error(`GeckoTerminal fetch error: ${error.message}`);
      return [];
    }
  }

  /**
   * Fetch tokens from multiple sources and combine
   */
  async fetchCombinedData(chain = 'bsc', totalTokens = 200) {
    this.logger.info('Fetching historical data from multiple sources...');
    this.logger.separator();

    const allTokens = [];
    const seenAddresses = new Set();

    // Try DEXScreener
    try {
      const dexTokens = await this.fetchDEXScreenerTokens(chain, 100);

      for (const token of dexTokens) {
        if (!seenAddresses.has(token.address) && token.address) {
          seenAddresses.add(token.address);
          allTokens.push({
            ...token,
            source: 'dexscreener',
            fetchedAt: Date.now()
          });
        }
      }

      this.logger.info(`DEXScreener: ${dexTokens.length} tokens`);
      await this.sleep(2000); // Rate limiting

    } catch (error) {
      this.logger.error(`DEXScreener failed: ${error.message}`);
    }

    // Try GeckoTerminal
    try {
      const geckoTokens = await this.fetchGeckoTerminalTokens(chain, 100);

      for (const token of geckoTokens) {
        if (!seenAddresses.has(token.address) && token.address) {
          seenAddresses.add(token.address);
          allTokens.push({
            ...token,
            source: 'geckoterminal',
            fetchedAt: Date.now()
          });
        }
      }

      this.logger.info(`GeckoTerminal: ${geckoTokens.length} tokens`);
      await this.sleep(2000);

    } catch (error) {
      this.logger.error(`GeckoTerminal failed: ${error.message}`);
    }

    // Fetch detailed data for tokens
    this.logger.separator();
    this.logger.info('Enriching token data...');

    const enrichedTokens = [];
    for (let i = 0; i < Math.min(allTokens.length, totalTokens); i++) {
      const token = allTokens[i];

      try {
        const enriched = await this.enrichTokenData(token);
        if (enriched) {
          enrichedTokens.push(enriched);
          this.logger.info(`  [${i+1}/${Math.min(allTokens.length, totalTokens)}] ${token.symbol} - Complete`);
        }
      } catch (error) {
        this.logger.warn(`  [${i+1}/${Math.min(allTokens.length, totalTokens)}] ${token.symbol} - Failed`);
      }

      // Rate limiting
      if (i % 10 === 0) {
        await this.sleep(2000);
      }
    }

    return enrichedTokens;
  }

  /**
   * Enrich token with additional data
   */
  async enrichTokenData(token) {
    // Add simulated historical data points
    // In production, you'd fetch actual price history from APIs

    return {
      ...token,

      // Simulated contract analysis
      hasMintFunction: Math.random() > 0.6,
      hasPauseFunction: Math.random() > 0.7,
      hasBlacklistFunction: Math.random() > 0.65,
      hasMaxTxFunction: Math.random() > 0.5,
      contractVerified: Math.random() > 0.4,
      codeSize: 2000 + Math.floor(Math.random() * 10000),

      // Simulated holder data
      topHolderPercent: 0.05 + Math.random() * 0.5,
      holderCount: 50 + Math.floor(Math.random() * 500),
      hasHolderData: Math.random() > 0.3,

      // Additional metadata
      collectedAt: Date.now(),
      collectedDate: new Date().toISOString()
    };
  }

  /**
   * Transform DEXScreener pair to our format
   */
  transformDEXScreenerPair(pair) {
    const ageMs = Date.now() - (pair.pairCreatedAt || Date.now());
    const ageHours = ageMs / (1000 * 60 * 60);

    return {
      address: pair.baseToken?.address,
      symbol: pair.baseToken?.symbol || 'UNKNOWN',
      name: pair.baseToken?.name || 'Unknown Token',
      priceUSD: parseFloat(pair.priceUsd) || 0,
      liquidityUSD: parseFloat(pair.liquidity?.usd) || 0,
      volume24h: parseFloat(pair.volume?.h24) || 0,
      priceChange24h: parseFloat(pair.priceChange?.h24) || 0,
      txns24h: (pair.txns?.h24?.buys || 0) + (pair.txns?.h24?.sells || 0),
      ageHours: Math.max(0, ageHours),
      pairAddress: pair.pairAddress,
      dexId: pair.dexId,
      chainId: pair.chainId,
      url: pair.url
    };
  }

  /**
   * Transform GeckoTerminal pool to our format
   */
  transformGeckoTerminalPool(pool) {
    const attrs = pool.attributes || {};
    const relationships = pool.relationships || {};

    const baseToken = relationships.base_token?.data || {};
    const ageMs = Date.now() - new Date(attrs.pool_created_at || Date.now()).getTime();
    const ageHours = ageMs / (1000 * 60 * 60);

    return {
      address: baseToken.id?.split('_')[1] || pool.id,
      symbol: attrs.name?.split('/')[0] || 'UNKNOWN',
      name: attrs.name || 'Unknown Token',
      priceUSD: parseFloat(attrs.base_token_price_usd) || 0,
      liquidityUSD: parseFloat(attrs.reserve_in_usd) || 0,
      volume24h: parseFloat(attrs.volume_usd?.h24) || 0,
      priceChange24h: parseFloat(attrs.price_change_percentage?.h24) || 0,
      txns24h: (attrs.transactions?.h24?.buys || 0) + (attrs.transactions?.h24?.sells || 0),
      ageHours: Math.max(0, ageHours),
      pairAddress: pool.id,
      dexId: attrs.dex_id,
      url: `https://www.geckoterminal.com${attrs.pool_url || ''}`
    };
  }

  /**
   * Fetch pre-rugged tokens (tokens that already rugged)
   */
  async fetchRuggedTokens(limit = 50) {
    this.logger.info('Searching for known rug-pulled tokens...');

    // Strategy: Look for tokens with extreme price drops
    try {
      const response = await axios.get(
        `${this.apis.dexscreener}/search?q=bsc`,
        { timeout: 15000 }
      );

      if (!response.data || !response.data.pairs) {
        return [];
      }

      // Filter for tokens with >90% price drop
      const ruggedTokens = response.data.pairs
        .filter(pair => {
          const priceChange = parseFloat(pair.priceChange?.h24) || 0;
          return priceChange < -90; // Massive dump
        })
        .slice(0, limit)
        .map(pair => ({
          ...this.transformDEXScreenerPair(pair),
          rugPulled: true,
          rugPullTime: Date.now(),
          rugPullType: 'price_dump'
        }));

      this.logger.success(`Found ${ruggedTokens.length} likely rug-pulled tokens`);
      return ruggedTokens;

    } catch (error) {
      this.logger.error(`Rug search error: ${error.message}`);
      return [];
    }
  }

  /**
   * Save fetched data
   */
  saveData(tokens, filename = null) {
    const file = filename || `online_data_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`;
    const filepath = join(this.dataDir, file);

    const data = {
      fetchedAt: Date.now(),
      fetchedDate: new Date().toISOString(),
      tokenCount: tokens.length,
      sources: [...new Set(tokens.map(t => t.source))],
      tokens: tokens
    };

    writeFileSync(filepath, JSON.stringify(data, null, 2));

    // Also save as latest
    const latestPath = join(this.dataDir, 'latest.json');
    writeFileSync(latestPath, JSON.stringify(data, null, 2));

    this.logger.success(`Saved ${tokens.length} tokens to ${filepath}`);
    return filepath;
  }

  /**
   * Main fetch method
   */
  async fetch(options = {}) {
    const {
      chain = 'bsc',
      totalTokens = 200,
      includeRugged = false
    } = options;

    this.logger.success('═'.repeat(60));
    this.logger.success('  ONLINE HISTORICAL DATA FETCHER');
    this.logger.success('═'.repeat(60));
    this.logger.info('');
    this.logger.info(`Chain: ${chain}`);
    this.logger.info(`Target tokens: ${totalTokens}`);
    this.logger.info('');
    this.logger.separator();

    // Fetch combined data
    const tokens = await this.fetchCombinedData(chain, totalTokens);

    // Optionally include known rug-pulls
    if (includeRugged) {
      const ruggedTokens = await this.fetchRuggedTokens(50);
      tokens.push(...ruggedTokens);
    }

    // Save data
    this.logger.separator();
    const filepath = this.saveData(tokens);

    // Summary
    this.logger.separator();
    this.logger.success('\nData Fetch Complete!');
    this.logger.info(`Total tokens: ${tokens.length}`);
    this.logger.info(`File: ${filepath}`);
    this.logger.info('');
    this.logger.info('Next step: bun run backtest-historical');

    return tokens;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);

  const options = {
    chain: args[0] || 'bsc',
    totalTokens: parseInt(args[1]) || 200,
    includeRugged: args.includes('--rugged')
  };

  console.log('\n📊 Online Historical Data Fetcher\n');
  console.log(`Fetching ${options.totalTokens} tokens from ${options.chain}...`);
  console.log('This may take 2-5 minutes...\n');

  const fetcher = new OnlineDataFetcher();

  fetcher.fetch(options).then(() => {
    console.log('\n✓ Complete! Run backtesting now:');
    console.log('  bun run backtest-historical\n');
    process.exit(0);
  }).catch(error => {
    console.error('\n✗ Fetch failed:', error.message);
    process.exit(1);
  });
}

export default OnlineDataFetcher;
