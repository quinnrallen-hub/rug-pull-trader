import axios from 'axios';
import { ethers } from 'ethers';
import config from './config.js';

/**
 * Token Scanner - Discovers new tokens and fetches trading data
 */
export class TokenScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.networkConfig = config.getCurrentNetwork();
    this.scannedTokens = new Set();
  }

  /**
   * Scan for new tokens using DEXScreener API (free, no key required)
   */
  async scanNewTokens() {
    try {
      const chainId = this.networkConfig.name.toLowerCase().replace(' ', '');
      const url = `https://api.dexscreener.com/latest/dex/search?q=${chainId}`;

      const response = await axios.get(url, {
        timeout: 10000,
        headers: { 'Accept': 'application/json' }
      });

      if (!response.data || !response.data.pairs) {
        return [];
      }

      // Filter for newly listed tokens (less than 7 days old)
      const newTokens = response.data.pairs
        .filter(pair => {
          const ageMs = Date.now() - pair.pairCreatedAt;
          const ageDays = ageMs / (1000 * 60 * 60 * 24);
          return ageDays < 7;
        })
        .slice(0, 50); // Limit to 50 most recent

      return newTokens.map(pair => this.formatTokenData(pair));
    } catch (error) {
      console.error('Error scanning tokens:', error.message);
      return [];
    }
  }

  /**
   * Get detailed token data from on-chain and APIs
   */
  async getTokenDetails(tokenAddress) {
    try {
      // Fetch from DEXScreener
      const dexData = await this.getDexScreenerData(tokenAddress);

      // Fetch contract data
      const contractData = await this.getContractData(tokenAddress);

      // Fetch holder data
      const holderData = await this.getHolderData(tokenAddress);

      return {
        ...dexData,
        ...contractData,
        ...holderData,
        address: tokenAddress,
        scannedAt: Date.now()
      };
    } catch (error) {
      console.error(`Error fetching details for ${tokenAddress}:`, error.message);
      return null;
    }
  }

  /**
   * Get data from DEXScreener
   */
  async getDexScreenerData(tokenAddress) {
    try {
      const response = await axios.get(
        `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
        { timeout: 10000 }
      );

      if (!response.data || !response.data.pairs || response.data.pairs.length === 0) {
        return null;
      }

      const pair = response.data.pairs[0]; // Take first trading pair

      return {
        symbol: pair.baseToken?.symbol || 'UNKNOWN',
        name: pair.baseToken?.name || 'Unknown Token',
        priceUSD: parseFloat(pair.priceUsd) || 0,
        liquidityUSD: parseFloat(pair.liquidity?.usd) || 0,
        volume24h: parseFloat(pair.volume?.h24) || 0,
        priceChange24h: parseFloat(pair.priceChange?.h24) || 0,
        txns24h: (pair.txns?.h24?.buys || 0) + (pair.txns?.h24?.sells || 0),
        pairAddress: pair.pairAddress,
        dexId: pair.dexId,
        createdAt: pair.pairCreatedAt
      };
    } catch (error) {
      console.error('DEXScreener API error:', error.message);
      return null;
    }
  }

  /**
   * Analyze smart contract for dangerous functions
   */
  async getContractData(tokenAddress) {
    try {
      const code = await this.provider.getCode(tokenAddress);

      // Check for common rug-pull patterns in bytecode
      const hasMintFunction = code.includes('40c10f19'); // mint(address,uint256)
      const hasPauseFunction = code.includes('8456cb59'); // pause()
      const hasBlacklistFunction = code.includes('f9f92be4'); // blacklist(address)
      const hasMaxTxFunction = code.includes('70a08231'); // maxTransaction

      // Estimate contract age from creation
      const currentBlock = await this.provider.getBlockNumber();

      return {
        contractVerified: false, // Would need API key to check
        hasMintFunction,
        hasPauseFunction,
        hasBlacklistFunction,
        hasMaxTxFunction,
        codeSize: code.length,
        currentBlock
      };
    } catch (error) {
      console.error('Contract analysis error:', error.message);
      return {
        hasMintFunction: false,
        hasPauseFunction: false,
        hasBlacklistFunction: false,
        hasMaxTxFunction: false,
        codeSize: 0
      };
    }
  }

  /**
   * Get holder concentration data
   */
  async getHolderData(tokenAddress) {
    // This would require API keys (Etherscan/BSCScan) or on-chain indexing
    // For demo purposes, we'll return mock data structure
    // In production, use: https://api.bscscan.com/api?module=token&action=tokenholderlist

    try {
      const apiKey = this.networkConfig.name === 'Ethereum'
        ? config.etherscanApiKey
        : config.bscscanApiKey;

      if (!apiKey) {
        return {
          topHolderPercent: 0,
          holderCount: 0,
          hasHolderData: false
        };
      }

      const baseUrl = this.networkConfig.explorerUrl.replace('https://', 'https://api.');
      const response = await axios.get(
        `${baseUrl}/api?module=token&action=tokenholderlist&contractaddress=${tokenAddress}&apikey=${apiKey}`,
        { timeout: 10000 }
      );

      if (response.data?.status === '1' && response.data?.result) {
        const holders = response.data.result;
        const totalSupply = holders.reduce((sum, h) => sum + BigInt(h.TokenHolderQuantity), 0n);
        const topHolderBalance = BigInt(holders[0]?.TokenHolderQuantity || 0);

        return {
          topHolderPercent: Number(topHolderBalance * 10000n / totalSupply) / 10000,
          holderCount: holders.length,
          hasHolderData: true
        };
      }

      return {
        topHolderPercent: 0,
        holderCount: 0,
        hasHolderData: false
      };
    } catch (error) {
      return {
        topHolderPercent: 0,
        holderCount: 0,
        hasHolderData: false
      };
    }
  }

  /**
   * Format raw pair data into standardized format
   */
  formatTokenData(pair) {
    return {
      address: pair.baseToken?.address,
      symbol: pair.baseToken?.symbol || 'UNKNOWN',
      name: pair.baseToken?.name || 'Unknown',
      priceUSD: parseFloat(pair.priceUsd) || 0,
      liquidityUSD: parseFloat(pair.liquidity?.usd) || 0,
      volume24h: parseFloat(pair.volume?.h24) || 0,
      priceChange24h: parseFloat(pair.priceChange?.h24) || 0,
      txns24h: (pair.txns?.h24?.buys || 0) + (pair.txns?.h24?.sells || 0),
      pairAddress: pair.pairAddress,
      dexId: pair.dexId,
      createdAt: pair.pairCreatedAt,
      ageHours: (Date.now() - pair.pairCreatedAt) / (1000 * 60 * 60)
    };
  }

  /**
   * Check if token meets basic criteria before deep analysis
   */
  meetsBasicCriteria(token) {
    return (
      token.liquidityUSD >= config.minLiquidityUSD &&
      token.liquidityUSD <= config.maxLiquidityUSD &&
      token.volume24h >= config.minVolume24h &&
      token.priceUSD > 0 &&
      token.ageHours < 168 // Less than 7 days old
    );
  }
}

export default TokenScanner;
