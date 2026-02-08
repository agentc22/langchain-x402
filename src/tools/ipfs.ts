import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Pin JSON data to IPFS via x402 Engine.
 *
 * Stores JSON on IPFS using Pinata and returns the CID.
 * Costs $0.01 per pin operation.
 */
export class PinJsonToIpfsTool extends X402BaseTool {
  name = "x402_pin_json_to_ipfs";
  description =
    "Pin a JSON object to IPFS for decentralized, permanent storage. Returns the IPFS CID (content identifier) that can be used to retrieve the data. $0.01 per pin. Requires x402 micropayment.";

  schema = z.object({
    json: z.record(z.unknown()).describe("JSON object to pin to IPFS"),
    name: z
      .string()
      .optional()
      .describe("Optional name/label for the pinned content"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { json, name } = input;
    const body: Record<string, unknown> = { json };
    if (name) body.name = name;

    const res = await this.callApi("POST", "/api/ipfs/pin", undefined, body);
    return this.formatResult(res);
  }
}

/**
 * Retrieve content from IPFS by CID via x402 Engine.
 *
 * Fetches previously pinned content from IPFS.
 * Costs $0.001 per retrieval.
 */
export class GetFromIpfsTool extends X402BaseTool {
  name = "x402_get_from_ipfs";
  description =
    "Retrieve content from IPFS by its CID (content identifier). Use this to fetch data previously pinned to IPFS. $0.001 per request. Requires x402 micropayment.";

  schema = z.object({
    cid: z.string().describe("IPFS content identifier (CID) to retrieve"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { cid } = input;
    const res = await this.callApi("GET", "/api/ipfs/get", { cid });
    return this.formatResult(res);
  }
}
