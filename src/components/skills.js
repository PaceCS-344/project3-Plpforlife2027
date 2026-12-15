import { useRef, useState } from "react";
import useAnimation from "../useAnimation";

// radius: ring size as a share of the orbit map's width
const GROUPS = [
  { title: "Languages", skills: ["JavaScript", "Python", "Java", "HTML", "CSS"], radius: 0.43, speed: 0.1 },
  { title: "Frameworks & Libraries", skills: ["React", "Node.js", "Express"], radius: 0.17, speed: 0.2 },
  { title: "Tools & Platforms", skills: ["Git", "GitHub", "VS Code", "Unity", "C#"], radius: 0.3, speed: 0.14 },
];

function OrbitMap({ active }) {
  const ref = useRef(null);

  useAnimation(ref, (time) => {
    const size = ref.current.clientWidth;
    ref.current.querySelectorAll("[data-ring]").forEach((el) => {
      const ring = Number(el.dataset.ring);
      const { skills, radius, speed } = GROUPS[ring];
      const angle = (Number(el.dataset.slot) / skills.length) * Math.PI * 2 + time * speed + ring;
      const x = Math.cos(angle) * radius * size;
      const y = Math.sin(angle) * radius * size * 0.62;
      const near = (Math.sin(angle) + 1) / 2;
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${0.82 + near * 0.26})`;
      el.style.zIndex = near > 0.5 ? 3 : 1;
    });
  });

  return (
    <div className="orbit-map" ref={ref} aria-hidden="true">
      <div className="orbit-core" />
      {GROUPS.map((group, ring) => (
        <div key={group.title} className={active === null ? "" : active === ring ? "is-lit" : "is-dim"}>
          <div className="orbit-ring" style={{ width: `${group.radius * 200}%` }} />
          {group.skills.map((skill, slot) => (
            <span key={skill} className="orbit-skill" data-ring={ring} data-slot={slot}>{skill}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Skills() {
  const [active, setActive] = useState(null);

  return (
    <section id="skills" className="section skills">
      <div className="container skills-layout">
        <div>
          <h2 className="section-title">Skills</h2>
          {GROUPS.map((group, i) => (
            <div
              key={group.title}
              className="skill-group"
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
            >
              <h3>{group.title}</h3>
              <ul>
                {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <OrbitMap active={active} />
      </div>
    </section>
  );
}
