#!/usr/bin/env node
import { TokenScanner } from './scanner.js';
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import config from './config.js';
import readline from 'readline';

/**
 * Interactive Live Paper Trading
 * Full-featured bot with commands to control trading
 */
class InteractiveLiveTrader {
  constructor() {
    this.scanner = new TokenScanner();
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.isRunning = false;
    this.isPaused = false;
    this.scanInterval = 60000; // 60 seconds
    this.updateInterval = 10000; // 10 seconds
    this.statsInterval = 300000; // 5 minutes

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.setupCommands();
  }

  /**
   * Setup command listener
   */
  setupCommands() {
    this.rl.on('line', (input) => {
      this.handleCommand(input.trim().toLowerCase());
    });
  }

  /**
   * Handle user commands
   */
  async handleCommand(cmd) {
    const parts = cmd.split(' ');
    const command = parts[0];
    const args = parts.slice(1);

    switch (command) {
      case 'help':
        this.showHelp();
        break;

      case 'balance':
      case 'b':
        this.showBalance();
        break;

      case 'add':
        if (args[0]) {
          this.addMoney(parseFloat(args[0]));
        } else {
          this.logger.error('Usage: add <amount>');
        }
        break;

      case 'remove':
        if (args[0]) {
          this.removeMoney(parseFloat(args[0]));
        } else {
          this.logger.error('Usage: remove <amount>');
        }
        break;

      case 'reset':
        this.resetBalance();
        break;

      case 'stats':
      case 's':
        this.displayStats();
        break;

      case 'positions':
      case 'p':
        this.showPositions();
        break;

      case 'trades':
      case 't':
        this.showTrades();
        break;

      case 'pause':
        this.pause();
        break;

      case 'resume':
        this.resume();
        break;

      case 'scan':
        this.logger.info('Triggering manual scan...');
        await this.scanAndTrade();
        break;

      case 'quit':
      case 'exit':
      case 'q':
        await this.shutdown();
        break;

      default:
        if (cmd !== '') {
          this.logger.warn(`Unknown command: ${cmd}. Type 'help' for commands.`);
        }
    }
  }

  /**
   * Show help menu
   */
  showHelp() {
    console.log('\n' + '═'.repeat(60));
    console.log('  INTERACTIVE COMMANDS');
    console.log('═'.repeat(60));
    console.log('\n💰 Money Management:');
    console.log('  add <amount>      - Add fake money to balance');
    console.log('  remove <amount>   - Remove money from balance');
    console.log('  reset             - Reset to initial capital');
    console.log('  balance (b)       - Show current balance');
    console.log('\n📊 Information:');
    console.log('  stats (s)         - Show trading statistics');
    console.log('  positions (p)     - Show open positions');
    console.log('  trades (t)        - Show recent trades');
    console.log('\n⚙️  Control:');
    console.log('  pause             - Pause trading (keep positions)');
    console.log('  resume            - Resume trading');
    console.log('  scan              - Trigger manual scan now');
    console.log('  quit (q)          - Exit and save results');
    console.log('\n💡 Examples:');
    console.log('  add 5000          - Add $5,000 to balance');
    console.log('  remove 1000       - Remove $1,000 from balance');
    console.log('  reset             - Back to starting capital');
    console.log('═'.repeat(60) + '\n');
  }

  /**
   * Add money to balance
   */
  addMoney(amount) {
    if (isNaN(amount) || amount <= 0) {
      this.logger.error('Invalid amount. Must be positive number.');
      return;
    }

    this.trader.balance += amount;
    this.logger.success(`✓ Added $${amount.toLocaleString()} to balance`);
    this.logger.info(`New balance: $${this.trader.balance.toLocaleString()}`);

    const portfolioValue = this.trader.getPortfolioValue();
    this.logger.info(`Portfolio value: $${portfolioValue.toLocaleString()}`);
  }

  /**
   * Remove money from balance
   */
  removeMoney(amount) {
    if (isNaN(amount) || amount <= 0) {
      this.logger.error('Invalid amount. Must be positive number.');
      return;
    }

    if (amount > this.trader.balance) {
      this.logger.error(`Cannot remove $${amount.toLocaleString()} - only $${this.trader.balance.toLocaleString()} available`);
      return;
    }

    this.trader.balance -= amount;
    this.logger.success(`✓ Removed $${amount.toLocaleString()} from balance`);
    this.logger.info(`New balance: $${this.trader.balance.toLocaleString()}`);

    const portfolioValue = this.trader.getPortfolioValue();
    this.logger.info(`Portfolio value: $${portfolioValue.toLocaleString()}`);
  }

