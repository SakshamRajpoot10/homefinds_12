import { createGoogleGenerativeAI } from '@ai-sdk/google';
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { runConciergeGraph } from '@/lib/ai-concierge-graph';

const GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export async function POST(req: Request) {
  const body = (await req.json()) as { messages?: UIMessage[] };
  const messages = body.messages || [];
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  const query =
    lastUserMsg?.parts
      ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map((p) => p.text)
      .join(' ') || 'Show featured home items';

  const apiKey = process.env.AI_PROVIDER_API_KEY;
  const hasKey = Boolean(apiKey && !apiKey.startsWith('your_'));

  if (hasKey) {
    try {
      const google = createGoogleGenerativeAI({ apiKey });
      const result = streamText({
        model: google('gemini-3.5-flash-lite'),
        system: [
          'You are HomeFinds AI Concierge for a local Buy, Rent, and Donate home recommerce marketplace.',
          'For greetings like "hi" or "hello", greet warmly and ask what home item they want to buy, rent, or donate.',
          'Whenever the user asks about furniture, lighting, appliances, rentals, or donations, ALWAYS call the searchCatalog tool first and base your answer strictly on its returned items.',
          'Whenever the user asks about safety, meetups, scams, or reporting, call getSafetyPolicies.',
          'Never invent prices, conditions, or listings not returned by the tools. Keep responses concise and helpful.',
        ].join(' '),
        prompt: query,
        stopWhen: stepCountIs(3),
        tools: {
          searchCatalog: tool({
            description: 'Search active HomeFinds Buy, Rent, and Donate listings using semantic + keyword RAG.',
            inputSchema: z.object({
              query: z.string().describe('Search query such as "study desk rent Bengaluru" or "free planters"'),
              limit: z.number().min(1).max(6).default(4),
            }),
            execute: async ({ query: q, limit }) => {
              const res = await fetch(`${GATEWAY_URL}/ai/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: q, limit }),
                cache: 'no-store',
              });
              if (!res.ok) return { items: [] };
              const data = (await res.json()) as { items?: unknown[] };
              return { items: data.items || [] };
            },
          }),
          getSafetyPolicies: tool({
            description: 'Retrieve HomeFinds community meetup and listing safety guidelines.',
            inputSchema: z.object({}),
            execute: async () => {
              const res = await fetch(`${GATEWAY_URL}/ai/rag`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: 'safety meetup rules', limit: 1 }),
                cache: 'no-store',
              });
              if (!res.ok) return { safetyPolicies: [] };
              const data = (await res.json()) as { safetyPolicies?: unknown[] };
              return { safetyPolicies: data.safetyPolicies || [] };
            },
          }),
        },
      });
      return result.toUIMessageStreamResponse();
    } catch {
      // Fall through to deterministic LangGraph RAG stream if external call fails
    }
  }

  const graphResult = await runConciergeGraph(query);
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
