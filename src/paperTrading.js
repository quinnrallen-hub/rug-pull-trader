import config from './config.js';

/**
 * Paper Trading Engine - Simulates trades without real money
 */
export class PaperTradingEngine {
  constructor(initialCapital = config.initialCapital) {
    this.initialCapital = initialCapital;
    this.balance = initialCapital;
    this.positions = new Map(); // tokenAddress -> position data
    this.trades = []; // Historical trade log
    this.closedTrades = [];
    this.stats = {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      totalProfit: 0,
      totalLoss: 0,
      maxDrawdown: 0,
      peakBalance: initialCapital
    };
  }

  /**
   * Open a new position
   */
  openPosition(tokenData, analysis) {
    const { address, symbol, priceUSD } = tokenData;
    const { riskScore } = analysis;

    // Check if we already have a position
    if (this.positions.has(address)) {
      return {
        success: false,
        reason: 'Position already exists for this token'
      };
    }

    // Calculate position size
    const positionSizeUSD = this.calculatePositionSize(riskScore);

    if (positionSizeUSD > this.balance) {
      return {
        success: false,
        reason: 'Insufficient balance'
      };
    }

    // Calculate exit levels
    const exitLevels = this.calculateExitLevels(priceUSD, riskScore);

    const position = {
      tokenAddress: address,
      symbol,
      entryPrice: priceUSD,
      entryTime: Date.now(),
      positionSizeUSD,
      quantity: positionSizeUSD / priceUSD,
      riskScore,
      stopLoss: exitLevels.stopLoss,
      takeProfit: exitLevels.takeProfit,
      status: 'open',
      currentPrice: priceUSD,
      unrealizedPnL: 0,
      unrealizedPnLPercent: 0
    };

    // Deduct from balance
    this.balance -= positionSizeUSD;

    // Add to positions
    this.positions.set(address, position);

    // Log trade
    this.trades.push({
      action: 'OPEN',
      timestamp: Date.now(),
      ...position
    });

    this.stats.totalTrades++;

    return {
      success: true,
      position
    };
  }

  /**
   * Update position with new price data
   */
  updatePosition(tokenAddress, newPrice) {
    const position = this.positions.get(tokenAddress);
    if (!position) return null;

    position.currentPrice = newPrice;
    position.unrealizedPnL = (newPrice - position.entryPrice) * position.quantity;
    position.unrealizedPnLPercent = ((newPrice - position.entryPrice) / position.entryPrice) * 100;

    // Check if stop loss or take profit hit
    if (newPrice <= position.stopLoss) {
      return this.closePosition(tokenAddress, newPrice, 'STOP_LOSS');
    }

    if (newPrice >= position.takeProfit) {
      return this.closePosition(tokenAddress, newPrice, 'TAKE_PROFIT');
    }

    return {
      updated: true,
      position
    };
  }

  /**
   * Close a position
   */
  closePosition(tokenAddress, exitPrice, reason = 'MANUAL') {
    const position = this.positions.get(tokenAddress);
    if (!position) {
      return {
        success: false,
        reason: 'Position not found'
      };
    }

    // Calculate final P&L
    const exitValue = position.quantity * exitPrice;
    const realizedPnL = exitValue - position.positionSizeUSD;
    const realizedPnLPercent = (realizedPnL / position.positionSizeUSD) * 100;
    const holdTime = Date.now() - position.entryTime;

    // Add exit value back to balance
    this.balance += exitValue;

    // Update stats
    if (realizedPnL > 0) {
      this.stats.winningTrades++;
      this.stats.totalProfit += realizedPnL;
    } else {
      this.stats.losingTrades++;
      this.stats.totalLoss += Math.abs(realizedPnL);
    }

    // Track peak and drawdown
    if (this.balance > this.stats.peakBalance) {
      this.stats.peakBalance = this.balance;
    }
    const currentDrawdown = (this.stats.peakBalance - this.balance) / this.stats.peakBalance;
    if (currentDrawdown > this.stats.maxDrawdown) {
      this.stats.maxDrawdown = currentDrawdown;
    }

    const closedPosition = {
      ...position,
      exitPrice,
      exitTime: Date.now(),
      exitReason: reason,
      realizedPnL,
      realizedPnLPercent,
      holdTimeMs: holdTime,
      holdTimeHours: holdTime / (1000 * 60 * 60),
      status: 'closed'
    };

    // Log trade
    this.trades.push({
      action: 'CLOSE',
      timestamp: Date.now(),
      ...closedPosition
    });

    this.closedTrades.push(closedPosition);

    // Remove from open positions
    this.positions.delete(tokenAddress);

    return {
      success: true,
      position: closedPosition
    };
  }

