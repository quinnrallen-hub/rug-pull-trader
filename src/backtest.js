#!/usr/bin/env node
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';

/**
 * Backtesting Framework - Test with historical/simulated data
 */
class Backtester {
  constructor() {
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
  }

  /**
   * Run backtest with simulated token data
   */
  async runBacktest() {
    this.logger.info('Starting Backtest...');
    this.logger.separator();

    // Generate simulated token scenarios
    const scenarios = this.generateScenarios();

    for (let i = 0; i < scenarios.length; i++) {
      const scenario = scenarios[i];

      this.logger.info(`\nScenario ${i + 1}/${scenarios.length}: ${scenario.name}`);
      this.logger.separator();

      // Analyze token
      const analysis = this.detector.analyzeToken(scenario.token);

      // Log analysis
      this.logger.logTokenAnalysis(scenario.token, analysis);

      // Open position if it's a trade candidate
      if (analysis.isTradeCandidate) {
        const openResult = this.trader.openPosition(scenario.token, analysis);

        if (openResult.success) {
          this.logger.logTrade('OPEN', openResult.position);

          // Simulate price movement
          const finalPrice = this.simulatePriceMovement(
            scenario.token.priceUSD,
            scenario.priceChangePercent
          );

          this.logger.info(`Simulating price movement: ${scenario.priceChangePercent > 0 ? '+' : ''}${scenario.priceChangePercent}%`);
          this.logger.info(`Final price: $${finalPrice.toFixed(8)}`);

          // Update position with final price
          const closeResult = this.trader.updatePosition(scenario.token.address, finalPrice);

          if (closeResult.success) {
            this.logger.logTrade('CLOSE', closeResult.position);
          }
        }
      }

      // Small delay for readability
      await this.sleep(500);
    }

    // Display final results
    this.logger.separator();
    this.logger.success('\nBacktest Complete!');
    this.logger.logStats(this.trader.getStats());

    // Display best and worst trades
    this.displayBestWorstTrades();

    // Save results
    const results = this.trader.exportResults();
    this.logger.saveResults(results, 'backtest_results.json');
  }

