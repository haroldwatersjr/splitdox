import { ShieldCheck, CloudOff, Cpu, Lock, EyeOff, Search, FileUp, Scissors, Download, Trash2 } from 'lucide-react';
import { ProofStage } from './ProofStage';

const badges = [
  { icon: CloudOff, big: '0', label: 'Files uploaded', sub: 'Your PDF never leaves your device' },
  { icon: Cpu, big: 'On-device', label: 'Processing', sub: 'Split in your browser memory' },
  { icon: ShieldCheck, big: '0', label: 'Documents stored', sub: 'We keep no copy. Ever.' },
  { icon: Lock, big: 'TLS', label: 'Encrypted connection', sub: 'HTTPS on every page' },
  { icon: EyeOff, big: 'No', label: 'File names logged', sub: 'Only generic page counts' },
  { icon: Search, big: 'Verify', label: 'It yourself', sub: 'Watch the network tab' },
];

const flow = [
  { icon: FileUp, title: 'You choose a file', body: 'It opens in your browser. It is read into your own device’s memory, not sent anywhere.' },
  { icon: Scissors, title: 'It’s split locally', body: 'An open-source PDF library running on your machine sorts the pages. No server is involved.' },
  { icon: Download, title: 'You download', body: 'The finished files are created on your device and saved straight from your browser.' },
  { icon: Trash2, title: 'Close the tab. Gone.', body: 'Nothing is left behind on our side, because nothing was ever there.' },
];

const collect = [
  ['Your account', 'Email address. Your password is handled by our authentication provider and never stored in plain text.'],
  ['Usage counts', 'A generic label (e.g. "Letter-Sized Pages"), a page count and a timestamp. This powers the free-use meter and the public counter.'],
  ['What you type', 'Feedback and comments you choose to submit.'],
];

const never = ['Document contents', 'Page images or text', 'File names', 'Borrower or client data'];

export function SecuritySection() {
  return (
    <section id="security" className="bg-paper-2 py-20 border-t border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs tracking-widest uppercase text-accent-strong mb-3" style={{ fontFamily: 'var(--font-mono)' }}>Security &amp; privacy</p>
        <h2 className="text-4xl sm:text-5xl text-ink mb-4 leading-[1.02]" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}>
          Your documents never touch our servers.
        </h2>
        <p className="text-muted text-lg max-w-3xl mb-12">
          Closing packages are full of Social Security numbers, loan terms and account details. So SplitDox is built so that data can’t reach us in the first place. There’s nothing for us to lose, leak or hand over.
        </p>

        <ProofStage />

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-ink border-2 border-ink mb-14">
          {badges.map((b) => (
            <div key={b.label} className="bg-white p-5 text-center">
              <b.icon className="w-7 h-7 text-accent-strong mx-auto mb-3" />
              <p className="text-3xl text-ink leading-none mb-1" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}>{b.big}</p>
              <p className="text-sm font-bold text-ink" style={{ fontFamily: 'var(--font-display)' }}>{b.label}</p>
              <p className="text-xs text-muted mt-1">{b.sub}</p>
            </div>
          ))}
        </div>

        <h3 className="text-2xl font-extrabold text-ink mb-6" style={{ fontFamily: 'var(--font-display)' }}>Exactly what happens to your file</h3>
        <div className="grid md:grid-cols-4 gap-6 mb-14">
          {flow.map((f, i) => (
            <div key={f.title} className="border-t-4 border-ink pt-4">
              <p className="text-sm text-accent-strong mb-2" style={{ fontFamily: 'var(--font-mono)' }}>0{i + 1}</p>
              <f.icon className="w-6 h-6 text-ink mb-2" />
              <p className="font-extrabold text-ink mb-1" style={{ fontFamily: 'var(--font-display)' }}>{f.title}</p>
              <p className="text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white border-2 border-ink p-6">
            <h3 className="text-xl font-extrabold text-ink mb-4" style={{ fontFamily: 'var(--font-display)' }}>What we do keep</h3>
            <dl className="space-y-3">
              {collect.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm font-bold text-ink">{k}</dt>
                  <dd className="text-sm text-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="bg-ink text-paper border-2 border-ink p-6">
            <h3 className="text-xl font-extrabold mb-4" style={{ fontFamily: 'var(--font-display)' }}>What we never receive</h3>
            <ul className="space-y-2 mb-5">
              {never.map((n) => (
                <li key={n} className="flex items-center gap-3"><span className="text-accent font-bold">✕</span><span>{n}</span></li>
              ))}
            </ul>
            <p className="text-sm text-paper/70">
              Coming with Closing Desk: AI summaries will be <strong className="text-paper">off by default</strong>, opt-in per document and text only. Choose Maximum privacy to redact first, review, and send only the cleaned text.
            </p>
          </div>
        </div>

        <p className="border-l-8 border-accent bg-white p-5 text-ink max-w-3xl">
          <strong>Don’t take our word for it.</strong> Open your browser’s developer tools, go to the Network tab, and split a file. You’ll see no upload of your PDF. That’s the whole point.
        </p>
      </div>
    </section>
  );
}
