import Link from "next/link";
import type { ReactNode } from "react";
import Page from "components/Page";
import Logo from "components/Logo";

type AuthLayoutProps = {
  title: string;
  heading: string;
  intro?: ReactNode;
  children: ReactNode;
};

// As telas de entrada do anfitrião: o logo, um título e um cartão só.
export default function AuthLayout({
  title,
  heading,
  intro,
  children,
}: AuthLayoutProps) {
  return (
    <Page title={title}>
      <div className="pt-6 pb-10">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center"
          aria-label="Início do Sorteco"
        >
          <Logo size="sm" />
        </Link>
      </div>
      <h1 className="text-4xl font-extrabold">{heading}</h1>
      {intro ? <p className="mt-3 text-lg text-navy-muted">{intro}</p> : null}
      <div className="mt-8 rounded-card bg-white p-6 shadow-soft sm:p-8">
        {children}
      </div>
    </Page>
  );
}
