import { FileSearch, ListChecks, Copy, ShieldCheck, Sparkles, Users, ArrowUpDown, PenLine, QrCode, Scissors, Tag, Lock } from 'lucide-react';
import { WaitlistForm } from './WaitlistForm';
import { NEXT_TIER } from '../lib/tiers';

const backs: Record<string, string[]> = {"Split by paper size": ["4 letter pages", "2 legal pages", "Two PDFs, ready to print"], "Named for you": ["Closing Package - ltr.pdf", "Closing Package - lgl.pdf"], "Stays on your computer": ["0 bytes of your PDF", "sent to our server"], "Content recognition": ["1  Promissory Note ........ 1-3", "2  Deed of Trust ........ 4-15", "3  Closing Disclosure .. 16-21"], "Pre-signing roadmap": ["Deed of Trust · pp. 4-15", "2 signatures · 1 notary block", "Initials needed on 6 pages"], "Duplicate detection": ["⚠ Page 17 matches page 19", "Same disclosure scanned twice", "Keep one · remove one"], "Redaction": ["SSN   ███-██-████", "Acct  ████████████", "DOB   ██/██/████"], "AI summaries": ["Note: 30-year fixed loan.", "Monthly payment, rate and", "due date in plain English."], "Recipient packages": ["Lender ........ 14 docs", "Borrower ...... 9 docs", "Title co. ..... 11 docs"], "Reorder, combine, export": ["Drag p.12 → after p.7", "Merge 3 files into 1", "Export page as PNG"], "Missing-signature flags": ["⚠ Page 14", "Initials line looks blank", "Review before leaving"], "Barcodes & QR": ["▌▐▌▌▐▐▌▌▐▌▐ ▌▐▌", "Doc 03 · Page 2 of 12", "Scan to route the page"]};

const features: Array<{ icon: typeof Scissors; title: string; pain: string; body: string; live?: boolean }> = [
  { icon: Scissors, title: 'Split by paper size', pain: 'No more jammed print jobs.', body: 'Letter and legal pages come back as two separate PDFs.', live: true },
  { icon: Tag, title: 'Named for you', pain: 'No more guessing which file is which.', body: 'Each file is tagged with its paper size: "- ltr" or "- lgl".', live: true },
  { icon: Lock, title: 'Stays on your computer', pain: 'Client data never leaves the room.', body: 'Your PDF is split in your browser and is never uploaded.', live: true },
  { icon: FileSearch, title: 'Content recognition', pain: 'No more flipping through 300 pages.', body: 'Identifies each document in the package (Note, Deed of Trust, Closing Disclosure) and builds a table of contents page.' },
  { icon: ListChecks, title: 'Pre-signing roadmap', pain: 'Know what needs a signature before the table fills up.', body: 'A page-by-page checklist of every document: pages, signatures, initials and dates required.' },
  { icon: Copy, title: 'Duplicate detection', pain: 'Same disclosure twice? Catch it before it prints.', body: 'Flags repeated documents and near-identical pages across the package.' },
  { icon: ShieldCheck, title: 'Redaction', pain: 'Share a package without sharing the SSN.', body: 'Finds SSNs, account numbers and DOBs. You review every redaction, then burn them in permanently.' },
  { icon: Sparkles, title: 'AI summaries', pain: 'A plain-English read of each document.', body: 'Opt-in and text only. Choose Standard, or Maximum privacy: redact first, review, and only then send the cleaned text.' },
  { icon: Users, title: 'Recipient packages', pain: 'Lender, title and borrower each get their set.', body: 'Assemble the right documents and copies for each party in one pass.' },
  { icon: ArrowUpDown, title: 'Reorder, combine, export', pain: 'Fix the order without reopening the software that built it.', body: 'Drag pages into place, merge documents, export pages as images.' },
  { icon: PenLine, title: 'Missing-signature flags', pain: 'Catch the blank initial line before it leaves the table.', body: 'Check a signed package against its roadmap and flag fields that look blank. Flags for review, not a guarantee.' },
  { icon: QrCode, title: 'Barcodes & QR', pain: 'Track packages through the workflow.', body: 'Separator sheets and page codes for notary and title workflows.' },
];

export function ProFeaturesSection() {
  return (
    <section id="pro" className="bg-ink text-paper py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs tracking-widest uppercase text-accent mb-3" style={{ fontFamily: 'var(--font-mono)' }}>What you get</p>
        <h2 className="text-4xl sm:text-5xl mb-4 leading-[1.02]" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}>
          Splitting today. Premier comes next.
        </h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 mb-10 text-sm font-bold">
          <li className="flex items-center gap-3">
            <span className="w-8 h-5 border-2 border-accent bg-accent" aria-hidden="true" />
            Available now
          </li>
          <li className="flex items-center gap-3 text-paper/60">
            <span className="w-8 h-5 border-2 border-paper/30" aria-hidden="true" />
            Coming soon in {NEXT_TIER}
          </li>
        </ul>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="flip h-[300px]" tabIndex={0} aria-label={`${f.title}: hover or tap to see an example`}>
              <div className="flip-inner">
                <div className={`flip-face overflow-hidden border-2 p-6 flex flex-col ${f.live ? 'bg-ink-2 border-accent' : 'bg-ink border-paper/25'}`}>
                  <span className={`badge ${f.live ? 'badge-live' : 'badge-soon'}`}>{f.live ? '✓ Available now' : 'Coming soon'}</span>
                  <div className="mb-4">
                    <f.icon className={`w-6 h-6 ${f.live ? 'text-accent' : 'text-paper/40'}`} />
                  </div>
                  <h3 className={`text-xl font-extrabold mb-1 ${f.live ? '' : 'text-paper/70'}`} style={{ fontFamily: 'var(--font-display)' }}>{f.title}</h3>
                  <p className={`text-sm font-semibold mb-2 ${f.live ? 'text-accent' : 'text-paper/60'}`}>{f.pain}</p>
                  <p className={`text-sm ${f.live ? 'text-paper/75' : 'text-paper/55'}`}>{f.body}</p>
                  <p className="mt-auto text-[10px] tracking-widest uppercase text-paper/40" style={{ fontFamily: 'var(--font-mono)' }}>Hover or tap for an example ↻</p>
                </div>
                <div className={`flip-face flip-back overflow-hidden p-6 flex flex-col ${f.live ? 'bg-accent text-accent-fg' : 'bg-ink-2 text-paper border-2 border-paper/40'}`}>
                  <span className="badge badge-back">{f.live ? '✓ Available now' : 'Coming soon'}</span>
                  <p className="text-[10px] tracking-widest uppercase mb-3 opacity-70 pr-32" style={{ fontFamily: 'var(--font-mono)' }}>Example · {f.title}</p>
                  <div className="bg-ink text-paper p-4 text-sm leading-relaxed whitespace-pre-wrap" style={{ fontFamily: 'var(--font-mono)' }}>
                    {backs[f.title].join('\n')}
                  </div>
                  <p className="mt-auto text-[10px] tracking-widest uppercase opacity-70" style={{ fontFamily: 'var(--font-mono)' }}>Sample output, not real data</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <WaitlistForm />
      </div>
    </section>
  );
}
