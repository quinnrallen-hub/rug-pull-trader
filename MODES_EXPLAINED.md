# All Trading Modes Explained

Your bot has **5 different modes** - each designed for different purposes!

## 🎮 Mode Comparison

| Mode | Data Source | Speed | Interactivity | Best For |
|------|-------------|-------|---------------|----------|
| **Interactive Demo** ⭐ | Simulated | Fast (15s) | **Full** | **Learning commands** |
| Interactive Live | Real blockchain | Slow (60s) | Full | Real testing |
| Quick Demo | Real blockchain | One-time | None | Quick test |
| Auto-Pilot | Real blockchain | Slow (60s) | None | Set & forget |
| Backtest | Pre-programmed | Instant | None | Offline testing |

---

## 1. Interactive Demo (RECOMMENDED FIRST)

**Command:** `bun run demo-interactive`

### What It Is
- Simulated tokens generated every 15 seconds
- Full interactive controls
- No network connection needed
- Perfect for learning

### Features
✅ **Add/remove money** - `add 5000`
✅ **Pause/resume** - Control trading
✅ **Real-time stats** - Instant feedback
✅ **Simulated trades** - See bot in action
✅ **Fast-paced** - No waiting

### When to Use
- 🎓 **Learning the commands**
- 🧪 **Testing different capital levels**
- 🎮 **Practicing interactive features**
- ⚡ **Quick demonstration**

### Example Session
```bash
$ bun run demo-interactive

═══════════════════════════════════════════════════
  INTERACTIVE DEMO MODE (Simulated Tokens)
═══════════════════════════════════════════════════

Starting Capital: $10,000
⚡ Demo generates tokens every 15 seconds

> help           # See commands

🔍 Generating simulated tokens...
MOON1: Risk 7.6/10 - TRADE - Optimal rug-pull candidate

📈 OPEN POSITION 📈
Symbol: MOON1
Entry: $0.00001234
Size: $126.00

> add 5000       # Add money

✓ Added $5,000 to balance
New balance: $15,000

> balance        # Check balance

💰 BALANCE SUMMARY
Cash:              $14,874
Open Positions:    $126
Portfolio Total:   $15,000

> positions      # View positions

📈 OPEN POSITIONS
1. MOON1
   P&L: +$18.50 (+14.68%)

📉 CLOSE POSITION 📉
P&L: +$47.12 (+37.40%)

> stats          # Check performance

Portfolio Value: $15,047.12
Total Return: +$5,047.12 (+50.47%)

> quit           # Exit
```

**Duration:** As long as you want (generates tokens every 15 seconds)

**Perfect for:** First-time users!

---

## 2. Interactive Live

**Command:** `bun run live`

### What It Is
- Real blockchain data
- Real token scanning (every 60 seconds)
- Full interactive controls
- Actually connects to DEXs

### Features
✅ **Real tokens** - From Ethereum, BSC, Polygon, or Base
✅ **Add/remove money** - `add 5000`
✅ **Pause/resume** - Control trading
✅ **Real-time stats** - Check anytime
✅ **Slower pace** - Real market conditions

### When to Use
- 📊 **Testing with real market data**
- 🔍 **Finding actual opportunities**
- 📈 **Long-term testing (hours/days)**
- 🎯 **Realistic simulation**

### Example Session
```bash
$ bun run live

═══════════════════════════════════════════════════
  INTERACTIVE LIVE PAPER TRADING
═══════════════════════════════════════════════════

Network: Binance Smart Chain
Starting Capital: $10,000

> add 10000      # Add $10k

✓ Added $10,000 to balance
New balance: $20,000

🔍 Scanning for new tokens...
[May take 60 seconds between scans]

Found 8 tokens to analyze
TOKEN1: Risk 6.2/10 - SKIP
TOKEN2: Risk 7.8/10 - TRADE ✓

📈 OPEN POSITION 📈
Symbol: TOKEN2
Size: $250.00

> pause          # Pause trading

⏸️  Trading PAUSED

> positions      # Check positions

1. TOKEN2
   P&L: +$45.00 (+18.00%)

> resume         # Resume

▶️  Trading RESUMED

> quit           # Exit when done
```

**Duration:** Run as long as needed (scans every 60 seconds)

**Perfect for:** Serious testing with real market conditions

---

## 3. Quick Demo

**Command:** `bun run demo`

### What It Is
- One-time scan of real blockchain
- Simulates outcomes
- No interactivity
- Quick test

### Features
✅ **Real API test** - Verifies connection
✅ **Fast** - 30-60 seconds
✅ **Simple** - No commands needed
✅ **Good for setup verification**

### When to Use
- ✅ **First-time setup check**
- ✅ **Verify API connections**
- ✅ **Quick functionality test**

### Example
```bash
$ bun run demo

Testing API connections...
✓ DEXScreener: Connected
✓ RPC: Connected (block #79652789)

🔍 Scanning for new tokens...

[Shows analysis and simulated trades]

DEMO COMPLETE
Portfolio: $10,245.67
```

**Duration:** 30-60 seconds

**Perfect for:** Verifying everything works

---

## 4. Auto-Pilot Mode

**Command:** `bun start`

### What It Is
- Fully automated
- Real blockchain data
- No interactivity
- Set and forget

### Features
✅ **Fully automated** - No input needed
✅ **Real tokens** - Live scanning
✅ **Continuous** - Runs until stopped
✅ **Background-friendly** - Let it run

### When to Use
- 🌙 **Overnight runs**
- 📊 **Long-term testing (days)**
- 🤖 **Fully automated operation**
- 📝 **Data collection**

