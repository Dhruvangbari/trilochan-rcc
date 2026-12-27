import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonVariant = "primary" | "dark" | "outline" | "outlineLight" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-accessible text-accent-ink hover:bg-accent-hover border border-transparent",
  dark: "bg-surface-inverse text-ink-inverse hover:bg-charcoal-800 border border-transparent",
  outline:
    "bg-transparent text-ink border border-border-strong hover:border-ink hover:bg-surface-muted",
  outlineLight:
    "bg-transparent text-ink-inverse border border-border-inverse hover:border-concrete-50 hover:bg-white/10",
  ghost:
    "bg-transparent text-ink hover:bg-surface-muted border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-[0.12em]",
  md: "h-11 px-5 text-xs tracking-[0.14em]",
  lg: "h-12 px-7 text-xs tracking-[0.14em]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[2px] font-mono font-medium uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}
