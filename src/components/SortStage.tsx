import { useLayoutEffect, useRef } from 'react';

export interface SortPage {
  number: number;
  legal: boolean;
  src?: string;
}

/** Pages start as one pile in the middle, then fly out into a Letter stack and a Legal stack. */
export function SortStage({ pages, total }: { pages: SortPage[]; total: number }) {
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = el.getBoundingClientRect();
    const running = Array.from(el.querySelectorAll<HTMLElement>('[data-page]')).map(tile => {
      const r = tile.getBoundingClientRect();
      const x = box.left + box.width / 2 - (r.left + r.width / 2);
      const y = box.top + box.height / 2 - (r.top + r.height / 2);
      const order = Number(tile.dataset.page);
      return tile.animate(
        [
          { transform: `translate(${x}px, ${y}px) rotate(${(order % 5) - 2}deg)`, zIndex: 50 - order },
          { transform: 'none', zIndex: 50 - order },
        ],
        { duration: 550, delay: 250 + order * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
      );
    });
    return () => running.forEach(a => a.cancel());
  }, [pages]);

  const stacks = [
    { label: 'Letter', list: pages.filter(p => !p.legal) },
    { label: 'Legal', list: pages.filter(p => p.legal) },
  ].filter(s => s.list.length > 0);

  return (
    <div ref={stage} aria-hidden="true">
      <div className={`grid gap-4 ${stacks.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {stacks.map(stack => (
          <div key={stack.label} className="border-t-4 border-ink pt-3">
            <p className="font-bold text-ink mb-3">{stack.label}</p>
            <div className="flex flex-wrap gap-2 items-end">
              {stack.list.map(page => (
                <div
                  key={page.number}
                  data-page={page.number - 1}
                  className={`relative w-12 sm:w-16 bg-white border border-ink/30 shadow-sm ${page.legal ? 'aspect-[8.5/14]' : 'aspect-[8.5/11]'}`}
                >
                  {page.src && <img src={page.src} alt="" className="w-full h-full object-cover" />}
                  <span className="absolute bottom-0 right-0 bg-ink text-paper text-[10px] leading-none px-1 py-0.5">{page.number}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {total > pages.length && <p className="mt-2 text-sm text-muted">and {total - pages.length} more pages</p>}
    </div>
  );
}
