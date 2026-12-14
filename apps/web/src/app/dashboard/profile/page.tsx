'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

interface ProfileData {
  name: string;
  username?: string | null;
  email: string;
  bio?: string | null;
  contact?: string | null;
  city?: string | null;
  pincode?: string | null;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [contact, setContact] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  const { data: profile } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => apiFetch<ProfileData>('/users/me'),
    enabled: Boolean(session?.user),
  });

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || '');
    setBio(profile.bio || '');
    setContact(profile.contact || '');
    setCity(profile.city || '');
    setPincode(profile.pincode || '');
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name || undefined,
          bio: bio || undefined,
          contact: contact || undefined,
          city: city || undefined,
          pincode: pincode || undefined,
        }),
      }),
    onSuccess: () => toast.success('Profile updated'),
    onError: (err: Error) => toast.error(err.message),
  });

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">My Profile</h1>
        <p className="text-sm text-[var(--hf-muted)] mt-2">Sign in to manage your profile.</p>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">
      <div>
        <h1 className="font-display text-4xl">My Profile & Payout Guide</h1>
        <p className="text-sm text-[var(--hf-muted)] mt-1">
          Update your neighbourhood details and review how peer-to-peer payments work.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-secondary)]/50 p-5 space-y-2 text-sm">
        <p className="font-semibold text-[var(--hf-primary)] dark:text-[var(--hf-text)]">
          How Sellers Get Paid on HomeFinds (Zero Commission)
        </p>
        <p className="text-xs text-[var(--hf-muted)] leading-relaxed">
          When a buyer sends a request, click <strong>Accept &amp; Reserve</strong> in your dashboard.
          Share your UPI ID, QR code, or cash-on-pickup preference privately in <strong>Messages</strong> during handover,
          then click <strong>Confirm Payment &amp; Complete</strong> to update your Completed Revenue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-6 space-y-4"
      >
        <div className="space-y-1">
          <label htmlFor="profile-name" className="text-xs font-semibold">Full name</label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="profile-city" className="text-xs font-semibold">City</label>
            <input
              id="profile-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="profile-pincode" className="text-xs font-semibold">PIN Code</label>
            <input
              id="profile-pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="profile-contact" className="text-xs font-semibold">Contact number (optional)</label>
          <input
            id="profile-contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="profile-bio" className="text-xs font-semibold">Bio</label>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="w-full rounded-full bg-[var(--hf-primary)] py-3 text-sm font-semibold text-[#F8F6F1] disabled:opacity-50"
        >
          {updateMutation.isPending ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
