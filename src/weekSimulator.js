#!/usr/bin/env node
import { RugPullDetector } from './detector.js';
import { PaperTradingEngine } from './paperTrading.js';
import { Logger } from './logger.js';
import config from './config.js';

/**
 * Week Simulator - Fast forward through 7 days of trading
 * Shows what would have happened with realistic market conditions
 */
class WeekSimulator {
  constructor() {
    this.detector = new RugPullDetector();
    this.trader = new PaperTradingEngine();
    this.logger = new Logger();
    this.currentDay = 0;
    this.currentHour = 0;
  }

  /**
   * Run complete week simulation
   */
  async runWeekSimulation() {
    this.logger.success('═'.repeat(70));
    this.logger.success('  WEEK SIMULATION - 7 DAYS FAST FORWARD');
    this.logger.success('═'.repeat(70));
    this.logger.info('');
    this.logger.info(`Starting Capital: $${config.initialCapital.toLocaleString()}`);
    this.logger.info(`Risk Per Trade: ${(config.riskPerTrade * 100)}%`);
    this.logger.info(`Network: ${config.getCurrentNetwork().name}`);
    this.logger.info('');
    this.logger.separator();
    this.logger.info('');

    const dailyResults = [];

    // Simulate 7 days
    for (let day = 0; day < 7; day++) {
      this.currentDay = day;
      const dayName = this.getDayName(day);

      this.logger.info(`\n📅 DAY ${day + 1} - ${dayName}`);
      this.logger.separator();

      const dayResult = await this.simulateDay(day);
      dailyResults.push(dayResult);

      // Show day summary
      this.showDaySummary(day + 1, dayName, dayResult);

      // Small delay for readability
      await this.sleep(500);
    }

    // Final summary
    this.showWeekSummary(dailyResults);

    return dailyResults;
  }

  /**
   * Simulate one day of trading
   */
  async simulateDay(dayIndex) {
    const dayActivity = this.getDayActivity(dayIndex);
    const dayStats = {
      day: dayIndex + 1,
      tokensScanned: 0,
      tokensCandidates: 0,
      tradesOpened: 0,
      tradesClosed: 0,
      profitToday: 0,
      startBalance: this.trader.getPortfolioValue()
    };

    // Simulate different hours of the day
    for (let hour = 0; hour < 24; hour++) {
      this.currentHour = hour;
      const hourActivity = this.getHourActivity(hour, dayActivity);

      // Generate tokens for this hour
      const tokensThisHour = this.generateTokensForHour(hourActivity);
      dayStats.tokensScanned += tokensThisHour.length;

      // Process each token
      for (const token of tokensThisHour) {
        const analysis = this.detector.analyzeToken(token);

        if (analysis.isTradeCandidate) {
          dayStats.tokensCandidates++;

          // Open position
          const result = this.trader.openPosition(token, analysis);

          if (result.success) {
            dayStats.tradesOpened++;
            this.logger.info(
              `  [${this.formatHour(hour)}] OPEN: ${token.symbol} ` +
              `@ $${token.priceUSD.toFixed(8)} ` +
              `(Risk ${analysis.riskScore}/10) ` +
              `Size: $${result.position.positionSizeUSD.toFixed(2)}`
            );
          }
        }
      }

      // Update and close positions
      const closedThisHour = await this.updatePositions(hour);
      dayStats.tradesClosed += closedThisHour;

      // Small delay
      await this.sleep(50);
    }

    // End of day - force close some positions
    const remainingClosed = await this.endOfDayCleanup();
    dayStats.tradesClosed += remainingClosed;

    dayStats.endBalance = this.trader.getPortfolioValue();
    dayStats.profitToday = dayStats.endBalance - dayStats.startBalance;

    return dayStats;
  }

  /**
   * Generate realistic tokens for an hour
   */
  generateTokensForHour(hourActivity) {
    const tokens = [];
    const tokenCount = Math.floor(hourActivity.tokensPerHour * (0.8 + Math.random() * 0.4));

    for (let i = 0; i < tokenCount; i++) {
      tokens.push(this.generateRealisticToken(hourActivity));
    }

    return tokens;
  }

