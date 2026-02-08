import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Generate images from text prompts using x402 Engine.
 *
 * Three quality tiers available:
 * - "fast" ($0.015) — FLUX Schnell, ~2s, good for drafts
 * - "quality" ($0.05) — FLUX.2 Pro, ~5s, production-ready
 * - "text" ($0.12) — Ideogram v3, best for images containing text/logos
 *
 * Returns a JSON string with the image URL.
 */
export class GenerateImageTool extends X402BaseTool {
  name = "x402_generate_image";
  description =
    "Generate an image from a text prompt using AI. Three quality tiers: 'fast' ($0.015, ~2s drafts), 'quality' ($0.05, ~5s production), 'text' ($0.12, accurate text in images). Returns an image URL. Requires x402 micropayment.";

  schema = z.object({
    prompt: z
      .string()
      .describe("Text description of the image to generate"),
    tier: z
      .enum(["fast", "quality", "text"])
      .default("fast")
      .describe(
        "Quality tier: 'fast' for quick drafts, 'quality' for production images, 'text' for images with readable text",
      ),
    width: z
      .number()
      .min(256)
      .max(2048)
      .default(1024)
      .optional()
      .describe("Image width in pixels (256-2048)"),
    height: z
      .number()
      .min(256)
      .max(2048)
      .default(1024)
      .optional()
      .describe("Image height in pixels (256-2048)"),
    seed: z
      .number()
      .optional()
      .describe("Random seed for reproducible results"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { prompt, tier, width, height, seed } = input;
    const body: Record<string, unknown> = { prompt };
    if (width) body.width = width;
    if (height) body.height = height;
    if (seed !== undefined) body.seed = seed;

    const res = await this.callApi(
      "POST",
      `/api/image/${tier}`,
      undefined,
      body,
    );
    return this.formatResult(res);
  }
}
