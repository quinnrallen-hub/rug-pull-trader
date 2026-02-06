# 🚀 START HERE - Interactive Paper Trading Bot

Welcome to your **Rug-Pull Trading Bot** with **Interactive Live Paper Trading**!

## What You Got

A complete cryptocurrency trading system that:
- ✅ Scans real blockchains for new tokens
- ✅ Analyzes rug-pull risk (0-10 scoring)
- ✅ Trades automatically with fake money
- ✅ Lets you control everything with commands
- ✅ Tracks performance in real-time

## 🎮 NEW: Interactive Mode

**You can now:**
- 💰 Add/remove fake money anytime
- ⏸️ Pause/resume trading on demand
- 📊 Check stats, positions, trades instantly
- 🔍 Trigger manual scans
- 💡 Full control while bot runs

## Quick Start (3 Steps)

### 1. Install

```bash
cd ~/rug-pull-trader
bun install
```

### 2. Configure

```bash
cp .env.example .env
```

(Default settings work fine for testing)

### 3. Run!

```bash
bun run live
```

**That's it!** The bot starts and waits for your commands.

## First Session Example

```bash
$ bun run live

═══════════════════════════════════════════════════
  INTERACTIVE LIVE PAPER TRADING
═══════════════════════════════════════════════════

Network: Binance Smart Chain
Starting Capital: $10,000
Current Balance: $10,000

Type "help" for commands or "quit" to exit

> help           # See all commands

> add 5000       # Add $5,000 (now have $15k)

> balance        # Check balance
💰 BALANCE SUMMARY
Cash:              $15,000
Portfolio Total:   $15,000
P&L:               +$5,000 (+50.00%)

> stats          # View performance (anytime)

> positions      # See open trades

> pause          # Stop new trades

> resume         # Continue trading

> quit           # Exit and save
```

## Four Ways to Run

| Mode | Command | Best For |
|------|---------|----------|
| **Interactive** ⭐ | `bun run live` | **Full control, add money** |
| Demo | `bun run demo` | Quick test (30 sec) |
| Auto-Pilot | `bun start` | Set and forget |
| Backtest | `bun test` | No network needed |

## Interactive Commands Reference

### 💰 Money
```bash
add 5000         # Add $5,000
remove 1000      # Remove $1,000
reset            # Reset to initial
balance          # Check balance (or: b)
```

### 📊 Info
```bash
stats            # Statistics (or: s)
positions        # Open positions (or: p)
trades           # Trade history (or: t)
```

### ⚙️ Control
```bash
pause            # Pause new trades
resume           # Resume trading
scan             # Manual scan now
quit             # Exit (or: q)
help             # Show commands
```

## Common Use Cases

### 1. Test with Different Money

```bash
bun run live

> reset          # Start with $10k
# Trade for 1 hour
> stats

> add 40000      # Now test with $50k
# Trade for 1 hour
> stats          # Compare results
```

### 2. Add Money When Doing Well

```bash
> stats
Total Return: +$500 (+5%)

> add 5000       # Scale up
# Bigger positions now
```

### 3. Pause During Volatility

```bash
> pause          # Stop new trades
> positions      # Monitor existing
# Wait...
> resume         # Continue
```

### 4. Recovery Testing

```bash
> stats
Total Return: -$2,000 (-20%)

> add 5000       # Add more capital
# Test recovery strategy
```

## What Happens Behind the Scenes

**Every 60 seconds:**
- 🔍 Scans for new tokens
- 📊 Analyzes risk (6 factors)
- 💰 Opens positions if score 7.0-8.5

**Every 10 seconds:**
- 📈 Updates position prices
- 🎯 Checks stop-loss/take-profit
- 📉 Closes positions automatically

**Every 5 minutes:**
- 📊 Shows performance stats

**You type commands anytime without interrupting!**

## Understanding Risk Scores

The bot scores tokens 0-10:

| Score | Action | Why |
|-------|--------|-----|
| 0-3 | ❌ Skip | Too legitimate |
| 4-6 | ❌ Skip | Not enough risk |
| **7.0-8.5** | ✅ **TRADE** | **Sweet spot!** |
| 9-10 | ❌ Skip | Already rugged |

**Example:**
```
TOKEN1: Risk 6.2/10 - SKIP
TOKEN2: Risk 7.8/10 - TRADE ✅
TOKEN3: Risk 9.5/10 - SKIP
```

## Position Sizing Logic

Higher risk = Smaller position:

```
$10k account, 2% risk, score 7.5:

Base = $10,000 × 2% = $200
Adjustment = 1 - 7.5/20 = 0.625
Final = $200 × 0.625 = $125

Position opened: $125
```

If you add money:
```
After adding $5k → $15k account:

Base = $15,000 × 2% = $300
Adjustment = 0.625 (same)
Final = $300 × 0.625 = $187.50

Bigger positions now!
```

## Realistic Expectations

**Trade Frequency:**
- Slow day: 1-3 trades per 24 hours
- Busy day: 5-15 trades per 24 hours
- Dead day: 0 trades (normal!)

**Win Rate:**
- Expected: 30-50%
- Most trades WILL lose money
- Big wins offset small losses

