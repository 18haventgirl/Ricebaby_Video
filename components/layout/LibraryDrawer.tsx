'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function LibraryDrawer({ titleId, onClose, children }: {
  titleId: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="library-drawer"
      onCancel={event => {
        event.preventDefault();
        if (!event.currentTarget.querySelector('[role="alertdialog"]')) onClose();
      }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="library-content">{children}</div>
    </dialog>
  );
}
