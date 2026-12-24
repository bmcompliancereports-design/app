"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ComponentProps } from "react";
import { reducedMotion } from "@/lib/device";

let settle: (() => void) | null = null;
/** Lets a running view transition know the next page has rendered. */
export function RouteSettled() {
  const path = usePathname();
  useEffect(() => { settle?.(); settle = null; }, [path]);
  return null;
}

export function TransitionLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  return <Link href={href} {...rest} onClick={(e) => {
    if (!document.startViewTransition || reducedMotion() || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    document.startViewTransition(() => new Promise<void>((done) => { settle = done; setTimeout(done, 1500); router.push(href); }));
  }} />;
}
