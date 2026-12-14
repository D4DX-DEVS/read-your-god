// Reading font size (A− / A+), kept in localStorage and applied as the --fs CSS variable.
export const FONT_SIZES = [16, 18, 20, 22, 25];
const KEY = 'ryg-font-step';
const DEFAULT_STEP = 2;

export function changeFontSize(delta: number) {
  try {
    const raw = localStorage.getItem(KEY);
    const cur = raw === null ? DEFAULT_STEP : Number(raw);
    const next = Math.min(FONT_SIZES.length - 1, Math.max(0, (Number.isInteger(cur) ? cur : DEFAULT_STEP) + delta));
    localStorage.setItem(KEY, String(next));
    document.documentElement.style.setProperty('--fs', FONT_SIZES[next] + 'px');
  } catch {}
}

/** Inline script for <head>: applies the saved size before first paint. */
export const FONT_SIZE_SCRIPT = `try{var v=localStorage.getItem('${KEY}'),z=${JSON.stringify(FONT_SIZES)};if(v!==null&&z[v])document.documentElement.style.setProperty('--fs',z[v]+'px')}catch(e){}`;