  /**
   * Generate simulated token scenarios
   */
  generateScenarios() {
    return [
      // Scenario 1: Classic rug pull - high risk, gets rugged
      {
        name: 'Classic Rug Pull (High Risk → Rugged)',
        token: {
          address: '0x1111111111111111111111111111111111111111',
          symbol: 'SCAM1',
          name: 'Obvious Scam Token',
          priceUSD: 0.00001234,
          liquidityUSD: 15000,
          volume24h: 50000, // High volume vs liquidity
          priceChange24h: 150, // Massive pump
          txns24h: 500,
          ageHours: 3,
          hasMintFunction: true,
          hasBlacklistFunction: true,
          topHolderPercent: 0.45,
          holderCount: 80,
          hasHolderData: true
        },
        priceChangePercent: -85 // Gets rugged
      },

      // Scenario 2: Good rug play - high risk, take profit hit
      {
        name: 'Successful Rug Play (Take Profit Hit)',
        token: {
          address: '0x2222222222222222222222222222222222222222',
          symbol: 'MOON2',
          name: 'Moon Token',
          priceUSD: 0.00005678,
          liquidityUSD: 25000,
          volume24h: 40000,
          priceChange24h: 80,
          txns24h: 250,
          ageHours: 12,
          hasMintFunction: false,
          hasBlacklistFunction: false,
          topHolderPercent: 0.25,
          holderCount: 150,
          hasHolderData: true
        },
        priceChangePercent: 35 // Hits take profit
      },

      // Scenario 3: Stop loss scenario
      {
        name: 'Stop Loss Triggered',
        token: {
          address: '0x3333333333333333333333333333333333333333',
          symbol: 'RISK3',
          name: 'Risky Token',
          priceUSD: 0.00002345,
          liquidityUSD: 8000,
          volume24h: 15000,
          priceChange24h: 45,
          txns24h: 120,
          ageHours: 6,
          hasMintFunction: true,
          topHolderPercent: 0.35,
          holderCount: 90,
          hasHolderData: true
        },
        priceChangePercent: -12 // Hits stop loss
      },

      // Scenario 4: Too risky - should skip
      {
        name: 'Too Obvious Scam (Should Skip)',
        token: {
          address: '0x4444444444444444444444444444444444444444',
          symbol: 'SCAM4',
          name: 'Super Scam',
          priceUSD: 0.00000123,
          liquidityUSD: 3000,
          volume24h: 100000, // Ridiculous volume
          priceChange24h: 500, // Absurd pump
          txns24h: 50,
          ageHours: 1,
          hasMintFunction: true,
          hasPauseFunction: true,
          hasBlacklistFunction: true,
          topHolderPercent: 0.60,
          holderCount: 30,
          hasHolderData: true
        },
        priceChangePercent: -95
      },

      // Scenario 5: Low risk - should skip
      {
        name: 'Legitimate Token (Should Skip)',
        token: {
          address: '0x5555555555555555555555555555555555555555',
          symbol: 'LEGIT',
          name: 'Legitimate Project',
          priceUSD: 0.50,
          liquidityUSD: 800000, // High liquidity
          volume24h: 200000,
          priceChange24h: 5,
          txns24h: 1000,
          ageHours: 720, // 30 days old
          hasMintFunction: false,
          topHolderPercent: 0.08,
          holderCount: 5000,
          hasHolderData: true
        },
        priceChangePercent: 8
      },

      // Scenario 6: Medium risk - good play
      {
        name: 'Medium Risk Success',
        token: {
          address: '0x6666666666666666666666666666666666666666',
          symbol: 'PLAY6',
          name: 'Playable Token',
          priceUSD: 0.00008901,
          liquidityUSD: 45000,
          volume24h: 60000,
          priceChange24h: 65,
          txns24h: 300,
          ageHours: 18,
          hasMintFunction: false,
          hasMaxTxFunction: true,
          topHolderPercent: 0.22,
          holderCount: 200,
          hasHolderData: true
        },
        priceChangePercent: 28
      },

      // Scenario 7: Early detection success
      {
        name: 'Early Detection Win',
        token: {
          address: '0x7777777777777777777777777777777777777777',
          symbol: 'EARLY',
          name: 'Early Bird Token',
          priceUSD: 0.00003456,
          liquidityUSD: 20000,
          volume24h: 30000,
          priceChange24h: 120,
          txns24h: 180,
          ageHours: 4,
          hasMintFunction: true,
          topHolderPercent: 0.30,
          holderCount: 110,
          hasHolderData: true
        },
        priceChangePercent: 45 // Big win
      },

      // Scenario 8: Slow rug
      {
        name: 'Slow Rug Pull',
        token: {
          address: '0x8888888888888888888888888888888888888888',
          symbol: 'SLOW8',
          name: 'Slow Death Token',
          priceUSD: 0.00006789,
          liquidityUSD: 35000,
          volume24h: 25000,
          priceChange24h: 30,
          txns24h: 150,
          ageHours: 24,
          hasMintFunction: false,
          topHolderPercent: 0.28,
          holderCount: 170,
          hasHolderData: true
        },
        priceChangePercent: -8 // Slow bleed, hits SL
      }
    ];
  }

  /**
   * Simulate price movement
   */
  simulatePriceMovement(startPrice, changePercent) {
    return startPrice * (1 + changePercent / 100);
  }

  /**
   * Display best and worst trades
   */
  displayBestWorstTrades() {
    const bestTrades = this.trader.getBestTrades(3);
    const worstTrades = this.trader.getWorstTrades(3);

    if (bestTrades.length > 0) {
      this.logger.info('\n🏆 Best Trades:');
      bestTrades.forEach((trade, i) => {
        this.logger.success(
          `${i + 1}. ${trade.symbol}: +$${trade.realizedPnL.toFixed(2)} (${trade.realizedPnLPercent.toFixed(2)}%)`
        );
      });
    }

    if (worstTrades.length > 0) {
      this.logger.info('\n💀 Worst Trades:');
      worstTrades.forEach((trade, i) => {
        this.logger.error(
          `${i + 1}. ${trade.symbol}: $${trade.realizedPnL.toFixed(2)} (${trade.realizedPnLPercent.toFixed(2)}%)`
        );
      });
    }
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Run backtest
const backtester = new Backtester();
backtester.runBacktest().catch(error => {
  console.error('Backtest error:', error);
  process.exit(1);
});