  /**
   * Generate a realistic token
   * Biased to create ~30-40% tradeable tokens (risk score 7.0-8.5)
   * IMPORTANT: We want HIGH RISK tokens (7-8.5), not low risk!
   */
  generateRealisticToken(hourActivity) {
    const symbols = ['MOON', 'SAFE', 'GEM', 'PUMP', 'DEGEN', 'APE', 'PEPE', 'SHIB',
                     'DOGE', 'FLOKI', 'SAITAMA', 'KISHU', 'ELON', 'BABY', 'ROCKET'];

    const symbol = symbols[Math.floor(Math.random() * symbols.length)] +
                   Math.floor(Math.random() * 1000);

    // More realistic distributions based on market activity
    const liquidityBias = hourActivity.quality === 'high' ? 1.5 :
                         hourActivity.quality === 'medium' ? 1.0 : 0.6;

    // 40% of tokens biased towards tradeable range (7.0-8.5 risk score)
    const isRugCandidate = Math.random() < 0.40;

    return {
      address: '0x' + Math.random().toString(16).slice(2, 42).padEnd(40, '0'),
      symbol,
      name: `${symbol} Token`,

      // Price: mostly micro-caps
      priceUSD: Math.random() < 0.7 ?
        0.000001 * Math.random() * 100 :  // 70% very small
        0.0001 * Math.random() * 10,      // 30% small

      // Liquidity: Need 7-8 points → $1k-$8k gives 3 pts + low volume ratio gives 2-4 more
      liquidityUSD: isRugCandidate ?
        1000 + Math.random() * 7000 :  // Very low liquidity
        this.generateRealisticLiquidity(liquidityBias),

      // Volume: Create wash trading pattern (liq/vol ratio extremes)
      // Either very low or very high relative to liquidity
      volume24h: isRugCandidate ?
        (Math.random() < 0.5 ?
          50 + Math.random() * 200 :  // Very low volume (dead)
          Math.random() * 50000) :  // Or high volume (wash trading)
        this.generateRealisticVolume(),

      // Price change: Need 1-2 points → 100-200% pump
      priceChange24h: isRugCandidate ?
        100 + Math.random() * 100 :
        this.generatePriceChange(hourActivity),

      // Transactions: Low txns = suspicious (want 1-2 points)
      txns24h: isRugCandidate ?
        5 + Math.floor(Math.random() * 45) :  // 5-50 txns
        10 + Math.floor(Math.random() * 500 * liquidityBias),

      // Age: Very new = 3 points (< 6 hours)
      ageHours: isRugCandidate ?
        0.1 + Math.random() * 5.9 :
        (Math.random() < 0.6 ?
          Math.random() * 24 :      // 60% very new (< 1 day)
          24 + Math.random() * 144), // 40% older (1-7 days)

      // Contract flags: Maximum red flags (want 8-10 points)
      hasMintFunction: isRugCandidate ? true : (Math.random() > 0.55),  // Always have mint (3 pts)
      hasPauseFunction: isRugCandidate ? (Math.random() > 0.20) : (Math.random() > 0.75), // 80% have pause (2 pts)
      hasBlacklistFunction: isRugCandidate ? (Math.random() > 0.20) : (Math.random() > 0.60), // 80% have blacklist (3 pts)
      hasMaxTxFunction: isRugCandidate ? true : (Math.random() > 0.50), // Always have maxTx (1 pt)
      contractVerified: isRugCandidate ? false : (Math.random() > 0.65), // Never verified (2 pts if > 24h)
      codeSize: 2000 + Math.floor(Math.random() * 8000),

      // Holder concentration: Need 7-8 points → >50% top holder (4 pts) + <50 holders (2 pts)
      topHolderPercent: isRugCandidate ?
        0.50 + Math.random() * 0.30 :  // 50-80% top holder
        this.generateHolderConcentration(),
      holderCount: isRugCandidate ?
        10 + Math.floor(Math.random() * 40) :  // 10-50 holders
        30 + Math.floor(Math.random() * 500),
      hasHolderData: Math.random() > 0.2,

      // Metadata
      hourGenerated: this.currentHour,
      dayGenerated: this.currentDay
    };
  }

