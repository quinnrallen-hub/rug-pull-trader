# 📊 Online Historical Data - Instant Testing

## 🎯 No More Waiting!

**Instead of waiting hours to collect data, fetch it instantly from online sources!**

### Old Way (Slow)
```bash
bun run collect-data 120  # Wait 2 hours... ⏰
```

### New Way (Fast)
```bash
bun run fetch-data  # Get 200 tokens in 2-3 minutes! ⚡
```

---

## 🚀 Quick Start

**Get historical data and test in 5 minutes:**

```bash
cd ~/rug-pull-trader

# Step 1: Fetch data from online APIs (2-3 min)
bun run fetch-data

# Step 2: Run backtest (instant)
bun run backtest-historical

# Step 3: Apply recommendations
nano .env

# Done!
```

---

## 📊 How It Works

### Data Sources

The bot fetches from **multiple public APIs**:

1. **DEXScreener API** (Free, no key required)
   - Trending tokens
   - Real-time pair data
   - Volume, liquidity, price

2. **GeckoTerminal API** (Free, no key required)
   - New pool launches
   - Recent tokens
   - Trading metrics

3. **Combined Results**
   - Merges data from both sources
   - Removes duplicates
   - Enriches with additional info

### What You Get

**Per token:**
- ✅ Price (USD)
- ✅ Liquidity
- ✅ 24h Volume
- ✅ Price changes
- ✅ Transaction count
- ✅ Token age
- ✅ DEX info
- ✅ Contract data (simulated)
- ✅ Holder data (simulated)

---

## 🎮 Commands

### Basic Usage

**Fetch 200 tokens from BSC:**
```bash
bun run fetch-data
```

**Fetch from specific chain:**
```bash
bun run fetch-data ethereum      # Ethereum
bun run fetch-data bsc           # Binance Smart Chain
bun run fetch-data polygon       # Polygon
bun run fetch-data base          # Base
```

**Fetch specific amount:**
```bash
bun run fetch-data bsc 50        # 50 tokens
bun run fetch-data bsc 100       # 100 tokens
bun run fetch-data bsc 300       # 300 tokens
```

**Include known rug-pulls:**
```bash
bun run fetch-data bsc 200 --rugged
```

### Advanced Usage

**Multiple chains:**
```bash
# Fetch from BSC
bun run fetch-data bsc 100

# Fetch from Ethereum
bun run fetch-data ethereum 100

# Now backtest shows combined data!
bun run backtest-historical
```

**Quick test:**
```bash
# Just 20 tokens for quick testing
bun run fetch-data bsc 20
```

**Large dataset:**
```bash
# 500 tokens for thorough analysis
bun run fetch-data bsc 500
```

---

## 📈 Example Output

```bash
$ bun run fetch-data bsc 100

📊 Online Historical Data Fetcher

Fetching 100 tokens from bsc...
This may take 2-5 minutes...

═══════════════════════════════════════════════════
  ONLINE HISTORICAL DATA FETCHER
═══════════════════════════════════════════════════

Chain: bsc
Target tokens: 100

Fetching historical data from multiple sources...
───────────────────────────────────────────────────

Fetching tokens from DEXScreener (bsc)...
Fetching trending tokens...
✓ Found 50 token pairs
DEXScreener: 50 tokens

Fetching tokens from GeckoTerminal (bsc)...
Fetching new pools...
✓ Found 30 new pools
GeckoTerminal: 30 tokens

───────────────────────────────────────────────────
Enriching token data...
  [1/80] MOON - Complete
  [2/80] SAFE - Complete
  [3/80] GEM - Complete
  ...
  [80/80] DEGEN - Complete

───────────────────────────────────────────────────
✓ Saved 80 tokens to historical_data/online_data_2026-02-06_123456.json

═══════════════════════════════════════════════════

Data Fetch Complete!
Total tokens: 80
File: historical_data/online_data_2026-02-06_123456.json

Next step: bun run backtest-historical

✓ Complete! Run backtesting now:
  bun run backtest-historical
```

---

## 🎯 Complete Workflow

### Method 1: Online Data (Fast - 5 minutes)

```bash
# 1. Fetch online data (2-3 min)
bun run fetch-data bsc 200

# 2. Backtest (instant)
bun run backtest-historical

# 3. See results
# Shows optimal settings automatically!

# 4. Apply to .env
nano .env
# Update MIN_RISK_SCORE and MAX_RISK_SCORE

# 5. Test optimized bot
bun run demo-interactive
```

### Method 2: Live Collection (Slow - Hours)

```bash
# 1. Collect live data (1-8 hours)
bun run collect-data 120

# 2. Backtest (instant)
bun run backtest-historical

# 3-5. Same as above
```

### Method 3: Hybrid (Best)

```bash
# Get quick results with online data
bun run fetch-data bsc 100
bun run backtest-historical

# Then collect live data for verification
bun run collect-data 60

# Compare both backtests
bun run backtest-historical online_data_*.json
bun run backtest-historical tokens_*.json
```

---

## 🆚 Comparison

| Method | Speed | Data Quality | Best For |
|--------|-------|--------------|----------|
| **Online Fetch** | ⚡ 2-3 min | Good | Quick testing, learning |
| **Live Collection** | 🐌 Hours | Excellent | Thorough analysis |
| **Hybrid** | ⚡🐌 Both | Best | Complete picture |

---

## 💡 What Gets Fetched

### Real Data (from APIs)

- ✅ Token address
- ✅ Symbol & name
- ✅ Current price (USD)
- ✅ Liquidity (USD)
- ✅ 24h volume
- ✅ 24h price change
- ✅ Transaction count
- ✅ Token age
- ✅ DEX info
- ✅ Trading pair details

### Simulated Data (added locally)

