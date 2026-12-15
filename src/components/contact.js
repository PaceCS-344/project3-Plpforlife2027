const EMAIL = "benny.lgonzalez20@gmail.com";

export default function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="container">
        <h2 className="section-title">Get In Touch</h2>
        <p className="contact-subtitle">
          I'm open to internships, collaborations, and new opportunities.
          Feel free to reach out!
        </p>
        <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <div className="contact-links">
          <a className="btn btn-outline" href="https://www.linkedin.com/in/benny-lizardo-631316286" target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn btn-outline" href="https://github.com/Plpforlife2027" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
    </section>
  );
}