  /**
   * Reset balance to initial capital
   */
  resetBalance() {
    const oldBalance = this.trader.balance;
    this.trader.balance = this.trader.initialCapital;

    this.logger.success(`✓ Balance reset to initial capital`);
    this.logger.info(`Old: $${oldBalance.toLocaleString()} → New: $${this.trader.balance.toLocaleString()}`);
  }

  /**
   * Show current balance
   */
  showBalance() {
    const portfolioValue = this.trader.getPortfolioValue();
    const openPositionsValue = portfolioValue - this.trader.balance;

    console.log('\n' + '─'.repeat(50));
    console.log('💰 BALANCE SUMMARY');
    console.log('─'.repeat(50));
    console.log(`Cash:              $${this.trader.balance.toLocaleString()}`);
    console.log(`Open Positions:    $${openPositionsValue.toLocaleString()}`);
    console.log(`Portfolio Total:   $${portfolioValue.toLocaleString()}`);
    console.log(`Initial Capital:   $${this.trader.initialCapital.toLocaleString()}`);

    const pnl = portfolioValue - this.trader.initialCapital;
    const pnlPercent = (pnl / this.trader.initialCapital) * 100;
    const pnlColor = pnl >= 0 ? '+' : '';

    console.log(`P&L:               ${pnlColor}$${pnl.toLocaleString()} (${pnlColor}${pnlPercent.toFixed(2)}%)`);
    console.log('─'.repeat(50) + '\n');
  }

  /**
   * Show open positions
   */
  showPositions() {
    const positions = this.trader.getOpenPositions();

    console.log('\n' + '─'.repeat(70));
    console.log('📈 OPEN POSITIONS');
    console.log('─'.repeat(70));

    if (positions.length === 0) {
      console.log('No open positions');
    } else {
      positions.forEach((pos, i) => {
        const pnlSign = pos.unrealizedPnL >= 0 ? '+' : '';
        console.log(`\n${i + 1}. ${pos.symbol}`);
        console.log(`   Entry:  $${pos.entryPrice.toFixed(8)}`);
        console.log(`   Current: $${pos.currentPrice.toFixed(8)}`);
        console.log(`   Size:    $${pos.positionSizeUSD.toFixed(2)}`);
        console.log(`   P&L:     ${pnlSign}$${pos.unrealizedPnL.toFixed(2)} (${pnlSign}${pos.unrealizedPnLPercent.toFixed(2)}%)`);
        console.log(`   Stop:    $${pos.stopLoss.toFixed(8)}`);
        console.log(`   Target:  $${pos.takeProfit.toFixed(8)}`);
      });
    }

    console.log('─'.repeat(70) + '\n');
  }

  /**
   * Show recent trades
   */
  showTrades() {
    const trades = this.trader.getTradeHistory(10);

    console.log('\n' + '─'.repeat(70));
    console.log('📊 RECENT TRADES (Last 10)');
    console.log('─'.repeat(70));

    if (trades.length === 0) {
      console.log('No trades yet');
    } else {
      trades.forEach((trade, i) => {
        const time = new Date(trade.timestamp).toLocaleTimeString();

        if (trade.action === 'OPEN') {
          console.log(`\n${i + 1}. ${time} - OPENED ${trade.symbol}`);
          console.log(`   Entry: $${trade.entryPrice.toFixed(8)} | Size: $${trade.positionSizeUSD.toFixed(2)}`);
        } else {
          const pnlSign = trade.realizedPnL >= 0 ? '+' : '';
          console.log(`\n${i + 1}. ${time} - CLOSED ${trade.symbol}`);
          console.log(`   Exit: $${trade.exitPrice.toFixed(8)} | P&L: ${pnlSign}$${trade.realizedPnL.toFixed(2)} (${pnlSign}${trade.realizedPnLPercent.toFixed(2)}%)`);
          console.log(`   Reason: ${trade.exitReason} | Hold: ${trade.holdTimeHours.toFixed(2)}h`);
        }
      });
    }

    console.log('─'.repeat(70) + '\n');
  }

  /**
   * Pause trading
   */
  pause() {
    if (this.isPaused) {
      this.logger.warn('Trading is already paused');
      return;
    }

    this.isPaused = true;
    this.logger.warn('⏸️  Trading PAUSED - No new positions will be opened');
    this.logger.info('Existing positions will continue to be monitored');
    this.logger.info('Type "resume" to continue trading');
  }

