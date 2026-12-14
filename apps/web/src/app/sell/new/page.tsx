'use client';

import { LISTING_CATEGORIES } from '@homefinds/shared';
import { useMutation } from '@tanstack/react-query';
import { Camera, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

export default function CreateListingPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [type, setType] = useState<'sell' | 'rent' | 'donate'>('sell');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(LISTING_CATEGORIES[0]);
  const [condition, setCondition] = useState('GOOD');
  const [price, setPrice] = useState('0');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [defectsDisclosure, setDefectsDisclosure] = useState('');
  const [imageUrlsText, setImageUrlsText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [aiNotes, setAiNotes] = useState('');
  const [visionLoading, setVisionLoading] = useState(false);

  const handleVisionUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVisionLoading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/ai/vision-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: dataUrl, notes: aiNotes || undefined }),
      });
      const payload = (await res.json()) as {
        suggestedTitle?: string;
        suggestedDescription?: string;
        suggestedCategory?: string;
        suggestedCondition?: string;
        estimatedPriceInr?: number;
        disclaimer?: string;
        message?: string;
      };
      if (!res.ok) {
        toast.error(payload.message || 'Vision analysis failed');
        return;
      }
      if (payload.suggestedTitle) setTitle(payload.suggestedTitle);
      if (payload.suggestedDescription) setDescription(payload.suggestedDescription);
      if (payload.suggestedCategory) setCategory(payload.suggestedCategory);
      if (payload.suggestedCondition) setCondition(payload.suggestedCondition);
      if (typeof payload.estimatedPriceInr === 'number' && type !== 'donate') {
        setPrice(String(payload.estimatedPriceInr));
      }
      toast.info(payload.disclaimer || 'AI Vision draft applied');
    } catch {
      toast.error('Could not analyze photo');
    } finally {
      setVisionLoading(false);
    }
  };

  const aiMutation = useMutation({
    mutationFn: () =>
      apiFetch<{
        suggestedTitle: string;
        suggestedDescription: string;
        suggestedCategory: string;
        disclaimer: string;
      }>('/ai/suggest-listing', {
        method: 'POST',
        body: JSON.stringify({ notes: aiNotes }),
      }),
    onSuccess: (res) => {
      if (res.suggestedTitle) setTitle(res.suggestedTitle);
      if (res.suggestedDescription) setDescription(res.suggestedDescription);
      if (res.suggestedCategory) setCategory(res.suggestedCategory);
      toast.info(res.disclaimer);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const mediaUrls = imageUrlsText
        .split(/[\n,]+/)
        .map((u) => u.trim())
        .filter(Boolean);
      return apiFetch<{ slug: string }>('/listings', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          category,
          type,
          price: type === 'donate' ? 0 : Number(price),
          condition,
          defectsDisclosure: defectsDisclosure || undefined,
          city,
          pincode,
          mediaUrls,
          videoUrl: videoUrl.trim() || undefined,
        }),
      });
    },
    onSuccess: (created) => {
      toast.success('Listing published');
      router.push(`/listings/${created.slug}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl">Sign in to list an item</h1>
        <p className="text-sm text-[var(--hf-muted)]">
          Verified accounts keep HomeFinds safe and accountable for neighbours.
        </p>
        <button
          type="button"
          onClick={() => router.push('/login')}
          className="rounded-full bg-[var(--hf-primary)] px-6 py-3 text-sm font-semibold text-[#F8F6F1]"
        >
          Sign in
        </button>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="font-display text-4xl">List a home piece</h1>
        <p className="text-sm text-[var(--hf-muted)] mt-1">
          Choose Buy, Rent, or Donate and share honest condition details.
        </p>
      </div>

      {/* AI Smart Listing Assistant */}
      <div className="rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-secondary)]/40 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--hf-primary)] dark:text-[var(--hf-text)]">
          <Sparkles className="h-4 w-4 text-[var(--hf-accent)]" />
          <span>AI Smart Listing Assistant</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={aiNotes}
            onChange={(e) => setAiNotes(e.target.value)}
            placeholder="Describe your item briefly (e.g. solid teak dining chair, 2 years old)..."
            className="flex-1 rounded-xl border border-[var(--hf-border)] bg-[var(--hf-surface)] px-3.5 py-2 text-sm"
          />
          <button
            type="button"
            disabled={aiNotes.trim().length < 5 || aiMutation.isPending}
            onClick={() => aiMutation.mutate()}
            className="rounded-xl bg-[var(--hf-primary)] px-4 py-2 text-xs font-semibold text-[#F8F6F1] disabled:opacity-50"
          >
            {aiMutation.isPending ? 'Drafting...' : 'Draft title & copy'}
          </button>
          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--hf-border)] bg-[var(--hf-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--hf-surface-muted)]">
            <Camera className="h-3.5 w-3.5 text-[var(--hf-accent)]" />
            <span>{visionLoading ? 'Analyzing photo...' : 'Analyze photo'}</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={visionLoading}
              onChange={handleVisionUpload}
            />
          </label>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl border border-[var(--hf-border)] bg-[var(--hf-surface)] p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-3 gap-2">
          {(['sell', 'rent', 'donate'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-xl py-2.5 text-sm font-semibold capitalize ${
                type === t
                  ? 'bg-[var(--hf-primary)] text-[#F8F6F1]'
                  : 'border border-[var(--hf-border)] bg-[var(--hf-bg)]'
              }`}
            >
              {t === 'sell' ? 'Sell' : t}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <label htmlFor="title" className="text-xs font-semibold">Title</label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="category" className="text-xs font-semibold">Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            >
              {LISTING_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="condition" className="text-xs font-semibold">Condition Grade</label>
            <select
              id="condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            >
              <option value="NEW_WITH_TAGS">New with tags</option>
              <option value="LIKE_NEW">Like new</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="FOR_PARTS">For parts</option>
            </select>
          </div>
        </div>

        {type !== 'donate' && (
          <div className="space-y-1">
            <label htmlFor="price" className="text-xs font-semibold">
              {type === 'rent' ? 'Rent Price (₹)' : 'Selling Price (₹)'}
            </label>
            <input
              id="price"
              type="number"
              min={0}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="description" className="text-xs font-semibold">Description</label>
          <textarea
            id="description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="defects" className="text-xs font-semibold">Disclosed wear or defects (optional)</label>
          <input
            id="defects"
            value={defectsDisclosure}
            onChange={(e) => setDefectsDisclosure(e.target.value)}
            placeholder="e.g. minor scuff on left leg"
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="city" className="text-xs font-semibold">City</label>
            <input
              id="city"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="pincode" className="text-xs font-semibold">PIN / Postal Code</label>
            <input
              id="pincode"
              required
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="imageUrls" className="text-xs font-semibold">
            Product Image URLs (1–10 URLs, one per line or comma-separated)
          </label>
          <textarea
            id="imageUrls"
            rows={3}
            required
            value={imageUrlsText}
            onChange={(e) => setImageUrlsText(e.target.value)}
            placeholder={'https://res.cloudinary.com/...\nhttps://res.cloudinary.com/...'}
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="videoUrl" className="text-xs font-semibold">
            Optional Short Product Video URL (MP4 / WebM / Cloudinary)
          </label>
          <input
            id="videoUrl"
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://res.cloudinary.com/.../walkthrough.mp4"
            className="w-full rounded-xl border border-[var(--hf-border)] bg-[var(--hf-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="w-full rounded-full bg-[var(--hf-primary)] py-3 text-sm font-semibold text-[#F8F6F1] disabled:opacity-50"
        >
          {createMutation.isPending ? 'Publishing...' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}
