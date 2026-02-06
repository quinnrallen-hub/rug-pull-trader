import config from './config.js';

/**
 * Rug Pull Detector - Analyzes tokens for scam indicators
 *
 * Scoring System (0-10):
 * - 0-3: Low risk (likely legitimate)
 * - 4-6: Medium risk (proceed with caution)
 * - 7-8: High risk (potential rug pull candidate)
 * - 9-10: Very high risk (almost certain scam)
 */
export class RugPullDetector {
  constructor() {
    this.riskThresholds = {
      minScore: config.minRiskScore,
      maxScore: config.maxRiskScore || 9.5,
      optimalRange: [config.minRiskScore, config.maxRiskScore || 8.5] // Use config values
    };
  }

  /**
   * Main analysis function - returns risk score and details
   */
  analyzeToken(tokenData) {
    const signals = {
      liquidityScore: this.analyzeLiquidity(tokenData),
      holderScore: this.analyzeHolders(tokenData),
      contractScore: this.analyzeContract(tokenData),
      tradingScore: this.analyzeTradingActivity(tokenData),
      ageScore: this.analyzeTokenAge(tokenData),
      priceScore: this.analyzePriceAction(tokenData)
    };

    // Calculate weighted risk score
    const weights = {
      liquidityScore: 0.25,
      holderScore: 0.25,
      contractScore: 0.20,
      tradingScore: 0.15,
      ageScore: 0.10,
      priceScore: 0.05
    };

    const totalScore = Object.entries(signals).reduce((sum, [key, value]) => {
      return sum + (value * weights[key]);
    }, 0);

    return {
      riskScore: Math.round(totalScore * 10) / 10,
      signals,
      recommendation: this.getRecommendation(totalScore, signals),
      isTradeCandidate: this.isValidTradeCandidate(totalScore, signals),
      reasoning: this.generateReasoning(signals)
    };
  }

  /**
   * Analyze liquidity patterns
   */
  analyzeLiquidity(token) {
    let score = 0;

    // Low liquidity = higher rug risk
    if (token.liquidityUSD < 10000) score += 3;
    else if (token.liquidityUSD < 50000) score += 2;
    else if (token.liquidityUSD < 100000) score += 1;

    // Very high liquidity unexpectedly = potential setup
    if (token.liquidityUSD > 500000 && token.ageHours < 48) score += 2;

    // Liquidity to volume ratio
    const liqToVolRatio = token.liquidityUSD / (token.volume24h || 1);
    if (liqToVolRatio < 0.1) score += 2; // Too much volume vs liquidity = wash trading
    if (liqToVolRatio > 10) score += 1; // Too little volume = dead/manipulation

    return Math.min(score, 10);
  }

  /**
   * Analyze holder distribution
   */
  analyzeHolders(token) {
    let score = 0;

    if (!token.hasHolderData) {
      // Conservative estimate if no data
      return 5;
    }

    // Top holder concentration
    if (token.topHolderPercent > 0.5) score += 4;
    else if (token.topHolderPercent > 0.3) score += 3;
    else if (token.topHolderPercent > 0.15) score += 2;
    else if (token.topHolderPercent > 0.05) score += 1;

    // Number of holders
    if (token.holderCount < 50) score += 2;
    else if (token.holderCount < 100) score += 1;

    return Math.min(score, 10);
  }

  /**
   * Analyze smart contract code
   */
  analyzeContract(token) {
    let score = 0;

    // Dangerous functions
    if (token.hasMintFunction) score += 3;
    if (token.hasPauseFunction) score += 2;
    if (token.hasBlacklistFunction) score += 3;
    if (token.hasMaxTxFunction) score += 1;

    // Contract verification
    if (!token.contractVerified && token.ageHours > 24) score += 2;

    // Tiny contracts = likely minimal token
    if (token.codeSize < 2000) score += 1;

    return Math.min(score, 10);
  }

  /**
   * Analyze trading activity patterns
   */
  analyzeTradingActivity(token) {
    let score = 0;

    // Transaction count
    if (token.txns24h < 10) score += 2;
    else if (token.txns24h < 50) score += 1;

    // Suspicious volume patterns
    if (token.volume24h > token.liquidityUSD * 5) score += 2; // Excessive volume = wash trading
    if (token.volume24h < token.liquidityUSD * 0.01) score += 1; // No activity = dead

    // Price volatility
    const priceChange = Math.abs(token.priceChange24h || 0);
    if (priceChange > 100) score += 2; // Extreme volatility
    else if (priceChange > 50) score += 1;

    return Math.min(score, 10);
  }

