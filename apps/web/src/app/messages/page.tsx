'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

interface Conversation {
  id: string;
  listing: { title: string; slug: string };
  buyer: { id: string; name: string };
  seller: { id: string; name: string };
}

interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export default function MessagesPage() {
  const { data: session } = useSession();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const { data: conversations } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiFetch<Conversation[]>('/conversations'),
    enabled: Boolean(session?.user),
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ['conversation-messages', selectedId],
    queryFn: () => apiFetch<ChatMessage[]>(`/conversations/${selectedId}/messages`),
    enabled: Boolean(selectedId && session?.user),
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (!selectedId && conversations?.length) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const sendMutation = useMutation({
    mutationFn: (body: string) =>
      apiFetch<ChatMessage>(`/conversations/${selectedId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
    onSuccess: () => {
      setDraft('');
      refetchMessages();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedId || !draft.trim() || sendMutation.isPending) return;
    sendMutation.mutate(draft.trim());
  };

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Messages</h1>
        <p className="text-sm text-[var(--hf-muted)] mt-2">Sign in to view your conversations.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl mb-6">Inbox</h1>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[480px]">
        <aside className="md:col-span-4 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-3 space-y-2">
          {!conversations?.length && (
            <p className="p-4 text-xs text-[var(--hf-muted)]">No conversations yet.</p>
          )}
          {conversations?.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left rounded-xl p-3 transition-colors ${
                selectedId === c.id ? 'bg-[var(--hf-secondary)]/70' : 'hover:bg-[var(--hf-bg)]'
              }`}
            >
              <p className="text-sm font-semibold truncate">{c.listing.title}</p>
              <p className="text-xs text-[var(--hf-muted)]">
                {c.buyer.id === session.user!.id ? c.seller.name : c.buyer.name}
              </p>
            </button>
          ))}
        </aside>

        <section className="md:col-span-8 rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] flex flex-col">
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[var(--hf-muted)]">
              Select a conversation to start messaging.
            </div>
          ) : (
            <>
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[420px]">
                {messages.map((m) => {
                  const mine = m.senderId === session.user!.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${
                          mine
                            ? 'bg-[var(--hf-primary)] text-[#F8F6F1]'
                            : 'bg-[var(--hf-surface-muted)] text-[var(--hf-text)]'
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSend} className="border-t border-[var(--hf-border)] p-3 flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-full border border-[var(--hf-border)] bg-[var(--hf-bg)] px-4 py-2 text-sm"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={sendMutation.isPending}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--hf-primary)] text-[#F8F6F1] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
