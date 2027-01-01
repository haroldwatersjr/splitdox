function SceneUpload() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="drop-zone" />
      <div className="drop-file" />
    </div>
  );
}

function SceneSort() {
  // mixed row of pages -> Letter stack (left) and Legal stack (right)
  const pages: Array<['ltr' | 'lgl', number]> = [['ltr', 14], ['lgl', 48], ['ltr', 82], ['lgl', 116], ['ltr', 150], ['lgl', 184]];
  let l = 0, g = 0;
  return (
    <div className="scene" aria-hidden="true">
      <div className="relative mx-auto h-full" style={{ width: 276 }}>
      {pages.map(([k, left], i) => {
        // side by side with a gap, so each page still reads as its own document
        const target = k === 'ltr' ? 14 + 40 * l++ : 148 + 40 * g++;
        return <div key={i} className={`pg ${k}`} style={{ left, ['--tx' as any]: `${target - left}px` }} />;
      })}
      <span className="stack-label" style={{ left: 14 }}>LETTER</span>
      <span className="stack-label" style={{ left: 148 }}>LEGAL</span>
      </div>
    </div>
  );
}

function SceneFiles() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="file-chip" style={{ top: 34, animationDelay: '0s' }}>Closing Package - ltr.pdf <i>↓</i></div>
      <div className="file-chip" style={{ top: 92, animationDelay: '.5s' }}>Closing Package - lgl.pdf <i>↓</i></div>
    </div>
  );
}

const steps = [
  { Scene: SceneUpload, title: 'Drop in your PDF', body: 'Any multi-document PDF: closing packages, legal sets, mixed-size scans.' },
  { Scene: SceneSort, title: 'It sorts by page size', body: 'Letter pages and Legal pages are separated, so each file prints on the right paper.' },
  { Scene: SceneFiles, title: 'Download, already named', body: 'Each file comes pre-labeled with its size: "- ltr" for Letter, "- lgl" for Legal.' },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-paper py-20 border-t border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs tracking-widest uppercase text-accent-strong mb-3" style={{ fontFamily: 'var(--font-mono)' }}>How it works</p>
        <h2 className="text-4xl sm:text-5xl text-ink mb-12 leading-[1.02]" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}>
          Three steps. About ten seconds.
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map(({ Scene, title, body }, i) => (
            <div key={title} className="bg-white border-2 border-ink">
              <Scene />
              <div className="p-5">
                <p className="text-sm text-accent-strong mb-1" style={{ fontFamily: 'var(--font-mono)' }}>0{i + 1}</p>
                <h3 className="text-xl font-extrabold text-ink mb-1" style={{ fontFamily: 'var(--font-display)' }}>{title}</h3>
                <p className="text-muted text-sm">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
