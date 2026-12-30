'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};
const now = () => new Date().getFullYear();

/** This year. Pages are made when the site is built, so on its own the server's year would go stale in January. */
export function Year({ built }: { built: number }) {
  return useSyncExternalStore(never, now, () => built);
}
