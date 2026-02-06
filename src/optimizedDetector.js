import config from './config.js';

/**
 * Optimized Rug Pull Detector (Improved Version)
 * Based on historical data analysis and backtesting
 */
export class OptimizedRugPullDetector {
  constructor() {
    this.riskThresholds = {
      minScore: parseFloat(process.env.MIN_RISK_SCORE) || 7.0,
      maxScore: parseFloat(process.env.MAX_RISK_SCORE) || 8.5,
      optimalRange: [7.0, 8.5]
    };

    // Improved weights based on historical performance
    this.weights = {
      liquidityScore: 0.30,    // Increased (most important)
      holderScore: 0.30,       // Increased (critical indicator)
      contractScore: 0.20,     // Same
      tradingScore: 0.10,      // Decreased
      ageScore: 0.05,          // Decreased
      priceScore: 0.05         // Decreased
    };
  }

  /**
   * Main analysis - improved version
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

    // Calculate weighted score
    const totalScore = Object.entries(signals).reduce((sum, [key, value]) => {
      return sum + (value * this.weights[key]);
    }, 0);

    // Additional filters based on historical data
    const qualityFilters = this.applyQualityFilters(tokenData, signals);

    return {
      riskScore: Math.round(totalScore * 10) / 10,
      signals,
      qualityFilters,
      recommendation: this.getRecommendation(totalScore, signals, qualityFilters),
      isTradeCandidate: this.isValidTradeCandidate(totalScore, signals, qualityFilters),
      reasoning: this.generateReasoning(signals, qualityFilters)
    };
  }

  /**
   * Improved liquidity analysis
   */
  analyzeLiquidity(token) {
    let score = 0;

    // Sweet spot: $10k-$100k liquidity
    if (token.liquidityUSD < 5000) score += 4;
    else if (token.liquidityUSD < 10000) score += 3;
    else if (token.liquidityUSD < 30000) score += 2;  // Good range
    else if (token.liquidityUSD < 100000) score += 1; // Best range
    else if (token.liquidityUSD < 500000) score += 2;
    else score += 4; // Too much liquidity = suspicious

    // Volume to liquidity ratio (improved)
    const ratio = token.liquidityUSD / (token.volume24h || 1);

    if (ratio > 20) score += 3;      // No volume = dead/manipulation
    else if (ratio > 10) score += 2;
    else if (ratio < 0.05) score += 3; // Too much volume = wash trading
    else if (ratio < 0.1) score += 2;
    else score += 0; // Good ratio (0.1-10)

    return Math.min(score, 10);
  }

  /**
   * Improved holder analysis
   */
  analyzeHolders(token) {
    let score = 0;

    if (!token.hasHolderData) {
      // More conservative without data
      return 6;
    }

    // Top holder percentage (stricter)
    if (token.topHolderPercent > 0.60) score += 5; // Extreme concentration
    else if (token.topHolderPercent > 0.40) score += 4;
    else if (token.topHolderPercent > 0.25) score += 3;
    else if (token.topHolderPercent > 0.15) score += 2;
    else if (token.topHolderPercent > 0.08) score += 1;
    // <8% is actually good

    // Holder count (improved thresholds)
    if (token.holderCount < 30) score += 3;
    else if (token.holderCount < 75) score += 2;
    else if (token.holderCount < 150) score += 1;
    // >150 holders is good

    return Math.min(score, 10);
  }

  /**
   * Improved contract analysis
   */
  analyzeContract(token) {
    let score = 0;

    // Dangerous functions (weighted by severity)
    if (token.hasMintFunction) score += 3;       // Very dangerous
    if (token.hasBlacklistFunction) score += 4;  // Extremely dangerous
    if (token.hasPauseFunction) score += 2;      // Dangerous
    if (token.hasMaxTxFunction) score += 1;      // Mildly dangerous

    // Multiple dangerous functions = compounding risk
    const dangerousFunctions = [
      token.hasMintFunction,
      token.hasBlacklistFunction,
      token.hasPauseFunction
    ].filter(Boolean).length;

    if (dangerousFunctions >= 2) score += 2; // Bonus for multiple

    // Contract verification
    if (!token.contractVerified && token.ageHours > 24) score += 2;

    // Very small contract = minimal token
    if (token.codeSize < 1500) score += 2;

    return Math.min(score, 10);
  }

