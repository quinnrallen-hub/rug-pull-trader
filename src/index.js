#!/usr/bin/env node
import { TokenScanner } from './scanner.js';
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import config from './config.js';

/**
 * Main Trading Bot
 */
class RugPullTrader {
  constructor() {
    this.scanner = new TokenScanner();
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.isRunning = false;
    this.scanInterval = 60000; // Scan every 60 seconds
    this.updateInterval = 10000; // Update positions every 10 seconds
  }

  /**
   * Start the trading bot
   */
  async start() {
    this.logger.info('Starting Rug Pull Trading Bot...');
    this.logger.info(`Network: ${config.getCurrentNetwork().name}`);
    this.logger.info(`Paper Trading: ${config.paperTrading ? 'ENABLED' : 'DISABLED'}`);
    this.logger.info(`Initial Capital: $${config.initialCapital}`);
    this.logger.separator();

    this.isRunning = true;

    // Start scanning loop
    this.scanLoop();

    // Start position update loop
    this.updateLoop();

    // Handle graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
  }

  /**
   * Main scanning loop
   */
  async scanLoop() {
    while (this.isRunning) {
      try {
        await this.scanAndTrade();
      } catch (error) {
        this.logger.error(`Scan error: ${error.message}`);
      }

      // Wait before next scan
      await this.sleep(this.scanInterval);
    }
  }

  /**
   * Update open positions loop
   */
  async updateLoop() {
    while (this.isRunning) {
      try {
        await this.updatePositions();
      } catch (error) {
        this.logger.error(`Update error: ${error.message}`);
      }

      await this.sleep(this.updateInterval);
    }
  }

  /**
   * Scan for tokens and execute trades
   */
  async scanAndTrade() {
    this.logger.info('Scanning for new tokens...');

    // Get new tokens
    const tokens = await this.scanner.scanNewTokens();

    if (tokens.length === 0) {
      this.logger.warn('No new tokens found');
      return;
    }

    this.logger.info(`Found ${tokens.length} tokens to analyze`);

    // Analyze each token
    for (const token of tokens) {
      // Skip if we don't meet basic criteria
      if (!this.scanner.meetsBasicCriteria(token)) {
        continue;
      }

      // Get detailed token data
      const detailedToken = await this.scanner.getTokenDetails(token.address);
      if (!detailedToken) continue;

      // Merge data
      const fullToken = { ...token, ...detailedToken };

      // Analyze for rug pull potential
      const analysis = this.detector.analyzeToken(fullToken);

      // Log analysis
      this.logger.logTokenAnalysis(fullToken, analysis);

      // Execute trade if it's a candidate
      if (analysis.isTradeCandidate) {
        await this.executeTrade(fullToken, analysis);
      }

      // Small delay between tokens
      await this.sleep(2000);
    }
  }

  /**
   * Execute a trade
   */
  async executeTrade(token, analysis) {
    // Check if we have enough balance
    const stats = this.trader.getStats();
    if (stats.cash < 100) {
      this.logger.warn('Insufficient balance to open new positions');
      return;
    }

    // Open position
    const result = this.trader.openPosition(token, analysis);

    if (result.success) {
      this.logger.logTrade('OPEN', result.position);
      this.logger.trade(
        `Opened position: ${token.symbol} @ $${token.priceUSD.toFixed(8)} | ` +
        `Size: $${result.position.positionSizeUSD.toFixed(2)} | ` +
        `Risk Score: ${analysis.riskScore}/10`
      );
    } else {
      this.logger.error(`Failed to open position: ${result.reason}`);
    }
  }

  /**
   * Update all open positions with current prices
   */
  async updatePositions() {
    const positions = this.trader.getOpenPositions();

    if (positions.length === 0) return;

    this.logger.info(`Updating ${positions.length} open positions...`);

    for (const position of positions) {
      try {
        // Fetch current price
        const tokenData = await this.scanner.getDexScreenerData(position.tokenAddress);

        if (!tokenData || !tokenData.priceUSD) {
          this.logger.warn(`Could not fetch price for ${position.symbol}`);
          continue;
        }

        // Update position
        const result = this.trader.updatePosition(position.tokenAddress, tokenData.priceUSD);

        if (result.success) {
          // Position was closed (hit SL or TP)
          this.logger.logTrade('CLOSE', result.position);
          this.logger.trade(
            `Closed position: ${position.symbol} | ` +
            `P&L: $${result.position.realizedPnL.toFixed(2)} (${result.position.realizedPnLPercent.toFixed(2)}%) | ` +
            `Reason: ${result.position.exitReason}`
          );
        } else if (result.updated) {
          // Position updated, log if significant change
          if (Math.abs(result.position.unrealizedPnLPercent) > 5) {
            const pnlColor = result.position.unrealizedPnL >= 0 ? '+' : '';
            this.logger.info(
              `${position.symbol}: $${tokenData.priceUSD.toFixed(8)} | ` +
              `P&L: ${pnlColor}$${result.position.unrealizedPnL.toFixed(2)} (${pnlColor}${result.position.unrealizedPnLPercent.toFixed(2)}%)`
            );
          }
        }
      } catch (error) {
        this.logger.error(`Error updating ${position.symbol}: ${error.message}`);
      }

      // Small delay between updates
      await this.sleep(1000);
    }
  }

  /**
   * Display current statistics
   */
  displayStats() {
    const stats = this.trader.getStats();
    this.logger.logStats(stats);
  }

  /**
   * Graceful shutdown
   */
  shutdown() {
    this.logger.info('\nShutting down...');
    this.isRunning = false;

    // Display final stats
    this.displayStats();

    // Save results
    const results = this.trader.exportResults();
    this.logger.saveResults(results);

    this.logger.success('Shutdown complete');
    process.exit(0);
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Start the bot
const bot = new RugPullTrader();
bot.start().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

// Display stats every 5 minutes
setInterval(() => {
  bot.displayStats();
}, 300000);
