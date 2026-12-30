import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--focus-ring-glow)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-accent-primary text-accent-primary-fg shadow-xs hover:bg-accent-hover active:scale-[0.98]",
        secondary:
          "border border-[var(--secondary-btn-border)] bg-[var(--secondary-btn-bg)] text-[var(--secondary-btn-text)] hover:bg-[var(--secondary-btn-hover)] active:scale-[0.98]",
        outline:
          "border border-border-main bg-transparent text-text-main hover:border-accent-primary/45 hover:bg-bg-secondary active:scale-[0.98]",
        ghost:
          "text-text-secondary hover:bg-bg-elevated hover:text-text-main",
        link: "min-h-[44px] px-0 text-accent-primary hover:text-accent-hover underline-offset-4 hover:underline",
      },
      size: {
        default: "px-5 py-2.5",
        sm: "px-4 py-2 text-sm",
        lg: "px-6 py-3 text-base",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
