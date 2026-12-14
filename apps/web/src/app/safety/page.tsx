export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 space-y-6">
      <h1 className="font-display text-4xl sm:text-5xl">Trust & Safe Meetup Guide</h1>
      <ul className="space-y-3 text-sm text-[var(--hf-muted)] list-disc pl-5 leading-relaxed">
        <li>Exact street addresses and phone numbers are never shown publicly on listings.</li>
        <li>Inspect items in person in well-lit or public pickup spots before completing a handover.</li>
        <li>Keep offers and conversations inside HomeFinds so moderation and audit trails can protect you.</li>
        <li>Report suspicious listings or behaviour immediately using the Report button on any listing.</li>
      </ul>
    </div>
  );
}
