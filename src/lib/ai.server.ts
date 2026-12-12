import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";

type Input = { role: "user" | "assistant"; content: string }[];

/** Streams a Responses call to completion and returns the final text. */
export async function runText(
  instructions: string,
  input: Input,
  json?: { name: string; schema: Record<string, unknown> },
): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: input.map((m) => ({ role: m.role, content: m.content })),
    ...(json
      ? {
          text: {
            format: {
              type: "json_schema" as const,
              name: json.name,
              schema: json.schema,
              strict: true,
            },
          },
        }
      : {}),
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
  }
  return text;
}

export function describeAiError(e: unknown): string {
  if (e instanceof GatewayError) {
    console.error("AI gateway error", e.code, e.httpStatus, e.ids);
    if (e.httpStatus === 429)
      return "The AI service is busy right now. Please try again in a minute.";
    if (e.httpStatus === 402) return "AI credits are exhausted for this workspace.";
  } else console.error(e);
  return "The AI service is unavailable right now.";
}
