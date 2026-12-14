'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { signIn } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn.email({ email, password });
      if (res?.error) {
        toast.error(res.error.message || 'Sign in failed');
      } else {
        await queryClient.refetchQueries({ queryKey: ['auth-session'] });
        toast.success('Welcome back');
        router.push('/dashboard');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to reach authentication server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-8 space-y-6 shadow-sm">
        <div className="space-y-1">
          <h1 className="font-display text-3xl">Sign in to HomeFinds</h1>
          <p className="text-sm text-[var(--hf-muted)]">
            Access your listings, requests, and local conversations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="email" className="text-xs font-semibold">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="text-xs font-semibold">Password</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--hf-primary)] py-3 text-sm font-semibold text-[#F8F6F1] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--hf-muted)]">
          New to HomeFinds?{' '}
          <Link href="/signup" className="font-semibold text-[var(--hf-accent)] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
