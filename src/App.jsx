import React, { useCallback, useEffect, useRef, useState } from "react";
import { publicAsset } from "./assets.js";
import { profile, education, projects, publications } from "./data.js";

const categoryLabel = {
  research: "Research",
  personal: "Personal project",
  coursework: "Coursework",
};
const resumeUrl = publicAsset("/documents/Alejandro-Matilla-Resume.pdf");
const projectHref = (project) => `#/projects/${project.id}`;

function readRoute() {
  if (typeof window === "undefined") return { page: "home" };
  const hash = window.location.hash.slice(1);
  if (!hash || hash === "/") return { page: "home" };
  if (hash === "/projects") return { page: "projects" };
  if (hash === "/publications") return { page: "publications" };
  if (hash.startsWith("/projects/"))
    return { page: "project", id: hash.slice(10) };
  if (["about", "featured", "documents"].includes(hash))
    return { page: "home", anchor: hash };
  return { page: "not-found" };
}

function Icon({ name = "arrow", size = 20, ...props }) {
  const paths = {
    arrow: (
      <>
        <path d="M5 19 19 5M5 5h14v14" />
      </>
    ),
    right: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    down: (
      <>
        <path d="M12 4v16m-6-6 6 6 6-6" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    location: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    pause: <path d="M9 5v14M15 5v14" />,
    play: <path d="m8 5 11 7-11 7V5Z" />,
    document: (
      <>
        <path d="M14 3H5v18h14V8l-5-5Z" />
        <path d="M14 3v5h5M8 12h8M8 16h6" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

function ProjectCard({ project, featured = false }) {
  return (
    <article className={`project-card ${featured ? "featured-card" : ""}`}>
      <a
        className={`project-image ${project.image ? "project-photo" : ""}`}
        href={projectHref(project)}
        aria-label={`View ${project.title}`}
      >
        <img
          src={publicAsset(project.image || `/images/${project.art}.svg`)}
          width={project.imageWidth || 800}
          height={project.imageHeight || 520}
          alt=""
          loading={featured ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
        />
      </a>
      <div className="project-body">
        <p className="project-meta">
          {featured ? categoryLabel[project.category] : project.status}
        </p>
        <h3>
          <a href={projectHref(project)}>{project.title}<Icon name="arrow" size={22} /></a>
        </h3>
        <p>{project.description}</p>
      </div>
    </article>
  );
}

function FeaturedCarousel() {
  const featuredProjects = projects.filter((project) => project.featured);
  const count = featuredProjects.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [trackPosition, setTrackPosition] = useState(count > 1 ? 1 : 0);
  const positionRef = useRef(trackPosition);
  const movingRef = useRef(false);
  const pendingMoves = useRef([]);
  const pointerFocus = useRef(false);
  const gestureRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [isMoving, setIsMoving] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isPlaying, setIsPlaying] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const advancing = isPlaying && !isHovered && !focusPaused && !isHidden;

  const finishMovement = useCallback(() => {
    if (!movingRef.current) return;
    movingRef.current = false;
    const position = positionRef.current;
    const settledPosition =
      position === 0 ? count : position === count + 1 ? 1 : position;
    positionRef.current = settledPosition;
    setTrackPosition(settledPosition);
    setIsMoving(false);
  }, [count]);

  const move = useCallback(
    (direction) => {
      if (count < 2 || movingRef.current) return;
      const target = positionRef.current + direction;
      setActiveIndex((index) => (index + direction + count) % count);
      if (prefersReducedMotion) {
        const settledPosition =
          target === 0 ? count : target === count + 1 ? 1 : target;
        positionRef.current = settledPosition;
        setTrackPosition(settledPosition);
      } else {
        movingRef.current = true;
        positionRef.current = target;
        setIsMoving(true);
        setTrackPosition(target);
      }
    },
    [count, prefersReducedMotion],
  );

  function requestMove(direction) {
    if (movingRef.current || pendingMoves.current.length) {
      pendingMoves.current.push(direction);
    } else {
      move(direction);
    }
  }

  useEffect(() => {
    if (isMoving || isHidden || !pendingMoves.current.length) return;
    // Paint the settled position without a transition before starting the next move.
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        const direction = pendingMoves.current.shift();
        move(direction);
        if (prefersReducedMotion) pendingMoves.current.splice(0).forEach(move);
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isMoving, isHidden, move, prefersReducedMotion]);

  useEffect(() => {
    const updateVisibility = () => {
      setIsHidden(document.hidden);
      if (document.hidden) {
        setIsHovered(false);
        finishMovement();
      }
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, [finishMovement]);

  useEffect(() => {
    if (!advancing || count < 2) return;
    const timer = window.setInterval(() => {
      if (!pendingMoves.current.length) move(1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [advancing, activeIndex, count, move]);

  useEffect(() => {
    if (!isMoving) return;
    // Complete the move even when a background tab suppresses transitionend.
    const timer = window.setTimeout(finishMovement, 680);
    return () => window.clearTimeout(timer);
  }, [isMoving, finishMovement]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setPrefersReducedMotion(preference.matches);
      if (preference.matches) {
        setIsPlaying(false);
        finishMovement();
      }
    };
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, [finishMovement]);

  const realSlides = featuredProjects.map((project, index) => ({
    project,
    index,
    key: project.id,
    clone: false,
  }));
  const slides =
    count > 1
      ? [
          { ...realSlides[count - 1], key: "loop-last", clone: true },
          ...realSlides,
          { ...realSlides[0], key: "loop-first", clone: true },
        ]
      : realSlides;

  if (!count) return null;
  return (
    <div
      className="featured-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={() => setIsHovered(false)}
      onPointerDownCapture={() => {
        pointerFocus.current = true;
        setFocusPaused(false);
      }}
      onFocusCapture={(event) => {
        setFocusPaused(!pointerFocus.current && event.target.matches(":focus-visible"));
      }}
      onKeyDownCapture={() => {
        pointerFocus.current = false;
        setFocusPaused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          pointerFocus.current = false;
          setFocusPaused(false);
        }
      }}
    >
      <div className="carousel-stage">
        <button
          className="carousel-arrow previous"
          aria-label="Previous featured project"
          disabled={count < 2}
          onClick={() => requestMove(-1)}
        >
          <Icon name="right" style={{ transform: "rotate(180deg)" }} />
        </button>
        <div
          className="carousel-slides"
          aria-live={advancing ? "off" : "polite"}
          onPointerDown={(event) => {
            suppressClickRef.current = false;
            gestureRef.current =
              event.isPrimary && event.pointerType !== "mouse"
                ? { x: event.clientX, y: event.clientY }
                : null;
          }}
          onPointerCancel={() => {
            gestureRef.current = null;
          }}
          onPointerUp={(event) => {
            const start = gestureRef.current;
            gestureRef.current = null;
            if (!start) return;
            const distanceX = event.clientX - start.x;
            const distanceY = event.clientY - start.y;
            if (
              Math.abs(distanceX) >= 48 &&
              Math.abs(distanceX) > Math.abs(distanceY) * 1.5
            ) {
              suppressClickRef.current = true;
              requestMove(distanceX < 0 ? 1 : -1);
            }
          }}
          onClickCapture={(event) => {
            if (!suppressClickRef.current || event.detail === 0) return;
            event.preventDefault();
            event.stopPropagation();
            suppressClickRef.current = false;
          }}
        >
          <div
            className={`carousel-track ${isMoving ? "is-animated" : ""}`}
            style={{ transform: `translate3d(-${trackPosition * 100}%, 0, 0)` }}
            onTransitionEnd={(event) => {
              if (
                event.target === event.currentTarget &&
                event.propertyName === "transform"
              )
                finishMovement();
            }}
          >
            {slides.map(({ project, index, key, clone }) => {
              const isActive = !clone && index === activeIndex;
              return (
                <div
                  className="carousel-slide"
                  key={key}
                  data-active={isActive}
                  data-clone={clone ? "true" : undefined}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${count}: ${project.title}`}
                >
                  <ProjectCard project={project} featured index={index} />
                </div>
              );
            })}
          </div>
        </div>
        <button
          className="carousel-arrow next"
          aria-label="Next featured project"
          disabled={count < 2}
          onClick={() => requestMove(1)}
        >
          <Icon name="right" />
        </button>
      </div>
      <div className="carousel-controls">
        <span className="carousel-count">
          <span className="sr-only">Project {activeIndex + 1} of {featuredProjects.length}</span>
          <span className="carousel-dots" aria-hidden="true">
            {featuredProjects.map((project, index) => (
              <i key={project.id} className={index === activeIndex ? "is-active" : ""} />
            ))}
          </span>
        </span>
        <button
          className="carousel-play"
          aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          onClick={() => {
            setIsPlaying((playing) => !playing);
            setFocusPaused(false);
          }}
        >
          <Icon name={isPlaying ? "pause" : "play"} size={14} />
          {isPlaying ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}

function LinkedInLink({ className = "" }) {
  return (
    <a className={`linkedin-link ${className}`} href={profile.linkedin} target="_blank" rel="noopener noreferrer">
      LinkedIn <Icon size={16} />
    </a>
  );
}

function ContactLinks({ className = "", short = false }) {
  return (
    <div className={className}>
      <a href={`mailto:${profile.email}`}>{short ? "Email me" : profile.email}</a>
      <LinkedInLink />
    </div>
  );
}

function NavigationMenu({ route, onClose, triggerRef }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.classList.add("modal-open");
    return () => {
      dialog.close();
      document.body.classList.remove("modal-open");
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, []);
  const containFocus = (event) => {
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll("a[href], button:not([disabled])")];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  const links = [
    { label: "Home", href: "#/", page: "home" },
    { label: "Projects", href: "#/projects", page: "projects" },
    { label: "Research publications", href: "#/publications", page: "publications" },
  ];
  return (
    <dialog
      ref={ref} className="menu-dialog" id="site-navigation" aria-labelledby="navigation-title"
      onKeyDown={containFocus}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      <div className="menu-panel">
        <div className="menu-top">
          <h2 id="navigation-title" className="menu-brand">amc.</h2>
          <button className="menu-close" onClick={onClose} aria-label="Close navigation" autoFocus>
            <Icon name="close" size={25} />
          </button>
        </div>
        <nav className="menu-links" aria-label="Site pages">
          {links.map((link) => (
            <a
              key={link.page} className="menu-link" href={link.href}
              aria-current={route.page === link.page || (route.page === "project" && link.page === "projects") ? "page" : undefined}
              onClick={onClose}
            >
              {link.label}<Icon size={22} />
            </a>
          ))}
        </nav>
        <div className="menu-bottom">
          <ContactLinks className="menu-contact-links" />
        </div>
      </div>
    </dialog>
  );
}

function HomePage() {
  const study = education[0];
  return (
    <>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-grid container">
          <div className="hero-copy">
            <p className="hero-role">Robotics & mechanical engineering</p>
            <h1 id="hero-title">Alejandro<br /><span>Matilla Calvo</span></h1>
            <p className="hero-description">{profile.intro || profile.description}</p>
            <div className="hero-actions">
              <a className="button" href="#featured">View my projects <Icon name="right" size={18} /></a>
            </div>
          </div>
          <figure className="hero-photo">
            <img src={publicAsset("/images/rocket.webp")} alt="Rocket standing upright outdoors" width="1200" height="1600" fetchPriority="high" />
          </figure>
        </div>
      </section>
      <section className="about" id="about" aria-labelledby="about-title">
        <div className="about-grid container">
          <div className="about-copy">
            <div className="about-profile">
              {profile.portrait && (
                <img className="about-portrait" src={publicAsset(profile.portrait)} alt={profile.fullName} width="1200" height="1600" />
              )}
              <div>
                <h2 id="about-title">About me</h2>
                <p>{profile.description}</p>
                <p className="about-note">Looking for engineering and research internships to keep growing my knowledge and help develop new technologies.</p>
              </div>
            </div>
          </div>
          <div className="education-card">
            <h3>{study.institution}</h3>
            <p>Robotics Engineering & Mechanical Engineering</p>
            <dl className="education-facts">
              <div><dt>Degree</dt><dd>Dual B.S.</dd></div>
              <div><dt>GPA</dt><dd>{study.gpa}</dd></div>
              <div><dt>Graduation</dt><dd>{profile.graduation}</dd></div>
            </dl>
          </div>
        </div>
      </section>
      <section className="featured" id="featured" aria-labelledby="featured-title">
        <div className="container">
          <div className="section-heading">
            <h2 id="featured-title">Selected projects</h2>
            <a className="home-featured-link" href="#/projects">All projects <Icon size={18} /></a>
          </div>
          <FeaturedCarousel />
        </div>
      </section>
      <section className="documents" id="documents" aria-labelledby="documents-title">
        <div className="documents-grid container">
          <h2 id="documents-title">Résumé</h2>
          <div className="resume-row">
            <div><h3>{profile.fullName}</h3><p>PDF · 136 KB</p></div>
            <div className="resume-actions">
              <a className="text-link" href={resumeUrl} target="_blank" rel="noopener noreferrer">View résumé <Icon size={17} /></a>
              <a className="button" href={resumeUrl} download="Alejandro-Matilla-Calvo-Resume.pdf">Download resume <Icon name="download" size={17} /></a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ProjectsPage() {
  const groups = [
    { id: "research", title: "Research" },
    { id: "personal", title: "Personal projects" },
    { id: "coursework", title: "Coursework" },
  ];
  return (
    <div className="page-surface projects-page">
      <header className="page-intro container">
        <div className="page-heading"><h1>Projects</h1></div>
        <p className="page-description">Research at WPI, personal builds, and work from my classes.</p>
      </header>
      {groups.map((group) => (
        <section className="project-category container" data-category={group.id} key={group.id} aria-labelledby={`${group.id}-title`}>
          <div className="category-heading"><h2 id={`${group.id}-title`}>{group.title}</h2></div>
          <div className="featured-grid">
            {projects.filter((project) => project.category === group.id).map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function ProjectGallery({ project }) {
  if (!project.gallery?.length) return null;
  return (
    <section className="project-gallery container" aria-labelledby="gallery-title">
      <h2 id="gallery-title">Project images</h2>
      <div className="gallery-grid">
        {project.gallery.map((photo) => (
          <figure key={photo.src}>
            <a className="gallery-image" href={publicAsset(photo.src)} target="_blank" rel="noopener noreferrer" aria-label={`View full-size ${photo.alt} (opens in a new tab)`}>
              <img src={publicAsset(photo.src)} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
              <span className="gallery-expand" aria-hidden="true"><Icon size={18} /></span>
            </a>
            <figcaption><p>{photo.caption}</p></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function ProjectPage({ project }) {
  const notesRef = useRef(null);
  const index = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects[(index + 1) % projects.length];
  const hasNotes = Boolean(project.sections?.length);
  return (
    <article className="page-surface project-page">
      <header className="project-page-intro container">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="#/projects"><Icon name="right" style={{ transform: "rotate(180deg)" }} size={16} />All projects</a></nav>
        <div className="detail-heading"><h1>{project.title}</h1></div>
        <div className="detail-meta"><span>{categoryLabel[project.category]}</span>{project.period && <span>{project.period}</span>}<span>{project.status}</span></div>
      </header>
      <div className="detail-layout container">
        <figure className="detail-media">
          <div className={`detail-visual ${project.image ? "project-photo" : ""}`}>
            <img src={publicAsset(project.image || `/images/${project.art}.svg`)} width={project.imageWidth || 800} height={project.imageHeight || 520} alt={project.imageAlt || project.title} />
          </div>
          {project.imageCaption && <figcaption className="detail-image-caption">{project.imageCaption}</figcaption>}
        </figure>
        <div className="detail-summary">
          <h2>Overview</h2>
          <p>{project.description}</p>
          {project.details?.length > 0 && <><h3>What I worked on</h3><ul className="contribution-list">{project.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></>}
          <p className="detail-skills"><span>Tools and methods</span>{project.tags.join(", ")}</p>
          <div className="project-links">
            {hasNotes && <button className="text-link" onClick={() => { notesRef.current?.scrollIntoView({ behavior: "auto" }); notesRef.current?.focus({ preventScroll: true }); }}>Read project details <Icon name="down" size={16} /></button>}
            <ContactLinks className="project-contact-links" short />
          </div>
        </div>
      </div>
      <ProjectGallery project={project} />
      {hasNotes && (
        <section className="project-notes container" aria-labelledby="notes-title">
          <h2 id="notes-title" ref={notesRef} tabIndex={-1}>Project details</h2>
          <div className="project-notes-content">
            {project.sections.map((section) => (
              <section className="case-study-section" key={section.heading}>
                <h3>{section.heading}</h3>
                {(Array.isArray(section.body) ? section.body : [section.body]).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
            ))}
          </div>
          {project.references?.length > 0 && <div className="project-references">{project.references.map((reference) => <a href={reference.url} key={reference.url} target="_blank" rel="noopener noreferrer">{reference.label}<Icon size={15} /></a>)}</div>}
        </section>
      )}
      <nav className="project-page-footer container" aria-label="More projects">
        <a href="#/projects"><Icon name="right" style={{ transform: "rotate(180deg)" }} size={17} />All projects</a>
        <a href={projectHref(nextProject)}>{nextProject.title}<Icon name="right" size={17} /></a>
      </nav>
    </article>
  );
}

function PublicationsPage() {
  return (
    <div className="page-surface publications-page">
      <header className="page-intro container"><h1>Research publications</h1></header>
      <div className="publication-empty container">
        {publications.length ? publications.map((publication) => (
          <article key={publication.id || publication.title}>
            <h2>{publication.href ? <a href={publication.href}>{publication.title}</a> : publication.title}</h2>
            <p>{publication.authors}</p><p>{publication.venue}{publication.year && ` · ${publication.year}`}</p>
          </article>
        )) : <><h2>No publications yet.</h2><p>{profile.publicationStatus}</p><a className="text-link" href="#/projects">View research projects<Icon size={17} /></a></>}
      </div>
    </div>
  );
}

function NotFoundPage() {
  return <div className="page-surface not-found container"><h1>Page not found</h1><a className="text-link" href="#/">Back to home<Icon name="right" /></a></div>;
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);
  const mainRef = useRef(null);
  const activeProject = route.page === "project" ? projects.find((project) => project.id === route.id) : null;
  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  useEffect(() => {
    setMenuOpen(false);
    const label = route.page === "project" ? activeProject?.title || "Page not found" : route.page === "projects" ? "Projects" : route.page === "publications" ? "Research publications" : "Page not found";
    document.title = route.page === "home" ? `${profile.fullName} | Robotics & Mechanical Engineering` : `${label} — ${profile.fullName}`;
    const frame = requestAnimationFrame(() => {
      if (route.anchor) document.getElementById(route.anchor)?.scrollIntoView({ behavior: "smooth" });
      else {
        window.scrollTo({ top: 0, behavior: "instant" });
        mainRef.current?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  const homeClick = () => {
    if (route.page === "home" && !route.anchor) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      mainRef.current?.focus({ preventScroll: true });
    }
  };
  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to content</a>
      <header className="site-header">
        <div className="nav-shell">
          <a className="brand" href="#/" onClick={homeClick} aria-label={`amc. — ${profile.fullName}, home`}>amc.</a>
          <div className="header-actions">
            <nav className="header-links" aria-label="Primary"><a href="#/projects">Projects</a><a href="#about">About</a><a href="#documents">Résumé</a></nav>
            <button ref={menuToggleRef} className="menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls={menuOpen ? "site-navigation" : undefined} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? "close" : "menu"} size={24} /></button>
          </div>
        </div>
      </header>
      <main ref={mainRef} id="main" tabIndex={-1}>
        {route.page === "home" ? <HomePage /> : route.page === "projects" ? <ProjectsPage /> : route.page === "publications" ? <PublicationsPage /> : activeProject ? <ProjectPage key={activeProject.id} project={activeProject} /> : <NotFoundPage />}
      </main>
      <footer className="site-footer">
        <div className="container">
          <a className="footer-brand brand" href="#/" onClick={homeClick} aria-label="amc., back to home">amc.</a>
          <ContactLinks className="footer-contact-links" />
          <p className="footer-copyright">© {new Date().getFullYear()} {profile.fullName}</p>
        </div>
      </footer>
      {menuOpen && <NavigationMenu route={route} onClose={() => setMenuOpen(false)} triggerRef={menuToggleRef} />}
    </>
  );
}
