# Rug Pull Trading Bot

An automated trading system that detects and capitalizes on potential cryptocurrency rug-pull scams using advanced risk analysis and paper trading.

## ⚠️ Disclaimer

**THIS SOFTWARE IS FOR EDUCATIONAL PURPOSES ONLY**

- Trading cryptocurrencies involves substantial risk of loss
- Attempting to profit from rug-pulls is extremely high-risk
- This bot does NOT guarantee profits and can result in significant losses
- Only trade with money you can afford to lose
- The developers are NOT responsible for any financial losses
- Use paper trading mode extensively before considering real funds

## Features

- **Multi-Network Support**: Ethereum, BSC, Polygon, Base
- **Advanced Risk Scoring**: 6-factor analysis system (0-10 scale)
- **Paper Trading**: Test strategies without risking real money
- **Real-time Monitoring**: Continuous position tracking and updates
- **Smart Contract Analysis**: Detects dangerous functions (mint, pause, blacklist)
- **Risk Management**: Dynamic position sizing and stop-loss/take-profit
- **Comprehensive Logging**: Detailed trade logs and performance analytics

## Risk Detection System

The bot analyzes tokens across 6 dimensions:

1. **Liquidity Risk** (25% weight)
   - Low liquidity = higher rug risk
   - Excessive volume vs liquidity = wash trading
   - Sudden liquidity changes

2. **Holder Distribution** (25% weight)
   - Top wallet concentration
   - Total holder count
   - Whale wallet analysis

3. **Contract Analysis** (20% weight)
   - Mint functions (red flag)
   - Pause/blacklist functions
   - Contract verification status

4. **Trading Activity** (15% weight)
   - Transaction volume patterns
   - Buy/sell ratio
   - Wash trading detection

5. **Token Age** (10% weight)
   - Newer = higher risk but higher opportunity
   - Optimal window: 6-48 hours old

6. **Price Action** (5% weight)
   - Extreme volatility detection
   - Pump and dump patterns

### Risk Score Interpretation

- **0-3**: Too legitimate (skip - no rug potential)
- **4-6**: Medium risk (watch mode)
- **7-8**: High risk (optimal rug-pull candidate) ✅
- **9-10**: Extreme risk (skip - likely already rugged)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rug-pull-trader
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
cp .env.example .env
nano .env  # Edit with your settings
```

## Configuration

Edit `.env` file:

```bash
# Network Selection
NETWORK=bsc  # Options: ethereum, bsc, polygon, base

# RPC URLs (get free keys from Alchemy, Infura, or QuickNode)
BSC_RPC_URL=https://bsc-dataseed.binance.org/
ETH_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Trading Parameters
PAPER_TRADING=true
INITIAL_CAPITAL=10000
MAX_POSITION_SIZE=200
RISK_PER_TRADE=0.02  # 2% of capital per trade
STOP_LOSS_PERCENT=0.10  # 10% stop loss
TAKE_PROFIT_PERCENT=0.30  # 30% take profit

