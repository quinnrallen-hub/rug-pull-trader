# Quick Reference Guide

## Running the Bot

```bash
cd ~/rug-pull-trader
```

| Command | Description | Duration |
|---------|-------------|----------|
| `bun run live` | **Interactive mode** (recommended) | Until you quit |
| `bun run demo` | Quick demo with simulation | 30 seconds |
| `bun test` | Backtest with scenarios | 10 seconds |
| `bun start` | Auto-pilot mode | Until CTRL+C |

## Interactive Commands (during `bun run live`)

### Money
```bash
add 5000        # Add $5,000
remove 1000     # Remove $1,000
reset           # Reset to initial capital
balance         # Show balance (shortcut: b)
```

### Information
```bash
stats           # Show statistics (shortcut: s)
positions       # Show open positions (shortcut: p)
trades          # Show trade history (shortcut: t)
```

### Control
```bash
pause           # Pause new trades
resume          # Resume trading
scan            # Trigger manual scan
quit            # Exit (shortcut: q)
help            # Show commands
```

## Configuration (.env file)

```bash
# Network
NETWORK=bsc                    # ethereum, bsc, polygon, base

# Capital
INITIAL_CAPITAL=10000          # Starting balance
MAX_POSITION_SIZE=200          # Max per position

# Risk
RISK_PER_TRADE=0.02           # 2% per trade
STOP_LOSS_PERCENT=0.10        # 10% stop loss
TAKE_PROFIT_PERCENT=0.30      # 30% take profit

# Detection
MIN_RISK_SCORE=7.0            # Trade only 7.0-8.5
MIN_LIQUIDITY_USD=5000        # Min liquidity
MAX_LIQUIDITY_USD=500000      # Max liquidity
MIN_VOLUME_24H=10000          # Min volume
```

## Risk Score Interpretation

| Score | Meaning | Action |
|-------|---------|--------|
| 0-3 | Too legitimate | SKIP |
| 4-6 | Medium risk | SKIP |
| **7.0-8.5** | **Optimal** | **TRADE** ✅ |
| 9-10 | Too obvious scam | SKIP |

## Position Sizing

```
Base Size = Account × Risk Per Trade
          = $10,000 × 2% = $200

Risk Adjustment = max(0.3, 1 - score/20)
                = 1 - 7.5/20 = 0.625

Final Size = Base × Adjustment
          = $200 × 0.625 = $125
```

Higher risk score = Smaller position

## Exit Levels

**Stop Loss:**
```
Adjusted SL = Base SL × (1 + score/50)
            = 10% × (1 + 7.5/50)
            = 10% × 1.15 = 11.5%
```

**Take Profit:**
```
Adjusted TP = Base TP × (1 + score/30)
            = 30% × (1 + 7.5/30)
            = 30% × 1.25 = 37.5%
```

## Logs and Results

```bash
# Daily log
cat logs/trading_$(date +%Y-%m-%d).log

# Latest results
cat logs/results/*.json

# Watch live
tail -f logs/trading_$(date +%Y-%m-%d).log
```

## Typical Trading Flow

```
1. Scan for tokens (every 60 sec)
2. Filter by basic criteria
3. Analyze risk (0-10 score)
4. If 7.0-8.5 → Open position
5. Monitor price (every 10 sec)
6. Close at SL (-10-12%) or TP (+30-40%)
```

## Expected Performance

**Win Rate:** 30-50%
**Profit Factor:** 1.5-2.0
**Trade Frequency:** 1-5 per day (varies widely)

**Example:**
- 10 trades
- 4 wins @ +35% = +140%
- 6 losses @ -11% = -66%
- Net: +74% on capital deployed

## Common Scenarios

### Adding Money Mid-Session

```bash
bun run live
# After 2 hours...
> stats
> add 5000      # Add more capital
# Continue trading with larger positions
```

### Testing Different Capital Levels

```bash
# Test 1: $10k
bun run live
> reset
# Trade 24 hours, record results

# Test 2: $50k
bun run live
> add 40000
# Trade 24 hours, compare results
```

### Pausing During Volatility

```bash
> pause          # Stop new positions
> positions      # Monitor existing
# Wait for calm...
> resume         # Continue trading
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No trades happening | Normal - opportunities are rare |
| "Insufficient balance" | `add 5000` to add more money |
| Bot paused | Type `resume` |
| API errors | Check .env RPC_URL |
| No tokens found | Normal - try different network |

## Safety Reminders

⚠️ **Paper trading only** - No real money
⚠️ **Educational purpose** - Learn, don't earn
⚠️ **High risk strategy** - Most lose money
⚠️ **Not financial advice** - DYOR

## Documentation

- **Full docs:** `README.md`
- **Quick start:** `QUICKSTART.md`
- **Interactive mode:** `INTERACTIVE_MODE.md`
- **Live trading:** `LIVE_TRADING.md`
- **Examples:** `EXAMPLE_OUTPUT.md`
- **Warnings:** `WARNINGS.md` ⚠️

## Support

**Found a bug?** Check logs and open GitHub issue
**Need help?** Read the documentation
**Want features?** Submit pull request

---

## Quick Start (Copy/Paste)

```bash
# Install
cd ~/rug-pull-trader
bun install

# Configure
cp .env.example .env

# Run interactive mode
bun run live

# In bot, type:
help
add 5000
balance
stats
```

**That's it!** 🚀

---

**Version:** 1.0.0 | **License:** MIT | **Purpose:** Educational Only
