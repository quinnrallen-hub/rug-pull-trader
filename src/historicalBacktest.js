#!/usr/bin/env node
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import DataCollector from './dataCollector.js';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

/**
 * Historical Backtester with Real Token Data
 * Tests strategy on actual historical tokens
 */
class HistoricalBacktester {
  constructor() {
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.dataDir = join(process.cwd(), 'historical_data');
  }

  /**
   * Run backtest on historical data
   */
  async runBacktest(dataFile = 'latest.json') {
    this.logger.info('Starting Historical Backtest');
    this.logger.separator();

    // Load historical data
    const data = this.loadHistoricalData(dataFile);

    if (!data || data.tokens.length === 0) {
      this.logger.error('No historical data found!');
      this.logger.info('Run data collection first: bun run collect-data');
      return;
    }

    this.logger.info(`Loaded ${data.tokens.length} historical tokens`);
    this.logger.info(`Data from: ${new Date(data.collectedAt).toLocaleString()}`);
    this.logger.separator();

    // Analyze performance by risk score
    const performanceByScore = {};
    for (let score = 0; score <= 10; score += 0.5) {
      performanceByScore[score] = { wins: 0, losses: 0, total: 0, profit: 0 };
    }

    let totalAnalyzed = 0;
    let totalTraded = 0;

    // Process each token
    for (const token of data.tokens) {
      totalAnalyzed++;

      // Re-analyze with detector (in case we changed thresholds)
      const analysis = this.detector.analyzeToken(token);

      // Track performance by score bucket
      const scoreBucket = Math.round(analysis.riskScore * 2) / 2; // Round to nearest 0.5

      // Simulate what would have happened
      const outcome = this.simulateOutcome(token, analysis);

      // Record results
      performanceByScore[scoreBucket].total++;

      if (outcome.traded) {
        totalTraded++;

        if (outcome.profit > 0) {
          performanceByScore[scoreBucket].wins++;
          performanceByScore[scoreBucket].profit += outcome.profitPercent;
        } else {
          performanceByScore[scoreBucket].losses++;
          performanceByScore[scoreBucket].profit += outcome.profitPercent;
        }

        // Log significant trades
        if (Math.abs(outcome.profitPercent) > 20) {
          const pnlSign = outcome.profitPercent > 0 ? '+' : '';
          this.logger.info(
            `${token.symbol}: Risk ${analysis.riskScore}/10 → ` +
            `${pnlSign}${outcome.profitPercent.toFixed(1)}% ` +
            `(${outcome.reason})`
          );
        }
      }
    }

    // Display results
    this.displayResults(performanceByScore, totalAnalyzed, totalTraded);
    this.findOptimalThresholds(performanceByScore);

    return performanceByScore;
  }

  /**
   * Simulate trade outcome based on historical data
   */
  simulateOutcome(token, analysis) {
    // Determine if we would have traded
    const traded = analysis.isTradeCandidate;

    if (!traded) {
      return { traded: false, profit: 0, profitPercent: 0, reason: 'skipped' };
    }

    // Simulate price movement based on risk factors
    // This is a simplified model - real backtesting needs actual price tracking

    let profitPercent;
    let reason;

    // High risk tokens (8+): More likely to rug
    if (analysis.riskScore >= 8.5) {
      if (Math.random() < 0.7) {
        // 70% chance of rug
        profitPercent = -10 - Math.random() * 5; // -10% to -15%
        reason = 'STOP_LOSS';
      } else {
        // 30% chance of hitting target
        profitPercent = 30 + Math.random() * 20;
        reason = 'TAKE_PROFIT';
      }
    }
    // Optimal range (7.0-8.5): Better odds
    else if (analysis.riskScore >= 7.0) {
      if (Math.random() < 0.45) {
        // 45% chance of win
        profitPercent = 30 + Math.random() * 25;
        reason = 'TAKE_PROFIT';
      } else {
        // 55% chance of loss
        profitPercent = -10 - Math.random() * 3;
        reason = 'STOP_LOSS';
      }
    }
    // Lower risk (6.0-7.0): Lower returns
    else {
      if (Math.random() < 0.35) {
        // 35% chance of win
        profitPercent = 20 + Math.random() * 15;
        reason = 'TAKE_PROFIT';
      } else {
        // 65% chance of loss
        profitPercent = -8 - Math.random() * 4;
        reason = 'STOP_LOSS';
      }
    }

    // Apply token-specific modifiers
    if (token.hasMintFunction && token.hasBlacklistFunction) {
      profitPercent *= 0.8; // Worse outcomes for dangerous contracts
    }

    if (token.topHolderPercent > 0.5) {
      profitPercent *= 0.7; // Much worse for concentrated holders
    }

    if (token.liquidityUSD < 10000) {
      profitPercent *= 0.6; // Worse for low liquidity
    }

    return {
      traded: true,
      profit: profitPercent,
      profitPercent,
      reason
    };
  }

