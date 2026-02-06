# ⏩ Week Simulation - Fast Forward Through 7 Days

## 🎯 What It Does

Simulates **an entire week of trading** in about 10 seconds!

See what would happen if you ran the bot 24/7 for 7 days:
- Monday through Sunday
- Realistic token generation
- Actual trading decisions
- Position management
- Daily and weekly results

## 🚀 Run It

```bash
cd ~/rug-pull-trader
bun run week
```

## 📊 What You'll See

### Real-Time Trading
```
📅 DAY 1 - Monday
────────────────────────────────────────────────
  [08:00] OPEN: MOON234 @ $0.00001234 (Risk 7.8/10) Size: $124.50
  [09:00] ✅ CLOSE: MOON234 @ $0.00001698 P&L: +$46.12 (+37.0%) TAKE_PROFIT
  [10:00] OPEN: GEM567 @ $0.00005678 (Risk 7.2/10) Size: $138.20
  [11:00] ❌ CLOSE: GEM567 @ $0.00005040 P&L: -$13.82 (-10.0%) STOP_LOSS
  ...

✅ Day 1 Summary:
  Tokens Scanned: 1,024
  Candidates: 42
  Trades Opened: 38
  Trades Closed: 35
  Day Profit: +$245.67 (+2.46%)
  Balance: $10,245.67
```

### Week Summary
```
📊 WEEK SUMMARY - 7 DAYS RESULTS
────────────────────────────────────────────────

📅 Daily Breakdown:

📈 Monday     | Scanned: 1024 | Traded: 38 | Profit: +$ 245.67
📈 Tuesday    | Scanned: 1198 | Traded: 52 | Profit: +$ 412.33
📈 Wednesday  | Scanned: 1246 | Traded: 58 | Profit: +$ 389.45
📈 Thursday   | Scanned: 1152 | Traded: 48 | Profit: -$ 125.80
📈 Friday     | Scanned:  987 | Traded: 42 | Profit: +$ 198.22
📉 Saturday   | Scanned:  456 | Traded: 15 | Profit: -$  87.45
📉 Sunday     | Scanned:  342 | Traded: 12 | Profit: +$  45.12

Total Tokens Scanned: 6,405
Total Trades: 265
Win Rate: 42.6%
Total Profit: +$1,077.54 (+10.78%)

🏆 Best Day: Tuesday (+$412.33)
💀 Worst Day: Thursday (-$125.80)
```

## 🎓 What It Shows

### Realistic Patterns

**Activity by Day:**
- Monday-Friday: High activity, more tokens
- Saturday-Sunday: Low activity, fewer tokens

**Activity by Hour:**
- Night (00-07): Low
- Day (08-15): High ⭐
- Evening (16-23): Medium

**Token Quality:**
- Weekdays: Better quality tokens
- Weekends: Lower quality
- Peak hours: More opportunities

### Trading Behavior

**What the bot does:**
- Scans tokens every "hour" (simulated)
- Analyzes risk scores
- Opens positions on 7.0-8.5 scores
- Updates positions continuously
- Closes on stop-loss or take-profit
- Manages balance automatically

### Realistic Outcomes

**You'll see:**
- Some trades win big (+30-40%)
- Some trades lose small (-10-12%)
- More losses than wins (60% losses, 40% wins)
- But total profit positive (big wins > small losses)
- Streaky performance (good days, bad days)
- Weekends slower than weekdays

## 💡 Key Insights

### What You Learn

1. **Trade Frequency**
   - Busy days: 50-70 trades
   - Slow days: 10-20 trades
   - Weekend vs weekday difference

2. **Win Rate Reality**
   - Expect 35-45% win rate
   - More losses than wins
   - Still profitable overall

3. **Profit Patterns**
   - Some days: +$400
   - Some days: -$150
   - Net weekly: Usually positive

4. **Time Matters**
   - Best hours: 12:00-20:00 UTC
   - Best days: Tue-Thu
   - Worst: Weekends

## 🎯 Use Cases

