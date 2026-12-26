import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { photos } from "./media.js";
import {
  ArrowUpRight,
  ArrowUp,
  Menu,
  X,
  Plus,
  CodeXml,
  Scan,
  KeyRound,
  ShieldCheck,
  Globe,
  PenTool,
  Music,
  Camera,
  Film,
  ArrowRight,
} from "lucide-react";
import medium from "simple-icons/icons/medium.svg?inline";
import figma from "simple-icons/icons/figma.svg?inline";
import canva from "legacy-icons/icons/canva.svg?inline";
import photoshop from "legacy-icons/icons/adobephotoshop.svg?inline";
import premiere from "legacy-icons/icons/adobepremierepro.svg?inline";
import resolve from "simple-icons/icons/davinciresolve.svg?inline";
import filmora from "simple-icons/icons/wondersharefilmora.svg?inline";
import capcut from "./assets/capcut.svg?inline";
import github from "simple-icons/icons/github.svg?inline";
import thm from "simple-icons/icons/tryhackme.svg?inline";
import {
  links,
  stats,
  about,
  skills,
  journey,
  beyond,
  email,
  resume,
  repository,
} from "./profile";
import "./style.css";
import "./motion.css";
import { Picture, Posters } from "./Gallery";

const creativeTools = [
  ["Figma", figma],
  ["Canva", canva],
  ["Adobe Photoshop", photoshop],
  ["Adobe Premiere Pro", premiere],
  ["DaVinci Resolve", resolve],
  ["Wondershare Filmora", filmora],
  ["CapCut", capcut],
];
const social = Object.entries(links).filter(([, url]) => url);
const icons = {
  Medium: <img src={medium} alt="" />,
  LinkedIn: <b>in</b>,
  GitHub: <img src={github} alt="" />,
  TryHackMe: <img src={thm} alt="" />,
  "AWS Builder Centre": (
    <svg viewBox="0 0 32 26">
      <text x="1" y="16" fontSize="17" fill="white">
        aws
      </text>
      <path
        d="M2 19Q15 28 29 19l-1 4m1-4h-5"
        stroke="white"
        fill="none"
        strokeWidth="1.5"
      />
    </svg>
  ),
};
function usePhotoColour() {
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px), (hover: none)");
    const pictures = document.querySelectorAll(".portrait, .photo");
    let observer;
    function update() {
      observer?.disconnect();
      if (!mobile.matches) {
        pictures.forEach((photo) => photo.classList.remove("in-view"));
        return;
      }
      // Use pixels: percentage root margins are based on viewport width.
      const inset = Math.round(window.innerHeight * 0.32);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            entry.target.classList.toggle("in-view", entry.isIntersecting);
        },
        { rootMargin: "-" + inset + "px 0px" },
      );
      pictures.forEach((photo) => observer.observe(photo));
    }
    update();
    mobile.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      mobile.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
}
function Hero() {
  const toggle = useRef(null);
  const [open, set] = useState(false);
  return (
    <div
      className="hero"
      id="home"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          set(false);
          toggle.current.focus();
        }
      }}
    >
      <header>
        <a
          href="#home"
          className="logo"
          onClick={() => set(false)}
          aria-label="Sandeep Karmata home"
        >
          SK<span>.</span>
        </a>
        <button
          ref={toggle}
          aria-controls="navigation"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? "open" : ""}>
          {["Home", "About", "Skills", "Projects", "Journey", "Contact"].map(
            (n) => (
              <a
                key={n}
                href={"#" + n.toLowerCase()}
                onClick={() => set(false)}
              >
                {n}
              </a>
            ),
          )}
        </nav>
        <a className="cta" href="#contact" onClick={() => set(false)}>
          <i>
            <ArrowUpRight />
          </i>
          <span>Connect with me</span>
        </a>
      </header>
      <img
        className="portrait"
        src={"./gallery/portrait.webp"}
        draggable={false}
        onContextMenu={(event) => event.preventDefault()}
        alt={photos.portrait.alt}
        title={photos.portrait.title}
        width="1500"
        height="1500"
        fetchPriority="high"
      />
      <aside>
        {social
          .filter(([n]) => icons[n])
          .map(([n, url]) => (
            <a
              key={n}
              aria-label={n}
              title={n}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {icons[n]}
            </a>
          ))}
      </aside>
      <div className="intro">
        <p>
          Cyber Security Engineer
          <br />
          Cloud Security, DevOps & DevSecOps
          <br />
          Music Composer & Graphics Designer
        </p>
        <h1>
          Sandeep
          <br />
          Karmata
        </h1>
      </div>
    </div>
  );
}
function Rows({ data, name }) {
  return (
    <div>
      {data.map(([title, body]) => (
        <details key={title} name={name}>
          <summary>
            <span>{title}</span>
            <Plus />
          </summary>
          <p>{body}</p>
        </details>
      ))}
    </div>
  );
}
const tools = [
  [CodeXml, "SonarQube", "Static analysis"],
  [Scan, "OWASP ZAP", "Dynamic testing"],
  [KeyRound, "TruffleHog", "Secret scanning"],
  [ShieldCheck, "DefectDojo", "Reporting"],
];
function Projects() {
  return (
    <section id="projects">
      <small>Featured project / Dec 2025 – Feb 2026</small>
      <h2>CodeFortress CI</h2>
      <p>
        I built a DevSecOps pipeline that runs security checks after a code
        commit and collects the results in one place.
      </p>
      <div className="pipeline">
        {tools.map(([Icon, n, d], i) => (
          <article key={n}>
            <Icon size={36} />
            {i < tools.length - 1 && <ArrowRight />}
            <h3>{n}</h3>
            {d}
          </article>
        ))}
      </div>
      <Rows
        data={[
          [
            "Case study",
            "The challenge was deciding what to fix first when different scanners report different issues. SonarQube examines source code, ZAP tests the running application and TruffleHog checks for exposed secrets. DefectDojo brings those findings together for reporting and prioritisation using CVSS scores. I learned how the checks complement one another. Next, I’d like to explore when a finding should block a deployment.",
          ],
        ]}
      />
      {repository && (
        <a
          className="pill"
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on GitHub <ArrowUpRight />
        </a>
      )}
    </section>
  );
}
function Journey() {
  const categories = Object.keys(journey);
  const [active, setActive] = useState(categories[0]);
  return (
    <section id="journey">
      <h2>My journey</h2>
      <div className="categories" role="group" aria-label="Journey category">
        {categories.map((category) => (
          <button
            key={category}
            aria-pressed={active === category}
            onClick={() => setActive(category)}
          >
            {category}
          </button>
        ))}
      </div>
      {categories.map((category) => (
        <div key={category} hidden={category !== active}>
          {journey[category].map(([date, n, role, body], index) => (
            <details key={n} style={{ "--delay": index * 55 + "ms" }}>
              <summary>
                <small>{date}</small>
                <span>
                  {n}
                  <em>{role}</em>
                </span>
                <Plus />
              </summary>
              <p>{body}</p>
            </details>
          ))}
        </div>
      ))}
    </section>
  );
}
const desktop =
  typeof window !== "undefined" &&
  window.matchMedia(
    "(min-width: 1100px) and (hover: hover) and (pointer: fine)",
  );