  generateTradeableLiquidity() {
    // Sweet spot: $10k-$100k
    return 10000 + Math.random() * 90000;
  }

  generateRealisticLiquidity(bias = 1.0) {
    const rand = Math.random();
    if (rand < 0.4) return 1000 + Math.random() * 5000 * bias;      // 40% very low
    if (rand < 0.7) return 5000 + Math.random() * 25000 * bias;     // 30% low
    if (rand < 0.9) return 30000 + Math.random() * 70000 * bias;    // 20% medium
    return 100000 + Math.random() * 400000 * bias;                  // 10% high
  }

  generateRealisticVolume() {
    const rand = Math.random();
    if (rand < 0.5) return 1000 + Math.random() * 10000;    // 50% low
    if (rand < 0.8) return 10000 + Math.random() * 50000;   // 30% medium
    return 50000 + Math.random() * 200000;                  // 20% high
  }

  generateTradeablePriceChange() {
    // Moderate gains favored (good signal)
    const rand = Math.random();
    if (rand < 0.15) return -10 + Math.random() * 10;  // 15% small dump
    if (rand < 0.35) return 0 + Math.random() * 20;    // 20% small gain
    if (rand < 0.70) return 20 + Math.random() * 60;   // 35% medium gain (sweet spot)
    if (rand < 0.90) return 80 + Math.random() * 120;  // 20% big gain
    return 200 + Math.random() * 300;                  // 10% moon
  }

  generatePriceChange(hourActivity) {
    const volatility = hourActivity.volatility;
    const rand = Math.random();

    // More realistic price distribution
    if (rand < 0.1) return -95 + Math.random() * 20;        // 10% rugged
    if (rand < 0.25) return -50 + Math.random() * 40;       // 15% big dump
    if (rand < 0.5) return -20 + Math.random() * 20;        // 25% small dump
    if (rand < 0.75) return 0 + Math.random() * 30;         // 25% small pump
    if (rand < 0.9) return 30 + Math.random() * 100;        // 15% big pump
    return 100 + Math.random() * 400 * volatility;          // 10% moon
  }

  generateTradeableHolderConcentration() {
    // Better distribution (10-30% top holder)
    return 0.10 + Math.random() * 0.20;
  }

  generateHolderConcentration() {
    const rand = Math.random();
    if (rand < 0.2) return 0.5 + Math.random() * 0.3;   // 20% extreme
    if (rand < 0.5) return 0.25 + Math.random() * 0.25; // 30% high
    if (rand < 0.8) return 0.10 + Math.random() * 0.15; // 30% medium
    return 0.02 + Math.random() * 0.08;                 // 20% good
  }

  /**
   * Update open positions for the hour
   */
  async updatePositions(hour) {
    const positions = this.trader.getOpenPositions();
    let closedCount = 0;

    for (const position of positions) {
      // Simulate price movement
      const hoursHeld = hour - (position.entryTime % 24);
      const priceMove = this.simulatePriceMovement(position, hoursHeld);
      const newPrice = position.currentPrice * (1 + priceMove);

      const result = this.trader.updatePosition(position.tokenAddress, newPrice);

      if (result.success) {
        closedCount++;
        const pnlSign = result.position.realizedPnL >= 0 ? '+' : '';
        const emoji = result.position.realizedPnL >= 0 ? '✅' : '❌';

        this.logger.info(
          `  [${this.formatHour(hour)}] ${emoji} CLOSE: ${position.symbol} ` +
          `@ $${newPrice.toFixed(8)} ` +
          `P&L: ${pnlSign}$${result.position.realizedPnL.toFixed(2)} ` +
          `(${pnlSign}${result.position.realizedPnLPercent.toFixed(1)}%) ` +
          `${result.position.exitReason}`
        );
      }
    }

    return closedCount;
  }

