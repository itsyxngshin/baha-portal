import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-light-on-surface">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`')) {
      parts.push(
        <code key={key++} className="font-mono text-mono-sm bg-light-surface-container px-1.5 py-0.5 rounded-sm">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const safe =
          (href.startsWith('/') && !href.startsWith('//')) ||
          href.startsWith('https://');
        parts.push(
          safe ? (
            <a
              key={key++}
              href={href}
              target={href.startsWith('https://') ? '_blank' : undefined}
              rel={href.startsWith('https://') ? 'noopener noreferrer' : undefined}
              className="text-light-primary underline underline-offset-2 hover:text-deep-water"
            >
              {label}
            </a>
          ) : (
            label
          )
        );
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

export function SafeMarkdown({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);

  return (
    <div className="flex flex-col gap-gutter-md font-body text-body-md text-light-on-surface-variant">
      {blocks.map((raw, idx) => {
        const block = raw.trim();
        if (!block) return null;

        if (block.startsWith('### ')) {
          return (
            <h3 key={idx} className="font-headline text-title-md text-light-on-surface pt-2">
              {renderInline(block.slice(4))}
            </h3>
          );
        }
        if (block.startsWith('## ')) {
          return (
            <h2 key={idx} className="font-headline text-title-lg text-light-on-surface pt-2">
              {renderInline(block.slice(3))}
            </h2>
          );
        }

        const lines = block.split('\n');
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="flex flex-col gap-1.5 pl-4 list-disc">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.trim().replace(/^[-*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="text-pretty leading-relaxed">
            {renderInline(block)}
          </p>
        );
      })}
    </div>
  );
}