function subscribeDesktop(onChange) {
  desktop.addEventListener("change", onChange);
  return () => desktop.removeEventListener("change", onChange);
}
export default function App() {
  usePhotoColour();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => desktop.matches,
    () => null,
  );
  return (
    <main>
      <Hero />
      <section id="about">
        <div className="bio">
          <div className="bio-lead">
            <h2>About me</h2>
            {isDesktop && <Picture id="ncc" />}
          </div>
          <Picture id="aws" />
          <Picture id="mun" />
          <Picture id="speaker" />
          {about.map(([n, d], i) => (
            <article key={n}>
              <small>0{i + 1}</small>
              <h3>{n}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="stats">
          {stats.map(([n, d]) => (
            <div key={d}>
              <strong>{n}</strong>
              {d}
            </div>
          ))}
        </div>
        {resume && (
          <a href={resume} target="_blank" rel="noopener noreferrer" download>
            Download résumé
          </a>
        )}
      </section>
      <section id="skills" className="split">
        <h2>
          Technical
          <br />
          skills
        </h2>
        <Rows data={skills} name="skill" />
      </section>
      <Projects />
      <Journey />
      <section id="beyond">
        <div className="creative-heading">
          <h2>
            Beyond
            <br />
            engineering
          </h2>
          <p>
            Music taught me to listen for rhythm. I look for it in other places
            too, from the spacing on a poster to the moment a video cuts to the
            next shot.
          </p>
        </div>
        <div className="disciplines">
          {isDesktop !== false && <Picture id="guitar" />}
          {beyond.map(([title, intro], index) => {
            const Icon = [PenTool, Music, Camera, Film][index];
            return (
              <article key={title}>
                <Icon size={40} strokeWidth={1.4} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{intro}</p>
              </article>
            );
          })}
        </div>
        <Posters />
        <ul
          className="creative-tools"
          aria-label="Design and video editing tools"
        >
          {creativeTools.map(([name, logo]) => (
            <li key={name}>
              <img src={logo} alt="" width="34" height="34" />
              {name}
            </li>
          ))}
        </ul>
      </section>
      <footer id="contact">
        <Globe />
        <p>Gujarat, India</p>
        <h2>Let’s connect</h2>
        <p>For opportunities, community events or creative collaborations</p>
        {email && (
          <a href={"mailto:" + email} target="_blank" rel="noopener noreferrer">
            {email}
          </a>
        )}
        <div>
          {social.map(([n, url]) => (
            <a key={n} href={url} target="_blank" rel="noopener noreferrer">
              {n}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
        <hr />© 2026 Sandeep Karmata
        <a href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </main>
  );
}
