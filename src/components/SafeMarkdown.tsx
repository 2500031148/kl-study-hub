import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { sanitizeMarkdownHref } from '@/lib/validation';

export function SafeMarkdown({ content }: { content: string }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-700 [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-slate-900 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-900 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-900 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs [&_code]:text-slate-800">
      <ReactMarkdown
        urlTransform={(url) => sanitizeMarkdownHref(url)}
        components={{
          a: ({ href, children }) => {
            const safeHref = sanitizeMarkdownHref(href);
            if (!safeHref) {
              return <span className="text-slate-500 underline decoration-dotted">{children}</span>;
            }
            if (safeHref.startsWith('/')) {
              return (
                <Link
                  href={safeHref}
                  className="font-medium text-rose-700 underline decoration-rose-300 underline-offset-2 hover:text-rose-900"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-rose-700 underline decoration-rose-300 underline-offset-2 hover:text-rose-900"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
