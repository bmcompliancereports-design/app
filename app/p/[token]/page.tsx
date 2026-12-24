import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Art, css } from "@/components/Decor";
import { Gate } from "@/components/Gate";
import { Reveal } from "@/components/Reveal";
import { SoundButton } from "@/components/Sound";
import { ScrollMotion } from "@/components/ScrollMotion";
import { ShareButton } from "@/components/ShareRow";
import { fit } from "@/lib/fit";
import { getShared } from "@/lib/share";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
const load = cache(getShared);
type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await load((await params).token);
  const title = g?.state === "open" ? `May pamasko sa iyo si ${g.name}!` : "May pamasko para sa iyo";
  const description = "Buksan ang pinto at basahin ang pagbati. Pasko sa Batong Malake.";
  return { title: { absolute: title }, description, robots: { index: false, follow: false }, openGraph: { title, description, locale: "fil_PH", siteName: "Namamasko Po!" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function Pamasko({ params }: Props) {
  const { token } = await params, g = await load(token);
  if (!g) notFound();
  const open = g.state === "open";
  return (
    <>
      <ScrollMotion /><SoundButton /><Gate sender={open ? g.name : undefined} />
      <div id="page"><main>
        <section id="pagbati" tabIndex={-1} className="invite outline-none !bg-green min-h-[92svh] grid place-items-center" style={{ background: "var(--green)" }}>
          <Art name="parol-crimson" className="deco" style={css({ width: "clamp(120px, 18vw, 300px)", left: "-2%", bottom: "2%" })} data-depth="-40" />
          <Art name="parol-gold" className="deco wide-only" style={css({ width: "15vw", right: 0, top: "3%" })} data-depth="50" />
          <div className="paper w-full max-w-[860px] text-center">
            <Art name="spray" className="deco" style={css({ width: "clamp(170px, 21vw, 280px)", left: "50%", translate: "-50% 0", top: "clamp(-130px, -9vw, -72px)" })} />
            {open ? <><p className="relative font-extrabold text-xl pt-16 text-green">May pamasko sa iyo si {g.name}!</p>
              <blockquote className="q gift-q" style={fit(g.message)}>{g.message}</blockquote>
              <p className="prose font-bold">Mula kay {g.name}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/#magbigay" className="btn btn-crimson">Magbigay rin ng pagbati</Link><ShareButton url={`${siteUrl()}/p/${token}`} name={g.name} className="btn btn-line" /></div></>
              : <><h1 className="display relative pt-20 text-crimson text-[clamp(2.2rem,6vw,4.4rem)]">Paparating na ang pamasko mo.</h1><p className="prose mt-5">Binabasa pa ito ng barangay bago buksan. Balikan mo ang link na ito mamaya.</p><Link href="/#magbigay" className="btn btn-crimson mt-7">Magbigay ng pagbati</Link></>}
          </div>
        </section>
        <Reveal><h2 className="sign on-red text-center px-[var(--gutter)] pt-[120px] text-[clamp(2.6rem,7vw,7rem)] relative z-2">Maligayang Pasko, <span className="!inline whitespace-nowrap">Batong Malake!</span></h2></Reveal>
      </main></div>
    </>
  );
}
