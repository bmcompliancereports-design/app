import Link from "next/link";
export default function Missing() {
  return <main className="min-h-dvh grid place-content-center gap-6 p-[var(--gutter)]"><h1 className="display font-semibold text-5xl">Walang tao rito.</h1><p>Baka ibang pinto ang hinahanap mo, o binawi na ang pagbating ito.</p><p><Link className="btn" href="/">Bumalik sa unang pinto</Link></p></main>;
}
