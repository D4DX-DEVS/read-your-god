import { useSyncExternalStore } from 'react';
import { load, store } from './store';

/** Chrome and Edge hand over their install dialog through this event; Safari has none (the steps are shown instead). */
type InstallEvent = Event & { prompt: () => Promise<void> };
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

export function startWebApp() {
  const onOffer = (e: Event) => {
    e.preventDefault();
    offer = e as InstallEvent;
    tell();
  };
  const onDone = () => {
    offer = null;
    tell();
  };
  window.addEventListener('beforeinstallprompt', onOffer);
  window.addEventListener('appinstalled', onDone);
  if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  return () => {
    window.removeEventListener('beforeinstallprompt', onOffer);
    window.removeEventListener('appinstalled', onDone);
  };
}

/** Opens the browser's install dialog, or null while there is none to open. */
export function useInstall() {
  const event = useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => offer, () => null);
  return event && (() => event.prompt().finally(() => { offer = null; tell(); }));
}

/** Saves the whole book in one language through the service worker. Resolves to false if any page failed. */
export async function saveOffline(lang: string, urls: string[], onProgress: (share: number) => void): Promise<boolean> {
  if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return false;
  const worker = (await navigator.serviceWorker.ready).active;
  if (!worker) return false;
  const ok = await new Promise<boolean>((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e: MessageEvent<{ share?: number; ok?: boolean }>) => {
      if (e.data.share !== undefined) onProgress(e.data.share);
      if (e.data.ok !== undefined) resolve(e.data.ok);
    };
    worker.postMessage({ type: 'save', urls }, [port2]);
  });
  if (ok) store('offline', [...new Set([...load<string[]>('offline', []), lang])]);
  return ok;
}
