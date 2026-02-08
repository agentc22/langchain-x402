import { StructuredTool } from "@langchain/core/tools";

/**
 * Configuration for x402 Engine tools.
 */
export interface X402ToolConfig {
  /**
   * Base URL of the x402 Engine gateway.
   * @default "https://x402engine.app"
   */
  baseUrl?: string;

  /**
   * Pre-signed X-PAYMENT header value for x402 payments.
   * If provided, it is sent with every request.
   * You can also set the X402_PAYMENT_HEADER environment variable.
   */
  paymentHeader?: string;

  /**
   * Dev bypass token to skip payment during development.
   * You can also set the X402_DEV_BYPASS environment variable.
   */
  devBypass?: string;
}

/**
 * Response from the x402 Engine API.
 */
export interface X402ApiResponse {
  status: number;
  data?: unknown;
  paymentRequired?: unknown;
  error?: string;
}

/**
 * Base class for all x402 Engine LangChain tools.
 *
 * Handles HTTP requests to the x402 Engine gateway, including
 * payment header injection and 402 payment-required responses.
 */
export abstract class X402BaseTool extends StructuredTool {
  protected baseUrl: string;
  protected paymentHeader: string;
  protected devBypass: string;

  constructor(config: X402ToolConfig = {}) {
    super();
    this.baseUrl = config.baseUrl || process.env.X402_BASE_URL || "https://x402engine.app";
    this.paymentHeader = config.paymentHeader || process.env.X402_PAYMENT_HEADER || "";
    this.devBypass = config.devBypass || process.env.X402_DEV_BYPASS || "";
  }

  /**
   * Make an HTTP request to the x402 Engine API.
   */
  protected async callApi(
    method: "GET" | "POST",
    path: string,
    params?: Record<string, unknown>,
    body?: unknown,
  ): Promise<X402ApiResponse> {
    let url = `${this.baseUrl}${path}`;

    // Build query string for GET requests
    if (method === "GET" && params) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== "") {
          qs.set(k, String(v));
        }
      }
      const qsStr = qs.toString();
      if (qsStr) url += `?${qsStr}`;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.paymentHeader) {
      headers["X-PAYMENT"] = this.paymentHeader;
    }
    if (this.devBypass) {
      headers["X-DEV-BYPASS"] = this.devBypass;
    }

    const init: RequestInit = { method, headers };
    if (method === "POST" && body) {
      init.body = JSON.stringify(body);
    }

    const res = await fetch(url, init);

    if (res.status === 402) {
      const paymentHeader = res.headers.get("PAYMENT-REQUIRED");
      let paymentInfo: unknown = null;
      if (paymentHeader) {
        try {
          paymentInfo = JSON.parse(
            Buffer.from(paymentHeader, "base64").toString(),
          );
        } catch {
          paymentInfo = paymentHeader;
        }
      }
      return {
        status: 402,
        paymentRequired: paymentInfo,
        error:
          "Payment required (HTTP 402). Configure payment by setting the X402_PAYMENT_HEADER env var, passing paymentHeader in the tool config, or using @x402/client to handle payments automatically.",
      };
    }

    const data = await res
      .json()
      .catch(() => ({ error: "Non-JSON response" }));
    if (!res.ok) {
      return {
        status: res.status,
        error:
          (data as Record<string, string>).error || `HTTP ${res.status}`,
      };
    }
    return { status: res.status, data };
  }

  /**
   * Format API response as a string for the LangChain agent.
   */
  protected formatResult(response: X402ApiResponse): string {
    if (response.error) {
      const result: Record<string, unknown> = { error: response.error };
      if (response.paymentRequired) {
        result.paymentRequired = response.paymentRequired;
      }
      return JSON.stringify(result, null, 2);
    }
    return JSON.stringify(response.data, null, 2);
  }
}
