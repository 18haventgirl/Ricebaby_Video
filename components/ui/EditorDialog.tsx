'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';

interface EditorDialogProps {
  title: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}

export function EditorDialog({ title, className, onClose, children }: EditorDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className={'editor-dialog ' + className} aria-label={title}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="editor-content">
        <header>
          <h2>{title}</h2>
          <button className="glass-pill lens" onClick={onClose}><Check size={16} />完成</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
