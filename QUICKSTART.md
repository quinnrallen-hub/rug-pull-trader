# Quick Start Guide

## Installation

```bash
cd ~/rug-pull-trader
bun install  # or npm install
cp .env.example .env
```

## 1. Run Backtest (Recommended First Step)

Test the system with simulated scenarios:

```bash
bun run src/backtest.js
```

This will show you how the detection system works without connecting to any blockchain.

## 2. Configure Settings

Edit `.env` file:

```bash
# Choose your network
NETWORK=bsc  # Binance Smart Chain (cheapest gas fees)

# Paper trading (ALWAYS start with this)
PAPER_TRADING=true

# Starting capital (virtual money for testing)
INITIAL_CAPITAL=10000

# How much to risk per trade (2% = $200 on $10k account)
RISK_PER_TRADE=0.02

# Stop loss and take profit
STOP_LOSS_PERCENT=0.10  # Exit at -10%
TAKE_PROFIT_PERCENT=0.30  # Exit at +30%

# Minimum risk score to trade (7-8 is the sweet spot)
MIN_RISK_SCORE=7.0
```

## 3. Test Live Scanning (Paper Trading)

Connect to real blockchain data but trade with fake money:

```bash
bun run src/index.js
```

**What happens:**
- Scans DEXScreener for new tokens every 60 seconds
- Analyzes each token's rug-pull risk (0-10 score)
- Automatically opens positions on tokens scoring 7.0-8.5
- Monitors positions and executes stop-loss/take-profit
- Displays stats every 5 minutes
- Press CTRL+C to stop and see final results

## Understanding the Output

### Token Analysis

```
═══════════════════════════════════════════════════
Token Analysis: SCAM1
═══════════════════════════════════════════════════
Address: 0x1234...
Price: $0.00001234
Liquidity: $15,000
Volume 24h: $50,000
Age: 3.0 hours

Risk Analysis:
Overall Score: 7.8/10 (High)          ← Main score
Liquidity Risk: 8/10 (High)           ← Low liquidity
Holder Risk: 9/10 (Very High)         ← Concentrated holders
Contract Risk: 7/10 (High)            ← Dangerous functions
Trading Risk: 6/10 (Medium)           ← Suspicious activity

Recommendation:
TRADE - Optimal rug-pull candidate    ← Will open position

Reasoning:
  ⚠️ Suspicious liquidity patterns
  ⚠️ High holder concentration
  ⚠️ Dangerous contract functions detected
```

### Position Opened

```
📈 OPEN POSITION 📈
Symbol: SCAM1
Entry: $0.00001234
Size: $150.00                         ← Position size
Stop Loss: $0.00001111                ← Exit if price drops here
Take Profit: $0.00001604              ← Exit if price rises here
```

### Position Closed

```
📉 CLOSE POSITION 📉
Symbol: SCAM1
Exit: $0.00001604
P&L: +$45.00 (+30.00%)                ← Profit/Loss
Reason: TAKE_PROFIT                   ← Why it closed
Hold Time: 2.5 hours
```

### Performance Stats

```
Portfolio Value: $10,450.00           ← Current total value
Total Return: +$450.00 (+4.50%)       ← Profit/loss
Win Rate: 66.67%                      ← % of winning trades
Profit Factor: 2.5                    ← Total profit ÷ total loss
```

## How the Strategy Works

### Entry Rules

Token must have ALL of these:
- Risk score: 7.0 - 8.5 (the "sweet spot")
- Liquidity: $5,000 - $500,000
- Volume 24h: > $10,000
- Age: < 7 days
- Some trading activity

### Why Risk Score 7-8?

- **Too Low (0-6)**: Legitimate tokens, no rug-pull potential
- **Perfect (7-8)**: Shows rug-pull signs but not yet obvious
- **Too High (9-10)**: Already rugged or too obvious

### Position Sizing

Calculated dynamically based on risk:

```
Risk Score 7.0 → Position = $200 × 0.65 = $130
Risk Score 7.5 → Position = $200 × 0.63 = $126
Risk Score 8.0 → Position = $200 × 0.60 = $120
```

Higher risk = smaller position = less to lose if it fails

### Exit Strategy

**Automatic Stop Loss**
- Closes position if price drops X%
- Prevents catastrophic losses
- Adjusted for risk level (higher risk = tighter stop)

**Automatic Take Profit**
- Closes position when target hit
- Locks in gains before potential rug
- Adjusted for risk level (higher risk = higher target)

## Tips for Success

### DO:
✅ Start with paper trading ONLY
✅ Run backtests to understand the system
✅ Use small position sizes (1-2% of capital)
✅ Let stop losses work - don't disable them
✅ Monitor the logs and learn from each trade
✅ Be patient - good opportunities are rare

### DON'T:
❌ Disable stop losses
❌ Increase position sizes above 5% of capital
❌ Trade tokens outside the 7-8 risk range
❌ Remove the paper trading safety checks
❌ Trade with money you can't afford to lose
❌ Expect consistent profits - this is EXTREMELY high risk

## Common Questions

**Q: Why aren't any trades happening?**

A: Most tokens don't meet the criteria. This is normal. The system is selective to avoid bad trades. In testing, you might see 0-3 trades per hour.

**Q: Why did I lose money on a "good" trade?**

A: High risk scores mean high chance of rug-pull, not guaranteed profits. Many positions will hit stop-loss. The strategy relies on big wins (30%+) offsetting frequent small losses (10%).

**Q: Can I make this trade faster/more often?**

A: You can adjust `MIN_RISK_SCORE` lower (6.5+) to trade more, but this increases risk and reduces win rate.

**Q: How do I switch to real money trading?**

A: **DON'T.** This code only does analysis and paper trading. Real trading requires:
- DEX integration (Uniswap/PancakeSwap)
- Wallet management
- Transaction signing
- Gas fee optimization
- Slippage protection

These features are intentionally NOT included because this is an educational project.

## Next Steps

1. ✅ Run backtest (`bun run src/backtest.js`)
2. ✅ Configure .env file
3. ✅ Run paper trading for 24-48 hours
4. ✅ Analyze results in logs/
5. ✅ Adjust settings based on performance
6. ✅ Repeat testing

## Files to Check

- `logs/trading_2026-02-06.log` - Daily log with all activity
- `logs/results/*.json` - Detailed trade data in JSON format
- `.env` - Your configuration

## Getting Help

If something isn't working:

1. Check the log files for errors
2. Verify your .env configuration
3. Make sure you have internet connection
4. Try the backtest first to isolate issues
5. Review the code comments for details

## Warning Signs

Stop immediately if you see:

- ⚠️ Win rate below 30% after 20+ trades
- ⚠️ Profit factor below 1.0 (losing money)
- ⚠️ Max drawdown above 30%
- ⚠️ Positions not closing (check logs)
- ⚠️ Errors connecting to APIs

## Remember

This is **educational software** for understanding:
- How rug-pulls work
- Token risk analysis
- Automated trading strategies
- Risk management principles

It is NOT:
- Financial advice
- A guaranteed profit system
- Production-ready trading software
- Suitable for real money without major modifications

**Trade at your own risk. Most rug-pull traders lose money.**

---

Good luck, trade safely, and always paper trade first! 🎲
