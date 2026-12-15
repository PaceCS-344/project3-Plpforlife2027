import BlackHole from "./blackHole";

export default function Hero() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView();
  };

  return (
    <section className="hero">
      <BlackHole />
      <div className="hero-content">
        <h1 className="hero-name">Benny Lizardo</h1>
        <p className="hero-title">Game Development Student at Pace University</p>
        <p className="hero-sub">Game Developer · Web Developer · Problem Solver</p>
        <div className="hero-buttons">
          <button onClick={() => scrollTo("projects")} className="btn btn-primary">
            View My Work
          </button>
          <button onClick={() => scrollTo("contact")} className="btn btn-outline">
            Get In Touch
          </button>
        </div>
      </div>
    </section>
  );
}