# Detection Thresholds
MIN_LIQUIDITY_USD=5000
MAX_LIQUIDITY_USD=500000
MAX_HOLDER_CONCENTRATION=0.40
MIN_VOLUME_24H=10000
MIN_RISK_SCORE=7.0  # Only trade tokens scoring 7+
```

## Usage

### Interactive Mode (Recommended)

Full control with real-time commands:

```bash
npm run live
```

**Features:**
- ✅ Add/remove fake money on the fly
- ✅ Pause/resume trading
- ✅ Check stats, positions, trades anytime
- ✅ Manual scan triggers
- ✅ Real-time control

**Commands while running:**
```bash
add 5000        # Add $5,000 to balance
balance         # Check balance
stats           # Show statistics
positions       # View open positions
pause           # Pause new trades
resume          # Resume trading
quit            # Exit and save
```

See `INTERACTIVE_MODE.md` for full guide.

### Quick Demo

Single scan cycle with simulated outcomes:

```bash
npm run demo
```

Perfect for first-time testing (30 seconds).

### Auto-Pilot Mode

Fully automated continuous trading:

```bash
npm start
```

The bot will:
- Scan for new tokens every 60 seconds
- Analyze each token's rug-pull potential
- Automatically open positions on high-scoring candidates
- Monitor positions and execute stop-loss/take-profit
- Display performance statistics every 5 minutes
- Save results to `logs/` directory

### Backtest

Test the strategy with simulated scenarios:

```bash
npm test
```

This runs 8 pre-configured scenarios including:
- Classic rug pulls
- Successful early exits
- Stop-loss triggers
- Various risk levels

## Strategy Overview

### Entry Criteria

A token must meet ALL of the following:

1. Risk score between 7.0 and 8.5
2. Liquidity: $5,000 - $500,000
3. 24h volume > $10,000
4. Age < 7 days
5. Some trading activity (txns > 10)
6. Available capital in account

### Position Sizing

Position size is dynamically calculated:

```javascript
baseSize = accountBalance * riskPerTrade  // 2% default
riskMultiplier = max(0.3, 1 - riskScore/20)  // Higher risk = smaller size
finalSize = min(baseSize * riskMultiplier, maxPositionSize)
```

Example:
- Account: $10,000
- Risk per trade: 2%
- Risk score: 7.5
- Base size: $200
- Risk multiplier: 0.625
- Final position: $125

### Exit Strategy

**Stop Loss**: Dynamic based on risk score
```javascript
stopLossPercent = baseStopLoss * (1 + riskScore/50)
// Risk 7.5 = 10% * 1.15 = 11.5% stop loss
```

**Take Profit**: Scaled for higher risk
```javascript
takeProfitPercent = baseTakeProfit * (1 + riskScore/30)
// Risk 7.5 = 30% * 1.25 = 37.5% take profit
```

## API Requirements

### Free APIs (No Key Required)
- **DEXScreener**: Token data, prices, liquidity
- **RPC Nodes**: On-chain data (use public endpoints)

### Optional APIs (Improve Accuracy)
- **Etherscan/BSCScan**: Holder distribution, contract verification
- **QuickNode/Alchemy**: Faster RPC access

Get free API keys:
- Etherscan: https://etherscan.io/apis
- BSCScan: https://bscscan.com/apis
- Alchemy: https://www.alchemy.com/
- QuickNode: https://www.quicknode.com/

## File Structure

```
rug-pull-trader/
├── src/
│   ├── index.js          # Main trading bot
│   ├── scanner.js        # Token discovery and data fetching
│   ├── detector.js       # Rug-pull risk analysis
│   ├── paperTrading.js   # Paper trading engine
│   ├── logger.js         # Logging and reporting
│   ├── config.js         # Configuration management
│   └── backtest.js       # Backtesting framework
├── logs/                 # Trade logs and results
├── .env                  # Environment configuration
├── package.json
└── README.md
```

## Performance Monitoring

The bot tracks:

- **Portfolio Value**: Total account value
- **Win Rate**: Percentage of profitable trades
- **Profit Factor**: Total profit ÷ total loss
- **Average Win/Loss**: Mean profit/loss per trade
- **Max Drawdown**: Largest peak-to-trough decline
- **Sharpe Ratio**: Risk-adjusted returns (planned)

Results are saved to:
- `logs/trading_YYYY-MM-DD.log` - Daily trading log
- `logs/results/results_*.json` - Detailed trade data

## Safety Features

1. **Paper Trading Default**: Must explicitly disable to use real funds
2. **Position Limits**: Maximum position size caps
3. **Risk Per Trade Limit**: Never risk more than configured %
4. **Automatic Stop Loss**: All positions have predefined exits
5. **Balance Checks**: Won't open positions without sufficient funds
6. **Graceful Shutdown**: Saves all data on CTRL+C

## Known Limitations

1. **No Order Execution**: This is a detection/analysis system only
2. **Paper Trading Only**: Real trading requires DEX integration (not included)
3. **API Rate Limits**: Free APIs have rate limits
4. **Market Conditions**: Extreme volatility may cause issues
5. **Smart Contract Risk**: Cannot detect all rug-pull methods
6. **Network Latency**: Prices may be delayed

## Future Enhancements

- [ ] DEX integration for real trading (PancakeSwap, Uniswap)
- [ ] Machine learning risk models
- [ ] Telegram/Discord notifications
- [ ] Web dashboard for monitoring
- [ ] Trailing stop-loss
- [ ] Multi-token portfolio optimization
- [ ] Historical backtesting with real data
- [ ] Gas optimization strategies

## Contributing

This is an educational project. Contributions welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - See LICENSE file

## Support

For issues or questions:
- Open a GitHub issue
- Check existing documentation
- Review code comments

## Legal Notice

This software is provided "as-is" without warranty. Trading cryptocurrencies is risky. The developers are not liable for any losses. Always do your own research (DYOR) and never invest more than you can afford to lose.

**Remember**: If it sounds too good to be true, it probably is. Most rug-pulls are designed to trap exactly this kind of trading strategy.

---

**Built for educational purposes. Trade responsibly.**