  /**
   * Calculate position size based on risk
   */
  calculatePositionSize(riskScore) {
    const baseSize = this.balance * config.riskPerTrade;
    const riskMultiplier = Math.max(0.3, 1 - (riskScore / 20));
    const positionSize = baseSize * riskMultiplier;
    return Math.min(positionSize, config.maxPositionSize);
  }

  /**
   * Calculate stop loss and take profit levels
   */
  calculateExitLevels(entryPrice, riskScore) {
    const stopMultiplier = 1 + (riskScore / 50);
    const stopLoss = entryPrice * (1 - config.stopLossPercent * stopMultiplier);

    const profitMultiplier = 1 + (riskScore / 30);
    const takeProfit = entryPrice * (1 + config.takeProfitPercent * profitMultiplier);

    return {
      stopLoss: Math.round(stopLoss * 1e8) / 1e8,
      takeProfit: Math.round(takeProfit * 1e8) / 1e8,
      riskRewardRatio: ((takeProfit - entryPrice) / (entryPrice - stopLoss))
    };
  }

  /**
   * Get current portfolio value
   */
  getPortfolioValue() {
    let positionsValue = 0;

    for (const position of this.positions.values()) {
      positionsValue += position.quantity * position.currentPrice;
    }

    return this.balance + positionsValue;
  }

  /**
   * Get performance statistics
   */
  getStats() {
    const portfolioValue = this.getPortfolioValue();
    const totalReturn = portfolioValue - this.initialCapital;
    const totalReturnPercent = (totalReturn / this.initialCapital) * 100;

    const winRate = this.stats.totalTrades > 0
      ? (this.stats.winningTrades / this.stats.totalTrades) * 100
      : 0;

    const avgWin = this.stats.winningTrades > 0
      ? this.stats.totalProfit / this.stats.winningTrades
      : 0;

    const avgLoss = this.stats.losingTrades > 0
      ? this.stats.totalLoss / this.stats.losingTrades
      : 0;

    const profitFactor = this.stats.totalLoss > 0
      ? this.stats.totalProfit / this.stats.totalLoss
      : this.stats.totalProfit > 0 ? Infinity : 0;

    return {
      ...this.stats,
      portfolioValue,
      cash: this.balance,
      initialCapital: this.initialCapital,
      totalReturn,
      totalReturnPercent,
      winRate,
      avgWin,
      avgLoss,
      profitFactor,
      openPositions: this.positions.size,
      closedPositions: this.closedTrades.length
    };
  }

  /**
   * Get open positions
   */
  getOpenPositions() {
    return Array.from(this.positions.values());
  }

  /**
   * Get trade history
   */
  getTradeHistory(limit = 50) {
    return this.trades.slice(-limit).reverse();
  }

  /**
   * Get closed trades sorted by profit
   */
  getBestTrades(limit = 10) {
    return [...this.closedTrades]
      .sort((a, b) => b.realizedPnL - a.realizedPnL)
      .slice(0, limit);
  }

  /**
   * Get worst trades
   */
  getWorstTrades(limit = 10) {
    return [...this.closedTrades]
      .sort((a, b) => a.realizedPnL - b.realizedPnL)
      .slice(0, limit);
  }

  /**
   * Reset the trading engine
   */
  reset() {
    this.balance = this.initialCapital;
    this.positions.clear();
    this.trades = [];
    this.closedTrades = [];
    this.stats = {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      totalProfit: 0,
      totalLoss: 0,
      maxDrawdown: 0,
      peakBalance: this.initialCapital
    };
  }

  /**
   * Export results to JSON
   */
  exportResults() {
    return {
      stats: this.getStats(),
      openPositions: this.getOpenPositions(),
      closedTrades: this.closedTrades,
      tradeHistory: this.trades
    };
  }
}

export default PaperTradingEngine;
