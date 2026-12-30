/**
 * Lightweight, dependency-free HTTPS URL check safe for Client Components
 * so Zod schemas stay strictly on the server.
 */
export function isSafeHttpsUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    return new URL(trimmed).protocol === 'https:';
  } catch {
    return false;
  }
}
