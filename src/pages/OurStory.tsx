import { Link } from "react-router-dom";
import { IcingFlower, MakilingLine, MaskLines } from "../components/ui";
import Founders from "../sections/Founders";

const SOURCES = [
  { label: "Philstar, “From cakes to riches”, 15 Aug 2011", url: "https://www.philstar.com/lifestyle/business-life/2011/08/15/716407/cakes-riches/amp/", status: "Read and used" },
  { label: "HICAPS Marketing Corporation, “MER-NEL’S Cake House”", url: "https://hicaps.com.ph/mernels-cake-house/", status: "Read and used" },
  { label: "BusinessMirror, 18 Nov 2021", url: "https://businessmirror.com.ph/2021/11/18/mer-nels-is-home-of-the-famous-chocolate-cake/", status: "Page did not load during the build. Used only for the 2021 anniversary, pending check" },
  { label: "Business News, 29 Mar 2017", url: "https://www.businessnews.com.ph/success-story-lagunas-famous-chocolate-cake-mer-nels-20170329/", status: "Not yet read. No claims taken from it" },
  { label: "Rising Tigers, 2022 (two articles)", url: "https://rising-tigers.asia/index.php/2022/03/06/ms-merle-balicao-mernels/", status: "Not yet read. No claims taken from it" },
  { label: "Asia Leaders Awards", url: "https://asialeadersawards.asia/news/details/14", status: "Not yet read. No claims taken from it" },
];

export default function OurStory() {
  return (
    <main>
      <section className="bg-heritage px-5 pb-0 pt-[130px] text-cream md:px-[4vw] md:pt-[170px]" aria-label="Introduction">
        <div className="mx-auto max-w-[1500px]">
          <p className="eyebrow mb-5 flex items-center gap-3"><IcingFlower size={22} /> Our story</p>
          <MaskLines as="h1" trigger="load" lines={["Merle Mendoza Balicao", "and Nelson Balicao"]} className="text-[clamp(2.75rem,6vw,7rem)] font-medium" />
          <div className="mt-10 grid gap-8 pb-6 md:grid-cols-12">
            <p className="md:col-span-5 md:col-start-1 text-[1.12rem]">They opened Mer-Nel's Cake House in Los Baños, Laguna, in January 1996. The name combines their names.</p>
            <p className="md:col-span-5 md:col-start-7 text-[1.05rem] opacity-95">This page uses published interviews and company pages. Where accounts differ, both are shown. No quotations have been added, and no founder photograph appears until permission is confirmed.</p>
          </div>
        </div>
        <MakilingLine draw className="block h-24 w-full text-cream md:h-40" color="#F7F0E5" triggerStart="top 95%" triggerEnd="top 55%" />
      </section>

      <Founders compact={false} />

      <section className="bg-choc px-5 py-16 text-cream md:px-[4vw] md:py-24" aria-label="Their contribution to Los Baños">
        <div className="mx-auto grid max-w-[1500px] gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <p className="eyebrow mb-4 text-foil">Beyond the cake</p>
            <h2 className="text-[clamp(2.4rem,4.5vw,4.5rem)] font-medium">A story rooted in service.</h2>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <p className="editorial-copy text-[1.05rem]">A 2011 Philstar profile described the Balicaos’ work beyond the bakery: a catering business, three delivery vans and a three-storey events venue in Los Baños with a ballroom for 300 guests.</p>
            <p className="mt-4 text-sm opacity-75">Historical details reported in 2011; they do not describe current operations. Source: Philstar, 15 Aug 2011.</p>
          </div>
        </div>
      </section>

      <section className="bg-cream-deep px-5 py-16 md:px-[4vw] md:py-24" aria-label="Where accounts differ">
        <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow mb-3 text-heritage">Where accounts differ</p>
            <h2 className="text-[clamp(2rem,3vw,3.2rem)] font-medium">Two published versions of the early years</h2>
          </div>
          <div className="grid gap-8 md:col-span-8 md:grid-cols-2">
            <article className="border-t-4 border-heritage pt-4">
              <h3 className="text-2xl font-medium">Philstar, 2011</h3>
              <p className="mt-3">Merle worked in the UP Los Baños student union cafeteria from 1971. Nelson was a baker there, then worked full time as a baker at IRRI. Merle sold baked goods at night while keeping her job.</p>
            </article>
            <article className="border-t-4 border-makiling pt-4">
              <h3 className="text-2xl font-medium">HICAPS</h3>
              <p className="mt-3">Merle began baking at home after her father's death, using a small oven, a hand mixer and pans. Nelson worked at the UPLB Food Service Unit as baker, cake decorator and driver.</p>
            </article>
            <p className="md:col-span-2">Both agree that the founders' food-service experience came before the 1996 opening. This site does not choose one timeline. A confirmed history should come from the Balicao family or Mer-Nel's.</p>
          </div>
        </div>
      </section>

      <section className="bg-cream px-5 py-16 md:px-[4vw] md:py-24" aria-label="Sources">
        <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-12">
          <h2 className="text-[clamp(2rem,3vw,3.2rem)] font-medium md:col-span-4">Sources checked</h2>
          <ul className="space-y-4 md:col-span-8">
            {SOURCES.map((s) => (
              <li key={s.url} className="border-b border-choc/25 pb-4">
                <a href={s.url} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">{s.label}</a>
                <p className="mt-1 text-sm opacity-75">{s.status}</p>
              </li>
            ))}
          </ul>
          <div className="md:col-span-8 md:col-start-5">
            <Link to="/shop" className="btn btn-red">Order a cake for pickup</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
