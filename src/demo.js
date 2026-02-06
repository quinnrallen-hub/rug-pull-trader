#!/usr/bin/env node
import { TokenScanner } from './scanner.js';
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import config from './config.js';

/**
 * Live Paper Trading Demo
 * Connects to real blockchain data and trades with virtual money
 */
class LivePaperTradingDemo {
  constructor() {
    this.scanner = new TokenScanner();
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.isRunning = false;
  }

  async start() {
    this.logger.success('═══════════════════════════════════════════════════');
    this.logger.success('  LIVE PAPER TRADING - DEMO MODE');
    this.logger.success('═══════════════════════════════════════════════════');
    this.logger.info('');
    this.logger.info(`Network: ${config.getCurrentNetwork().name}`);
    this.logger.info(`Starting Capital: $${config.initialCapital.toLocaleString()}`);
    this.logger.info(`Risk Per Trade: ${(config.riskPerTrade * 100)}%`);
    this.logger.info(`Stop Loss: ${(config.stopLossPercent * 100)}%`);
    this.logger.info(`Take Profit: ${(config.takeProfitPercent * 100)}%`);
    this.logger.info('');
    this.logger.separator();
    this.logger.info('');

    // Test connection first
    await this.testConnection();

    this.logger.info('Starting live scan in 5 seconds...');
    this.logger.info('Press CTRL+C to stop and view results');
    this.logger.info('');

    await this.sleep(5000);

    this.isRunning = true;

    // Run one scan cycle
    await this.scanCycle();

    // Show results
    this.displayResults();

    process.exit(0);
  }

  /**
   * Test connection to APIs
   */
  async testConnection() {
    this.logger.info('Testing API connections...');

    try {
      // Test DEXScreener API
      this.logger.info('→ Testing DEXScreener API...');
      const tokens = await this.scanner.scanNewTokens();

      if (tokens && tokens.length > 0) {
        this.logger.success(`✓ DEXScreener: Connected (found ${tokens.length} tokens)`);
      } else {
        this.logger.warn('⚠ DEXScreener: Connected but no tokens found');
      }

      // Test RPC connection
      this.logger.info('→ Testing blockchain RPC...');
      const blockNumber = await this.scanner.provider.getBlockNumber();
      this.logger.success(`✓ RPC: Connected (block #${blockNumber})`);

      this.logger.info('');
    } catch (error) {
      this.logger.error(`✗ Connection failed: ${error.message}`);
      this.logger.error('');
      this.logger.error('Troubleshooting:');
      this.logger.error('1. Check your internet connection');
      this.logger.error('2. Verify RPC_URL in .env file');
      this.logger.error('3. Try a different RPC provider');
      this.logger.info('');
      process.exit(1);
    }
  }

  /**
   * Run one complete scan cycle
   */
  async scanCycle() {
    this.logger.info('🔍 Scanning for new tokens...');
    this.logger.info('');

    try {
      // Get tokens from DEXScreener
      const tokens = await this.scanner.scanNewTokens();

      if (!tokens || tokens.length === 0) {
        this.logger.warn('No new tokens found in this scan.');
        this.logger.info('');
        this.logger.info('This is normal! New tokens are rare. In production:');
        this.logger.info('- Bot scans every 60 seconds');
        this.logger.info('- May go hours between finding suitable tokens');
        this.logger.info('- Only trades tokens meeting strict criteria');
        this.logger.info('');
        return;
      }

      this.logger.success(`Found ${tokens.length} tokens to analyze!`);
      this.logger.info('');

      let analyzed = 0;
      let tradeCandidates = 0;

      // Analyze first 10 tokens (demo limit)
      const tokensToAnalyze = tokens.slice(0, 10);

      for (const token of tokensToAnalyze) {
        analyzed++;

        this.logger.info(`[${analyzed}/${tokensToAnalyze.length}] Analyzing ${token.symbol}...`);

        // Check basic criteria
        if (!this.scanner.meetsBasicCriteria(token)) {
          this.logger.warn(`  ✗ Skipped (doesn't meet basic criteria)`);
          this.logger.info('');
          continue;
        }

        // Get detailed data
        const detailedToken = await this.scanner.getTokenDetails(token.address);

        if (!detailedToken) {
          this.logger.warn(`  ✗ Skipped (could not fetch details)`);
          this.logger.info('');
          continue;
        }

        // Merge token data
        const fullToken = { ...token, ...detailedToken };

        // Analyze for rug-pull potential
        const analysis = this.detector.analyzeToken(fullToken);

        // Display analysis
        this.displayQuickAnalysis(fullToken, analysis);

        // Attempt to trade
        if (analysis.isTradeCandidate) {
          tradeCandidates++;
          await this.simulateTrade(fullToken, analysis);
        }

        this.logger.info('');

        // Small delay between tokens
        await this.sleep(2000);
      }

      this.logger.separator();
      this.logger.info('');
      this.logger.info(`Scan complete: ${analyzed} tokens analyzed, ${tradeCandidates} trade candidates`);
      this.logger.info('');

    } catch (error) {
      this.logger.error(`Scan error: ${error.message}`);
    }
  }

