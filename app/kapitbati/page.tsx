import type { Metadata } from "next";
import Link from "next/link";
import { Cards } from "@/components/Cards";
import { Festoon, KapitBati, Title } from "@/components/Decor";
import { SoundButton } from "@/components/Sound";
import { ScrollMotion } from "@/components/ScrollMotion";
import { lightLine, Town } from "@/components/Town";
import { RouteSettled, TransitionLink } from "@/components/TransitionLink";
import { World } from "@/components/Worlds";
import { programme } from "@/lib/programme";
import { getPhotos, getWall } from "@/lib/wall";

export const revalidate = 30;
export const metadata: Metadata = { title: "KapitBati", description: "Sama-sama nating paliwanagin ang Pasko sa Batong Malake." };

export default async function Wall() {
  const [wall, photos] = await Promise.all([getWall(), getPhotos()]);
  const scenes = programme(wall.greetings, photos).filter((s) => s.world !== "celebration").slice(0, 7);
  return (
    <div className="on-dark bg-night text-ivory">
      <RouteSettled /><ScrollMotion /><SoundButton />
      <header className="px-[var(--gutter)] py-4 flex items-center justify-between gap-4 wrap">
        <TransitionLink href="/" aria-label="Namamasko Po, unang pahina"><Title className="on-red text-[1.35rem] md:text-3xl whitespace-nowrap" /></TransitionLink>
        <Link href="/#magbigay" className="btn btn-gold !min-h-11 !px-5 !text-base">Bumati</Link>
      </header>
      <main>
        <section><Festoon swags={6} bulbs={5} /><Town total={wall.total}>
          <div className="px-[var(--gutter)] pt-[7vh] text-center"><h1 className="text-[clamp(4rem,13vw,12rem)]"><KapitBati /></h1><p className="display text-[clamp(1.5rem,3vw,2.7rem)] mt-5 mx-auto max-w-[24ch]">Sama-sama nating paliwanagin ang Pasko sa Batong Malake.</p><p className="font-bold mt-3">{lightLine(wall.total)}</p></div>
        </Town></section>
        {wall.greetings.length > 0 && <section className="relative px-[var(--gutter)] pt-[130px] md:pt-[220px] pb-[9vh] bg-[#1a2246]"><div className="garland" style={{ top: "clamp(-90px, -5.6vw, -40px)" }} /><div className="mx-auto max-w-[1240px]"><Cards first={wall.greetings} total={wall.total} /></div></section>}
        {scenes.map((s, i) => <section key={i} className={`stage chapter ${i > 2 ? "chapter-extra" : ""}`}><World scene={s} total={wall.total} /></section>)}
      </main>
      <footer className="px-[var(--gutter)] py-12 font-bold flex flex-wrap gap-x-10 gap-y-3 justify-between bg-[#0b3125]"><p>Barangay Batong Malake, Los Baños, Laguna<br />Pasko 2026</p><Link href="/kapitbati/tv" className="link">Ipakita sa TV</Link></footer>
    </div>
  );
}
