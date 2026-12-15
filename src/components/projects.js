import { useRef, useState } from "react";
import useAnimation from "../useAnimation";
import { scenes, WIDTH, HEIGHT } from "../scenes";

const PROJECTS = [
  {
    title: "SkyHop Adventure",
    description: "A 2D platformer game built in Unity where players hop across platforms in the sky. Features multiple levels and smooth controls.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/skyhop-adventure",
    scene: "skyhop",
  },
  {
    title: "Mash 'N Dash",
    description: "A fast-paced 2D action game built in Unity. Mash your way through enemies and dash to survive as long as possible.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/mash-n-dash",
    scene: "mash",
  },
  {
    title: "Discrete Dreams",
    description: "A 2D Unity game exploring creative environments and mechanics built with custom assets and unique design.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/discretedreamsdraft",
    scene: "dreams",
  },
  {
    title: "Sprout Escape",
    description: "A 2D Unity game where you help a sprout escape through challenging levels full of obstacles and puzzles.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/finalsproutescape",
    scene: "sprout",
  },
  {
    title: "Space Zone",
    description: "A 2D space shooter game built in Unity. Battle enemy ships and survive the dangerous depths of space.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/spacezone",
    scene: "space",
  },
  {
    title: "Java Vending Machine",
    description: "An inventory management system built in Java simulating a vending machine with stock tracking and purchases.",
    tech: ["Java", "OOP", "GitHub"],
    github: "",
    live: "",
    scene: "vending",
  },
];

function Scene({ name }) {
  const ref = useRef(null);
  const pointer = useRef(null);

  useAnimation(ref, (time) => {
    scenes[name](ref.current.getContext("2d"), time, pointer.current);
  });

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current = { y: (e.clientY - rect.top) / rect.height };
  };

  return (
    <canvas
      ref={ref}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={() => { pointer.current = null; }}
    />
  );
}

function Thumbnail({ name }) {
  const draw = (canvas) => {
    if (canvas) scenes[name](canvas.getContext("2d"), 2.4);
  };
  return <canvas ref={draw} width={WIDTH} height={HEIGHT} aria-hidden="true" />;
}

export default function Projects() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);
  const project = PROJECTS[selected];

  const onKeyDown = (e) => {
    const count = PROJECTS.length;
    const next = {
      ArrowDown: (selected + 1) % count,
      ArrowRight: (selected + 1) % count,
      ArrowUp: (selected + count - 1) % count,
      ArrowLeft: (selected + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next].focus();
  };

  return (
    <section id="projects" className="section projects">
      <div className="container">
        <h2 className="section-title">Projects</h2>
        <div className="projects-layout">
          <div className="project-stage" role="tabpanel" id="project-panel" aria-labelledby={`project-tab-${selected}`}>
            <div className="project-screen">
              <Scene key={project.scene} name={project.scene} />
            </div>
            <div className="project-info">
              <div>
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <p className="project-tech">{project.tech.join(" · ")}</p>
              </div>
              {(project.live || project.github) && (
                <div className="project-links">
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-primary">Play Game</a>
                  )}
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-outline">GitHub</a>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="project-list" role="tablist" aria-label="Choose a project" onKeyDown={onKeyDown}>
            {PROJECTS.map((p, i) => (
              <button
                key={p.title}
                ref={(el) => { tabs.current[i] = el; }}
                id={`project-tab-${i}`}
                role="tab"
                aria-selected={i === selected}
                aria-controls="project-panel"
                tabIndex={i === selected ? 0 : -1}
                onClick={() => setSelected(i)}
              >
                <Thumbnail name={p.scene} />
                <span>{p.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
