import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

const badgeVariants = cva('status', {
  variants: {
    tone: {
      neutral: '',
      red: 'status-red',
      green: 'status-green',
      amber: 'status-amber',
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
});

export function Badge({ className, tone, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {children}
    </span>
  );
}
