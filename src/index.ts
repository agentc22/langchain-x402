/**
 * langchain-x402 — LangChain tools for x402 Engine pay-per-call APIs
 *
 * Provides StructuredTool implementations for AI image generation,
 * code execution, audio transcription, crypto data, blockchain analytics,
 * and IPFS storage — all paid via HTTP 402 micropayments.
 *
 * @example
 * ```typescript
 * import { GenerateImageTool, CryptoPriceTool } from "langchain-x402";
 *
 * // Configure with payment header or dev bypass
 * const imageTool = new GenerateImageTool({
 *   paymentHeader: "your-x402-payment-header",
 * });
 *
 * // Or use environment variables: X402_PAYMENT_HEADER or X402_DEV_BYPASS
 * const priceTool = new CryptoPriceTool();
 *
 * // Use with a LangChain agent
 * const tools = [imageTool, priceTool];
 * ```
 *
 * @packageDocumentation
 */

// Base class and types
export { X402BaseTool, type X402ToolConfig, type X402ApiResponse } from "./base.js";

// Image generation
export { GenerateImageTool } from "./tools/image.js";

// Code execution
export { ExecuteCodeTool } from "./tools/code.js";

// Audio transcription
export { TranscribeAudioTool } from "./tools/transcribe.js";

// Crypto data
export {
  CryptoPriceTool,
  CryptoMarketsTool,
  CryptoHistoryTool,
  TrendingCryptoTool,
  CryptoSearchTool,
} from "./tools/crypto.js";

// Blockchain / wallet analytics
export {
  WalletBalancesTool,
  WalletTransactionsTool,
  WalletPnlTool,
  TokenPricesTool,
  TokenMetadataTool,
} from "./tools/blockchain.js";

// IPFS storage
export { PinJsonToIpfsTool, GetFromIpfsTool } from "./tools/ipfs.js";

// Convenience: create all tools at once
import type { X402ToolConfig } from "./base.js";
import { GenerateImageTool } from "./tools/image.js";
import { ExecuteCodeTool } from "./tools/code.js";
import { TranscribeAudioTool } from "./tools/transcribe.js";
import {
  CryptoPriceTool,
  CryptoMarketsTool,
  CryptoHistoryTool,
  TrendingCryptoTool,
  CryptoSearchTool,
} from "./tools/crypto.js";
import {
  WalletBalancesTool,
  WalletTransactionsTool,
  WalletPnlTool,
  TokenPricesTool,
  TokenMetadataTool,
} from "./tools/blockchain.js";
import { PinJsonToIpfsTool, GetFromIpfsTool } from "./tools/ipfs.js";

/**
 * Create all x402 Engine tools with shared configuration.
 *
 * @example
 * ```typescript
 * import { createX402Tools } from "langchain-x402";
 * import { ChatOpenAI } from "@langchain/openai";
 * import { AgentExecutor, createStructuredChatAgent } from "langchain/agents";
 *
 * const tools = createX402Tools({ paymentHeader: "..." });
 * const llm = new ChatOpenAI({ model: "gpt-4o" });
 * // ... create agent with tools
 * ```
 */
export function createX402Tools(config: X402ToolConfig = {}) {
  return [
    new GenerateImageTool(config),
    new ExecuteCodeTool(config),
    new TranscribeAudioTool(config),
    new CryptoPriceTool(config),
    new CryptoMarketsTool(config),
    new CryptoHistoryTool(config),
    new TrendingCryptoTool(config),
    new CryptoSearchTool(config),
    new WalletBalancesTool(config),
    new WalletTransactionsTool(config),
    new WalletPnlTool(config),
    new TokenPricesTool(config),
    new TokenMetadataTool(config),
    new PinJsonToIpfsTool(config),
    new GetFromIpfsTool(config),
  ];
}
