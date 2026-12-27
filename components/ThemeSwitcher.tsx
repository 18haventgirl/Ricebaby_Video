'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const options = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'system', label: '跟随系统', icon: Monitor },
] as const;

export function ThemeSwitcher() {
  const { theme, actualTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const Icon = actualTheme === 'dark' ? Moon : Sun;

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return (
    <div
      className="theme-picker"
      ref={picker}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }
      }}
    >
      <button ref={trigger} className="glass-orb" aria-label="切换主题" title="切换主题"
        aria-expanded={open} onClick={() => setOpen(!open)} data-focusable>
        <Icon size={21} />
      </button>
      {open && (
        <div className="theme-options" role="group" aria-label="外观">
          {options.map(({ value, label, icon: ItemIcon }) => (
            <button key={value} aria-pressed={value === theme} data-focusable
              onClick={() => { setTheme(value); setOpen(false); trigger.current?.focus({ preventScroll: true }); }}>
              <ItemIcon size={17} />{label}{value === theme && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
