'use client';

import { useEffect } from 'react';
import { shouldHandleSearchShortcut } from '@/lib/keyboard';

export function SearchShortcut() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const shouldFocus = shouldHandleSearchShortcut({
        key: event.key,
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        targetTagName: target?.tagName ?? '',
        isContentEditable: Boolean(target?.isContentEditable),
      });

      if (!shouldFocus) return;

      const inputs = Array.from(
        document.querySelectorAll<HTMLInputElement>('input[type="search"]')
      );
      const visible = inputs.find(
        (el) => el.offsetParent !== null && !el.disabled
      );
      if (!visible) return;

      event.preventDefault();
      visible.focus();
      visible.select();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return null;
}
