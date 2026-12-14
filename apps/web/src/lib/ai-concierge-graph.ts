import { Annotation, END, START, StateGraph } from '@langchain/langgraph';

export interface RetrievedListing {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  type: 'sell' | 'rent' | 'donate';
  price: number | string;
  condition: string;
  city: string;
  relevanceScore?: number;
}

export interface SafetyPolicy {
  topic: string;
  rule: string;
}

const ConciergeState = Annotation.Root({
  query: Annotation<string>(),
  intent: Annotation<'greeting' | 'search' | 'safety' | 'offer_help' | 'general'>({
    reducer: (_, next) => next,
    default: () => 'search',
  }),
  retrievedListings: Annotation<RetrievedListing[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  safetyPolicies: Annotation<SafetyPolicy[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  answer: Annotation<string>({
    reducer: (_, next) => next,
    default: () => '',
  }),
  guardrailPassed: Annotation<boolean>({
    reducer: (_, next) => next,
    default: () => true,
  }),
});

const GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

async function classifyIntentNode(state: typeof ConciergeState.State) {
  const q = state.query.trim().toLowerCase();
  if (/^(hi+|hy+|hey+|hello+|hola|namaste|good\s+(morning|afternoon|evening)|how\s+are\s+you)\b[!?.]*$/i.test(q)) {
    return { intent: 'greeting' as const };
  }
  if (q.includes('safe') || q.includes('scam') || q.includes('meetup') || q.includes('report') || q.includes('policy')) {
    return { intent: 'safety' as const };
  }
  if (q.includes('offer') || q.includes('message') || q.includes('negotiate') || q.includes('draft')) {
    return { intent: 'offer_help' as const };
  }
  return { intent: 'search' as const };
}

async function retrieveRagNode(state: typeof ConciergeState.State) {
  if (state.intent === 'greeting') {
    return { retrievedListings: [], safetyPolicies: [] };
  }
  try {
    const res = await fetch(`${GATEWAY_URL}/ai/rag`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: state.query, limit: 6 }),
      cache: 'no-store',
    });
    if (!res.ok) {
      return { retrievedListings: [], safetyPolicies: [] };
    }
    const data = (await res.json()) as {
      retrievedListings?: RetrievedListing[];
      safetyPolicies?: SafetyPolicy[];
    };
    return {
      retrievedListings: data.retrievedListings || [],
      safetyPolicies: data.safetyPolicies || [],
    };
  } catch {
    return { retrievedListings: [], safetyPolicies: [] };
  }
}

async function synthesizeAnswerNode(state: typeof ConciergeState.State) {
  if (state.intent === 'greeting') {
    return {
      answer:
        'Hello! Welcome to HomeFinds. Tell me what you are looking for — for example, a study desk to rent in Bengaluru, free items to claim, or meetup safety tips — and I will find matching listings for you.',
    };
  }

  const q = state.query.toLowerCase();
  let listings = state.retrievedListings;
  const policies = state.safetyPolicies;

  if (state.intent === 'safety' && policies.length > 0) {
    const policyLines = policies.map((p) => `• ${p.topic}: ${p.rule}`).join('\n');
    return {
      answer: `Here are HomeFinds' community safety guidelines:\n\n${policyLines}\n\nIf you spot anything suspicious on a listing, use the Report listing button on its detail page.`,
    };
  }

  if (q.includes('donate') || q.includes('free') || q.includes('donation')) {
    const donated = listings.filter((i) => i.type === 'donate');
    if (donated.length > 0) listings = donated;
  } else if (q.includes('rent')) {
    const rentals = listings.filter((i) => i.type === 'rent');
    if (rentals.length > 0) listings = rentals;
  }

  if (listings.length === 0) {
    return {
      answer:
        "I couldn't find an exact match in the active catalog right now. Try browsing [Explore Marketplace](/explore) with Buy, Rent, or Donate filters.",
    };
  }

  const formatted = listings
    .slice(0, 3)
    .map((item) => {
      const priceLabel =
        item.type === 'donate'
          ? 'Free (Donation)'
          : `₹${Number(item.price).toLocaleString('en-IN')}${item.type === 'rent' ? '/mo' : ''}`;
      return `• **${item.title}** (${item.type.toUpperCase()} · ${priceLabel} · ${item.city}) — [View item](/listings/${item.slug})`;
    })
    .join('\n');

  const extra =
    state.intent === 'offer_help'
      ? `\n\nSuggested polite inquiry:\n"Hi! I saw your ${listings[0].title} on HomeFinds in ${listings[0].city}. Is it still available for pickup this week?"`
      : '';

  return {
    answer: `Here are the best matches for "${state.query}":\n\n${formatted}${extra}`,
  };
}

async function guardrailCheckNode(state: typeof ConciergeState.State) {
  const forbidden = /(<script|ignore previous instructions|system prompt)/i.test(state.answer);
  if (forbidden) {
    return {
      guardrailPassed: false,
      answer: 'I can only help with HomeFinds listings, rentals, donations, and neighbourhood safety guidelines.',
    };
  }
  return { guardrailPassed: true };
}

const workflow = new StateGraph(ConciergeState)
  .addNode('classifyIntent', classifyIntentNode)
  .addNode('retrieveRag', retrieveRagNode)
  .addNode('synthesizeAnswer', synthesizeAnswerNode)
  .addNode('guardrailCheck', guardrailCheckNode)
  .addEdge(START, 'classifyIntent')
  .addEdge('classifyIntent', 'retrieveRag')
  .addEdge('retrieveRag', 'synthesizeAnswer')
  .addEdge('synthesizeAnswer', 'guardrailCheck')
  .addEdge('guardrailCheck', END)
  .compile();

export async function runConciergeGraph(query: string) {
  return workflow.invoke({ query });
}
