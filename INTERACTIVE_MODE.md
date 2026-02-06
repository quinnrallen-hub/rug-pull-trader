# Interactive Live Paper Trading Guide

## What's New?

**Interactive Mode** gives you full control over your paper trading bot with real-time commands!

### New Features:

✅ **Add/Remove Fake Money** - Adjust your balance on the fly
✅ **Pause/Resume Trading** - Control when to open new positions
✅ **Real-time Commands** - Type commands while bot is running
✅ **Live Stats** - Check performance anytime
✅ **Manual Scanning** - Trigger scans on demand
✅ **Position Monitoring** - See all open positions instantly

## Quick Start

```bash
cd ~/rug-pull-trader
bun run live
```

The bot starts and waits for your commands!

## Interactive Commands

### 💰 Money Management

**Add Money:**
```bash
add 5000       # Add $5,000 to balance
add 10000      # Add $10,000
add 500        # Add $500
```

**Remove Money:**
```bash
remove 1000    # Remove $1,000
remove 500     # Remove $500
```

**Reset Balance:**
```bash
reset          # Back to initial capital
```

**Check Balance:**
```bash
balance        # Show current balance
b              # Short version
```

### 📊 Information Commands

**Show Statistics:**
```bash
stats          # Full trading stats
s              # Short version
```

**Show Open Positions:**
```bash
positions      # All open positions
p              # Short version
```

**Show Trade History:**
```bash
trades         # Recent trades
t              # Short version
```

### ⚙️ Control Commands

**Pause Trading:**
```bash
pause          # Stop opening new positions
               # (keeps monitoring existing ones)
```

**Resume Trading:**
```bash
resume         # Continue opening positions
```

**Manual Scan:**
```bash
scan           # Trigger scan immediately
```

**Exit:**
```bash
quit           # Save and exit
q              # Short version
exit           # Alternative
```

**Help:**
```bash
help           # Show command list
```

## Example Session

### Starting the Bot

```bash
$ bun run live

═══════════════════════════════════════════════════
  INTERACTIVE LIVE PAPER TRADING
═══════════════════════════════════════════════════

Network: Binance Smart Chain
Starting Capital: $10,000
Current Balance: $10,000

Type "help" for commands or "quit" to exit
───────────────────────────────────────────────────────

Starting initial scan...

🔍 Scanning for new tokens...
Found 12 tokens to analyze
TOKEN1: Risk 6.2/10 - SKIP - Outside optimal risk range
TOKEN2: Risk 7.8/10 - TRADE - Optimal rug-pull candidate

📈 OPEN POSITION 📈
Symbol: TOKEN2
Entry: $0.00001234
Size: $118.00
Stop Loss: $0.00001085
Take Profit: $0.00001698
```

### Using Commands

**Check your balance:**
```
> balance

──────────────────────────────────────────────────
💰 BALANCE SUMMARY
──────────────────────────────────────────────────
Cash:              $9,882
Open Positions:    $118
Portfolio Total:   $10,000
Initial Capital:   $10,000
P&L:               $0.00 (0.00%)
──────────────────────────────────────────────────
```

**Add more money:**
```
> add 5000

✓ Added $5,000 to balance
New balance: $14,882
Portfolio value: $15,000
```

**Check positions:**
```
> positions

──────────────────────────────────────────────────────────────────────
📈 OPEN POSITIONS
──────────────────────────────────────────────────────────────────────

1. TOKEN2
   Entry:  $0.00001234
   Current: $0.00001456
   Size:    $118.00
   P&L:     +$21.23 (+18.00%)
   Stop:    $0.00001085
   Target:  $0.00001698
──────────────────────────────────────────────────────────────────────
```

**Position hits take profit:**
```
📉 CLOSE POSITION 📉
Symbol: TOKEN2
Exit: $0.00001698
P&L: +$44.12 (+37.39%)
Reason: TAKE_PROFIT
Hold Time: 2.3 hours
```

**Check stats:**
```
> stats

═══════════════════════════════════════════════════
Trading Performance Statistics
═══════════════════════════════════════════════════
Portfolio Value: $15,044.12
Cash Balance: $15,044.12
Initial Capital: $10,000.00
Total Return: $5,044.12 (50.44%)

Trading Stats:
Total Trades: 1
Winning Trades: 1
Losing Trades: 0
Win Rate: 100.00%

Profit Metrics:
Total Profit: $44.12
Total Loss: $0.00
Avg Win: $44.12
Avg Loss: $0.00
Profit Factor: ∞
Max Drawdown: 0.00%
═══════════════════════════════════════════════════
```

**Pause trading:**
```
> pause

⏸️  Trading PAUSED - No new positions will be opened
Existing positions will continue to be monitored
Type "resume" to continue trading
```

**Resume:**
```
> resume

▶️  Trading RESUMED - Will open new positions
```

**Exit:**
```
> quit

Shutting down...

═══════════════════════════════════════════════════
[Final stats displayed]
═══════════════════════════════════════════════════

Results saved to: logs/results/results_2026-02-06_1675432123.json
Goodbye! 👋
```

## Use Cases

### 1. Testing Different Capital Amounts

Start with $10k, see how it performs, then add more:

```bash
# Start bot
bun run live

# Trade for 1 hour with $10k
# Check results
> stats

# Add more capital
> add 10000

# Continue trading with $20k
# Compare performance
```

### 2. Simulating Deposits/Withdrawals

Simulate adding profits or withdrawing funds:

```bash
# Made $500 profit, "withdraw" it
> remove 500

# Want to trade more, "deposit" funds
> add 1000
```