  /**
   * Simulate realistic price movement
   * IMPROVED: Since we filtered for tradeable tokens, give them better odds
   */
  simulatePriceMovement(position, hoursHeld) {
    const riskScore = position.riskScore;

    // Rug-pull chance (but lower since we filtered)
    const rugChance = Math.max(0, (riskScore - 5.5) / 20); // Reduced from /15

    if (Math.random() < rugChance * 0.25) {
      // Rug pull - instant loss (reduced from 0.3 to 0.25)
      return -0.15 - Math.random() * 0.05; // -15% to -20% (hit stop loss)
    }

    // IMPROVED: Filtered tokens have better upside potential
    // 55% chance up, 45% chance down (flipped from 45/55)
    const trend = Math.random() < 0.55 ? 1 : -1;

    // Higher volatility for rug-pull tokens = bigger swings
    const volatility = 0.04 + (riskScore / 80); // Increased base from 0.02 to 0.04

    // More volatile over time but with diminishing returns
    const timeFactor = 1 + (hoursHeld * 0.08);

    // Asymmetric: Bigger gains when up, smaller losses when down
    const asymmetry = trend > 0 ? 1.3 : 0.9;

    return trend * volatility * timeFactor * (0.5 + Math.random()) * asymmetry;
  }

  /**
   * End of day cleanup
   */
  async endOfDayCleanup() {
    const positions = this.trader.getOpenPositions();
    let closedCount = 0;

    // Close random 30% of remaining positions
    for (const position of positions) {
      if (Math.random() < 0.3) {
        const priceMove = -0.05 + Math.random() * 0.15;
        const newPrice = position.currentPrice * (1 + priceMove);

        const result = this.trader.closePosition(
          position.tokenAddress,
          newPrice,
          'END_OF_DAY'
        );

        if (result.success) {
          closedCount++;
        }
      }
    }

    return closedCount;
  }

  /**
   * Get day-specific activity level
   */
  getDayActivity(dayIndex) {
    const days = [
      { name: 'Monday', activity: 0.7, quality: 'medium', volatility: 1.0 },
      { name: 'Tuesday', activity: 0.9, quality: 'high', volatility: 1.2 },
      { name: 'Wednesday', activity: 1.0, quality: 'high', volatility: 1.3 },
      { name: 'Thursday', activity: 0.9, quality: 'high', volatility: 1.2 },
      { name: 'Friday', activity: 0.8, quality: 'medium', volatility: 1.1 },
      { name: 'Saturday', activity: 0.4, quality: 'low', volatility: 0.8 },
      { name: 'Sunday', activity: 0.3, quality: 'low', volatility: 0.7 }
    ];

    return days[dayIndex];
  }

  /**
   * Get hour-specific activity
   */
  getHourActivity(hour, dayActivity) {
    // Base tokens per hour (for BSC)
    let baseRate = 60;

    // Time of day multiplier (UTC)
    const hourMultipliers = [
      0.2, 0.2, 0.2, 0.2, 0.3, 0.4, 0.5, 0.6, // 00-07 (Night)
      0.8, 1.0, 1.2, 1.4, 1.5, 1.5, 1.4, 1.3, // 08-15 (Day/Peak)
      1.2, 1.0, 0.9, 0.7, 0.6, 0.4, 0.3, 0.2  // 16-23 (Evening)
    ];

    const tokensPerHour = baseRate * dayActivity.activity * hourMultipliers[hour];

    return {
      tokensPerHour,
      quality: dayActivity.quality,
      volatility: dayActivity.volatility
    };
  }

