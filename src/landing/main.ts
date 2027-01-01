import './landing.css';


// ---------- Page rail -------------------------------------------------
// Each entry: [document label, size, pages]. Swap `img` in PAGE_IMAGES for real,
// de-identified closing-package page renders (public/landing/page-XX.jpg) when they exist.
const DOCS: Array<[string, 'ltr' | 'lgl', number]> = [
  ['NOTE', 'ltr', 3], ['DEED OF TRUST', 'lgl', 4], ['CLOSING DISCLOSURE', 'ltr', 3],
  ['RIGHT TO CANCEL', 'ltr', 2], ['TITLE POLICY', 'lgl', 3],
];
const PAGE_IMAGES: Record<string, string> = {}; // e.g. { 'NOTE-1': '/landing/note-1.jpg' }
const LINES = [[22, 76], [28, 68], [34, 74], [40, 50], [50, 76], [56, 72], [62, 60], [70, 74], [76, 44]];

const rail = document.getElementById('rail')!;
const track = document.createElement('div');
track.className = 'track';
rail.appendChild(track);

function buildSet(): HTMLElement[] {
  const nodes: HTMLElement[] = [];
  DOCS.forEach(([label, size, pages], d) => {
    const dark = d % 2 === 0;
    for (let p = 1; p <= pages; p++) {
      const el = document.createElement('div');
      el.className = `pg ${size}`;
      el.style.setProperty('--tag', dark ? 'var(--accent)' : 'var(--ink-2)');
      el.style.setProperty('--tag-fg', dark ? 'var(--accent-fg)' : '244 241 234');
      const img = PAGE_IMAGES[`${label}-${p}`];
      el.innerHTML = (img ? `<img src="${img}" alt="" />` : '<b></b>' + LINES.map(([t, w]) => `<i style="top:${t}%;width:${w}%"></i>`).join(''))
        + `<em><span>${String(d + 1).padStart(2, '0')} ${label}</span><span>P${p}</span></em>`;
      nodes.push(el);
    }
    const cut = document.createElement('div');
    cut.className = 'cut';
    cut.setAttribute('aria-hidden', 'true');
    cut.textContent = '✂';
    nodes.push(cut);
  });
  return nodes;
}
// Two copies so the loop is seamless.
buildSet().forEach(n => track.appendChild(n));
buildSet().forEach(n => track.appendChild(n));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let offset = 0, velocity = 0, dragging = false, lastX = 0, last = performance.now();
const half = () => track.scrollWidth / 2;

function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!dragging) {
    offset += velocity * dt - (reduce ? 0 : 40 * dt);
    velocity *= Math.pow(0.05, dt);
  }
  const w = half();
  if (w > 0) offset = ((offset % w) - w) % w; // keep within (-w, 0]
  track.style.transform = `translateX(${offset}px)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

rail.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; velocity = 0; rail.classList.add('drag'); rail.setPointerCapture(e.pointerId); });
rail.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; offset += dx; velocity = reduce ? 0 : dx * 60; });
const drop = () => { dragging = false; rail.classList.remove('drag'); };
rail.addEventListener('pointerup', drop);
rail.addEventListener('pointercancel', drop);
rail.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { offset -= 210; e.preventDefault(); }
  if (e.key === 'ArrowRight') { offset += 210; e.preventDefault(); }
});

// ---------- Waitlist form ---------------------------------------------
async function submitWaitlist(email: string): Promise<void> {
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/waitlist`, {
    method: 'POST',
    headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ email: email.toLowerCase() }),
  });
  // 409: this address is already on the list, which is fine.
  if (!res.ok && res.status !== 409) throw new Error(`HTTP ${res.status}`);
}
const form = document.getElementById('join-form') as HTMLFormElement;
const msg = document.getElementById('join-msg')!;
form.addEventListener('submit', async e => {
  e.preventDefault();
  const email = (document.getElementById('email') as HTMLInputElement).value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = 'Enter a valid email address.'; return; }
  try {
    await submitWaitlist(email);
    msg.textContent = 'You are on the list.';
  } catch {
    msg.textContent = 'That did not go through. Please try again.';
  }
});
