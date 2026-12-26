/** @fileoverview Inline top-navigation link that renders hash targets as anchors for in-page scrolling. */

import { Link } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import type { NavLink } from './navShared';

/** A single inline nav link; hash targets render as anchors so in-page scrolling works. */
export function NavTextLink({
  link,
  active,
  onClick,
  className,
}: {
  link: NavLink;
  active: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const cls = cn(
    'font-display text-sm tracking-tight transition-colors duration-200',
    active ? 'text-ink' : 'text-smoke hover:text-ink',
    FOCUS_RING_CLS,
    className,
  );
  if (link.href.includes('#')) {
    return (
      <a href={link.href} onClick={onClick} className={cls}>
        {link.name}
      </a>
    );
  }
  return (
    <Link to={link.href} onClick={onClick} className={cls}>
      {link.name}
    </Link>
  );
}
