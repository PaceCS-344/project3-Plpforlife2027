import { useRef, useState } from "react";
import useAnimation from "../useAnimation";
import { scenes, WIDTH, HEIGHT } from "../scenes";

// Set image to show a real screenshot in place of the animated scene.
const PROJECTS = [
  {
    title: "SkyHop Adventure",
    description: "A 2D platformer game built in Unity where players hop across platforms in the sky. Features multiple levels and smooth controls.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/skyhop-adventure",
    image: "",
    category: "Programming",
    scene: "skyhop",
  },
  {
    title: "Mash 'N Dash",
    description: "A fast-paced 2D action game built in Unity. Mash your way through enemies and dash to survive as long as possible.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/mash-n-dash",
    image: "",
    category: "Programming",
    scene: "mash",
  },
  {
    title: "Discrete Dreams",
    description: "A 2D Unity game exploring creative environments and mechanics built with custom assets and unique design.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/discretedreamsdraft",
    image: "",
    category: "Programming",
    scene: "dreams",
  },
  {
    title: "Sprout's Forest Escape",
    description: "A Unity 2D platformer where players collect three keys to escape a mysterious forest before a corruption timer runs out. Features enemy AI, multiple levels, and a JSON-based save system.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/finalsproutescape",
    image: "",
    category: "Unity",
    scene: "sprout",
  },
  {
    title: "Space Zone",
    description: "A 2D space shooter game built in Unity. Battle enemy ships and survive the dangerous depths of space.",
    tech: ["Unity", "C#", "2D Game Dev"],
    github: "",
    live: "https://bennyliza20.itch.io/spacezone",
    image: "",
    category: "Programming",
    scene: "space",
  },
  {
    title: "Java Vending Machine",
    description: "An inventory management system built in Java simulating a vending machine with stock tracking and purchases.",
    tech: ["Java", "OOP", "GitHub"],
    github: "",
    live: "",
    image: "",
    category: "Programming",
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
              {project.image
                ? <img src={project.image} alt={`${project.title} screenshot`} />
                : <Scene key={project.scene} name={project.scene} />}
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
                    <a href={project.live} target="_blank" rel="noreferrer" className="btn btn-primary">
                      {project.tech.includes("Unity") ? "Play Game" : "View on itch.io"}
                    </a>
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
