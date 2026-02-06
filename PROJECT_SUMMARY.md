# Rug Pull Trading Bot - Project Summary

## What I Built

A complete automated cryptocurrency trading system that:

1. **Scans** for newly launched tokens across multiple blockchains
2. **Analyzes** each token's rug-pull potential using 6 risk factors
3. **Trades** automatically using a paper trading engine (no real money)
4. **Manages** risk with dynamic position sizing and stop-loss/take-profit
5. **Reports** detailed performance statistics and trade logs

## Project Structure

```
rug-pull-trader/
├── src/
│   ├── index.js          # Main bot - runs continuous trading
│   ├── scanner.js        # Finds new tokens and fetches data
│   ├── detector.js       # Analyzes rug-pull risk (0-10 score)
│   ├── paperTrading.js   # Simulated trading engine
│   ├── logger.js         # Colored console output + file logging
│   ├── config.js         # Configuration management
│   └── backtest.js       # Test with simulated scenarios
├── logs/                 # Auto-created: trade logs and results
├── .env                  # Your settings (created from .env.example)
├── package.json          # Dependencies
├── README.md             # Full documentation
├── QUICKSTART.md         # Quick start guide
└── PROJECT_SUMMARY.md    # This file
```

## Core Components

### 1. Token Scanner (`scanner.js`)

**What it does:**
- Queries DEXScreener API for new token listings
- Filters tokens by age (< 7 days), liquidity, volume
- Fetches detailed data: price, liquidity, trading volume, holder info
- Analyzes smart contracts for dangerous functions

**Key Features:**
- Multi-network support (Ethereum, BSC, Polygon, Base)
- Rate-limited API calls
- Automatic retry logic
- Contract bytecode analysis

### 2. Risk Detector (`detector.js`)

**What it does:**
- Scores tokens 0-10 based on rug-pull likelihood
- Analyzes 6 risk dimensions with weighted scoring
- Provides human-readable reasoning
- Calculates position size and exit levels

**Risk Factors (weighted):**
1. **Liquidity Risk** (25%) - Low liquidity, suspicious patterns
2. **Holder Risk** (25%) - Top wallet concentration
3. **Contract Risk** (20%) - Dangerous functions (mint, pause, blacklist)
4. **Trading Risk** (15%) - Wash trading, unusual volume
5. **Age Risk** (10%) - Very new tokens
6. **Price Risk** (5%) - Extreme volatility

**Scoring System:**
- 0-3: Too legitimate (skip)
- 4-6: Medium risk (watch)
- **7-8: Optimal rug-pull candidate (TRADE)** ✅
- 9-10: Too obvious/already rugged (skip)

### 3. Paper Trading Engine (`paperTrading.js`)

**What it does:**
- Simulates trades without real money
- Tracks open positions and closed trades
- Calculates P&L, win rate, profit factor
- Manages portfolio balance

**Features:**
- Dynamic position sizing based on risk score
- Automatic stop-loss and take-profit execution
- Real-time position updates
- Performance statistics tracking
- Trade history export to JSON

**Risk Management:**
- Maximum position size: $200 default
- Risk per trade: 2% of capital
- Stop loss: 10% (adjusted for risk)
- Take profit: 30% (adjusted for risk)
- Balance checks before opening positions

### 4. Logger (`logger.js`)

**What it does:**
- Colored console output (green=success, red=error, cyan=trade)
- File logging with timestamps
- Structured trade reports
- Performance statistics display
- JSON export for analysis

### 5. Main Bot (`index.js`)

**What it does:**
- Orchestrates scanning, analysis, and trading
- Runs two concurrent loops:
  - **Scan loop**: Find new tokens every 60 seconds
  - **Update loop**: Check positions every 10 seconds
- Handles graceful shutdown (CTRL+C)
- Auto-saves results on exit

### 6. Backtester (`backtest.js`)

**What it does:**
- Tests strategy with 8 simulated scenarios
- No network connection required
- Validates detection logic
- Shows expected behavior

