import type { ComponentProps, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { Icon, type IconName } from './Icon';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
type Size = 'sm' | 'md';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  /** Botão apenas com ícone: o texto vira o rótulo acessível. */
  iconOnly?: boolean;
  children?: ReactNode;
}

function classes(variant: Variant, size: Size, iconOnly: boolean, extra?: string) {
  return ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', iconOnly && 'btn--icon', extra].filter(Boolean).join(' ');
}

interface ButtonProps extends CommonProps, Omit<ComponentProps<'button'>, 'children'> {
  loading?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconOnly = false,
  loading = false,
  children,
  className,
  disabled,
  type = 'button',
  title,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes(variant, size, iconOnly, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={iconOnly && typeof children === 'string' ? children : undefined}
      title={title ?? (iconOnly && typeof children === 'string' ? children : undefined)}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon ? <Icon name={icon} size={size === 'sm' ? 16 : 18} /> : null}
      {!iconOnly && children && <span>{children}</span>}
    </button>
  );
}

interface ButtonLinkProps extends CommonProps, Omit<LinkProps, 'children'> {}

export function ButtonLink({ variant = 'secondary', size = 'md', icon, iconOnly = false, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link
      className={classes(variant, size, iconOnly, className)}
      aria-label={iconOnly && typeof children === 'string' ? children : undefined}
      title={iconOnly && typeof children === 'string' ? children : undefined}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {!iconOnly && children && <span>{children}</span>}
    </Link>
  );
}

interface ExternalLinkProps extends CommonProps, Omit<ComponentProps<'a'>, 'children'> {
  href: string;
}

/** Link para fora do configurador (abre em nova aba). */
export function ExternalButtonLink({ variant = 'ghost', size = 'md', icon = 'external', children, className, ...rest }: ExternalLinkProps) {
  return (
    <a className={classes(variant, size, false, className)} target="_blank" rel="noopener noreferrer" {...rest}>
      <Icon name={icon} size={size === 'sm' ? 16 : 18} />
      <span>{children}</span>
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
