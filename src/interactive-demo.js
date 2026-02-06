#!/usr/bin/env node
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import config from './config.js';
import readline from 'readline';

/**
 * Interactive Demo with Simulated Tokens
 * Perfect for testing interactive features without waiting for real tokens
 */
class InteractiveLiveDemo {
  constructor() {
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.isRunning = false;
    this.isPaused = false;
    this.scanInterval = 15000; // 15 seconds for demo
    this.updateInterval = 5000; // 5 seconds for demo
    this.tokenCounter = 0;

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.setupCommands();
  }

  setupCommands() {
    this.rl.on('line', (input) => {
      this.handleCommand(input.trim().toLowerCase());
    });
  }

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

  showHelp() {
    console.log('\n' + '═'.repeat(60));
    console.log('  INTERACTIVE DEMO COMMANDS');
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
    console.log('  pause             - Pause trading');
    console.log('  resume            - Resume trading');
    console.log('  scan              - Trigger manual scan');
    console.log('  quit (q)          - Exit and save results');
    console.log('\n💡 Demo Mode:');
    console.log('  - Generates simulated tokens every 15 seconds');
    console.log('  - Updates positions every 5 seconds');
    console.log('  - Perfect for testing interactive features');
    console.log('═'.repeat(60) + '\n');
  }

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

