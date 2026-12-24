import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container stack" style={{ alignItems: "center", textAlign: "center" }}>
        <p className="hero__number" style={{ fontSize: "clamp(4rem, 3rem + 8vw, 8rem)" }}>404</p>
        <h1 style={{ fontSize: "var(--fs-h2)" }}>Lost in the blizzard</h1>
        <p className="muted">This page froze over. Let&apos;s get you back to the furnace.</p>
        <Link className="btn btn--primary" href="/">Back to home</Link>
      </div>
    </section>
  );
}
