import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Network Configuration
  network: process.env.NETWORK || 'bsc',
  rpcUrl: process.env.NETWORK === 'ethereum'
    ? process.env.ETH_RPC_URL
    : process.env.BSC_RPC_URL,

  // Trading Parameters
  paperTrading: process.env.PAPER_TRADING !== 'false',
  initialCapital: parseFloat(process.env.INITIAL_CAPITAL) || 10000,
  maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE) || 200,
  riskPerTrade: parseFloat(process.env.RISK_PER_TRADE) || 0.02,
  stopLossPercent: parseFloat(process.env.STOP_LOSS_PERCENT) || 0.10,
  takeProfitPercent: parseFloat(process.env.TAKE_PROFIT_PERCENT) || 0.30,

  // Detection Thresholds
  minLiquidityUSD: parseFloat(process.env.MIN_LIQUIDITY_USD) || 5000,
  maxLiquidityUSD: parseFloat(process.env.MAX_LIQUIDITY_USD) || 500000,
  maxHolderConcentration: parseFloat(process.env.MAX_HOLDER_CONCENTRATION) || 0.40,
  minVolume24h: parseFloat(process.env.MIN_VOLUME_24H) || 10000,
  minRiskScore: parseFloat(process.env.MIN_RISK_SCORE) || 7.0,

  // API Keys
  etherscanApiKey: process.env.ETHERSCAN_API_KEY,
  bscscanApiKey: process.env.BSCSCAN_API_KEY,

  // Network-specific settings
  networks: {
    ethereum: {
      chainId: 1,
      name: 'Ethereum',
      nativeCurrency: 'ETH',
      explorerUrl: 'https://etherscan.io',
      dexRouters: [
        '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', // Uniswap V2
        '0xE592427A0AEce92De3Edee1F18E0157C05861564'  // Uniswap V3
      ]
    },
    bsc: {
      chainId: 56,
      name: 'Binance Smart Chain',
      nativeCurrency: 'BNB',
      explorerUrl: 'https://bscscan.com',
      dexRouters: [
        '0x10ED43C718714eb63d5aA57B78B54704E256024E', // PancakeSwap V2
        '0x13f4EA83D0bd40E75C8222255bc855a974568Dd4'  // PancakeSwap V3
      ]
    },
    polygon: {
      chainId: 137,
      name: 'Polygon',
      nativeCurrency: 'MATIC',
      explorerUrl: 'https://polygonscan.com',
      dexRouters: [
        '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff'  // QuickSwap
      ]
    },
    base: {
      chainId: 8453,
      name: 'Base',
      nativeCurrency: 'ETH',
      explorerUrl: 'https://basescan.org',
      dexRouters: [
        '0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24'  // BaseSwap
      ]
    }
  },

  // Get current network config
  getCurrentNetwork() {
    return this.networks[this.network];
  }
};

export default config;