  /**
   * Improved trading activity analysis
   */
  analyzeTradingActivity(token) {
    let score = 0;

    // Transaction count (improved thresholds)
    if (token.txns24h < 5) score += 3;
    else if (token.txns24h < 20) score += 2;
    else if (token.txns24h < 50) score += 1;
    else if (token.txns24h > 1000) score += 2; // Suspicious volume

    // Volume patterns
    const volToLiq = token.volume24h / (token.liquidityUSD || 1);

    if (volToLiq > 10) score += 3;    // Extreme wash trading
    else if (volToLiq > 5) score += 2;
    else if (volToLiq < 0.01) score += 2; // Dead

    // Price volatility
    const priceChange = Math.abs(token.priceChange24h || 0);

    if (priceChange > 200) score += 3;  // Extreme volatility
    else if (priceChange > 100) score += 2;
    else if (priceChange > 50) score += 1;

    return Math.min(score, 10);
  }

  /**
   * Improved age analysis
   */
  analyzeTokenAge(token) {
    let score = 0;

    // Sweet spot: 6-48 hours old
    if (token.ageHours < 2) score += 4;       // Too new
    else if (token.ageHours < 6) score += 2;  // Very new
    else if (token.ageHours < 24) score += 1; // Good range
    else if (token.ageHours < 72) score += 0; // Best range
    else if (token.ageHours < 168) score += 1; // Older
    else score += 3; // Too old for rug-pull play

    return Math.min(score, 10);
  }

  /**
   * Price action analysis
   */
  analyzePriceAction(token) {
    let score = 0;

    const priceChange = token.priceChange24h || 0;

    // Extreme pumps often precede dumps
    if (priceChange > 500) score += 4;
    else if (priceChange > 300) score += 3;
    else if (priceChange > 150) score += 2;
    else if (priceChange > 80) score += 1;

    // Already dumping
    if (priceChange < -70) score += 4;
    else if (priceChange < -40) score += 2;

    return Math.min(score, 10);
  }

  /**
   * Apply quality filters (new)
   */
  applyQualityFilters(token, signals) {
    const filters = {
      passesLiquidityFilter: token.liquidityUSD >= 5000 && token.liquidityUSD <= 500000,
      passesVolumeFilter: token.volume24h >= 10000,
      passesHolderFilter: !token.hasHolderData || token.topHolderPercent < 0.6,
      passesAgeFilter: token.ageHours >= 1 && token.ageHours <= 168,
      passesTxnFilter: token.txns24h >= 5,

      // New filters based on backtesting
      hasReasonableLiquidity: token.liquidityUSD >= 10000 && token.liquidityUSD <= 200000,
      hasHealthyVolume: (token.volume24h / token.liquidityUSD) >= 0.1 && (token.volume24h / token.liquidityUSD) <= 5,
      notExtremelyConcentrated: !token.hasHolderData || token.topHolderPercent < 0.5,
      hasMinimalActivity: token.txns24h >= 10,

      // Red flags
      hasMultipleDangerFunctions: (
        [token.hasMintFunction, token.hasBlacklistFunction, token.hasPauseFunction]
          .filter(Boolean).length >= 2
      ),
      extremelyLowLiquidity: token.liquidityUSD < 5000,
      honeypotRisk: token.hasBlacklistFunction && token.topHolderPercent > 0.4
    };

    filters.passesAllBasic = (
      filters.passesLiquidityFilter &&
      filters.passesVolumeFilter &&
      filters.passesAgeFilter
    );

    filters.passesAllQuality = (
      filters.passesAllBasic &&
      filters.hasReasonableLiquidity &&
      filters.hasHealthyVolume &&
      filters.notExtremelyConcentrated &&
      filters.hasMinimalActivity &&
      !filters.honeypotRisk
    );

    return filters;
  }

