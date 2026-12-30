/** Everything a reader keeps lives in localStorage on their own device. */
export const KEYS = {
  bookmarks: 'ryg-bookmarks',
  marks: 'ryg-marks',
  place: 'ryg-place',
  theme: 'ryg-theme',
  size: 'ryg-font-step',
  offline: 'ryg-offline',
} as const;
export const FONT_SIZES = [14, 16, 18, 21, 25];

/** Runs in <head> before the first paint: saved text size and theme, and whether the cover opens. */
export const HEAD_SCRIPT = `(function(d){try{var g=function(k){return JSON.parse(localStorage.getItem(k))},z=${JSON.stringify(FONT_SIZES)}[g('${KEYS.size}')],t=g('${KEYS.theme}');if(z)d.style.setProperty('--fs',z+'px');if(t)d.dataset.theme=t}catch(e){}try{if(/^\\/\\w\\w(\\/contents)?\\/?$/.test(location.pathname)&&!sessionStorage.getItem('ryg-opened')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('opening');sessionStorage.setItem('ryg-opened','1')}catch(e){}})(document.documentElement)`;
