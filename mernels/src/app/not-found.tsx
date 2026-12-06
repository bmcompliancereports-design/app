import Link from "next/link";
export default function NotFound() {
  return (
    <div className="px-[var(--gutter)] py-28">
      <p className="eyebrow text-red">Not found</p>
      <h1 className="display h-lg mt-3 text-choc">That page is not here.</h1>
      <div className="mt-8 flex gap-3">
        <Link href="/shop" className="btn btn-red">Go to the shop</Link>
        <Link href="/" className="btn btn-line text-choc">Home</Link>
      </div>
    </div>
  );
}
