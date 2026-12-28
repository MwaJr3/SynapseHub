import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { isUsableLink } from '@/lib/links';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Magnetic } from './Magnetic';

/**
 * A call-to-action that magnetically follows the pointer.
 *
 * It reuses the same routing semantics as the plain `LinkButton` (internal
 * route, external link, or an honestly-disabled control) and only adds the
 * magnetic pull on top. The pull is decorative and never changes focus,
 * hit area or meaning.
 */
export function MagneticCTA({
  to,
  href,
  variant = 'primary',
  size = 'lg',
  icon,
  iconPosition = 'start',
  className,
  children,
  ariaLabel,
  strength = 0.4,
}: {
  to?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  iconPosition?: 'start' | 'end';
  className?: string;
  children?: ReactNode;
  ariaLabel?: string;
  strength?: number;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium tracking-tight ' +
    'transition-[background-color,border-color,color,box-shadow] duration-150 ' +
    'disabled:pointer-events-none disabled:opacity-55 select-none';

  const variants: Record<string, string> = {
    primary:
      'bg-accent text-accent-fg shadow-[0_1px_2px_rgb(0_0_0/0.12)] hover:bg-accent-hover',
    secondary:
      'bg-surface-raised text-fg border border-line hover:border-line-strong hover:bg-surface-sunken',
    outline:
      'border border-line-strong text-fg hover:bg-surface-sunken hover:border-accent-line',
    ghost: 'text-fg-muted hover:text-fg hover:bg-surface-sunken',
    danger: 'bg-danger text-white hover:opacity-90',
  };

  const sizes: Record<string, string> = {
    sm: 'h-8 px-3 text-[0.82rem]',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-[0.95rem]',
  };

  const classes = cn(base, variants[variant], sizes[size], className);

  const body = (
    <>
      {icon && iconPosition === 'start' ? <Icon name={icon} size={16} aria-hidden /> : null}
      {children}
      {icon && iconPosition === 'end' ? <Icon name={icon} size={16} aria-hidden /> : null}
    </>
  );

  if (to) {
    return (
      <Magnetic strength={strength} className={className}>
        <Link to={to} className={classes} aria-label={ariaLabel}>
          {body}
        </Link>
      </Magnetic>
    );
  }

  if (href && isUsableLink(href)) {
    const external = href.startsWith('http');
    return (
      <Magnetic strength={strength} className={className}>
        <a
          href={href}
          className={classes}
          aria-label={ariaLabel}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {body}
        </a>
      </Magnetic>
    );
  }

  return (
    <span
      className={cn(classes, 'pointer-events-none opacity-55')}
      aria-disabled="true"
      title="Link not configured yet"
    >
      {body}
    </span>
  );
}
