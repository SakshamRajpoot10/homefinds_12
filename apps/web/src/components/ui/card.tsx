import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[var(--hf-border)] bg-[var(--hf-surface)] text-[var(--hf-text)]',
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'accent' | 'muted' }) {
  const styles =
    variant === 'accent'
      ? 'bg-[var(--hf-accent)]/15 text-[var(--hf-accent)]'
      : variant === 'muted'
        ? 'bg-[var(--hf-surface-muted)] text-[var(--hf-muted)]'
        : 'bg-[var(--hf-secondary)] text-[var(--hf-primary)]';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        styles,
        className,
      )}
      {...props}
    />
  );
}
