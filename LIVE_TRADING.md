# Live Paper Trading Guide

## What is Live Paper Trading?

Live paper trading connects to **real blockchain data** and **real-time token prices**, but trades with **fake money**. This lets you:

✅ Test the strategy with real market conditions
✅ See how the bot performs in real-time
✅ Learn without risking actual funds
✅ Validate the detection algorithms
✅ Practice risk management

## Three Ways to Run

### 1. Quick Demo (Recommended First)

Single scan cycle with simulated outcomes:

```bash
cd ~/rug-pull-trader
bun run demo
```

**What it does:**
- Tests API connections
- Scans for new tokens once
- Analyzes tokens that meet criteria
- Simulates trades with random outcomes
- Shows final results

**Duration:** 30-60 seconds

**Perfect for:** First-time testing, verifying setup

### 2. Full Live Bot

Continuous scanning and trading:

```bash
cd ~/rug-pull-trader
bun start
```

**What it does:**
- Scans for new tokens every 60 seconds
- Analyzes each token automatically
- Opens positions on valid candidates
- Updates positions every 10 seconds
- Closes positions when SL/TP hit
- Displays stats every 5 minutes
- Runs until you press CTRL+C

**Duration:** Run as long as you want

**Perfect for:** Multi-hour testing, overnight runs

### 3. Backtest (Simulated Data)

No network connection required:

```bash
cd ~/rug-pull-trader
bun test
```

**What it does:**
- Uses 8 pre-programmed scenarios
- No API calls needed
- Fast execution (< 10 seconds)
- Shows how detection works

**Perfect for:** Testing changes, understanding logic

## Quick Start

```bash
# 1. Install
cd ~/rug-pull-trader
bun install

# 2. Configure
cp .env.example .env
nano .env  # Edit settings

# 3. Run demo
bun run demo

# 4. Run full bot
bun start
```

## Configuration

Edit `.env` file for your preferences:

```bash
# Network
NETWORK=bsc  # ethereum, bsc, polygon, base

# Paper Trading (ALWAYS true)
PAPER_TRADING=true

# Capital
INITIAL_CAPITAL=10000  # Starting balance

# Risk Management
RISK_PER_TRADE=0.02        # 2% per trade
MAX_POSITION_SIZE=200      # Max $200 per position
STOP_LOSS_PERCENT=0.10     # 10% stop loss
TAKE_PROFIT_PERCENT=0.30   # 30% take profit

# Detection
MIN_RISK_SCORE=7.0         # Only trade tokens 7-8.5
MIN_LIQUIDITY_USD=5000     # Minimum liquidity
MAX_LIQUIDITY_USD=500000   # Maximum liquidity
MIN_VOLUME_24H=10000       # Minimum daily volume
```

## Live Demo Output

When you run `bun run demo`, you'll see:

```
═══════════════════════════════════════════════════
  LIVE PAPER TRADING - DEMO MODE
═══════════════════════════════════════════════════

Network: Binance Smart Chain
Starting Capital: $10,000
Risk Per Trade: 2%
Stop Loss: 10%
Take Profit: 30%

Testing API connections...
→ Testing DEXScreener API...
✓ DEXScreener: Connected (found 15 tokens)
→ Testing blockchain RPC...
✓ RPC: Connected (block #79652789)

Starting live scan in 5 seconds...

🔍 Scanning for new tokens...

[1/10] Analyzing MOONSHOT...
  🟡 Risk Score: 6.8/10
  💰 Price: $0.00001234
  💧 Liquidity: $25,500
  📊 Volume 24h: $45,200
  ⏰ Age: 12.3 hours
  ✗ SKIP - Outside optimal risk range

[2/10] Analyzing SCAM2...
  🔴 Risk Score: 7.6/10
  💰 Price: $0.00000567
  💧 Liquidity: $18,000
  📊 Volume 24h: $32,100
  ⏰ Age: 6.5 hours
  ✓ TRADE CANDIDATE - Optimal rug-pull candidate

  📈 Opening position...
  ✓ Position opened!
     Entry: $0.00000567
     Size: $126.00
     Stop Loss: $0.00000498
     Take Profit: $0.00000765

  ⏳ Simulating market movement...
  🚀 Price pumped +38.2%

  📉 Position closed!
     P&L: +$48.13 (+38.20%)
     Reason: TAKE_PROFIT

Scan complete: 10 tokens analyzed, 1 trade candidates

═══════════════════════════════════════════════════
Trading Performance Statistics
═══════════════════════════════════════════════════
Portfolio Value: $10,048.13
Total Return: $48.13 (0.48%)
Win Rate: 100.00%
Profit Factor: ∞

Recent Trades:
  SCAM2: +$48.13 (+38.20%) - TAKE_PROFIT

Next Steps:
1. Run full bot: bun run src/index.js
2. Check logs in: logs/
3. Adjust settings in: .env
```

