import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Reveals } from "@/components/Reveals";
import { MaskLines } from "@/components/home/MaskLines";
import { IcingFlower, MakilingLine } from "@/components/motifs";
import { TIMELINE } from "@/content/timeline";
import { facts } from "@/content/facts";

export const metadata: Metadata = {
  title: "Our story",
  description: "How Merle Mendoza Balicao and Nelson Balicao started Mer-Nel's Cake House in Los Baños in 1996.",
};

export default function OurStory() {
  const sources = Array.from(new Set(facts.flatMap((f) => f.sources).filter((s) => s.startsWith("http"))));
  return (
    <Reveals>
      {/* Opening spread */}
      <section className="grid-12 gap-y-10 pb-20 pt-12 md:pb-28 md:pt-16">
        <div className="col-span-12 self-end md:col-span-6">
          <p className="eyebrow text-red">Our story</p>
          <div data-lines>
            <MaskLines as="h1" lines={["Merle and Nelson", "started in 1996 with", "the goal of three", "cake orders a day."]} className="display h-xl mt-4 text-choc" />
          </div>
          <p data-rise className="measure mt-8 text-[1.125rem] text-choc/85">
            Mer-Nel&rsquo;s Cake House was established in January 1996 in Los Baños, Laguna, by Merle Mendoza Balicao and Nelson Balicao.
          </p>
        </div>
        <figure className="col-span-12 md:col-span-5 md:col-start-8">
          <div data-clip className="relative aspect-[3/4] overflow-hidden">
            <div data-parallax className="absolute inset-0">
              <Photo id="founders-portrait" sizes="(min-width: 768px) 40vw, 100vw" priority />
            </div>
          </div>
          <figcaption className="mt-3 text-[0.8125rem] text-choc/70">Merle Mendoza Balicao and Nelson Balicao.</figcaption>
        </figure>
      </section>

      {/* Chapter: the name */}
      <section aria-labelledby="ch-name" className="on-red bg-red py-20 text-cream md:py-28">
        <div className="grid-12 items-end gap-y-8">
          <h2 id="ch-name" className="sr-only">The name</h2>
          <p className="display col-span-12 text-[clamp(3.5rem,11vw,11rem)] leading-[0.9] md:col-span-8" aria-hidden="true">
            Mer<span className="text-cream/70">le</span> + Nel<span className="text-cream/70">son</span>
          </p>
          <p data-rise className="col-span-12 max-w-[36ch] text-[1.125rem] text-cream/85 md:col-span-4">
            The name Mer-Nel&rsquo;s combines the names of its two founders.
          </p>
        </div>
      </section>

      {/* Chapter: before the cake house */}
      <section aria-labelledby="ch-before" className="grid-12 gap-y-8 py-20 md:py-28">
        <div className="col-span-12 md:col-span-4">
          <p className="eyebrow text-red">Before 1996</p>
          <h2 id="ch-before" className="display h-md mt-3 text-choc">Two people who already knew food service.</h2>
        </div>
        <div className="col-span-12 grid gap-5 md:col-span-6 md:col-start-7">
          <p data-rise className="text-choc/85">
            Both founders worked in food service before they opened their own cake house in Los Baños.
          </p>
          <p data-rise className="text-choc/85">
            Published interviews describe their early jobs differently. This page does not choose between those accounts. The sources are listed at the end.
          </p>
        </div>
      </section>

      {/* Chapter: three a day */}
      <section aria-labelledby="ch-three" className="on-dark bg-choc py-20 text-cream md:py-28">
        <div className="grid-12 items-center gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <p className="display text-[clamp(8rem,22vw,20rem)] leading-[0.8] text-pink" aria-hidden="true">3</p>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <p className="eyebrow text-cream/65">The early goal</p>
            <div data-lines>
              <MaskLines as="h2" lines={["Three cake orders", "a day."]} className="display h-lg mt-3" />
            </div>
            <p data-rise className="measure mt-6 text-cream/80">
              In a 2011 interview with The Philippine Star, Merle recalled that her early ambition was three cake orders a day.
            </p>
          </div>
        </div>
      </section>

      {/* Chapter: Los Baños */}
      <section aria-labelledby="ch-place" className="relative">
        <div data-clip className="relative aspect-[4/5] overflow-hidden md:aspect-[21/9]">
          <div data-parallax className="absolute inset-0">
            <Photo id="makiling-landscape" sizes="100vw" tone="dark" />
          </div>
        </div>
        <div className="grid-12 gap-y-6 py-14 md:py-20">
          <div className="col-span-12 md:col-span-5">
            <p className="eyebrow text-red">Los Baños, Laguna</p>
            <h2 id="ch-place" className="display h-md mt-3 text-choc">The cakes start here and travel home.</h2>
          </div>
          <p data-rise className="col-span-12 measure text-choc/85 md:col-span-6 md:col-start-7">
            Mer-Nel&rsquo;s is known for its chocolate cakes, especially decorated celebration cakes. People buy them for birthdays,
            graduations, family gatherings, gifts and pasalubong.
          </p>
        </div>
        <MakilingLine className="h-16 w-full text-choc/30" />
      </section>

      {/* Chapter: celebration cakes */}
      <section aria-labelledby="ch-cakes" className="grid-12 gap-y-10 py-20 md:py-28">
        <figure className="col-span-12 md:col-span-7">
          <div data-clip className="relative aspect-square overflow-hidden">
            <div data-parallax className="absolute inset-0">
              <Photo id="cake-celebration" sizes="(min-width: 768px) 58vw, 100vw" />
            </div>
          </div>
        </figure>
        <div className="col-span-12 self-end md:col-span-4 md:col-start-9">
          <p className="eyebrow text-red">The cakes</p>
          <h2 id="ch-cakes" className="display h-md mt-3 text-choc">Chocolate, decorated for the day.</h2>
          <p data-rise className="mt-5 text-choc/85">Piped icing and a greeting turn the chocolate cake into a birthday or graduation cake.</p>
          <Link href="/shop" className="btn btn-red mt-8">See the cakes</Link>
        </div>
      </section>

      {/* Timeline */}
      <section aria-labelledby="ch-timeline" className="border-t border-choc/15 py-20 md:py-28">
        <div className="grid-12 gap-y-10">
          <h2 id="ch-timeline" className="display h-md col-span-12 text-choc md:col-span-4">On the record</h2>
          <ol className="col-span-12 grid gap-8 md:col-span-7 md:col-start-6">
            {TIMELINE.map((t) => (
              <li key={t.when} data-rise className="grid grid-cols-[32px_1fr] gap-5">
                <IcingFlower className="h-8 w-8 text-red" />
                <div>
                  <p className="display text-[1.5rem] text-choc">{t.when}</p>
                  <p className="mt-1 text-choc/80">{t.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="ch-sources" className="bg-cream-deep py-16">
        <div className="grid-12 gap-y-6">
          <h2 id="ch-sources" className="eyebrow col-span-12 text-choc md:col-span-3">Sources</h2>
          <div className="col-span-12 md:col-span-8 md:col-start-5">
            <ul className="grid gap-2 text-[0.875rem] text-choc/80">
              {sources.map((s) => (
                <li key={s} className="break-all">
                  <a href={s} rel="noopener noreferrer" className="underline underline-offset-4">{s.replace(/^https?:\/\//, "")}</a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[0.8125rem] text-choc/80">
              Facts on this page come from the concept&rsquo;s fact register. Independent re-reading of each source is pending before any launch.
            </p>
          </div>
        </div>
      </section>
    </Reveals>
  );
}
