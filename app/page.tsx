import Image from "next/image";
import { Art, css, KapitBati } from "@/components/Decor";
import { Gate } from "@/components/Gate";
import { GreetingForm } from "@/components/GreetingForm";
import { Reveal } from "@/components/Reveal";
import { SoundButton } from "@/components/Sound";
import { ScrollMotion } from "@/components/ScrollMotion";
import { lightLine, Town } from "@/components/Town";
import { RouteSettled, TransitionLink } from "@/components/TransitionLink";
import { getPortraits, getSettings, getWall } from "@/lib/wall";

export const revalidate = 30;
const BODY = { SB: "Sangguniang Barangay ng Batong Malake", SK: "Sangguniang Kabataan ng Batong Malake" };
const words = (s: string) => s.split(" ").map((w, i) => <span key={i} className="inline-block whitespace-pre">{w} </span>);

export default async function Home() {
  const [settings, portraits, wall] = await Promise.all([getSettings(), getPortraits(), getWall(undefined, 1)]);
  return (
    <>
      <RouteSettled /><ScrollMotion /><SoundButton /><Gate />
      <div id="page">
        <main>
          <div id="pagbati" tabIndex={-1} className="outline-none">
            <Reveal priority><h1 className="sign on-red">Maligayang Pasko <small>at Manigong Bagong Taon,</small><small>Batong Malake!</small></h1></Reveal>
            <p className="credit">Mula sa inyong Sangguniang Barangay at Sangguniang Kabataan</p>
          </div>

          <section className="invite">
            <Art name="parol-green" className="deco" style={css({ width: "clamp(110px, 17vw, 270px)", right: "-3%", top: 0 })} data-depth="60" />
            <Art name="parol-rose" className="deco wide-only" style={css({ width: "13vw", left: "-2%", top: "24%" })} data-depth="110" />
            <div className="mx-auto max-w-[1060px] relative">
              <blockquote className="display text-[clamp(2.35rem,6.6vw,6.2rem)] pr-[12%]"><span data-words>{words("“Hindi po kami namamasko ng regalo.")}</span><em className="block mt-3 text-crimson" data-words>{words("Namamasko po kami ng inyong mga salita.”")}</em></blockquote>
              <details className="mt-7"><summary className="link cursor-pointer">Basahin ang buong mensahe</summary><p className="prose mt-3 max-w-[56ch]">Ngayong gabi, kami naman po ang kakatok. Isang pagbati lang po, para sa kapitbahay, sa pamilya, o sa buong barangay. Bawat pagbating ibibigay ninyo ay magpapailaw sa Batong Malake.</p></details>
            </div>
            <div id="magbigay" className="mx-auto max-w-[1060px] relative mt-[9vh] scroll-mt-10">
              <h2 className="display text-green text-[clamp(2.6rem,7.4vw,6.4rem)] mb-9">Ikaw naman, kapitbahay!</h2>
              <div className="paper"><Art name="spray" className="deco" style={css({ width: "clamp(140px, 19vw, 260px)", right: "clamp(-46px, -2vw, -14px)", top: "clamp(-96px, -7vw, -58px)" })} /><div className="relative pt-10 sm:pt-4 sm:pr-[13%]"><GreetingForm open={settings.submissionsOpen} /></div></div>
            </div>
          </section>

          {portraits.map((p) => <figure key={p.id} className="bg-green text-ivory px-[var(--gutter)] py-[7vh]"><div data-reveal className="bg-ivory p-3 mx-auto max-w-[1100px]"><Image src={`/api/photo/${p.id}`} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1100px) 1100px, 100vw" className="w-full h-auto" style={{ background: p.tone }} /></div><figcaption className="pt-4 font-bold text-center">{BODY[p.body]}</figcaption></figure>)}

          <section className="relative">
            <Town total={wall.total}>
              <div className="px-[var(--gutter)] pt-[7vh] text-center">
                <h2 className="text-[clamp(3.6rem,11vw,10rem)]"><KapitBati /></h2>
                <p className="display text-[clamp(1.6rem,3.2vw,2.9rem)] mt-5 mx-auto max-w-[24ch]">Sama-sama nating paliwanagin ang Pasko sa Batong Malake.</p>
                <p className="font-bold mt-4">{lightLine(wall.total)}</p>
                <TransitionLink href="/kapitbati" className="btn btn-gold mt-6">Tingnan ang KapitBati</TransitionLink>
              </div>
            </Town>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
function Footer() {
  return (
    <footer className="on-dark bg-[#0b3125] text-ivory px-[var(--gutter)] py-12 grid gap-6 md:grid-cols-2">
      <p className="font-bold">Barangay Batong Malake, Los Baños, Laguna<br />Pasko 2026</p>
      <details><summary className="link cursor-pointer">Tungkol sa datos mo</summary><p className="mt-2 max-w-[60ch]">Pangalan at pagbati lang ang itinatabi namin. Makikita ito ng publiko kapag naaprubahan na. Mabubuksan ang pagbati ng sinumang bibigyan mo ng link. Kung gusto mong ipabura, sabihin lang sa tanggapan ng barangay.</p></details>
    </footer>
  );
}
