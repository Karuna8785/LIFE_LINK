import { useEffect } from 'react';

export function useKeyboardShortcuts(handlers: {
  onOpenCommandPalette: () => void;
  onOpenSosModal: () => void;
  onEscape: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlers.onOpenCommandPalette();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handlers.onOpenSosModal();
      } else if (e.key === 'Escape') {
        handlers.onEscape();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