## Full Bot Output

When you run `bun start`, you'll see continuous output:

```
Starting Rug Pull Trading Bot...
Network: Binance Smart Chain
Paper Trading: ENABLED
Initial Capital: $10000

Scanning for new tokens...
Found 12 tokens to analyze

═══════════════════════════════════════════════════
Token Analysis: NEWTOKEN
═══════════════════════════════════════════════════
Address: 0x1234...
Price: $0.00002345
Liquidity: $35,000
Volume 24h: $52,000
Age: 8.2 hours

Risk Analysis:
Overall Score: 7.8/10 (High)
Liquidity Risk: 8/10 (High)
Holder Risk: 9/10 (Very High)
Contract Risk: 7/10 (High)
Trading Risk: 6/10 (Medium)

Recommendation:
TRADE - Optimal rug-pull candidate

Reasoning:
  ⚠️ Suspicious liquidity patterns
  ⚠️ High holder concentration
  ⚠️ Dangerous contract functions detected
═══════════════════════════════════════════════════

📈 OPEN POSITION 📈
Symbol: NEWTOKEN
Entry: $0.00002345
Size: $118.00
Stop Loss: $0.00002034
Take Profit: $0.00003201

[10 seconds later...]

Updating 1 open positions...
NEWTOKEN: $0.00002456 | P&L: +$5.58 (+4.73%)

[2 hours later...]

📉 CLOSE POSITION 📉
Symbol: NEWTOKEN
Exit: $0.00003201
P&L: +$43.12 (+36.54%)
Reason: TAKE_PROFIT
Hold Time: 2.3 hours

[5 minutes later - auto stats display]

═══════════════════════════════════════════════════
Trading Performance Statistics
═══════════════════════════════════════════════════
Portfolio Value: $10,043.12
Total Return: $43.12 (0.43%)
Win Rate: 100.00%
Total Trades: 1
Winning Trades: 1
═══════════════════════════════════════════════════

[Bot continues scanning...]

Scanning for new tokens...
Found 8 tokens to analyze
...
```

## Understanding the Bot Behavior

### Why So Few Trades?

This is **by design**. The bot is selective:

- Most tokens don't meet basic criteria (liquidity, volume, age)
- Of those that do, most have wrong risk score (too low or too high)
- Only tokens in the 7.0-8.5 range are traded
- This happens maybe 1-3 times per hour on busy days

**This is GOOD.** Over-trading loses money.

### What's Happening Behind the Scenes

Every 60 seconds:
```
1. Query DEXScreener for new tokens
2. Filter by age (< 7 days)
3. Check liquidity ($5k-$500k)
4. Check volume (> $10k)
5. For each valid token:
   a. Fetch detailed data
   b. Analyze smart contract
   c. Calculate risk score
   d. If 7.0-8.5, open position
```

Every 10 seconds:
```
1. For each open position:
   a. Fetch current price
   b. Calculate P&L
   c. Check if stop loss hit
   d. Check if take profit hit
   e. Close if triggered
```

Every 5 minutes:
```
Display performance statistics
```

## Stopping the Bot

Press `CTRL+C` to gracefully shutdown:

```
^C
Shutting down...

═══════════════════════════════════════════════════
Trading Performance Statistics
═══════════════════════════════════════════════════
[Final stats displayed]

Results saved to: logs/results/results_2026-02-06_1675432123.json
Shutdown complete
```

All data is automatically saved!

## Where Are Results Saved?

After running, check:

```bash
# Daily log file
cat logs/trading_2026-02-06.log

# Detailed results JSON
cat logs/results/results_*.json

# All result files
ls -lh logs/results/
```

### Log File Contents

```
[2026-02-06T14:30:15.123Z] [INFO] Scanning for new tokens...
[2026-02-06T14:30:17.456Z] [INFO] Found 12 tokens to analyze
[2026-02-06T14:30:22.789Z] [TRADE] Opened position: TOKEN @ $0.00001234
[2026-02-06T16:45:33.012Z] [TRADE] Closed position: TOKEN | P&L: +$45.67
```

### JSON Results Structure

