// Design-exploration panel. Applies data-palette / data-font to <html> and remembers the pick.
// Shown only in dev, or on any page loaded with ?studio=1 (remove before public launch).
const KEY = 'splitdox-theme-v1';

const PALETTES = [
  { id: 'signal', label: 'Signal', swatch: ['#0E1116', '#F4F1EA', '#FF5A1F'] },
  { id: 'blacklight', label: 'Blacklight', swatch: ['#0C0D0B', '#F0F0E8', '#C8F031'] },
  { id: 'cobalt', label: 'Cobalt', swatch: ['#0A0E18', '#F3F4F7', '#3A5BFF'] },
];
const FONTS = [
  { id: 'industrial', label: 'Industrial', sample: 'Archivo' },
  { id: 'editorial', label: 'Editorial', sample: 'Instrument' },
  { id: 'swiss', label: 'Swiss', sample: 'Geist' },
];

type Theme = { palette: string; font: string };

export function applyStoredTheme() {
  let t: Partial<Theme> = {};
  try { t = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* ignore */ }
  const root = document.documentElement;
  root.dataset.palette = PALETTES.some(p => p.id === t.palette) ? t.palette! : 'signal';
  root.dataset.font = FONTS.some(f => f.id === t.font) ? t.font! : 'industrial';
}

export function mountThemeStudio() {
  const show = import.meta.env.DEV || new URLSearchParams(location.search).has('studio');
  if (!show) return;

  const root = document.documentElement;
  const save = () => localStorage.setItem(KEY, JSON.stringify({ palette: root.dataset.palette, font: root.dataset.font }));

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;font:500 12px var(--font-mono);display:flex;flex-direction:column;align-items:flex-end;gap:8px';
  const panel = document.createElement('div');
  panel.style.cssText = 'display:none;width:300px;padding:16px;border-radius:14px;background:#0B0D10;color:#F4F1EA;border:1px solid #2B323C;box-shadow:0 20px 50px rgba(0,0,0,.5)';
  const toggle = document.createElement('button');
  toggle.textContent = 'THEME STUDIO';
  toggle.style.cssText = 'height:40px;padding:0 16px;border-radius:999px;border:0;background:rgb(var(--accent));color:rgb(var(--accent-fg));font:600 11px var(--font-mono);letter-spacing:.1em;cursor:pointer';
  toggle.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; };

  const render = () => {
    const btn = (on: boolean) => `min-height:36px;padding:6px 10px;border-radius:10px;border:1px solid ${on ? '#F4F1EA' : '#3A4350'};background:${on ? '#F4F1EA' : 'transparent'};color:${on ? '#0B0D10' : '#F4F1EA'};cursor:pointer;font:inherit;display:flex;align-items:center;gap:8px;text-align:left`;
    panel.innerHTML = `<div style="letter-spacing:.14em;color:#8A94A0;margin-bottom:8px">COLOR</div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px">${PALETTES.map(p => `<button data-p="${p.id}" style="${btn(root.dataset.palette === p.id)}"><span style="display:flex">${p.swatch.map((c, i) => `<i style="width:14px;height:14px;border-radius:50%;background:${c};border:1px solid #5A6676;margin-left:${i ? -4 : 0}px"></i>`).join('')}</span>${p.label}</button>`).join('')}</div>
      <div style="letter-spacing:.14em;color:#8A94A0;margin-bottom:8px">TYPE</div>
      <div style="display:flex;flex-direction:column;gap:6px">${FONTS.map(f => `<button data-f="${f.id}" style="${btn(root.dataset.font === f.id)}">${f.label} <span style="opacity:.6">${f.sample}</span></button>`).join('')}</div>`;
    panel.querySelectorAll<HTMLButtonElement>('[data-p]').forEach(b => b.onclick = () => { root.dataset.palette = b.dataset.p; save(); render(); });
    panel.querySelectorAll<HTMLButtonElement>('[data-f]').forEach(b => b.onclick = () => { root.dataset.font = b.dataset.f; save(); render(); });
  };
  render();
  wrap.append(panel, toggle);
  document.body.appendChild(wrap);
}
