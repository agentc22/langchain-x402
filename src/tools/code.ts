import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Execute code in a secure sandboxed environment via x402 Engine.
 *
 * Supports Python, JavaScript, Bash, and R.
 * Code runs in an isolated E2B sandbox with up to 5 minutes timeout.
 * Costs $0.005 per execution.
 *
 * Returns stdout, stderr, and execution metadata.
 */
export class ExecuteCodeTool extends X402BaseTool {
  name = "x402_execute_code";
  description =
    "Execute code in a secure cloud sandbox. Supports Python, JavaScript, Bash, and R. Returns stdout/stderr output. $0.005 per execution. Useful for running calculations, data processing, or testing code snippets. Requires x402 micropayment.";

  schema = z.object({
    code: z.string().describe("The code to execute"),
    language: z
      .enum(["python", "javascript", "bash", "r"])
      .default("python")
      .describe("Programming language to use"),
    timeout: z
      .number()
      .min(1)
      .max(300)
      .optional()
      .describe("Execution timeout in seconds (max 300)"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { code, language, timeout } = input;
    const body: Record<string, unknown> = { code, language };
    if (timeout) body.timeout = timeout;

    const res = await this.callApi("POST", "/api/code/run", undefined, body);
    return this.formatResult(res);
  }
}