**Test Scenarios:**
- Classic rug pulls
- Successful early exits
- Stop-loss triggers
- Various risk levels
- Edge cases

## Configuration System

All settings in `.env` file:

```bash
# Network
NETWORK=bsc                     # ethereum, bsc, polygon, base

# Trading
PAPER_TRADING=true              # Safety: always true
INITIAL_CAPITAL=10000           # Starting balance
MAX_POSITION_SIZE=200           # Max per trade
RISK_PER_TRADE=0.02            # 2% of capital
STOP_LOSS_PERCENT=0.10         # 10% stop loss
TAKE_PROFIT_PERCENT=0.30       # 30% take profit

# Detection
MIN_LIQUIDITY_USD=5000         # Minimum liquidity
MAX_LIQUIDITY_USD=500000       # Maximum liquidity
MAX_HOLDER_CONCENTRATION=0.40  # Max top holder %
MIN_VOLUME_24H=10000          # Minimum daily volume
MIN_RISK_SCORE=7.0            # Only trade 7+
```

## How to Use

### 1. Install
```bash
cd ~/rug-pull-trader
bun install
cp .env.example .env
```

### 2. Run Backtest
```bash
bun run src/backtest.js
```

### 3. Run Live (Paper Trading)
```bash
bun run src/index.js
```

### 4. Stop and View Results
```
CTRL+C
Check logs/ directory
```

## Strategy Explanation

### Entry Criteria

A position is opened when a token meets ALL conditions:

1. ✅ Risk score: 7.0 - 8.5
2. ✅ Liquidity: $5,000 - $500,000
3. ✅ Volume 24h: > $10,000
4. ✅ Age: < 7 days
5. ✅ Has trading activity
6. ✅ Sufficient account balance

### Position Sizing Formula

```javascript
baseSize = accountBalance × riskPerTrade
         = $10,000 × 0.02 = $200

riskMultiplier = max(0.3, 1 - riskScore/20)
              = 1 - 7.5/20 = 0.625

finalSize = baseSize × riskMultiplier
         = $200 × 0.625 = $125

// Higher risk score = smaller position
```

### Exit Logic

**Stop Loss:**
```javascript
adjustedStopLoss = baseStopLoss × (1 + riskScore/50)
                 = 10% × (1 + 7.5/50)
                 = 10% × 1.15 = 11.5%
```

**Take Profit:**
```javascript
adjustedTakeProfit = baseTakeProfit × (1 + riskScore/30)
                   = 30% × (1 + 7.5/30)
                   = 30% × 1.25 = 37.5%
```

**Why this works:**
- Higher risk tokens get tighter stops (protect capital)
- Higher risk tokens get bigger profit targets (compensate for risk)
- Risk/reward ratio stays favorable

### Expected Performance

**Theoretical Win Rate:** 30-50%

Most trades will hit stop-loss because:
- Rug-pulls are unpredictable
- Many fail tokens just fade away
- We're trading scams intentionally

**But:**
- Wins are 30-40% gains
- Losses are limited to 10-12%
- Profit factor can still be > 1.5

**Example:**
- 10 trades total
- 4 wins @ +35% = +140%
- 6 losses @ -11% = -66%
- Net: +74% gain on capital deployed

## Technical Details

### APIs Used

**Free (No Key Required):**
- DEXScreener - Token data, prices, charts
- Public RPC nodes - Blockchain data

**Optional (Improves Accuracy):**
- Etherscan/BSCScan - Holder distribution
- Alchemy/QuickNode - Faster RPC access

### Network Support

| Network  | Chain ID | Currency | DEXs                  |
|----------|----------|----------|-----------------------|
| Ethereum | 1        | ETH      | Uniswap V2/V3        |
| BSC      | 56       | BNB      | PancakeSwap V2/V3    |
| Polygon  | 137      | MATIC    | QuickSwap            |
| Base     | 8453     | ETH      | BaseSwap             |

### Dependencies