  resetBalance() {
    const oldBalance = this.trader.balance;
    this.trader.balance = this.trader.initialCapital;

    this.logger.success(`✓ Balance reset to initial capital`);
    this.logger.info(`Old: $${oldBalance.toLocaleString()} → New: $${this.trader.balance.toLocaleString()}`);
  }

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
        console.log(`   Entry:   $${pos.entryPrice.toFixed(8)}`);
        console.log(`   Current: $${pos.currentPrice.toFixed(8)}`);
        console.log(`   Size:    $${pos.positionSizeUSD.toFixed(2)}`);
        console.log(`   P&L:     ${pnlSign}$${pos.unrealizedPnL.toFixed(2)} (${pnlSign}${pos.unrealizedPnLPercent.toFixed(2)}%)`);
        console.log(`   Stop:    $${pos.stopLoss.toFixed(8)}`);
        console.log(`   Target:  $${pos.takeProfit.toFixed(8)}`);
      });
    }

    console.log('─'.repeat(70) + '\n');
  }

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

  pause() {
    if (this.isPaused) {
      this.logger.warn('Trading is already paused');
      return;
    }

    this.isPaused = true;
    this.logger.warn('⏸️  Trading PAUSED - No new positions will be opened');
    this.logger.info('Type "resume" to continue trading');
  }

  resume() {
    if (!this.isPaused) {
      this.logger.warn('Trading is not paused');
      return;
    }

    this.isPaused = false;
    this.logger.success('▶️  Trading RESUMED - Will open new positions');
  }

  async start() {
    console.clear();
    this.logger.success('═'.repeat(60));
    this.logger.success('  INTERACTIVE DEMO MODE (Simulated Tokens)');
    this.logger.success('═'.repeat(60));
    this.logger.info('');
    this.logger.info(`Starting Capital: $${config.initialCapital.toLocaleString()}`);
    this.logger.info(`Current Balance: $${this.trader.balance.toLocaleString()}`);
    this.logger.info('');
    this.logger.info('⚡ Demo generates tokens every 15 seconds');
    this.logger.info('💡 Try: add 5000, balance, stats, positions, pause, quit');
    this.logger.info('');
    this.logger.success('Type "help" for all commands');
    this.logger.separator();
    this.logger.info('');

    this.isRunning = true;

    // Start loops
    this.scanLoop();
    this.updateLoop();

    // Initial message
    setTimeout(() => {
      this.logger.info('Demo is running! Type commands anytime...\n');
    }, 1000);
  }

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

  async scanAndTrade() {
    this.logger.info('🔍 Generating simulated tokens...');

    // Generate 1-3 tokens
    const count = 1 + Math.floor(Math.random() * 3);

    for (let i = 0; i < count; i++) {
      const token = this.generateSimulatedToken();
      const analysis = this.detector.analyzeToken(token);

      this.logger.info(`${token.symbol}: Risk ${analysis.riskScore}/10 - ${analysis.recommendation}`);

      if (analysis.isTradeCandidate && !this.isPaused) {
        await this.executeTrade(token, analysis);
      }

      await this.sleep(1000);
    }
  }

  generateSimulatedToken() {
    this.tokenCounter++;

    const symbols = ['MOON', 'SAFE', 'GEM', 'PUMP', 'PLAY', 'DEGEN', 'APE', 'CHAD'];
    const symbol = symbols[Math.floor(Math.random() * symbols.length)] + this.tokenCounter;

    // Bias toward tradeable risk scores (7-8)
    const rand = Math.random();
    let riskBias;
    if (rand < 0.5) {
      // 50% chance: good trade candidates (7-8)
      riskBias = 7 + Math.random() * 1.5;
    } else if (rand < 0.75) {
      // 25% chance: too safe (4-6)
      riskBias = 4 + Math.random() * 2;
    } else {
      // 25% chance: too risky (8.5-10)
      riskBias = 8.5 + Math.random() * 1.5;
    }

    // Create token data that will result in desired risk score
    const price = 0.00001 + Math.random() * 0.0001;
    const liquidityUSD = 5000 + Math.random() * 100000;
    const volume24h = 10000 + Math.random() * 50000;

    return {
      address: '0x' + Math.random().toString(16).slice(2, 42).padEnd(40, '0'),
      symbol,
      name: `${symbol} Token`,
      priceUSD: price,
      liquidityUSD,
      volume24h,
      priceChange24h: -50 + Math.random() * 200,
      txns24h: 50 + Math.floor(Math.random() * 500),
      ageHours: 1 + Math.random() * 48,
      hasMintFunction: Math.random() > 0.5,
      hasPauseFunction: Math.random() > 0.7,
      hasBlacklistFunction: Math.random() > 0.6,
      hasMaxTxFunction: Math.random() > 0.5,
      topHolderPercent: 0.05 + Math.random() * 0.5,
      holderCount: 50 + Math.floor(Math.random() * 500),
      hasHolderData: true,
      contractVerified: Math.random() > 0.5,
      codeSize: 2000 + Math.floor(Math.random() * 10000)
    };
  }

  async executeTrade(token, analysis) {
    const stats = this.trader.getStats();
    if (stats.cash < 100) {
      this.logger.warn('Insufficient balance for new positions (type "add 5000" to add money)');
      return;
    }

    const result = this.trader.openPosition(token, analysis);

    if (result.success) {
      this.logger.logTrade('OPEN', result.position);
      this.logger.info('💡 Try: positions, balance, stats\n');
    }
  }

  async updatePositions() {
    const positions = this.trader.getOpenPositions();
    if (positions.length === 0) return;

    for (const position of positions) {
      try {
        // Simulate price movement
        const changePercent = -0.15 + Math.random() * 0.50; // -15% to +35%
        const newPrice = position.currentPrice * (1 + changePercent);

        const result = this.trader.updatePosition(position.tokenAddress, newPrice);

        if (result.success) {
          this.logger.logTrade('CLOSE', result.position);
          this.logger.info('💡 Check your stats: type "stats" or "balance"\n');
        } else if (result.updated && Math.abs(result.position.unrealizedPnLPercent) > 5) {
          const pnlSign = result.position.unrealizedPnL >= 0 ? '+' : '';
          this.logger.info(
            `${position.symbol}: $${newPrice.toFixed(8)} | ` +
            `P&L: ${pnlSign}$${result.position.unrealizedPnL.toFixed(2)} (${pnlSign}${result.position.unrealizedPnLPercent.toFixed(2)}%)`
          );
        }
      } catch (error) {
        this.logger.error(`Error updating ${position.symbol}: ${error.message}`);
      }

      await this.sleep(500);
    }
  }

  displayStats() {
    const stats = this.trader.getStats();
    this.logger.logStats(stats);
  }

  async shutdown() {
    this.logger.info('\nShutting down demo...');
    this.isRunning = false;

    this.displayStats();

    const results = this.trader.exportResults();
    this.logger.saveResults(results, 'demo_results.json');

    this.rl.close();
    this.logger.success('\n💡 Tip: Run "bun run live" for real blockchain data');
    this.logger.success('Goodbye! 👋');
    process.exit(0);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Start demo
const demo = new InteractiveLiveDemo();
demo.start().catch(error => {
  console.error('Demo error:', error);
  process.exit(1);
});