**Example Results (10 trades):**
- 4 wins @ +35% each
- 6 losses @ -11% each
- Net: Profitable if wins > losses

## Tips for Success

### DO:
✅ Start with `bun run live` (interactive)
✅ Use `help` command
✅ Add money to test different capital levels
✅ Check `stats` regularly
✅ Use `pause` when unsure
✅ Let it run for hours/days

### DON'T:
❌ Expect instant trades
❌ Add money to chase losses (bad habit)
❌ Remove all your cash
❌ Lower MIN_RISK_SCORE below 6.5
❌ Increase MAX_POSITION_SIZE too much
❌ Think paper = real results

## Where Results Are Saved

```bash
# Daily logs
logs/trading_2026-02-06.log

# Detailed results
logs/results/*.json

# View live
tail -f logs/trading_$(date +%Y-%m-%d).log
```

## Need Help?

**Documentation:**
- This file: Overview
- `INTERACTIVE_MODE.md`: Full interactive guide
- `QUICK_REFERENCE.md`: Command cheat sheet
- `LIVE_TRADING.md`: Live trading details
- `QUICKSTART.md`: Setup guide
- `README.md`: Complete technical docs
- `WARNINGS.md`: Important safety info ⚠️

**In the bot:**
```bash
> help           # Show commands
```

**Troubleshooting:**
- Bot not trading? → `resume`
- No money? → `add 5000`
- Want to stop? → `quit`

## Configuration

Edit `.env` to change settings:

```bash
# How much to start with
INITIAL_CAPITAL=10000

# Network (bsc is most active)
NETWORK=bsc

# Risk per trade
RISK_PER_TRADE=0.02      # 2%

# Exits
STOP_LOSS_PERCENT=0.10   # -10%
TAKE_PROFIT_PERCENT=0.30 # +30%

# Only trade tokens scoring 7.0+
MIN_RISK_SCORE=7.0
```

## Complete Example Session

```bash
# 1. Start bot
$ cd ~/rug-pull-trader
$ bun run live

═══════════════════════════════════════════════════
  INTERACTIVE LIVE PAPER TRADING
═══════════════════════════════════════════════════
Network: Binance Smart Chain
Starting Capital: $10,000

# 2. Check balance
> balance
Cash: $10,000

# 3. Add some money
> add 5000
✓ Added $5,000 to balance
New balance: $15,000

# 4. Let it trade...
🔍 Scanning for new tokens...
Found 12 tokens to analyze
TOKEN1: Risk 7.8/10 - TRADE - Optimal rug-pull candidate

📈 OPEN POSITION 📈
Symbol: TOKEN1
Entry: $0.00001234
Size: $187.50

# 5. Check position
> positions
1. TOKEN1
   Current: $0.00001456
   P&L: +$33.75 (+18.00%)

# 6. Position closes
📉 CLOSE POSITION 📉
Symbol: TOKEN1
P&L: +$69.84 (+37.25%)
Reason: TAKE_PROFIT

# 7. Check stats
> stats
Portfolio Value: $15,069.84
Total Return: +$5,069.84 (+50.70%)
Win Rate: 100.00%

# 8. Exit
> quit
Shutting down...
Results saved!
Goodbye! 👋
```

## Advanced Features

### Watch Live Logs

In another terminal:
```bash
tail -f ~/rug-pull-trader/logs/trading_$(date +%Y-%m-%d).log
```

### Compare Strategies

```bash
# Run 1: Conservative ($10k, MIN_RISK_SCORE=7.5)
bun run live
> reset
# Trade 24h, note results

# Run 2: Aggressive ($50k, MIN_RISK_SCORE=7.0)
bun run live
> add 40000
# Edit .env: MIN_RISK_SCORE=7.0
# Trade 24h, compare
```

### Simulate Real Trading Psychology

```bash
# Won $500?
> remove 500     # "Withdraw" profits

# Want to trade more?
> add 1000       # "Deposit" more

# Losing streak?
> pause          # Take a break
# Come back later
> resume
```

## Important Warnings

⚠️ **PAPER TRADING ONLY**
- This is FAKE money
- For EDUCATION only
- NOT financial advice
- Real trading = REAL LOSSES

⚠️ **High Risk Strategy**
- Rug-pulls are scams
- Most traders lose money
- Results won't match real trading
- Slippage, fees, failed txns not simulated

⚠️ **Legal Issues**
- May be illegal in your country
- Consult a lawyer
- Don't use for real money

Read `WARNINGS.md` for complete disclaimers!

## Ready to Start?

```bash
cd ~/rug-pull-trader
bun run live
```

Then type:
```
help
balance
add 5000
stats
```

**Have fun learning!** 🎮📈

---

## Quick Reference

| Goal | Command |
|------|---------|
| Start bot | `bun run live` |
| Add money | `add 5000` |
| Check balance | `balance` |
| View stats | `stats` |
| See positions | `positions` |
| Pause | `pause` |
| Resume | `resume` |
| Exit | `quit` |

---

**Version:** 1.0.0 | **Author:** Educational Project | **License:** MIT

**Disclaimer:** For educational purposes only. Not financial advice. High risk. May result in losses. Use at your own risk.
