import { createGoogleGenerativeAI } from '@ai-sdk/google';
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  streamText,
  type UIMessage,
} from 'ai';
import { runConciergeGraph } from '@/lib/ai-concierge-graph';

export async function POST(req: Request) {
  const body = (await req.json()) as { messages?: UIMessage[] };
  const messages = body.messages || [];
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  const query =
    lastUserMsg?.parts
      ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map((p) => p.text)
      .join(' ') || 'Show featured home items';

  const graphResult = await runConciergeGraph(query);
  const apiKey = process.env.AI_PROVIDER_API_KEY;
  const hasKey = Boolean(apiKey && !apiKey.startsWith('your_'));

  if (hasKey && graphResult.guardrailPassed) {
    try {
      const google = createGoogleGenerativeAI({ apiKey });
      const result = streamText({
        model: google('gemini-2.5-flash'),
        system:
          'You are HomeFinds AI Concierge for a local Buy, Rent, and Donate home marketplace. Answer concisely using ONLY the retrieved catalog context below. Never invent prices, conditions, or listings.\n\nContext:\n' +
          graphResult.answer,
        prompt: query,
      });
      return result.toUIMessageStreamResponse();
    } catch {
      // Fall through to deterministic LangGraph RAG stream
    }
  }

  const textId = generateId();
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: 'start' });
      writer.write({ type: 'text-start', id: textId });
      writer.write({ type: 'text-delta', id: textId, delta: graphResult.answer });
      writer.write({ type: 'text-end', id: textId });
      writer.write({ type: 'finish', finishReason: 'stop' });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
