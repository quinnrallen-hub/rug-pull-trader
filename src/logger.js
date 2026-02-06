import chalk from 'chalk';
import { writeFileSync, appendFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * Logger - Handles console output and file logging
 */
export class Logger {
  constructor() {
    this.logDir = join(process.cwd(), 'logs');
    this.ensureLogDir();
    this.currentLogFile = join(this.logDir, `trading_${this.getDateString()}.log`);
  }

  ensureLogDir() {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }
  }

  getDateString() {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Log to console and file
   */
  log(message, level = 'INFO') {
    const timestamp = this.getTimestamp();
    const logMessage = `[${timestamp}] [${level}] ${message}`;

    // Console output with colors
    switch (level) {
      case 'ERROR':
        console.log(chalk.red(logMessage));
        break;
      case 'WARN':
        console.log(chalk.yellow(logMessage));
        break;
      case 'SUCCESS':
        console.log(chalk.green(logMessage));
        break;
      case 'TRADE':
        console.log(chalk.cyan(logMessage));
        break;
      default:
        console.log(logMessage);
    }

    // File output
    appendFileSync(this.currentLogFile, logMessage + '\n');
  }

  info(message) {
    this.log(message, 'INFO');
  }

  error(message) {
    this.log(message, 'ERROR');
  }

  warn(message) {
    this.log(message, 'WARN');
  }

  success(message) {
    this.log(message, 'SUCCESS');
  }

  trade(message) {
    this.log(message, 'TRADE');
  }

  /**
   * Display token analysis
   */
  logTokenAnalysis(token, analysis) {
    console.log('\n' + chalk.bold.cyan('═══════════════════════════════════════════════════'));
    console.log(chalk.bold.white(`Token Analysis: ${token.symbol}`));
    console.log(chalk.bold.cyan('═══════════════════════════════════════════════════'));

    console.log(chalk.gray('Address:'), chalk.white(token.address));
    console.log(chalk.gray('Price:'), chalk.white(`$${token.priceUSD.toFixed(8)}`));
    console.log(chalk.gray('Liquidity:'), chalk.white(`$${token.liquidityUSD.toLocaleString()}`));
    console.log(chalk.gray('Volume 24h:'), chalk.white(`$${token.volume24h.toLocaleString()}`));
    console.log(chalk.gray('Age:'), chalk.white(`${token.ageHours.toFixed(1)} hours`));

    console.log('\n' + chalk.bold.yellow('Risk Analysis:'));
    console.log(chalk.gray('Overall Score:'), this.colorizeScore(analysis.riskScore));
    console.log(chalk.gray('Liquidity Risk:'), this.colorizeScore(analysis.signals.liquidityScore));
    console.log(chalk.gray('Holder Risk:'), this.colorizeScore(analysis.signals.holderScore));
    console.log(chalk.gray('Contract Risk:'), this.colorizeScore(analysis.signals.contractScore));
    console.log(chalk.gray('Trading Risk:'), this.colorizeScore(analysis.signals.tradingScore));

    console.log('\n' + chalk.bold.magenta('Recommendation:'));
    console.log(this.colorizeRecommendation(analysis.recommendation));

    if (analysis.reasoning.length > 0) {
      console.log('\n' + chalk.bold.white('Reasoning:'));
      analysis.reasoning.forEach(reason => console.log(`  ${reason}`));
    }

    console.log(chalk.bold.cyan('═══════════════════════════════════════════════════\n'));
  }

  /**
   * Display trade execution
   */
  logTrade(action, position) {
    const color = action === 'OPEN' ? chalk.green : chalk.red;
    const arrow = action === 'OPEN' ? '📈' : '📉';

    console.log('\n' + color.bold(`${arrow} ${action} POSITION ${arrow}`));
    console.log(color(`Symbol: ${position.symbol}`));
    console.log(color(`Entry: $${position.entryPrice?.toFixed(8) || 'N/A'}`));

    if (action === 'CLOSE') {
      console.log(color(`Exit: $${position.exitPrice?.toFixed(8)}`));
      const pnlColor = position.realizedPnL >= 0 ? chalk.green : chalk.red;
      console.log(pnlColor(`P&L: $${position.realizedPnL.toFixed(2)} (${position.realizedPnLPercent.toFixed(2)}%)`));
      console.log(color(`Reason: ${position.exitReason}`));
      console.log(color(`Hold Time: ${position.holdTimeHours.toFixed(2)} hours`));
    } else {
      console.log(color(`Size: $${position.positionSizeUSD.toFixed(2)}`));
      console.log(color(`Stop Loss: $${position.stopLoss?.toFixed(8)}`));
      console.log(color(`Take Profit: $${position.takeProfit?.toFixed(8)}`));
    }
    console.log();
  }

  /**
   * Display performance statistics
   */
  logStats(stats) {
    console.log('\n' + chalk.bold.blue('═══════════════════════════════════════════════════'));
    console.log(chalk.bold.white('Trading Performance Statistics'));
    console.log(chalk.bold.blue('═══════════════════════════════════════════════════'));

    console.log(chalk.gray('Portfolio Value:'), chalk.white(`$${stats.portfolioValue.toFixed(2)}`));
    console.log(chalk.gray('Cash Balance:'), chalk.white(`$${stats.cash.toFixed(2)}`));
    console.log(chalk.gray('Initial Capital:'), chalk.white(`$${stats.initialCapital.toFixed(2)}`));

    const returnColor = stats.totalReturn >= 0 ? chalk.green : chalk.red;
    console.log(chalk.gray('Total Return:'), returnColor(`$${stats.totalReturn.toFixed(2)} (${stats.totalReturnPercent.toFixed(2)}%)`));

    console.log('\n' + chalk.bold.white('Trading Stats:'));
    console.log(chalk.gray('Total Trades:'), chalk.white(stats.totalTrades));
    console.log(chalk.gray('Winning Trades:'), chalk.green(stats.winningTrades));
    console.log(chalk.gray('Losing Trades:'), chalk.red(stats.losingTrades));
    console.log(chalk.gray('Win Rate:'), chalk.white(`${stats.winRate.toFixed(2)}%`));

    console.log('\n' + chalk.bold.white('Profit Metrics:'));
    console.log(chalk.gray('Total Profit:'), chalk.green(`$${stats.totalProfit.toFixed(2)}`));
    console.log(chalk.gray('Total Loss:'), chalk.red(`$${stats.totalLoss.toFixed(2)}`));
    console.log(chalk.gray('Avg Win:'), chalk.green(`$${stats.avgWin.toFixed(2)}`));
    console.log(chalk.gray('Avg Loss:'), chalk.red(`$${stats.avgLoss.toFixed(2)}`));
    console.log(chalk.gray('Profit Factor:'), chalk.white(stats.profitFactor.toFixed(2)));
    console.log(chalk.gray('Max Drawdown:'), chalk.red(`${(stats.maxDrawdown * 100).toFixed(2)}%`));

    console.log('\n' + chalk.bold.white('Open Positions:'));
    console.log(chalk.gray('Count:'), chalk.white(stats.openPositions));

    console.log(chalk.bold.blue('═══════════════════════════════════════════════════\n'));
  }

  /**
   * Colorize risk score
   */
  colorizeScore(score) {
    if (score < 4) return chalk.green(`${score}/10 (Low)`);
    if (score < 7) return chalk.yellow(`${score}/10 (Medium)`);
    if (score < 9) return chalk.red(`${score}/10 (High)`);
    return chalk.redBright.bold(`${score}/10 (Very High)`);
  }

  /**
   * Colorize recommendation
   */
  colorizeRecommendation(recommendation) {
    if (recommendation.includes('TRADE')) return chalk.green.bold(recommendation);
    if (recommendation.includes('WATCH')) return chalk.yellow.bold(recommendation);
    return chalk.gray(recommendation);
  }

  /**
   * Log separator
   */
  separator() {
    console.log(chalk.gray('─'.repeat(55)));
  }

  /**
   * Save trading results to JSON file
   */
  saveResults(results, filename = null) {
    const resultsDir = join(this.logDir, 'results');
    if (!existsSync(resultsDir)) {
      mkdirSync(resultsDir, { recursive: true });
    }

    const file = filename || `results_${this.getDateString()}_${Date.now()}.json`;
    const filepath = join(resultsDir, file);

    writeFileSync(filepath, JSON.stringify(results, null, 2));
    this.success(`Results saved to: ${filepath}`);

    return filepath;
  }
}

export default Logger;
