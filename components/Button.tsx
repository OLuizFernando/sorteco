import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const BASE =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-5 py-3 text-base font-bold transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-soft hover:bg-[#2b2766]",
  secondary:
    "bg-white text-navy shadow-soft ring-1 ring-line hover:ring-navy-muted",
  ghost: "text-navy underline-offset-4 hover:bg-coral-soft/60",
  danger: "bg-white text-danger ring-1 ring-danger/40 hover:bg-danger-soft",
};

type CommonProps = {
  variant?: Variant;
  block?: boolean;
  children: ReactNode;
  className?: string;
};

export function buttonClasses({
  variant = "primary",
  block,
  className,
}: Omit<CommonProps, "children">) {
  return `${BASE} ${VARIANTS[variant]} ${block ? "w-full" : ""} ${className ?? ""}`;
}

export default function Button({
  variant,
  block,
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, block, className })}
      {...rest}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  block,
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses({ variant, block, className })} {...rest}>
      {children}
    </Link>
  );
}