- **ethers.js** - Blockchain interaction
- **axios** - HTTP requests
- **chalk** - Colored console output
- **dotenv** - Environment configuration
- **ws** - WebSocket support

## Safety Features

1. ✅ **Paper trading only** - No real money at risk
2. ✅ **Position limits** - Maximum size caps
3. ✅ **Risk limits** - Never risk > configured %
4. ✅ **Automatic stops** - All positions protected
5. ✅ **Balance checks** - Won't overtrade
6. ✅ **Graceful shutdown** - Saves data on exit
7. ✅ **Comprehensive logging** - Full audit trail

## What's NOT Included

This is an analysis and simulation system. It does NOT include:

❌ Real DEX integration (Uniswap, PancakeSwap)
❌ Wallet management
❌ Private key handling
❌ Transaction signing
❌ Gas fee optimization
❌ Slippage protection
❌ MEV protection
❌ Order execution

**Why?** This is educational software. Real trading requires significantly more infrastructure, security, and legal considerations.

## Files Generated

### Log Files
- `logs/trading_YYYY-MM-DD.log` - Daily activity log
- Includes all scans, analyses, trades, errors

### Result Files
- `logs/results/results_*.json` - Trade data export
- Contains: stats, positions, trade history
- Can be imported to spreadsheets for analysis

### Example Log Entry
```
[2026-02-06T14:43:40.631Z] [TRADE] Opened position: SCAM1 @ $0.00001234 | Size: $125.00 | Risk Score: 7.5/10
[2026-02-06T15:12:15.442Z] [TRADE] Closed position: SCAM1 | P&L: +$46.88 (+37.50%) | Reason: TAKE_PROFIT
```

## Performance Metrics Tracked

- **Portfolio Value** - Current total value
- **Total Return** - Profit/loss in $ and %
- **Win Rate** - % of profitable trades
- **Profit Factor** - Total profit ÷ total loss
- **Average Win/Loss** - Mean per trade
- **Max Drawdown** - Worst peak-to-trough decline
- **Sharpe Ratio** - Risk-adjusted returns (planned)

## Limitations & Disclaimers

### Known Limitations

1. **No real execution** - Paper trading only
2. **API rate limits** - Free APIs have limits
3. **Detection accuracy** - Can't detect all rug methods
4. **Market timing** - Prices may be delayed
5. **Network issues** - Depends on API uptime

### Legal Disclaimer

⚠️ **THIS IS EDUCATIONAL SOFTWARE**

- For learning purposes only
- Not financial advice
- No guarantees or warranties
- Trading crypto is extremely risky
- Most traders lose money
- Developers not liable for losses
- Use at your own risk

## Future Enhancements

Potential additions (not included):

- [ ] Real DEX integration
- [ ] Machine learning risk models
- [ ] Web dashboard
- [ ] Telegram/Discord alerts
- [ ] Multi-token portfolio optimization
- [ ] Historical backtesting with real data
- [ ] Advanced charting
- [ ] Social sentiment analysis

## Support & Contributing

**Found a bug?** Open an issue
**Have an idea?** Submit a pull request
**Need help?** Check the docs and code comments

## Final Notes

This project demonstrates:
✅ Real-time crypto scanning
✅ Multi-factor risk analysis
✅ Automated trading logic
✅ Risk management systems
✅ Performance tracking
✅ Professional logging

**But remember:** Trading scams is inherently risky. This system can't predict the future. Many positions will lose money. Use only for education and paper trading.

---

## Quick Commands Reference

```bash
# Install dependencies
bun install

# Run backtest (no network needed)
bun run src/backtest.js

# Run live paper trading
bun run src/index.js

# View logs
cat logs/trading_$(date +%Y-%m-%d).log

# Check results
cat logs/results/backtest_results.json
```

---

**Built with:** Node.js, ethers.js, DEXScreener API
**Purpose:** Educational cryptocurrency trading system
**Status:** Paper trading only - NOT for production use

Good luck and trade responsibly! 🎲📊
