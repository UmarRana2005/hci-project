import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

const buttonVariants = cva('button', {
  variants: {
    variant: {
      default: '',
      main: 'button-main',
      quiet: 'button-quiet',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export function Button({ className, variant, ...props }) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />;
}
