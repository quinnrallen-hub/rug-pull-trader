#!/usr/bin/env node
import { TokenScanner } from './scanner.js';
import { RugPullDetector } from './detector.js';
import { Logger } from './logger.js';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * Historical Data Collector
 * Scans and saves token data for later analysis
 */
class DataCollector {
  constructor() {
    this.scanner = new TokenScanner();
    this.detector = new RugPullDetector();
    this.logger = new Logger();
    this.dataDir = join(process.cwd(), 'historical_data');
    this.isRunning = false;
    this.collectedTokens = [];

    this.ensureDataDir();
  }

  ensureDataDir() {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  /**
   * Collect historical data for analysis
   */
  async collect(duration = 3600000) { // Default 1 hour
    this.logger.info('Starting Historical Data Collection');
    this.logger.info(`Duration: ${duration / 60000} minutes`);
    this.logger.separator();

    this.isRunning = true;
    const startTime = Date.now();
    const endTime = startTime + duration;

    let scanCount = 0;
    let tokensFound = 0;

    while (this.isRunning && Date.now() < endTime) {
      try {
        scanCount++;
        const remaining = Math.floor((endTime - Date.now()) / 60000);

        this.logger.info(`\nScan #${scanCount} (${remaining} min remaining)`);

        // Scan for tokens
        const tokens = await this.scanner.scanNewTokens();

        if (tokens.length === 0) {
          this.logger.warn('No tokens found in this scan');
        } else {
          this.logger.info(`Found ${tokens.length} tokens`);

          // Collect detailed data for each token
          for (const token of tokens.slice(0, 20)) { // Limit to 20 per scan
            const detailed = await this.collectTokenData(token);
            if (detailed) {
              this.collectedTokens.push(detailed);
              tokensFound++;
            }
            await this.sleep(1000); // Rate limiting
          }
        }

        // Save progress
        if (scanCount % 5 === 0) {
          this.saveData();
          this.logger.success(`Progress saved: ${tokensFound} tokens collected`);
        }

        // Wait before next scan
        await this.sleep(60000); // 60 seconds

      } catch (error) {
        this.logger.error(`Collection error: ${error.message}`);
      }
    }

    // Final save
    this.saveData();

    this.logger.separator();
    this.logger.success('\nData Collection Complete!');
    this.logger.info(`Total scans: ${scanCount}`);
    this.logger.info(`Tokens collected: ${tokensFound}`);
    this.logger.info(`Data saved to: ${this.dataDir}/`);

    return this.collectedTokens;
  }

  /**
   * Collect detailed data for a token
   */
  async collectTokenData(token) {
    try {
      // Get detailed data
      const detailed = await this.scanner.getTokenDetails(token.address);
      if (!detailed) return null;

      // Merge data
      const fullToken = { ...token, ...detailed };

      // Analyze risk
      const analysis = this.detector.analyzeToken(fullToken);

      // Store complete dataset
      const dataPoint = {
        // Token info
        address: fullToken.address,
        symbol: fullToken.symbol,
        name: fullToken.name,

        // Price & liquidity
        priceUSD: fullToken.priceUSD,
        liquidityUSD: fullToken.liquidityUSD,
        volume24h: fullToken.volume24h,
        priceChange24h: fullToken.priceChange24h,

        // Trading activity
        txns24h: fullToken.txns24h,
        ageHours: fullToken.ageHours,

        // Contract analysis
        hasMintFunction: fullToken.hasMintFunction,
        hasPauseFunction: fullToken.hasPauseFunction,
        hasBlacklistFunction: fullToken.hasBlacklistFunction,
        hasMaxTxFunction: fullToken.hasMaxTxFunction,
        contractVerified: fullToken.contractVerified,
        codeSize: fullToken.codeSize,

        // Holder data
        topHolderPercent: fullToken.topHolderPercent,
        holderCount: fullToken.holderCount,
        hasHolderData: fullToken.hasHolderData,

        // Risk analysis
        riskScore: analysis.riskScore,
        signals: analysis.signals,
        isTradeCandidate: analysis.isTradeCandidate,
        recommendation: analysis.recommendation,

        // Metadata
        collectedAt: Date.now(),
        collectedDate: new Date().toISOString(),

        // Future price tracking (to be filled in later)
        priceAfter1h: null,
        priceAfter4h: null,
        priceAfter24h: null,
        maxPriceReached: null,
        minPriceReached: null,
        rugPulled: null,
        rugPullTime: null
      };

      this.logger.info(`  Collected: ${fullToken.symbol} (Risk: ${analysis.riskScore}/10)`);

      return dataPoint;

    } catch (error) {
      this.logger.error(`  Error collecting ${token.symbol}: ${error.message}`);
      return null;
    }
  }

  /**
   * Save collected data to file
   */
  saveData() {
    const timestamp = Date.now();
    const filename = `tokens_${new Date().toISOString().split('T')[0]}_${timestamp}.json`;
    const filepath = join(this.dataDir, filename);

    const data = {
      collectedAt: timestamp,
      collectedDate: new Date().toISOString(),
      tokenCount: this.collectedTokens.length,
      tokens: this.collectedTokens
    };

    writeFileSync(filepath, JSON.stringify(data, null, 2));

    // Also save as "latest"
    const latestPath = join(this.dataDir, 'latest.json');
    writeFileSync(latestPath, JSON.stringify(data, null, 2));
  }

  /**
   * Load historical data
   */
  static loadData(filename = 'latest.json') {
    const dataDir = join(process.cwd(), 'historical_data');
    const filepath = join(dataDir, filename);

    if (!existsSync(filepath)) {
      return null;
    }

    const rawData = readFileSync(filepath, 'utf8');
    return JSON.parse(rawData);
  }

  /**
   * Stop collection
   */
  stop() {
    this.isRunning = false;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const duration = args[0] ? parseInt(args[0]) * 60000 : 3600000; // Default 60 minutes

  const collector = new DataCollector();

  console.log('\n📊 Historical Data Collector');
  console.log(`Duration: ${duration / 60000} minutes\n`);
  console.log('Press CTRL+C to stop early\n');

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\nStopping collection...');
    collector.stop();
    collector.saveData();
    console.log('Data saved!');
    process.exit(0);
  });

  collector.collect(duration).then(() => {
    console.log('\nCollection complete!');
    process.exit(0);
  }).catch(error => {
    console.error('Collection failed:', error);
    process.exit(1);
  });
}

export default DataCollector;
