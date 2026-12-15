import { useEffect, useState } from "react";

const SECTIONS = ["about", "skills", "projects", "contact"];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      const passed = SECTIONS.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top < line;
      });
      setActive(passed[passed.length - 1] || "");
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const scrollTo = (id) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView();
  };

  return (
    <nav className="navbar">
      <button className="nav-logo" onClick={() => window.scrollTo(0, 0)}>Benny Lizardo</button>
      <button className="nav-toggle" aria-label="Navigation menu" aria-expanded={open} aria-controls="portfolio-nav" onClick={() => setOpen(!open)}>
        {open ? "✕" : "☰"}
      </button>
      <ul id="portfolio-nav" className={`nav-links ${open ? "open" : ""}`}>
        {SECTIONS.map((id) => (
          <li key={id}>
            <button aria-current={active === id ? "true" : undefined} onClick={() => scrollTo(id)}>
              {id[0].toUpperCase() + id.slice(1)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
