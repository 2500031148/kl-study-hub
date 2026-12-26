import { describe, expect, it } from 'vitest';
import { sanitizeMarkdownHref } from '@/lib/validation';

describe('SafeMarkdown href sanitizer', () => {
  it('permits https URLs and safe relative paths starting with /', () => {
    expect(sanitizeMarkdownHref('https://example.com/page')).toBe('https://example.com/page');
    expect(sanitizeMarkdownHref('/internships')).toBe('/internships');
    expect(sanitizeMarkdownHref('/study-hub?branch=csit')).toBe('/study-hub?branch=csit');
  });

  it('blocks javascript:, data:, vbscript:, protocol-relative //, and http:// URLs', () => {
    expect(sanitizeMarkdownHref('javascript:alert(1)')).toBe('');
    expect(sanitizeMarkdownHref('JAVASCRIPT:alert(1)')).toBe('');
    expect(sanitizeMarkdownHref('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeMarkdownHref('http://insecure.example.com')).toBe('');
    expect(sanitizeMarkdownHref('//evil.example.com')).toBe('');
    expect(sanitizeMarkdownHref('')).toBe('');
  });
});
