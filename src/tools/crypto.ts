import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Get real-time cryptocurrency prices via x402 Engine.
 *
 * Fetches current prices for any coins in any fiat currencies.
 * Costs $0.001 per request.
 */
export class CryptoPriceTool extends X402BaseTool {
  name = "x402_crypto_price";
  description =
    "Get current prices for cryptocurrencies. Provide comma-separated coin IDs (e.g. 'bitcoin,ethereum,solana'). Returns prices in USD by default. $0.001 per request. Requires x402 micropayment.";

  schema = z.object({
    ids: z
      .string()
      .describe(
        "Comma-separated CoinGecko coin IDs (e.g. 'bitcoin,ethereum,solana')",
      ),
    currencies: z
      .string()
      .default("usd")
      .optional()
      .describe("Comma-separated fiat currencies (default: 'usd')"),
    include_24h: z
      .boolean()
      .default(true)
      .optional()
      .describe("Include 24-hour price change percentage"),
    include_mcap: z
      .boolean()
      .default(false)
      .optional()
      .describe("Include market capitalization"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { ids, currencies, include_24h, include_mcap } = input;
    const res = await this.callApi("GET", "/api/crypto/price", {
      ids,
      currencies,
      include_24h,
      include_mcap,
    });
    return this.formatResult(res);
  }
}

/**
 * Get top cryptocurrencies ranked by market cap via x402 Engine.
 *
 * Returns detailed market data including price, volume, and market cap.
 * Costs $0.002 per request.
 */
export class CryptoMarketsTool extends X402BaseTool {
  name = "x402_crypto_markets";
  description =
    "Get top cryptocurrencies ranked by market cap with price, volume, and market data. Supports filtering by category and pagination. $0.002 per request. Requires x402 micropayment.";

  schema = z.object({
    currency: z
      .string()
      .default("usd")
      .optional()
      .describe("Fiat currency for prices (default: 'usd')"),
    category: z
      .string()
      .optional()
      .describe("Filter by category (e.g. 'decentralized-finance-defi')"),
    order: z
      .string()
      .default("market_cap_desc")
      .optional()
      .describe("Sort order (default: 'market_cap_desc')"),
    limit: z
      .number()
      .min(1)
      .max(250)
      .default(20)
      .optional()
      .describe("Number of results (1-250, default 20)"),
    page: z
      .number()
      .min(1)
      .default(1)
      .optional()
      .describe("Page number for pagination"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { currency, category, order, limit, page } = input;
    const res = await this.callApi("GET", "/api/crypto/markets", {
      currency,
      category,
      order,
      limit,
      page,
    });
    return this.formatResult(res);
  }
}

/**
 * Get historical price data for a cryptocurrency via x402 Engine.
 *
 * Returns price, market cap, and volume history.
 * Costs $0.003 per request.
 */
export class CryptoHistoryTool extends X402BaseTool {
  name = "x402_crypto_history";
  description =
    "Get historical price data for a cryptocurrency. Returns price, market cap, and volume over time. Supports up to 365 days or 'max' for all history. $0.003 per request. Requires x402 micropayment.";

  schema = z.object({
    id: z.string().describe("CoinGecko coin ID (e.g. 'bitcoin')"),
    currency: z
      .string()
      .default("usd")
      .optional()
      .describe("Fiat currency (default: 'usd')"),
    days: z
      .union([z.number().min(1).max(365), z.literal("max")])
      .default(30)
      .optional()
      .describe("Number of days of history, or 'max' for all"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { id, currency, days } = input;
    const res = await this.callApi("GET", "/api/crypto/history", {
      id,
      currency,
      days,
    });
    return this.formatResult(res);
  }
}

/**
 * Get currently trending cryptocurrencies via x402 Engine.
 *
 * Returns the trending coins list from CoinGecko.
 * Costs $0.001 per request.
 */
export class TrendingCryptoTool extends X402BaseTool {
  name = "x402_trending_crypto";
  description =
    "Get currently trending cryptocurrencies. Returns the most-searched coins. No input parameters needed. $0.001 per request. Requires x402 micropayment.";

  schema = z.object({});

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(_input: z.infer<typeof this.schema>): Promise<string> {
    const res = await this.callApi("GET", "/api/crypto/trending");
    return this.formatResult(res);
  }
}

/**
 * Search for cryptocurrencies by name or symbol via x402 Engine.
 *
 * Useful for finding the CoinGecko ID for a coin.
 * Costs $0.001 per request.
 */
export class CryptoSearchTool extends X402BaseTool {
  name = "x402_crypto_search";
  description =
    "Search for a cryptocurrency by name or symbol to find its CoinGecko ID. Useful before calling other crypto tools. $0.001 per request. Requires x402 micropayment.";

  schema = z.object({
    q: z.string().describe("Search query — coin name or ticker symbol"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { q } = input;
    const res = await this.callApi("GET", "/api/crypto/search", { q });
    return this.formatResult(res);
  }
}
