import Link from "next/link";
export default function NotFound() {
  return (
    <section className="section"><div className="wrap prose">
      <h1>Page not found</h1>
      <p className="muted">That page has moved or never existed.</p>
      <Link href="/protocols" className="btn">Find your protocol</Link>
    </div></section>
  );
}
