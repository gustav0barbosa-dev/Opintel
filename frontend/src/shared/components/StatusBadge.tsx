import type { ReactNode } from 'react';
import { classNames } from '@/shared/utils/classNames';

export type StatusBadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusBadgeProps {
  variant?: StatusBadgeVariant;
  children: ReactNode;
}

export function StatusBadge({ variant = 'neutral', children }: StatusBadgeProps) {
  return <span className={classNames('status-badge', `status-badge--${variant}`)}>{children}</span>;
}