### Example
```bash
$ bun start

Starting Rug Pull Trading Bot...
Network: BSC
Paper Trading: ENABLED

[Runs continuously, scanning every 60s]

[After 5 minutes: Auto stats display]
[After 10 minutes: Auto stats display]
[Keep running...]

[Press CTRL+C to stop]

^C
Shutting down...
Results saved!
```

**Duration:** Until you stop it (CTRL+C)

**Perfect for:** Hands-off testing

---

## 5. Backtest

**Command:** `bun test`

### What It Is
- Pre-programmed scenarios
- No network connection
- Instant results
- 8 test cases

### Features
✅ **Offline** - No internet needed
✅ **Fast** - < 10 seconds
✅ **Predictable** - Same scenarios
✅ **Educational** - Shows strategy logic

### When to Use
- 📚 **Understanding the strategy**
- 🔧 **Testing code changes**
- ✈️ **Offline testing**
- 🎓 **Learning how detection works**

### Example
```bash
$ bun test

Starting Backtest...

Scenario 1/8: Classic Rug Pull
Risk Score: 8.2/10
TRADE - Opened position
STOP_LOSS - Lost -$13.57

Scenario 2/8: Successful Play
Risk Score: 7.4/10
TRADE - Opened position
TAKE_PROFIT - Won +$44.80

[...8 total scenarios...]

Backtest Complete!
Win Rate: 40%
Profit Factor: 1.58
```

**Duration:** < 10 seconds

**Perfect for:** Quick testing and learning

---

## Which Mode Should You Use?

### I'm brand new → **Interactive Demo**
```bash
bun run demo-interactive
```
- Fast-paced
- Learn all commands
- See trading in action
- No waiting

### I want to test with real data → **Interactive Live**
```bash
bun run live
```
- Real blockchain scanning
- Full control
- Add/remove money
- Realistic timing

### I want quick verification → **Quick Demo**
```bash
bun run demo
```
- Tests setup
- Verifies APIs
- 30 seconds

### I want overnight testing → **Auto-Pilot**
```bash
bun start
```
- Hands-off
- Runs for hours/days
- No interaction needed

### I want offline testing → **Backtest**
```bash
bun test
```
- No internet
- Instant
- Learn strategy

---

## Interactive Commands (Modes 1 & 2)

Available in **Interactive Demo** and **Interactive Live**:

### Money
```bash
add 5000         # Add $5,000
remove 1000      # Remove $1,000
reset            # Reset balance
balance          # Show balance (b)
```

### Info
```bash
stats            # Statistics (s)
positions        # Open positions (p)
trades           # Trade history (t)
```

### Control
```bash
pause            # Pause trading
resume           # Resume trading
scan             # Manual scan (live mode only)
quit             # Exit (q)
help             # Show commands
```

---

## Comparison by Speed

| Mode | Token Generation | Update Rate | Total Time |
|------|------------------|-------------|------------|
| Interactive Demo | Every 15s | Every 5s | User decides |
| Interactive Live | Every 60s | Every 10s | User decides |
| Quick Demo | One-time | N/A | 30-60 sec |
| Auto-Pilot | Every 60s | Every 10s | Until stopped |
| Backtest | Instant | Instant | < 10 sec |

---

## Recommended Learning Path

### Day 1: Learn the System
```bash
# 1. Quick verification (1 min)
bun run demo

# 2. Learn interactive commands (10 min)
bun run demo-interactive
# Try: help, add 5000, balance, stats, positions, quit

# 3. Understand strategy (1 min)
bun test
```

### Day 2: Real Data Testing
```bash
# 4. Test with real blockchain (1 hour)
bun run live
# Try all commands with real data
```

### Day 3: Long-Term Testing
```bash
# 5. Overnight run (8 hours)
bun start
# Let it run, check results in morning
```

---

## Feature Matrix

|  | Demo Interactive | Live Interactive | Quick Demo | Auto-Pilot | Backtest |
|---|:---:|:---:|:---:|:---:|:---:|
| Add money | ✅ | ✅ | ❌ | ❌ | ❌ |
| Pause/Resume | ✅ | ✅ | ❌ | ❌ | ❌ |
| Real blockchain | ❌ | ✅ | ✅ | ✅ | ❌ |
| Fast-paced | ✅ | ❌ | ✅ | ❌ | ✅ |
| Interactive | ✅ | ✅ | ❌ | ❌ | ❌ |
| Offline | ✅ | ❌ | ❌ | ❌ | ✅ |

---

## Pro Tips

### For Learning
Use **Interactive Demo** - it's faster and you can practice commands without waiting:
```bash
bun run demo-interactive
```

### For Realistic Testing
Use **Interactive Live** - real data with full control:
```bash
bun run live
```

### For Background Runs
Use **Auto-Pilot** - set it and forget it:
```bash
bun start
```

### For Quick Checks
Use **Quick Demo** or **Backtest**:
```bash
bun run demo    # With network
bun test        # Without network
```

---

## Summary

**Start here:** `bun run demo-interactive`
- Learn all the commands
- Practice adding money
- See trading in action
- Fast-paced and fun

**Then graduate to:** `bun run live`
- Real blockchain data
- Same commands work
- More realistic
- Slower pace

**Finally:** `bun start`
- When you understand it
- Let it run overnight
- Collect real data

---

**Ready to start?**

```bash
cd ~/rug-pull-trader
bun run demo-interactive
```

Then type `help` and start experimenting! 🎮
