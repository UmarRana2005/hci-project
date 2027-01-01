import { cn } from '../../lib/utils.js';

export function Card({ className, children, ...props }) {
  return (
    <section className={cn('panel', className)} {...props}>
      {children}
    </section>
  );
}