  /**
   * Resume trading
   */
  resume() {
    if (!this.isPaused) {
      this.logger.warn('Trading is not paused');
      return;
    }

    this.isPaused = false;
    this.logger.success('▶️  Trading RESUMED - Will open new positions');
  }

  /**
   * Start the interactive bot
   */
  async start() {
    console.clear();
    this.logger.success('═'.repeat(60));
    this.logger.success('  INTERACTIVE LIVE PAPER TRADING');
    this.logger.success('═'.repeat(60));
    this.logger.info('');
    this.logger.info(`Network: ${config.getCurrentNetwork().name}`);
    this.logger.info(`Starting Capital: $${config.initialCapital.toLocaleString()}`);
    this.logger.info(`Current Balance: $${this.trader.balance.toLocaleString()}`);
    this.logger.info('');
    this.logger.success('Type "help" for commands or "quit" to exit');
    this.logger.separator();
    this.logger.info('');

    this.isRunning = true;

    // Start loops
    this.scanLoop();
    this.updateLoop();
    this.statsLoop();

    // Initial scan
    setTimeout(() => {
      this.logger.info('Starting initial scan...\n');
    }, 1000);
  }

  /**
   * Scanning loop
   */
  async scanLoop() {
    while (this.isRunning) {
      try {
        if (!this.isPaused) {
          await this.scanAndTrade();
        }
      } catch (error) {
        this.logger.error(`Scan error: ${error.message}`);
      }

      await this.sleep(this.scanInterval);
    }
  }

  /**
   * Position update loop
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
   * Stats display loop
   */
  async statsLoop() {
    while (this.isRunning) {
      await this.sleep(this.statsInterval);

      if (this.isRunning && this.trader.stats.totalTrades > 0) {
        this.displayStats();
      }
    }
  }

  /**
   * Scan and trade
   */
  async scanAndTrade() {
    this.logger.info('🔍 Scanning for new tokens...');

    const tokens = await this.scanner.scanNewTokens();

    if (tokens.length === 0) {
      this.logger.warn('No new tokens found in this scan');
      return;
    }

    this.logger.info(`Found ${tokens.length} tokens to analyze`);

    for (const token of tokens) {
      if (!this.isRunning) break;

      if (!this.scanner.meetsBasicCriteria(token)) {
        continue;
      }

      const detailedToken = await this.scanner.getTokenDetails(token.address);
      if (!detailedToken) continue;

      const fullToken = { ...token, ...detailedToken };
      const analysis = this.detector.analyzeToken(fullToken);

      this.logger.info(`${fullToken.symbol}: Risk ${analysis.riskScore}/10 - ${analysis.recommendation}`);

      if (analysis.isTradeCandidate && !this.isPaused) {
        await this.executeTrade(fullToken, analysis);
      }

      await this.sleep(2000);
    }
  }

  /**
   * Execute trade
   */
  async executeTrade(token, analysis) {
    const stats = this.trader.getStats();
    if (stats.cash < 100) {
      this.logger.warn('Insufficient balance for new positions');
      return;
    }

    const result = this.trader.openPosition(token, analysis);

    if (result.success) {
      this.logger.logTrade('OPEN', result.position);
    }
  }

  /**
   * Update positions
   */
  async updatePositions() {
    const positions = this.trader.getOpenPositions();
    if (positions.length === 0) return;

    for (const position of positions) {
      try {
        const tokenData = await this.scanner.getDexScreenerData(position.tokenAddress);
        if (!tokenData || !tokenData.priceUSD) continue;

        const result = this.trader.updatePosition(position.tokenAddress, tokenData.priceUSD);

        if (result.success) {
          this.logger.logTrade('CLOSE', result.position);
        }
      } catch (error) {
        this.logger.error(`Error updating ${position.symbol}: ${error.message}`);
      }

      await this.sleep(1000);
    }
  }

  /**
   * Display stats
   */
  displayStats() {
    const stats = this.trader.getStats();
    this.logger.logStats(stats);
  }

  /**
   * Shutdown
   */
  async shutdown() {
    this.logger.info('\nShutting down...');
    this.isRunning = false;

    this.displayStats();

    const results = this.trader.exportResults();
    this.logger.saveResults(results);

    this.rl.close();
    this.logger.success('Goodbye! 👋');
    process.exit(0);
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Start interactive bot
const bot = new InteractiveLiveTrader();
bot.start().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