  /**
   * Display quick analysis summary
   */
  displayQuickAnalysis(token, analysis) {
    const scoreColor = analysis.riskScore >= 7 ? '🔴' : analysis.riskScore >= 4 ? '🟡' : '🟢';

    this.logger.info(`  ${scoreColor} Risk Score: ${analysis.riskScore}/10`);
    this.logger.info(`  💰 Price: $${token.priceUSD.toFixed(8)}`);
    this.logger.info(`  💧 Liquidity: $${token.liquidityUSD.toLocaleString()}`);
    this.logger.info(`  📊 Volume 24h: $${token.volume24h.toLocaleString()}`);
    this.logger.info(`  ⏰ Age: ${token.ageHours.toFixed(1)} hours`);

    if (analysis.isTradeCandidate) {
      this.logger.success(`  ✓ TRADE CANDIDATE - ${analysis.recommendation}`);
    } else {
      this.logger.warn(`  ✗ ${analysis.recommendation}`);
    }
  }

  /**
   * Simulate a trade with price movement
   */
  async simulateTrade(token, analysis) {
    this.logger.info('');
    this.logger.trade('  📈 Opening position...');

    // Open position
    const openResult = this.trader.openPosition(token, analysis);

    if (!openResult.success) {
      this.logger.error(`  ✗ Failed: ${openResult.reason}`);
      return;
    }

    const position = openResult.position;
    this.logger.success(`  ✓ Position opened!`);
    this.logger.info(`     Entry: $${position.entryPrice.toFixed(8)}`);
    this.logger.info(`     Size: $${position.positionSizeUSD.toFixed(2)}`);
    this.logger.info(`     Stop Loss: $${position.stopLoss.toFixed(8)}`);
    this.logger.info(`     Take Profit: $${position.takeProfit.toFixed(8)}`);

    // Simulate some price movement (demo only)
    this.logger.info('');
    this.logger.info('  ⏳ Simulating market movement...');

    // Random outcome based on risk score
    const rand = Math.random();
    const rugChance = (analysis.riskScore - 5) / 10; // Higher risk = higher rug chance

    let finalPrice;
    let reason;

    if (rand < rugChance * 0.4) {
      // Hit stop loss (rug pull or dump)
      const stopLossMove = -0.12 - (Math.random() * 0.05); // -12% to -17%
      finalPrice = token.priceUSD * (1 + stopLossMove);
      reason = 'STOP_LOSS';
      this.logger.warn(`  ⚠️ Price dropped ${(stopLossMove * 100).toFixed(1)}%`);
    } else if (rand < rugChance * 0.4 + 0.4) {
      // Hit take profit (successful play)
      const takeProfitMove = 0.30 + (Math.random() * 0.20); // +30% to +50%
      finalPrice = token.priceUSD * (1 + takeProfitMove);
      reason = 'TAKE_PROFIT';
      this.logger.success(`  🚀 Price pumped +${(takeProfitMove * 100).toFixed(1)}%`);
    } else {
      // Small move, manual close
      const smallMove = -0.05 + (Math.random() * 0.15); // -5% to +10%
      finalPrice = token.priceUSD * (1 + smallMove);
      reason = 'MANUAL';
      this.logger.info(`  ↔️ Price moved ${smallMove >= 0 ? '+' : ''}${(smallMove * 100).toFixed(1)}%`);
    }

    await this.sleep(1000);

    // Close position
    const closeResult = this.trader.closePosition(token.address, finalPrice, reason);

    if (closeResult.success) {
      const pnl = closeResult.position.realizedPnL;
      const pnlPercent = closeResult.position.realizedPnLPercent;
      const pnlColor = pnl >= 0 ? 'success' : 'error';

      this.logger[pnlColor]('  📉 Position closed!');
      this.logger[pnlColor](`     P&L: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnlPercent >= 0 ? '+' : ''}${pnlPercent.toFixed(2)}%)`);
      this.logger.info(`     Reason: ${reason}`);
    }
  }

  /**
   * Display final results
   */
  displayResults() {
    this.logger.separator();
    this.logger.info('');
    this.logger.success('LIVE PAPER TRADING DEMO COMPLETE');
    this.logger.info('');

    // Get stats
    const stats = this.trader.getStats();
    this.logger.logStats(stats);

    // Show trades
    const trades = this.trader.getTradeHistory(10);
    if (trades.length > 0) {
      this.logger.info('Recent Trades:');
      trades.forEach(trade => {
        if (trade.action === 'CLOSE') {
          const pnlColor = trade.realizedPnL >= 0 ? 'green' : 'red';
          const pnlSign = trade.realizedPnL >= 0 ? '+' : '';
          this.logger.info(
            `  ${trade.symbol}: ${pnlSign}$${trade.realizedPnL.toFixed(2)} ` +
            `(${pnlSign}${trade.realizedPnLPercent.toFixed(2)}%) - ${trade.exitReason}`
          );
        }
      });
      this.logger.info('');
    }

    this.logger.separator();
    this.logger.info('');
    this.logger.info('Next Steps:');
    this.logger.info('1. Run full bot: bun run src/index.js');
    this.logger.info('2. Check logs in: logs/');
    this.logger.info('3. Adjust settings in: .env');
    this.logger.info('');
    this.logger.success('Happy paper trading! 🎲');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Run demo
const demo = new LivePaperTradingDemo();
demo.start().catch(error => {
  console.error('Demo error:', error);
  process.exit(1);
});