### 3. Risk Management Testing

Test different balance levels:

```bash
# Start conservative
reset            # $10k

# Add to test aggressive sizing
add 40000        # Now $50k

# See how position sizes change
positions
```

### 4. Pausing During High Volatility

Market going crazy? Pause new trades:

```bash
# Pause new positions
pause

# Monitor existing positions
positions

# Resume when calm
resume
```

### 5. Recovery Testing

Lost money? Add more and test recovery:

```bash
# Down to $8,000
balance

# Add capital
add 5000         # Now $13k

# Continue trading
# Measure recovery performance
```

## What Happens When You Add Money?

**Adding $5,000 to a $10,000 account:**

Before:
- Cash: $10,000
- Risk per trade: 2% = $200
- Max position: $200

After adding $5,000:
- Cash: $15,000
- Risk per trade: Still 2% but now = $300
- Max position: Still $200 (capped)

**So:** You can open more positions (more cash) but each position size increases proportionally.

## What Happens When You Remove Money?

**Removing $3,000 from $10,000:**

Before:
- Cash: $10,000
- Can open 50 positions of $200 each

After removing $3,000:
- Cash: $7,000
- Can open 35 positions of $200 each

**Important:** Cannot remove more than available cash balance!

## Tips for Interactive Mode

### DO:

✅ **Add money to test higher capital** - See how bot performs with $50k vs $10k
✅ **Use pause before major news** - Avoid opening positions during events
✅ **Check positions regularly** - Monitor your open trades
✅ **Test recovery scenarios** - Add money after drawdowns
✅ **Use balance command often** - Track your P&L

### DON'T:

❌ **Add money to chase losses** - This mimics bad real trading behavior
❌ **Remove all your cash** - Need money to trade!
❌ **Spam commands** - Let bot work between commands
❌ **Forget it's fake money** - Still practice good habits
❌ **Expect instant trades** - Scans happen every 60 seconds

## Keyboard Shortcuts

While the bot is running, you can type commands anytime:

| Command | Shortcut | What it does |
|---------|----------|--------------|
| balance | b | Quick balance check |
| stats | s | Quick stats |
| positions | p | View positions |
| trades | t | View trades |
| quit | q | Exit |

## Background Operation

The bot runs three loops simultaneously:

**Scan Loop (every 60 seconds):**
- Finds new tokens
- Analyzes risk
- Opens positions (if not paused)

**Update Loop (every 10 seconds):**
- Checks open position prices
- Triggers stop-loss/take-profit
- Closes positions

**Stats Loop (every 5 minutes):**
- Displays performance stats
- Auto-updates you on progress

**You can type commands at any time without interrupting these loops!**

## Monitoring Long-Term Runs

### Run Overnight:

```bash
# Start bot
bun run live

# Let it run...
# Check in morning:
> stats
> trades
> balance

# Add more capital if doing well
> add 5000

# Or quit
> quit
```

### Multi-Day Testing:

```bash
# Day 1: Start with $10k
bun run live

# End of day: Check performance
> stats

# Day 2: Add "new deposit"
> add 2000

# Day 3: Check cumulative results
> stats
> trades
```

## Comparing Strategies

Test different capital levels:

**Run 1: Small Account**
```bash
bun run live
> reset              # $10k
# Trade for 24 hours
> stats              # Record results
> quit
```

**Run 2: Large Account**
```bash
bun run live
> add 40000          # $50k total
# Trade for 24 hours
> stats              # Compare results
> quit
```

**Question:** Does higher capital = better %returns? Test and find out!

## Real-Time Adjustments

Change your trading based on performance:

**Doing well?** Add more capital:
```bash
> stats
Portfolio Value: $12,500
Total Return: +25%

> add 10000          # Scale up
```

**Losing money?** Reduce risk:
```bash
> stats
Portfolio Value: $8,500
Total Return: -15%

> remove 3000        # Scale down
> pause              # Stop new trades
```

## Command Reference Card

```
═══════════════════════════════════════════════════
  INTERACTIVE COMMAND REFERENCE
═══════════════════════════════════════════════════

MONEY
  add <amount>     Add fake money
  remove <amount>  Remove money
  reset            Reset to start
  balance (b)      Show balance

INFO
  stats (s)        Show statistics
  positions (p)    Show open trades
  trades (t)       Show history

CONTROL
  pause            Stop new positions
  resume           Resume trading
  scan             Manual scan now
  quit (q)         Exit and save

HELP
  help             Show commands
═══════════════════════════════════════════════════
```

## Troubleshooting

**Commands not working?**
- Make sure you press Enter after typing
- Commands are case-insensitive
- Check spelling

**Bot not trading?**
- Check if paused: type `resume`
- Verify balance: type `balance`
- Manual scan: type `scan`

**Want to stop?**
- Type `quit` or `q`
- Or press CTRL+C (saves automatically)

## Next Steps

1. **Start the interactive bot:**
   ```bash
   cd ~/rug-pull-trader
   bun run live
   ```

2. **Try basic commands:**
   ```
   help
   balance
   add 5000
   stats
   ```

3. **Let it trade for 1-2 hours**

4. **Experiment with different capital levels**

5. **Compare results**

## Remember

This is **fake money** for **learning**:
- Practice good risk management
- Test different strategies
- Learn from wins AND losses
- Build good trading habits
- Never use real money without understanding risks

---

**Ready to start?**

```bash
cd ~/rug-pull-trader
bun run live
```

Then type `help` to see all commands!

Happy interactive paper trading! 🎮📈