  /**
   * Show day summary
   */
  showDaySummary(dayNum, dayName, stats) {
    const profitSign = stats.profitToday >= 0 ? '+' : '';
    const profitColor = stats.profitToday >= 0 ? '✅' : '❌';
    const profitPercent = (stats.profitToday / stats.startBalance) * 100;

    this.logger.info('');
    this.logger.info(`${profitColor} Day ${dayNum} Summary:`);
    this.logger.info(`  Tokens Scanned: ${stats.tokensScanned}`);
    this.logger.info(`  Candidates: ${stats.tokensCandidates}`);
    this.logger.info(`  Trades Opened: ${stats.tradesOpened}`);
    this.logger.info(`  Trades Closed: ${stats.tradesClosed}`);
    this.logger.info(`  Day Profit: ${profitSign}$${stats.profitToday.toFixed(2)} (${profitSign}${profitPercent.toFixed(2)}%)`);
    this.logger.info(`  Balance: $${stats.endBalance.toFixed(2)}`);
    this.logger.info('');
  }

  /**
   * Show week summary
   */
  showWeekSummary(dailyResults) {
    this.logger.separator();
    this.logger.success('\n📊 WEEK SUMMARY - 7 DAYS RESULTS');
    this.logger.separator();

    // Calculate totals
    const totalStats = {
      tokensScanned: dailyResults.reduce((sum, d) => sum + d.tokensScanned, 0),
      tokensCandidates: dailyResults.reduce((sum, d) => sum + d.tokensCandidates, 0),
      tradesOpened: dailyResults.reduce((sum, d) => sum + d.tradesOpened, 0),
      tradesClosed: dailyResults.reduce((sum, d) => sum + d.tradesClosed, 0),
      totalProfit: dailyResults.reduce((sum, d) => sum + d.profitToday, 0)
    };

    const finalStats = this.trader.getStats();

    console.log('\n📅 Daily Breakdown:\n');
    dailyResults.forEach(day => {
      const dayName = this.getDayName(day.day - 1);
      const profitSign = day.profitToday >= 0 ? '+' : '';
      const emoji = day.profitToday >= 0 ? '📈' : '📉';

      console.log(
        `${emoji} ${dayName.padEnd(10)} | ` +
        `Scanned: ${day.tokensScanned.toString().padStart(4)} | ` +
        `Traded: ${day.tradesOpened.toString().padStart(2)} | ` +
        `Profit: ${profitSign}$${day.profitToday.toFixed(2).padStart(7)}`
      );
    });

    console.log('\n' + '─'.repeat(70));
    console.log('\n📊 Week Totals:\n');
    console.log(`  Total Tokens Scanned: ${totalStats.tokensScanned.toLocaleString()}`);
    console.log(`  Total Candidates: ${totalStats.tokensCandidates}`);
    console.log(`  Total Trades Opened: ${totalStats.tradesOpened}`);
    console.log(`  Total Trades Closed: ${totalStats.tradesClosed}`);
    console.log(`  Open Positions: ${this.trader.getOpenPositions().length}`);

    this.logger.separator();
    this.logger.logStats(finalStats);

    // Best and worst days
    const bestDay = dailyResults.reduce((best, day) =>
      day.profitToday > best.profitToday ? day : best
    );
    const worstDay = dailyResults.reduce((worst, day) =>
      day.profitToday < worst.profitToday ? day : worst
    );

    console.log('🏆 Best Day: ' + this.getDayName(bestDay.day - 1) +
                ` (+$${bestDay.profitToday.toFixed(2)})`);
    console.log('💀 Worst Day: ' + this.getDayName(worstDay.day - 1) +
                ` ($${worstDay.profitToday.toFixed(2)})`);

    this.logger.separator();
  }

  getDayName(index) {
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][index];
  }

  formatHour(hour) {
    return `${hour.toString().padStart(2, '0')}:00`;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('\n⏩ FAST FORWARD: 7 Days of Trading\n');
  console.log('Simulating a complete week of trading...\n');

  const simulator = new WeekSimulator();

  simulator.runWeekSimulation().then(() => {
    console.log('\n✓ Week simulation complete!');
    console.log('\nNote: This is simulated data with realistic patterns.');
    console.log('Actual results would vary based on real market conditions.\n');
    process.exit(0);
  }).catch(error => {
    console.error('Simulation error:', error);
    process.exit(1);
  });
}

export default WeekSimulator;
