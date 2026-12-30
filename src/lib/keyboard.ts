export interface SearchShortcutEventLike {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  targetTagName: string;
  isContentEditable: boolean;
}

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function shouldHandleSearchShortcut(event: SearchShortcutEventLike): boolean {
  if (event.key !== '/') return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  if (event.isContentEditable) return false;
  if (EDITABLE_TAGS.has(event.targetTagName.toUpperCase())) return false;
  return true;
}
