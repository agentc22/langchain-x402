import { z } from "zod";
import { X402BaseTool, type X402ToolConfig } from "../base.js";

/**
 * Transcribe audio to text using x402 Engine.
 *
 * Uses Deepgram Nova-3 for high-accuracy transcription.
 * Supports speaker diarization and punctuation.
 * Costs $0.10 per transcription (up to 10 minutes of audio).
 */
export class TranscribeAudioTool extends X402BaseTool {
  name = "x402_transcribe_audio";
  description =
    "Transcribe audio to text from a public URL. Uses Deepgram Nova-3 for high accuracy. Supports speaker identification and multiple languages. $0.10 per transcription (up to 10 min audio). Requires x402 micropayment.";

  schema = z.object({
    audio_url: z
      .string()
      .url()
      .describe("Public URL to an audio file (mp3, wav, etc.)"),
    language: z
      .string()
      .optional()
      .describe("Language code, e.g. 'en', 'es', 'fr'"),
    diarize: z
      .boolean()
      .default(false)
      .optional()
      .describe("Enable speaker identification"),
    punctuate: z
      .boolean()
      .default(true)
      .optional()
      .describe("Add punctuation to output"),
  });

  constructor(config: X402ToolConfig = {}) {
    super(config);
  }

  async _call(input: z.infer<typeof this.schema>): Promise<string> {
    const { audio_url, language, diarize, punctuate } = input;
    const body: Record<string, unknown> = { audio_url };
    if (language) body.language = language;
    if (diarize) body.diarize = diarize;
    if (punctuate !== undefined) body.punctuate = punctuate;

    const res = await this.callApi(
      "POST",
      "/api/transcribe",
      undefined,
      body,
    );
    return this.formatResult(res);
  }
}