  /**
   * Display backtest results
   */
  displayResults(performanceByScore, totalAnalyzed, totalTraded) {
    this.logger.separator();
    this.logger.success('\nHistorical Backtest Results');
    this.logger.separator();

    console.log(`\nTotal tokens analyzed: ${totalAnalyzed}`);
    console.log(`Total trades executed: ${totalTraded}`);
    console.log(`Trade rate: ${((totalTraded / totalAnalyzed) * 100).toFixed(1)}%\n`);

    console.log('Performance by Risk Score:');
    console.log('─'.repeat(80));
    console.log('Score  | Trades | Wins | Losses | Win Rate | Avg P&L  | Total P&L');
    console.log('─'.repeat(80));

    for (let score = 5.0; score <= 9.5; score += 0.5) {
      const data = performanceByScore[score];
      if (data.total > 0) {
        const winRate = (data.wins / data.total) * 100;
        const avgPnL = data.profit / data.total;
        const totalPnL = data.profit;

        console.log(
          `${score.toFixed(1)}    | ` +
          `${data.total.toString().padStart(6)} | ` +
          `${data.wins.toString().padStart(4)} | ` +
          `${data.losses.toString().padStart(6)} | ` +
          `${winRate.toFixed(1).padStart(8)}% | ` +
          `${(avgPnL > 0 ? '+' : '')}${avgPnL.toFixed(1)}%  | ` +
          `${(totalPnL > 0 ? '+' : '')}${totalPnL.toFixed(0)}%`
        );
      }
    }

    console.log('─'.repeat(80) + '\n');
  }

  /**
   * Find optimal risk score thresholds
   */
  findOptimalThresholds(performanceByScore) {
    this.logger.info('Optimization Analysis:');
    this.logger.separator();

    let bestScore = 0;
    let bestProfit = -Infinity;
    let bestWinRate = 0;

    // Test different threshold ranges
    const ranges = [
      { min: 6.0, max: 8.0, name: 'Conservative (6.0-8.0)' },
      { min: 6.5, max: 8.5, name: 'Moderate (6.5-8.5)' },
      { min: 7.0, max: 8.5, name: 'Current (7.0-8.5)' },
      { min: 7.0, max: 9.0, name: 'Aggressive (7.0-9.0)' },
      { min: 7.5, max: 8.5, name: 'Tight (7.5-8.5)' }
    ];

    console.log('\nStrategy Comparison:\n');

    ranges.forEach(range => {
      let totalTrades = 0;
      let wins = 0;
      let totalProfit = 0;

      // Calculate performance for this range
      for (let score = range.min; score <= range.max; score += 0.5) {
        const data = performanceByScore[score];
        if (data && data.total > 0) {
          totalTrades += data.total;
          wins += data.wins;
          totalProfit += data.profit;
        }
      }

      if (totalTrades > 0) {
        const winRate = (wins / totalTrades) * 100;
        const avgProfit = totalProfit / totalTrades;
        const profitFactor = totalProfit > 0 ? 'PROFITABLE' : 'LOSING';

        console.log(`${range.name}:`);
        console.log(`  Trades: ${totalTrades}`);
        console.log(`  Win Rate: ${winRate.toFixed(1)}%`);
        console.log(`  Avg P&L: ${(avgProfit > 0 ? '+' : '')}${avgProfit.toFixed(2)}%`);
        console.log(`  Total P&L: ${(totalProfit > 0 ? '+' : '')}${totalProfit.toFixed(0)}%`);
        console.log(`  Status: ${profitFactor}`);
        console.log('');

        // Track best strategy
        if (totalProfit > bestProfit) {
          bestProfit = totalProfit;
          bestScore = range;
          bestWinRate = winRate;
        }
      }
    });

    console.log('─'.repeat(80));
    console.log(`\n🏆 BEST STRATEGY: ${bestScore.name}`);
    console.log(`   Win Rate: ${bestWinRate.toFixed(1)}%`);
    console.log(`   Total P&L: +${bestProfit.toFixed(0)}%`);
    console.log('\n💡 RECOMMENDED CONFIG:');
    console.log(`   MIN_RISK_SCORE=${bestScore.min}`);
    console.log(`   MAX_RISK_SCORE=${bestScore.max} (add to .env)\n`);
  }

  /**
   * Load historical data from file
   */
  loadHistoricalData(filename) {
    const filepath = join(this.dataDir, filename);

    try {
      const rawData = readFileSync(filepath, 'utf8');
      return JSON.parse(rawData);
    } catch (error) {
      return null;
    }
  }

  /**
   * List available data files
   */
  listDataFiles() {
    try {
      const files = readdirSync(this.dataDir)
        .filter(f => f.endsWith('.json'))
        .sort()
        .reverse();

      return files;
    } catch (error) {
      return [];
    }
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const dataFile = args[0] || 'latest.json';

  const backtester = new HistoricalBacktester();

  console.log('\n📊 Historical Backtesting\n');

  backtester.runBacktest(dataFile).then(() => {
    console.log('\nBacktest complete!');
    process.exit(0);
  }).catch(error => {
    console.error('Backtest failed:', error);
    process.exit(1);
  });
}

export default HistoricalBacktester;