  /**
   * Improved trade validation
   */
  isValidTradeCandidate(score, signals, qualityFilters) {
    // Must pass all basic filters
    if (!qualityFilters.passesAllBasic) return false;

    // Must be in optimal range
    if (score < this.riskThresholds.minScore) return false;
    if (score > this.riskThresholds.maxScore) return false;

    // Additional quality checks
    if (qualityFilters.honeypotRisk) return false;
    if (qualityFilters.extremelyLowLiquidity) return false;
    if (qualityFilters.hasMultipleDangerFunctions && score > 8.0) return false;

    // Must have some activity
    if (signals.tradingScore > 9) return false; // Too dead

    return true;
  }

  /**
   * Get recommendation
   */
  getRecommendation(score, signals, qualityFilters) {
    if (!qualityFilters.passesAllBasic) {
      return 'SKIP - Failed basic filters';
    }

    if (qualityFilters.honeypotRisk) {
      return 'SKIP - Honeypot risk detected';
    }

    if (score < 4) return 'SKIP - Too legitimate, no rug potential';
    if (score > 9.5) return 'SKIP - Too obvious scam, likely already rugged';

    if (score >= this.riskThresholds.minScore && score <= this.riskThresholds.maxScore) {
      if (qualityFilters.passesAllQuality) {
        return 'TRADE - Optimal rug-pull candidate (high quality)';
      } else {
        return 'TRADE - Optimal rug-pull candidate (moderate quality)';
      }
    }

    if (score >= 6 && score < this.riskThresholds.minScore) {
      return 'WATCH - Moderate risk, below threshold';
    }

    return 'SKIP - Outside optimal risk range';
  }

  /**
   * Generate reasoning
   */
  generateReasoning(signals, qualityFilters) {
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
      reasons.push('⚠️ Unusual token age');
    }
    if (signals.priceScore >= 7) {
      reasons.push('⚠️ Extreme price volatility');
    }

    // Quality indicators
    if (qualityFilters.hasReasonableLiquidity) {
      reasons.push('✓ Reasonable liquidity range');
    }
    if (qualityFilters.hasHealthyVolume) {
      reasons.push('✓ Healthy volume ratio');
    }

    // Red flags
    if (qualityFilters.honeypotRisk) {
      reasons.push('🚨 HONEYPOT RISK - Blacklist + concentrated holders');
    }
    if (qualityFilters.hasMultipleDangerFunctions) {
      reasons.push('🚨 Multiple dangerous contract functions');
    }

    if (reasons.length === 0) {
      reasons.push('✓ Token appears relatively normal');
    }

    return reasons;
  }

  /**
   * Calculate position size based on quality
   */
  calculatePositionSize(riskScore, accountBalance, qualityFilters) {
    const baseSize = accountBalance * config.riskPerTrade;
    let riskMultiplier = Math.max(0.3, 1 - (riskScore / 20));

    // Reduce size for lower quality trades
    if (!qualityFilters.passesAllQuality) {
      riskMultiplier *= 0.7; // 30% smaller positions
    }

    const positionSize = baseSize * riskMultiplier;
    return Math.min(positionSize, config.maxPositionSize);
  }

  /**
   * Calculate exit levels (improved)
   */
  calculateExitLevels(entryPrice, riskScore, qualityFilters) {
    // Tighter stops for higher risk
    let stopMultiplier = 1 + (riskScore / 40); // Less aggressive than before

    // Even tighter for low quality
    if (!qualityFilters.passesAllQuality) {
      stopMultiplier *= 1.2;
    }

    const stopLoss = entryPrice * (1 - config.stopLossPercent * stopMultiplier);

    // Higher targets for higher risk
    const profitMultiplier = 1 + (riskScore / 25);
    const takeProfit = entryPrice * (1 + config.takeProfitPercent * profitMultiplier);

    return {
      stopLoss: Math.round(stopLoss * 1e8) / 1e8,
      takeProfit: Math.round(takeProfit * 1e8) / 1e8,
      riskRewardRatio: ((takeProfit - entryPrice) / (entryPrice - stopLoss))
    };
  }
}

export default OptimizedRugPullDetector;
