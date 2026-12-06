import Link from "next/link";
import { useRouter } from "next/router";
import Logo from "components/Logo";
import { api } from "utils/api";

export default function HostHeader() {
  const router = useRouter();

  async function handleSignOut() {
    await api("/api/sessions", { method: "DELETE" });
    await router.replace("/entrar");
  }

  return (
    <header className="mx-auto flex max-w-[880px] items-center justify-between gap-3 px-5 pt-5">
      <Link
        href="/eventos"
        className="inline-flex min-h-11 items-center"
        aria-label="Meus eventos"
      >
        <Logo size="sm" />
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="min-h-11 rounded-button px-3 font-semibold text-navy-muted hover:bg-coral-soft/60 hover:text-navy"
      >
        Sair
      </button>
    </header>
  );
}
