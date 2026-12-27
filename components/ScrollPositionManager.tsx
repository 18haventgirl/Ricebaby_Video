'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { settingsStore } from '@/lib/store/settings-store';

// An infinite list may not be tall enough yet. Retry only when it grows,
// and give control back immediately when the user starts interacting.
function restorePosition(target: number) {
  const inputs = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
  function stop() {
    observer.disconnect();
    window.clearTimeout(timeout);
    for (const type of inputs) window.removeEventListener(type, stop, true);
  }

  function restore() {
    const root = document.documentElement;
    const available = Math.max(0, root.scrollHeight - root.clientHeight);
    const top = Math.min(target, available);
    if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' });
    if (available >= target - 1) stop();
  }

  const observer = new ResizeObserver(restore);
  const timeout = window.setTimeout(stop, 2000);
  for (const type of inputs) window.addEventListener(type, stop, { capture: true, passive: true });
  observer.observe(document.body);
  restore();
  return stop;
}

export function ScrollPositionManager() {
  const pathname = usePathname();
  const params = new URLSearchParams(useSearchParams().toString());
  // Episode selection updates the URL in place without leaving the player.
  if (pathname === '/player') params.delete('episode');
  const key = 'scroll-pos:' + pathname + (params.size ? '?' + params : '');

  useEffect(() => {
    const saved = Number(sessionStorage.getItem(key));
    if (!location.hash && Number.isFinite(saved) && saved > 0 && settingsStore.getSettings().rememberScrollPosition) {
      return restorePosition(saved);
    }
  }, [key]);

  useEffect(() => {
    let timeout: number;
    function save() {
      if (!settingsStore.getSettings().rememberScrollPosition) return;
      if (window.scrollY > 0) sessionStorage.setItem(key, String(window.scrollY));
      else sessionStorage.removeItem(key);
    }
    function handleScroll() {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(save, 250);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', save);
      window.clearTimeout(timeout);
    };
  }, [key]);

  return null;
}
