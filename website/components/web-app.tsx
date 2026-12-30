'use client';

import { useEffect } from 'react';
import { startWebApp } from '@/lib/web-app';

/** Turns the site into an installable, offline-capable web app. Draws nothing. */
export function WebApp() {
  useEffect(startWebApp, []);
  return null;
}
