import Page from "components/Page";
import Logo from "components/Logo";

export default function LinkMissing({ message }: { message: string }) {
  return (
    <Page title="Link não encontrado">
      <div className="pt-10">
        <Logo size="sm" />
        <h1 className="mt-10 text-4xl font-extrabold">Ops, esse link sumiu.</h1>
        <p className="mt-3 text-lg">{message}</p>
      </div>
    </Page>
  );
}
