import { describe, expect, it } from 'vitest';
import { shouldHandleSearchShortcut } from '@/lib/keyboard';

describe('search shortcut guard', () => {
  it('triggers only on plain "/" outside editable fields', () => {
    expect(
      shouldHandleSearchShortcut({
        key: '/',
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        targetTagName: 'BODY',
        isContentEditable: false,
      })
    ).toBe(true);

    expect(
      shouldHandleSearchShortcut({
        key: '/',
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        targetTagName: 'DIV',
        isContentEditable: false,
      })
    ).toBe(true);
  });

  it('ignores "/" while typing in input, textarea, select, or contentEditable', () => {
    for (const tag of ['INPUT', 'TEXTAREA', 'SELECT', 'input']) {
      expect(
        shouldHandleSearchShortcut({
          key: '/',
          metaKey: false,
          ctrlKey: false,
          altKey: false,
          targetTagName: tag,
          isContentEditable: false,
        })
      ).toBe(false);
    }

    expect(
      shouldHandleSearchShortcut({
        key: '/',
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        targetTagName: 'DIV',
        isContentEditable: true,
      })
    ).toBe(false);
  });

  it('ignores modifier combinations and other keys', () => {
    expect(
      shouldHandleSearchShortcut({
        key: '/',
        metaKey: true,
        ctrlKey: false,
        altKey: false,
        targetTagName: 'BODY',
        isContentEditable: false,
      })
    ).toBe(false);

    expect(
      shouldHandleSearchShortcut({
        key: 'k',
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        targetTagName: 'BODY',
        isContentEditable: false,
      })
    ).toBe(false);
  });
});
