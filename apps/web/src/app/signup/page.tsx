'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { signUp } from '@/lib/auth-client';

export default function SignupPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signUp.email({ name, email, password });
      if (res?.error) {
        toast.error(res.error.message || 'Sign up failed');
      } else {
        await queryClient.refetchQueries({ queryKey: ['auth-session'] });
        toast.success('Account created');
        router.push('/dashboard');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-8 space-y-6 shadow-sm">
        <div className="space-y-1">
          <h1 className="font-display text-3xl">Create your account</h1>
          <p className="text-sm text-[var(--hf-muted)]">
            Buy, rent, and donate home essentials in your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="name" className="text-xs font-semibold">Full name</label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>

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
            <label htmlFor="password" className="text-xs font-semibold">Password (min 8 chars)</label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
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
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--hf-muted)]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[var(--hf-accent)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
