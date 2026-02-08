import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Get token balances for any wallet address via x402 Engine.
 *
 * Supports 20+ chains: Ethereum, Base, Solana, Arbitrum, Polygon, etc.
 * Costs $0.005 per request.
 */
export class WalletBalancesTool extends X402BaseTool {
  name = "x402_wallet_balances";
  description =
    "Get token balances for a wallet address on any supported blockchain (Ethereum, Base, Solana, Arbitrum, Polygon, and 20+ more). $0.005 per request. Requires x402 micropayment.";

  schema = z.object({
    chain: z
      .string()
      .describe(
        "Blockchain name (e.g. 'ethereum', 'base', 'solana', 'arbitrum', 'polygon')",
      ),
    address: z.string().describe("Wallet address to look up"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { chain, address } = input;
    const res = await this.callApi(
      "POST",
      "/api/wallet/balances",
      undefined,
      { chain, address },
    );
    return this.formatResult(res);
  }
}

/**
 * Get transaction history for a wallet address via x402 Engine.
 *
 * Returns transactions with asset transfer details and labels.
 * Costs $0.005 per request.
 */
export class WalletTransactionsTool extends X402BaseTool {
  name = "x402_wallet_transactions";
  description =
    "Get transaction history for a wallet address on any blockchain. Returns transfers with amounts, labels, and timestamps. $0.005 per request. Requires x402 micropayment.";

  schema = z.object({
    chain: z.string().describe("Blockchain name (e.g. 'ethereum', 'base')"),
    address: z.string().describe("Wallet address to look up"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { chain, address } = input;
    const res = await this.callApi(
      "POST",
      "/api/wallet/transactions",
      undefined,
      { chain, address },
    );
    return this.formatResult(res);
  }
}

/**
 * Get profit and loss analysis for a wallet via x402 Engine.
 *
 * Analyzes a wallet's token trades to calculate realized and unrealized P&L.
 * Costs $0.01 per request.
 */
export class WalletPnlTool extends X402BaseTool {
  name = "x402_wallet_pnl";
  description =
    "Analyze profit and loss for a wallet's token trades. Returns realized and unrealized P&L per token. $0.01 per request. Requires x402 micropayment.";

  schema = z.object({
    chain: z.string().describe("Blockchain name (e.g. 'ethereum', 'base')"),
    address: z.string().describe("Wallet address to analyze"),
    min_liquidity: z
      .number()
      .optional()
      .describe("Minimum liquidity filter"),
    min_volume_24h: z
      .number()
      .optional()
      .describe("Minimum 24h volume filter"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { chain, address, min_liquidity, min_volume_24h } = input;
    const body: Record<string, unknown> = { chain, address };
    if (min_liquidity) body.min_liquidity = min_liquidity;
    if (min_volume_24h) body.min_volume_24h = min_volume_24h;

    const res = await this.callApi(
      "POST",
      "/api/wallet/pnl",
      undefined,
      body,
    );
    return this.formatResult(res);
  }
}

/**
 * Get DEX-derived prices for tokens by contract address via x402 Engine.
 *
 * Supports up to 200 tokens per request across any chain.
 * Costs $0.005 per request.
 */
export class TokenPricesTool extends X402BaseTool {
  name = "x402_token_prices";
  description =
    "Get real-time DEX-derived prices for tokens by contract address. Supports up to 200 tokens per request across any chain. $0.005 per request. Requires x402 micropayment.";

  schema = z.object({
    tokens: z
      .array(
        z.object({
          token_address: z.string().describe("Token contract address"),
          chain: z.string().describe("Blockchain name"),
        }),
      )
      .min(1)
      .max(200)
      .describe("Array of tokens to price (max 200)"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { tokens } = input;
    const res = await this.callApi(
      "POST",
      "/api/token/prices",
      undefined,
      { tokens },
    );
    return this.formatResult(res);
  }
}

/**
 * Get metadata for a token via x402 Engine.
 *
 * Returns name, symbol, decimals, and chain information.
 * Costs $0.002 per request.
 */
export class TokenMetadataTool extends X402BaseTool {
  name = "x402_token_metadata";
  description =
    "Get metadata for a token — name, symbol, decimals, chain info. Look up by chain+address, slug, or ID. $0.002 per request. Requires x402 micropayment.";

  schema = z.object({
    chain: z
      .string()
      .optional()
      .describe("Blockchain name (required when using address)"),
    address: z.string().optional().describe("Token contract address"),
    slug: z
      .string()
      .optional()
      .describe("Token slug (alternative to chain+address)"),
    id: z
      .string()
      .optional()
      .describe("Token ID (alternative to chain+address)"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const params: Record<string, unknown> = {};
    if (input.chain) params.chain = input.chain;
    if (input.address) params.address = input.address;
    if (input.slug) params.slug = input.slug;
    if (input.id) params.id = input.id;

    const res = await this.callApi("GET", "/api/token/metadata", params);
    return this.formatResult(res);
  }
}
