'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Send, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const transport = new DefaultChatTransport({ api: '/api/ai/chat' });

function renderFormattedText(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <Link
          key={idx}
          href={linkMatch[2]}
          className="font-semibold text-[var(--hf-accent)] underline underline-offset-2"
        >
          {linkMatch[1]}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ConciergeDrawer() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat({ transport });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === 'streaming') return;
    sendMessage({ text: input.trim() });
    setInput('');
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="default"
          className="fixed bottom-20 right-5 z-40 shadow-lg md:bottom-6"
          aria-label="Open HomeFinds AI Concierge"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Concierge</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[82vh] flex-col gap-4">
        <div>
          <DialogTitle>HomeFinds AI Concierge</DialogTitle>
          <p className="text-xs text-[var(--hf-muted)]">
            Ask about local Buy, Rent, or Donate pieces and meetup safety.
          </p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-bg)] p-4 min-h-[260px] max-h-[400px]">
          {messages.length === 0 && (
            <div className="space-y-2 text-xs text-[var(--hf-muted)]">
              <p>Ask me anything about our local Buy, Rent, or Donate catalog:</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  'Find study desks for rent in Bengaluru',
                  'Show free donation items',
                  'What are the meetup safety rules?',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => sendMessage({ text: sample })}
                    className="rounded-full border border-[var(--hf-border)] bg-[var(--hf-surface)] px-3 py-1 text-left text-xs hover:bg-[var(--hf-surface-muted)]"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => {
            const rawText = m.parts
              .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
              .map((p) => p.text)
              .join('');

            return (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'bg-[var(--hf-primary)] text-[#F8F6F1]'
                      : 'bg-[var(--hf-surface)] border border-[var(--hf-border)] text-[var(--hf-text)]'
                  }`}
                >
                  {m.role === 'user' ? rawText : renderFormattedText(rawText)}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for furniture, rentals, donations, or safety tips..."
            className="flex-1 rounded-full border border-[var(--hf-border)] bg-[var(--hf-bg)] px-4 py-2 text-sm"
          />
          <Button type="submit" size="icon" disabled={status === 'streaming'} aria-label="Send">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