  /**
   * Analyze token age (newer = higher risk but higher opportunity)
   */
  analyzeTokenAge(token) {
    let score = 0;

    // Very new tokens are higher risk
    if (token.ageHours < 6) score += 3;
    else if (token.ageHours < 24) score += 2;
    else if (token.ageHours < 72) score += 1;

    // But if it's older than a week, might be more established
    if (token.ageHours > 168) score -= 2;

    return Math.max(0, Math.min(score, 10));
  }

  /**
   * Analyze price action for pump patterns
   */
  analyzePriceAction(token) {
    let score = 0;

    // Massive pump = likely dump incoming
    if (token.priceChange24h > 500) score += 3;
    else if (token.priceChange24h > 200) score += 2;
    else if (token.priceChange24h > 100) score += 1;

    // Massive dump = already rugged or dying
    if (token.priceChange24h < -50) score += 3;
    else if (token.priceChange24h < -30) score += 1;

    return Math.min(score, 10);
  }

  /**
   * Determine if token is valid trade candidate
   */
  isValidTradeCandidate(score, signals) {
    // Must be in optimal risk range
    if (score < this.riskThresholds.optimalRange[0]) return false;
    if (score > this.riskThresholds.optimalRange[1]) return false;

    // Must have some trading activity
    if (signals.tradingScore > 8) return false; // Too dead

    // Must have reasonable liquidity
    if (signals.liquidityScore > 8) return false; // Too risky

    return true;
  }

  /**
   * Get trading recommendation
   */
  getRecommendation(score, signals) {
    if (score < 4) return 'SKIP - Too legitimate, no rug potential';
    if (score > 9) return 'SKIP - Too obvious scam, likely already rugged';
    if (score >= 7 && score <= 8.5) return 'TRADE - Optimal rug-pull candidate';
    if (score >= 6 && score < 7) return 'WATCH - Moderate risk, monitor closely';
    return 'SKIP - Outside optimal risk range';
  }

  /**
   * Generate human-readable reasoning
   */
  generateReasoning(signals) {
    const reasons = [];

    if (signals.liquidityScore >= 7) {
      reasons.push('⚠️ Suspicious liquidity patterns');
    }
    if (signals.holderScore >= 7) {
      reasons.push('⚠️ High holder concentration');
    }
    if (signals.contractScore >= 7) {
      reasons.push('⚠️ Dangerous contract functions detected');
    }
    if (signals.tradingScore >= 7) {
      reasons.push('⚠️ Abnormal trading activity');
    }
    if (signals.ageScore >= 7) {
      reasons.push('⚠️ Very new token');
    }
    if (signals.priceScore >= 7) {
      reasons.push('⚠️ Extreme price volatility');
    }

    if (reasons.length === 0) {
      reasons.push('✓ Token appears relatively normal');
    }

    return reasons;
  }

  /**
   * Calculate position size based on risk score
   */
  calculatePositionSize(riskScore, accountBalance) {
    // Higher risk = smaller position
    const baseSize = accountBalance * config.riskPerTrade;
    const riskMultiplier = Math.max(0.3, 1 - (riskScore / 20)); // Scale down for higher risk

    const positionSize = baseSize * riskMultiplier;

    return Math.min(positionSize, config.maxPositionSize);
  }

  /**
   * Calculate stop loss and take profit levels
   */
  calculateExitLevels(entryPrice, riskScore) {
    // Tighter stops for higher risk
    const stopMultiplier = 1 + (riskScore / 50); // More aggressive stops for riskier tokens
    const stopLoss = entryPrice * (1 - config.stopLossPercent * stopMultiplier);

    // Higher take profit for riskier plays
    const profitMultiplier = 1 + (riskScore / 30);
    const takeProfit = entryPrice * (1 + config.takeProfitPercent * profitMultiplier);

    return {
      stopLoss: Math.round(stopLoss * 1e8) / 1e8,
      takeProfit: Math.round(takeProfit * 1e8) / 1e8,
      riskRewardRatio: ((takeProfit - entryPrice) / (entryPrice - stopLoss))
    };
  }
}

export default RugPullDetector;