```json
{
  "stats": {
    "portfolioValue": 10245.67,
    "totalReturn": 245.67,
    "winRate": 42.86,
    "profitFactor": 1.68
  },
  "openPositions": [],
  "closedTrades": [
    {
      "symbol": "TOKEN1",
      "entryPrice": 0.00001234,
      "exitPrice": 0.00001598,
      "realizedPnL": 45.67,
      "holdTimeHours": 2.3
    }
  ]
}
```

## Monitoring Live Trading

### Option 1: Watch the Console

Just let it run and watch the output in real-time.

### Option 2: Tail the Log File

In another terminal:

```bash
tail -f ~/rug-pull-trader/logs/trading_$(date +%Y-%m-%d).log
```

### Option 3: Check Stats File

```bash
# View latest results
cat ~/rug-pull-trader/logs/results/*.json | jq '.stats'
```

## Tips for Live Paper Trading

### DO:

✅ **Run for 24-48 hours** - Get meaningful data
✅ **Monitor the logs** - Learn from each trade
✅ **Adjust settings** - Fine-tune risk parameters
✅ **Track performance** - Keep a spreadsheet
✅ **Be patient** - Good trades are rare

### DON'T:

❌ **Expect instant trades** - Scans happen every 60s
❌ **Lower MIN_RISK_SCORE** - Increases bad trades
❌ **Increase position sizes** - Defeats risk management
❌ **Remove stop losses** - Catastrophic losses will happen
❌ **Get discouraged** - Low activity is normal

## Troubleshooting

### No Tokens Found

**Cause:** DEXScreener API returned no results

**Solutions:**
- Try different network (BSC usually has more volume)
- Wait and try again (new tokens are sporadic)
- Check network is specified correctly in .env

### Connection Errors

**Cause:** RPC endpoint not responding

**Solutions:**
```bash
# Try public BSC RPC
BSC_RPC_URL=https://bsc-dataseed1.binance.org/

# Or Ethereum
ETH_RPC_URL=https://eth.llamarpc.com

# Or get free API key from:
# - Alchemy: https://www.alchemy.com
# - QuickNode: https://www.quicknode.com
```

### Rate Limiting

**Cause:** Too many API requests

**Solutions:**
- Use API keys (Etherscan, BSCScan)
- Increase scan interval in src/index.js
- Reduce number of tokens analyzed per scan

### No Trade Candidates

**Cause:** Tokens don't meet criteria

**Solutions:**
- Lower MIN_RISK_SCORE to 6.5 (more trades, lower quality)
- Widen liquidity range
- Wait longer (new opportunities emerge over time)

### Bot Crashes

**Cause:** Unhandled error

**Solutions:**
- Check logs/trading_*.log for error messages
- Verify .env configuration
- Update dependencies: `bun install`
- Report bug if persistent

## Performance Expectations

### Realistic Numbers (24-hour run)

**Low Activity Day:**
- Tokens scanned: ~1,440 (60 scans × 24 hours)
- Tokens analyzed: ~50-200
- Trade candidates: 1-3
- Positions opened: 1-3
- Win rate: 30-50%

**High Activity Day:**
- Tokens scanned: ~1,440
- Tokens analyzed: ~500-1000
- Trade candidates: 5-15
- Positions opened: 5-15
- Win rate: 30-50%

### Expected Results

**Conservative settings (MIN_RISK_SCORE=7.5):**
- Fewer trades (1-2/day)
- Higher win rate (40-60%)
- Smaller gains (due to fewer opportunities)

**Aggressive settings (MIN_RISK_SCORE=6.5):**
- More trades (5-10/day)
- Lower win rate (25-40%)
- Potential for bigger gains (more swings)

## Next Steps

1. ✅ Run quick demo: `bun run demo`
2. ✅ Run 1-hour test: `timeout 3600 bun start`
3. ✅ Review logs and adjust settings
4. ✅ Run 24-hour test: `bun start` (leave running)
5. ✅ Analyze results
6. ✅ Repeat with different settings

## Remember

🎓 **This is for education**
- Paper trading ≠ Real trading
- Real markets have slippage, fees, failed transactions
- Results will be worse with real money

📊 **Track everything**
- Keep a trading journal
- Note which settings work best
- Learn from both wins and losses

⚠️ **Never use real money**
- This code has NO real trading capability
- Would require major modifications
- High risk of total loss

---

**Ready to start?**

```bash
cd ~/rug-pull-trader
bun run demo  # Quick test
bun start     # Full live paper trading
```

Good luck! 🎲📈
