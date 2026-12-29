import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  /** Heading level — keep the document outline correct. */
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  action?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  as: Tag = 'h2',
  id,
  action,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow ? (
          <p className="eyebrow mb-4 flex items-center gap-2">
            <span aria-hidden className="h-px w-8 bg-accent-line" />
            {eyebrow}
          </p>
        ) : null}
        <Tag
          id={id}
          className={cn(
            'display-heading',
            Tag === 'h1'
              ? 'text-4xl sm:text-5xl lg:text-[4.25rem]'
              : 'text-3xl sm:text-4xl lg:text-[3.25rem]',
          )}
        >
          {title}
        </Tag>
        {description ? (
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-[1.08rem]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
