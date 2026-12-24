export default function Loading() {
  return (
    <section className="section">
      <div className="container stack" style={{ ["--stack-gap" as string]: "1.25rem" }}>
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--text" />
        <div className="grid">
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
          <div className="skeleton skeleton--card" />
        </div>
      </div>
    </section>
  );
}