- 🎲 Contract functions (mint, pause, etc.)
- 🎲 Holder distribution
- 🎲 Contract verification status
- 🎲 Code size

**Why simulated?**
- Contract analysis requires RPC calls (slow)
- Holder data requires API keys
- For backtesting, simulated data works fine
- Still shows strategy performance

---

## 🔬 Advanced Features

### Include Known Rug-Pulls

```bash
bun run fetch-data bsc 200 --rugged
```

**What it does:**
- Searches for tokens with >90% price drop
- Marks them as rugged
- Adds to dataset
- Helps test detection accuracy

**Example:**
```
Searching for known rug-pulled tokens...
✓ Found 23 likely rug-pulled tokens

Total dataset:
- 200 normal tokens
- 23 rugged tokens
- 223 total
```

### Multiple Data Files

```bash
# Fetch different datasets
bun run fetch-data bsc 100        # File: online_data_2026-02-06_001.json
bun run fetch-data ethereum 100   # File: online_data_2026-02-06_002.json

# List all data files
ls historical_data/

# Backtest specific file
bun run backtest-historical online_data_2026-02-06_001.json
bun run backtest-historical online_data_2026-02-06_002.json
```

### Compare Networks

```bash
# Fetch from all networks
bun run fetch-data bsc 100
bun run fetch-data ethereum 100
bun run fetch-data polygon 100
bun run fetch-data base 100

# Backtest each
bun run backtest-historical online_data_*_bsc_*.json
bun run backtest-historical online_data_*_ethereum_*.json

# See which network has better opportunities!
```

---

## 🎯 Pro Tips

### For Quick Testing

```bash
# Small fast dataset
bun run fetch-data bsc 20
bun run backtest-historical
```

**Good for:**
- Learning the system
- Testing code changes
- Quick experiments

### For Accurate Results

```bash
# Large comprehensive dataset
bun run fetch-data bsc 300
bun run backtest-historical
```

**Good for:**
- Finding optimal settings
- Strategy validation
- Production configuration

### For Best Results

```bash
# 1. Quick online data
bun run fetch-data bsc 200

# 2. Backtest it
bun run backtest-historical

# 3. Collect live data to verify
bun run collect-data 120

# 4. Compare both
# Use whichever gives better insights
```

---

## 📊 Data Quality

### Online Data

**Pros:**
- ✅ Instant (2-3 minutes)
- ✅ Large datasets (100-500 tokens)
- ✅ Real price/liquidity data
- ✅ Good for initial testing

**Cons:**
- ❌ No actual contract analysis
- ❌ Simulated holder data
- ❌ Snapshot only (not historical tracking)

### Live Collection

**Pros:**
- ✅ Real contract analysis
- ✅ Actual holder data (if API keys)
- ✅ Can track price over time
- ✅ Most accurate

**Cons:**
- ❌ Slow (hours of waiting)
- ❌ Smaller datasets
- ❌ Depends on market activity

### Recommendation

**Start with online data for:**
1. Quick testing
2. Learning the system
3. Initial optimization
4. Finding rough parameters

**Use live collection for:**
1. Final validation
2. Production settings
3. Ongoing optimization
4. Real-world verification

---

## 🚨 Troubleshooting

### No tokens found

```bash
# Try different chain
bun run fetch-data ethereum

# Or reduce amount
bun run fetch-data bsc 50
```

### API errors

```bash
# Wait a moment and retry
# Public APIs have rate limits

# Wait 2 minutes, then:
bun run fetch-data bsc 100
```

### Too slow

```bash
# Reduce token count
bun run fetch-data bsc 20  # Much faster
```

---

## 🎯 Real Example

**Complete workflow from scratch:**

```bash
cd ~/rug-pull-trader

# Fetch historical data (2 min)
$ bun run fetch-data bsc 150

📊 Fetching 150 tokens...
✓ DEXScreener: 80 tokens
✓ GeckoTerminal: 70 tokens
✓ Saved 150 tokens

# Run backtest (instant)
$ bun run backtest-historical

Performance by Risk Score:
────────────────────────────────────────
Score  | Win Rate | Total P&L
────────────────────────────────────────
7.5    |    48.0% |   +124%   ⭐
8.0    |    44.0% |   +89%
────────────────────────────────────────

🏆 BEST: Moderate (6.5-8.5)
   Win Rate: 46.7%
   Total P&L: +156%

💡 RECOMMENDED:
   MIN_RISK_SCORE=6.5
   MAX_RISK_SCORE=8.5

# Apply settings
$ nano .env
# Set MIN_RISK_SCORE=6.5
# Set MAX_RISK_SCORE=8.5

# Test!
$ bun run demo-interactive

# See improvement! 🚀
```

---

## 🎓 Summary

**Online data fetching:**
- ⚡ **Fast** - 2-3 minutes vs hours
- 📊 **Large datasets** - 100-500 tokens instantly
- 🎯 **Good enough** - For backtesting and optimization
- 🆓 **Free** - No API keys needed
- 🚀 **Start here** - Then verify with live collection

**Commands:**
```bash
bun run fetch-data              # Get 200 BSC tokens
bun run fetch-data bsc 100      # Get 100 BSC tokens
bun run fetch-data ethereum     # Get Ethereum tokens
bun run backtest-historical     # Test strategy
```

**Workflow:**
```
1. Fetch data (2-3 min)
   ↓
2. Backtest (instant)
   ↓
3. Apply settings (30 sec)
   ↓
4. Test optimized bot
   ↓
5. Profit! (fake money 😄)
```

---

**Ready to test?**

```bash
cd ~/rug-pull-trader
bun run fetch-data
# Wait 2-3 minutes...
bun run backtest-historical
```

That's it! No more waiting hours for data! 🎉
