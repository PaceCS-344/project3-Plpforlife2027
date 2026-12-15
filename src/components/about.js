const DETAILS = [
  ["School", "Pace University"],
  ["Major", "Game Development"],
  ["Email", "benny.lgonzalez20@gmail.com"],
  ["Available", "For internships & projects"],
];

export default function About() {
  return (
    <section id="about" className="section about">
      <div className="container about-content">
        <h2 className="section-title">About Me</h2>
        <div className="about-text">
          <p className="about-lead">
            I'm a Game Development student at Pace University passionate about building clean,
            user-friendly web applications. I enjoy solving complex problems
            and turning ideas into real, working software.
          </p>
          <p>
            When I'm not coding, you can find me exploring new technologies,
            working on personal projects, or collaborating with others to
            create meaningful digital experiences.
          </p>
        </div>
        <dl className="about-details">
          {DETAILS.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