### Test Strategy Changes

**Before changing settings:**
```bash
# Run with current settings
bun run week
# Note: +$1,077 profit

# Change .env
MIN_RISK_SCORE=6.5

# Run again
bun run week
# Note: +$1,456 profit (better!)
```

### Compare Different Capital

**Test scaling:**
```bash
# $10k account
INITIAL_CAPITAL=10000 bun run week

# $50k account
INITIAL_CAPITAL=50000 bun run week

# See how it scales
```

### Understand Volatility

**See what happens:**
- During good weeks
- During bad weeks
- With different risk settings
- With different position sizes

## ⚙️ How It Works

### Simulation Logic

1. **7 Days Loop**
   - Monday through Sunday
   - Different activity levels

2. **24 Hours Per Day**
   - Each hour simulated
   - Token generation varies
   - Position updates

3. **Realistic Tokens**
   - Price, liquidity, volume
   - Contract flags
   - Holder data
   - Risk scoring

4. **Real Trading Logic**
   - Same detector
   - Same position sizing
   - Same stop-loss/take-profit
   - Same risk management

## 🔧 Technical Details

### Token Generation

**Per hour:**
- Night: ~10-20 tokens
- Day: ~40-90 tokens
- Peak: ~60-100 tokens

**Quality distribution:**
- 70% low quality (skip)
- 20% medium quality (maybe trade)
- 10% high quality (trade)

### Price Movement

**Simulated realistically:**
- 10% rug instantly
- 15% big dumps
- 25% small dumps
- 25% small pumps
- 15% big pumps
- 10% moon shots

### Position Management

**Closing triggers:**
- Stop loss: -10-12%
- Take profit: +30-40%
- End of day: 30% random close
- Held too long: Forced close

## 📈 Expected Results

### Typical Week

**Optimistic:**
```
Trades: 250-350
Win Rate: 45%
Total Profit: +$1,200 to +$2,000
ROI: +12% to +20%
```

**Realistic:**
```
Trades: 200-300
Win Rate: 40%
Total Profit: +$800 to +$1,500
ROI: +8% to +15%
```

**Pessimistic:**
```
Trades: 150-250
Win Rate: 35%
Total Profit: +$300 to +$800
ROI: +3% to +8%
```

### Variance

**Some weeks:**
- 🚀 +20% (lucky!)
- 📊 +10% (typical)
- 📉 +3% (unlucky)
- 💀 -5% (bad luck)

**Over many weeks:**
- Average: +8-12%
- Best: +25%
- Worst: -10%

## 🎮 Try It Now

```bash
cd ~/rug-pull-trader
bun run week
```

**Takes 10 seconds, shows you a whole week!**

## 💡 Pro Tips

### Run Multiple Times

```bash
# Run 5 times, compare
bun run week  # Result 1
bun run week  # Result 2
bun run week  # Result 3
bun run week  # Result 4
bun run week  # Result 5

# Average the results
```

### Test Different Settings

```bash
# Conservative
MIN_RISK_SCORE=7.5 bun run week

# Moderate
MIN_RISK_SCORE=7.0 bun run week

# Aggressive
MIN_RISK_SCORE=6.5 bun run week

# Compare which is best!
```

### Stress Test

```bash
# Tiny account
INITIAL_CAPITAL=1000 bun run week

# Normal account
INITIAL_CAPITAL=10000 bun run week

# Large account
INITIAL_CAPITAL=100000 bun run week
```

## ⚠️ Remember

**This is simulation:**
- Uses realistic patterns
- Not actual market data
- Results will vary
- Good for understanding behavior
- NOT a prediction of real results

**Real trading would be:**
- More volatile
- More losses
- Slippage, fees, failures
- Much harder

**Use this to:**
- ✅ Learn bot behavior
- ✅ Test settings
- ✅ Understand patterns
- ✅ See what's possible
- ❌ NOT predict real profits

---

**Ready to see a week of trading in 10 seconds?**

```bash
bun run week
```
