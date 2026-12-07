import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MaskLines } from "../components/ui";
import { STORY } from "../data/story";
import archiveStorefront from "../assets/archive/archive-storefront.jpeg";
import archiveAward from "../assets/archive/archive-award.jpeg";
import archiveBakery from "../assets/archive/archive-bakery-cakes.jpeg";
import { gsap, useMode } from "../lib/motion";

const ARCHIVE_PHOTOS = [
  { src: archiveStorefront, alt: "A person outside the Mer-Nel’s storefront beneath its sign", width: 1366, height: 2048 },
  { src: archiveAward, alt: "A person holding an award at an event", width: 550, height: 367 },
  { src: archiveBakery, alt: "Three people holding chocolate cakes inside a bakery kitchen", width: 1536, height: 1152 },
];

function ArchiveReveal({ frames }: { frames: React.MutableRefObject<(HTMLImageElement | null)[]> }) {
  return (
    <figure>
      <div className="relative aspect-[3/4] overflow-hidden border border-[var(--rule)] bg-cream-deep">
        {ARCHIVE_PHOTOS.map((photo, i) => (
          <img
            key={photo.src}
            ref={(el) => { frames.current[i] = el; }}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: i === 0 ? "50% 35%" : "50% 50%", opacity: i === 0 ? 1 : 0 }}
          />
        ))}
      </div>
      <figcaption className="mono mt-3 text-[0.66rem] leading-relaxed text-choc/75">From the archive · on larger screens the photograph changes as you scroll the timeline. Supplied archive photographs: people, dates and captions are not identified here pending confirmation.</figcaption>
    </figure>
  );
}

export default function Founders({ compact = true }: { compact?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const spine = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const archiveFrames = useRef<(HTMLImageElement | null)[]>([]);
  const mode = useMode();
  const items = compact ? STORY.filter((e) => ["1971", "1996", "goal", "2011", "2026"].includes(e.id)) : STORY;

  useLayoutEffect(() => {
    if (mode === "static") return;
    const ctx = gsap.context(() => {
      gsap.fromTo(spine.current, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: list.current, start: "top 70%", end: "bottom 60%", scrub: true } });
      // photograph swapping only where the figure stays beside the timeline (desktop); on phones it holds the first photograph
      const swap = mode === "desktop";
      if (swap) {
        gsap.set(archiveFrames.current, { opacity: 0, scale: 1.04 });
        gsap.set(archiveFrames.current[0], { opacity: 1, scale: 1 });
      }
      const rows = list.current!.querySelectorAll("li");
      rows.forEach((li) => {
        const marker = li.querySelector(".marker");
        const body = li.querySelectorAll(".body > *");
        const tl = gsap.timeline({ scrollTrigger: { trigger: li, start: "top 82%", toggleActions: "play none none reverse" } });
        tl.fromTo(marker, { y: 12, opacity: 0, rotate: -30 }, { y: 0, opacity: 1, rotate: 0, duration: 0.65, ease: "power2.out" });
        tl.fromTo(body, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power2.out" }, 0.1);
        if (swap) {
          const archive = archiveFrames.current[Array.from(rows).indexOf(li) % ARCHIVE_PHOTOS.length];
          tl.to(archiveFrames.current, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0);
          tl.fromTo(archive, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.75, ease: "power2.out" }, 0.05);
        }
      });
      gsap.fromTo(portrait.current, { yPercent: 6 }, { yPercent: -4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section ref={root} id="founders" className="bg-cream px-[var(--gutter)] py-20 md:py-32" aria-label="Founders">
      <div className="mx-auto max-w-[1500px]">
        <p className="eyebrow mb-6 text-heritage">03 · The founders</p>
        <MaskLines lines={["Two names, one", "hometown story."]} className="h-section md:max-w-[62%]" />
        <div className="mt-6 grid gap-4 border-y py-5 foil-rule md:grid-cols-12 md:gap-8">
          <p className="editorial-copy md:col-span-5">Merle and Nelson’s work in food service came before the cake house they opened in Los Baños in 1996.</p>
          <p className="editorial-copy text-sm md:col-span-5 md:col-start-8">A 2011 Philstar profile also described a catering business, delivery vans and a Los Baños events venue. These are historical details from that profile—not claims about current operations.</p>
        </div>
        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <div ref={portrait} className="md:sticky md:top-[120px]">
              <ArchiveReveal frames={archiveFrames} />
            </div>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <div className="relative">
              <div ref={spine} className="absolute bottom-6 left-[4px] top-3 w-px bg-heritage" aria-hidden="true" />
              <ol ref={list} className="space-y-12">
                {items.map((e) => (
                  <li key={e.id} className="relative pl-10">
                    <span className="marker absolute left-0 top-[0.35rem] block h-[9px] w-[9px] bg-heritage" aria-hidden="true" />
                    <div className="body">
                      <p className="mono text-heritage">{e.year}</p>
                      <h3 className="mt-1 text-[clamp(1.4rem,2vw,2rem)] font-medium">{e.title}</h3>
                      <p className="mt-3 text-[1.02rem]">{e.text}</p>
                      <p className="mono mt-2 text-[0.64rem] text-choc/65">Source · {e.source}</p>
                      {e.note && <p className="mt-3 border-l-2 border-makiling pl-3 text-sm">{e.note}</p>}
                    </div>
                  </li>
                ))}
                <li className="relative pl-10">
                  <span className="marker absolute left-0 top-[0.35rem] block h-[9px] w-[9px] border border-heritage bg-cream" aria-hidden="true" />
                  <div className="body">
                    <p className="mono text-heritage">Today</p>
                    <p className="mt-1 font-display text-[clamp(1.4rem,2vw,2rem)]">Choose a cake and set a pickup time.</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link to={{ pathname: "/", hash: "collection" }} className="btn btn-red">See the cakes</Link>
                      {compact && <Link to="/our-story" className="btn btn-ghost">Read the full story</Link>}
                    </div>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
