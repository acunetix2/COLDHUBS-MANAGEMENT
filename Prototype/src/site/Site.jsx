import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Menu, X, ArrowRight, ArrowUp, ArrowUpRight, Search, PenTool, Layers, Code, ClipboardCheck, Accessibility,
  Mail, MapPin, Clock, Download, Eye, CheckCircle2, ChevronDown, GraduationCap, Snowflake,
} from 'lucide-react';
import {
  COMPANY, GROUP, TEAM, LEADER, reportsOf, memberById, PROJECTS, projectBySlug, projectHref, DOCS, TRY_IT,
} from './data.js';
import { PARTS } from './deliverables.jsx';
import { DocsCtx, useDocs, DocButtons } from './docs.jsx';
import { SocialLinks } from './SocialIcons.jsx';

// Hash routing means "#id" links would change the route, so move focus directly.
function SkipLink({ target }) {
  return (
    <a
      href={`#${target}`}
      className="skip-link"
      onClick={(e) => {
        e.preventDefault();
        const el = document.getElementById(target);
        if (el) {
          el.setAttribute('tabindex', '-1');
          el.focus();
        }
      }}
    >
      Skip to main content
    </a>
  );
}

const DocViewer = lazy(() => import('./DocViewer.jsx'));


const PROJECT_ICONS = { GraduationCap, Snowflake };

const NAV = [
  { to: '/site', label: 'Home', end: true },
  {
    to: '/site/projects',
    label: 'Projects',
    items: [
      { to: '/site/projects', label: 'All projects', sub: 'Our portfolio and project documents' },
      ...PROJECTS.map((p) => ({ to: projectHref(p), label: p.name, sub: p.title.split(': ')[1], icon: p.icon })),
    ],
  },
  {
    to: '/site/contact',
    label: 'Contacts',
    match: ['/site/contact', '/site/team'],
    items: [
      { to: '/site/contact', label: 'Contact us', sub: 'Send us a message' },
      { to: '/site/team', label: 'Team and structure', sub: 'How the company is organised' },
      ...TEAM.map((m) => ({ to: `/site/team/${m.id}`, label: m.name, sub: m.position, initials: m.initials })),
    ],
  },
];

/* Desktop dropdown: opens on hover or click, closes on Escape, outside click or navigation. */
function NavMenu({ item }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const id = useId();
  const active = (item.match || [item.to]).some((t) => pathname.startsWith(t));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      className="s-navmenu"
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`s-navlink s-navbtn${active ? ' active' : ''}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {item.label}
        <ChevronDown size={15} aria-hidden="true" className="s-navchev" />
      </button>
      <div id={id} className="s-dropdown" hidden={!open}>
        <ul>
          {item.items.map((i, k) => {
            const Icon = i.icon && PROJECT_ICONS[i.icon];
            return (
              <li key={i.to + i.label} className={k === 0 ? 's-dd-first' : undefined}>
                <Link to={i.to} className="s-dd-link">
                  <span className="s-dd-mark" aria-hidden="true">
                    {Icon ? <Icon size={17} /> : i.initials ? i.initials : <ArrowRight size={16} />}
                  </span>
                  <span>
                    <span className="s-dd-title">{i.label}</span>
                    <span className="s-dd-sub">{i.sub}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}


function useSiteTitle(title) {
  useEffect(() => {
    document.title = title === COMPANY.name ? title : `${title} · ${COMPANY.name}`;
  }, [title]);
}

const Eyebrow = ({ children, light }) => (
  <p className={`eyebrow${light ? ' light' : ''}`}>
    <span className="slashes" aria-hidden="true" />
    {children}
  </p>
);

function Brand({ as: As = Link, ...props }) {
  return (
    <As className="brand" {...(As === Link ? { to: '/site' } : {})} {...props}>
      <span className="brand-badge" aria-hidden="true">{COMPANY.mark}</span>
      <span className="brand-words">
        <span className="brand-name">{COMPANY.short}</span>
        <span className="brand-sub">{COMPANY.sub}</span>
      </span>
      {As === Link && <span className="sr-only">, home</span>}
    </As>
  );
}

/* =================================================================== Layout */
export function SiteLayout() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [viewing, setViewing] = useState(null);

  // ?view=presentation or ?view=report opens that document on whatever page the link points to.
  useEffect(() => {
    const d = DOCS.find((x) => x.id === params.get('view'));
    if (d) setViewing(d);
  }, [params]);
  const openDoc = (id) => setViewing(DOCS.find((d) => d.id === id) || null);
  const closeDoc = () => {
    setViewing(null);
    // Clear ?view so the same link can open the document again later.
    if (search.includes('view=')) navigate({ pathname, hash }, { replace: true });
  };

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <DocsCtx.Provider value={{ openDoc }}>
    <div className="site">
      <SkipLink target="site-main" />
      <header className="s-header">
        <div className="s-wrap s-header-inner">
          <Brand />
          <nav className="s-nav" aria-label="Main">
            {NAV.map((n) =>
              n.items ? (
                <NavMenu key={n.to} item={n} />
              ) : (
                <NavLink key={n.to} to={n.to} end={n.end} className="s-navlink">
                  {n.label}
                </NavLink>
              )
            )}
          </nav>
          <div className="s-header-actions">
            <Link to="/app" className="sbtn sbtn-primary sbtn-sm cta-desk">
              Open Cold Storage system <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="s-menu-btn"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="s-mobile-menu"
            >
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>
        </div>
        <div id="s-mobile-menu" className="s-sheet" hidden={!open}>
          <nav aria-label="Main (mobile)">
            {NAV.map((n) => (
              <div key={n.to}>
                <NavLink to={n.to} end={n.end || !!n.items} className="s-sheet-link">
                  {n.label}
                </NavLink>
                {n.items && (
                  <ul className="s-sheet-sub">
                    {n.items.slice(1).map((i) => (
                      <li key={i.to}>
                        <Link to={i.to}>{i.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>
          <Link to="/app" className="sbtn sbtn-primary sbtn-block">
            Open Cold Storage system <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="site-main">
        <Outlet />
      </main>

      <footer className="s-footer">
        <div className="s-wrap s-footer-grid">
          <div className="s-footer-about">
            <Brand as="p" />
            <p>{COMPANY.description.split('. ')[0]}.</p>
            <p className="s-footer-motto">{COMPANY.motto}</p>
          </div>
          <div>
            <h2 className="s-footer-h">Company</h2>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}><Link to={n.to}>{n.label}</Link></li>
              ))}
            </ul>
            <h2 className="s-footer-h s-footer-h2">Our people</h2>
            <ul>
              {TEAM.map((m) => (
                <li key={m.id}><Link to={`/site/team/${m.id}`}>{m.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="s-footer-h">Projects</h2>
            <ul>
              {PROJECTS.map((p) => (
                <li key={p.slug}><Link to={projectHref(p)}>{p.title.replace(':', ' -')}</Link></li>
              ))}
              <li><Link to="/site/projects#documents">Presentation and report</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="s-footer-h">Contact</h2>
            <ul className="s-footer-contact">
              <li><Mail size={15} aria-hidden="true" /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li><MapPin size={15} aria-hidden="true" /><span>{COMPANY.address}</span></li>
            </ul>
          </div>
        </div>
        <div className="s-wrap s-footer-base">
          <p>© {COMPANY.founded} {COMPANY.legal}. {COMPANY.course}.</p>
          <p>{COMPANY.motto}</p>
        </div>
      </footer>

      <button
        type="button"
        className="to-top"
        data-show={scrolled}
        onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          document.getElementById('site-main')?.focus({ preventScroll: true });
        }}
        tabIndex={scrolled ? 0 : -1}
      >
        <ArrowUp size={18} aria-hidden="true" />
        <span className="sr-only">Back to top</span>
      </button>
      {viewing && (
        <Suspense fallback={null}>
          <DocViewer doc={viewing} onClose={closeDoc} />
        </Suspense>
      )}
    </div>
    </DocsCtx.Provider>
  );
}

/* =================================================================== Shared bits */
function PageHero({ eyebrow, title, children, crumbs }) {
  return (
    <section className="page-hero on-dark">
      <div className="s-wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((c, i) => (
                <li key={c.label}>
                  {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                  {i < crumbs.length - 1 && <span aria-hidden="true">/</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="display-lg">{title}</h1>
        {children && <div className="page-hero-lede">{children}</div>}
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, children, light, action }) {
  return (
    <header className={`s-head${action ? ' with-action' : ''}`}>
      <div>
        <Eyebrow light={light}>{eyebrow}</Eyebrow>
        <h2 className="display-md">{title}</h2>
        {children && <p className="s-lede">{children}</p>}
      </div>
      {action}
    </header>
  );
}

function TeamGrid() {
  return (
    <ul className="team-grid">
      {TEAM.map((m) => (
        <li key={m.id} className="member">
          <Link to={`/site/team/${m.id}`} className="member-card">
            <span className="avatar" aria-hidden="true">{m.initials}</span>
            <span className="member-pos">{m.position}</span>
            <span className="member-name">{m.name}</span>
            <span className="member-role">{m.role}</span>
            <span className="member-sum">{m.summary}</span>
            <span className="member-more">
              View profile <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>
          <SocialLinks person={m.name} links={m.social} className="member-social" />
        </li>
      ))}
    </ul>
  );
}

function StageList({ light }) {
  return (
    <ol className={`stage-list${light ? ' light' : ''}`}>
      {PARTS.map((p) => (
        <li key={p.n}>
          <Link to={`/site/projects/cold-storage/${p.n}`}>
            <span className="stage-n">0{p.n}</span>
            <span className="stage-body">
              <span className="stage-title">{p.title}</span>
              <span className="stage-sum">{p.summary}</span>
            </span>
            <ArrowUpRight size={18} className="stage-arrow" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

function Credentials({ light }) {
  return (
    <dl className={`creds${light ? ' light' : ''}`}>
      {TRY_IT.map((c) => (
        <div key={c.label}>
          <dt>{c.label}</dt>
          <dd>
            <span><code>{c.value}</code></span>
            <span>{c.note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ProjectCard({ p }) {
  const Icon = PROJECT_ICONS[p.icon];
  return (
    <li>
      <Link to={projectHref(p)} className="proj-card">
        <span className="proj-visual" aria-hidden="true">
          <Icon size={34} />
          <span className="proj-sector">{p.sector}</span>
        </span>
        <span className="proj-body">
          <span className="proj-name">{p.title}</span>
          <span className="proj-tag">{p.tagline}</span>
          <span className="proj-status">{p.status || 'Live prototype'}</span>
          <span className="member-more">
            {p.slug === 'cold-storage' ? 'Read the case study' : 'View project'} <ArrowRight size={15} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  );
}

/* A person's name that links to their profile. */
function PersonLink({ id, children }) {
  const m = memberById(id);
  if (!m) return null;
  return (
    <Link to={`/site/team/${m.id}`} className="person-link">
      <span className="avatar xs" aria-hidden="true">{m.initials}</span>
      <span>
        <span className="person-name">{m.name}</span>
        {children && <span className="person-sub">{children}</span>}
      </span>
    </Link>
  );
}

/* =================================================================== Home */
const SERVICES = [
  { icon: Search, title: 'User research', text: 'Interviews, observation and surveys that show how people really work, and where today\'s tools let them down.' },
  { icon: ClipboardCheck, title: 'Requirements analysis', text: 'User, task, domain and technology analysis turned into clear, prioritised requirements.' },
  { icon: PenTool, title: 'Interaction design', text: 'Alternative designs explored side by side and judged against proven design principles.' },
  { icon: Layers, title: 'Interactive prototypes', text: 'Clickable prototypes real users can try, so problems surface before any expensive build.' },
  { icon: Code, title: 'Web development', text: 'Fast, responsive web systems that work on low-cost phones and survive poor connections.' },
  { icon: Accessibility, title: 'Evaluation and accessibility', text: 'Usability testing, heuristic reviews and WCAG audits, run continuously as the design evolves.' },
];

export function SiteHome() {
  useSiteTitle(COMPANY.name);
  return (
    <>
      <section className="hero on-dark">
        <div className="s-wrap hero-grid">
          <div className="hero-copy">
            <Eyebrow light>{COMPANY.location} · Human-centred software company</Eyebrow>
            <h1 className="display-xl">
              Software people can use.
              <span className="muted-line"> Designed with them.</span>
            </h1>
            <p className="hero-lede">{COMPANY.description.split('. ')[0]}.</p>
            <div className="btn-row">
              <Link to="/app" className="sbtn sbtn-primary">
                Open the Cold Storage system <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/site/projects" className="sbtn sbtn-ghost-light">
                View our projects
              </Link>
            </div>
            <dl className="hero-facts">
              <div><dt>Founded</dt><dd>{COMPANY.location} · {COMPANY.founded}</dd></div>
              <div><dt>Team</dt><dd>{TEAM.length} developers</dd></div>
              <div><dt>Featured</dt><dd>Cold Storage</dd></div>
            </dl>
          </div>
          <div className="hero-media">
            <figure className="hero-shot">
              <img
                src="./preview-request.png"
                alt="The Cold Storage Management System: step 2 of a new storage request, with produce type, quantity and arrival date."
                width="1440"
                height="900"
              />
            </figure>
            <div className="motto-card">
              <span className="brand-badge sm" aria-hidden="true">{COMPANY.mark}</span>
              <div>
                <p className="motto-k">Our motto</p>
                <p className="motto-t">{COMPANY.motto}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="deliverables" aria-labelledby="deliv-h">
        <div className="s-wrap deliv-home">
          <div>
            <Eyebrow>Project deliverables</Eyebrow>
            <h2 className="display-md" id="deliv-h">{PROJECTS[0].title}</h2>
            <p className="s-lede">{GROUP.problem}</p>
            <p className="s-text">
              Our team: {TEAM.map((m, i) => (
                <span key={m.id}>
                  <Link to={`/site/team/${m.id}`} className="inline-link">{m.name}</Link>
                  {i < TEAM.length - 2 ? ', ' : i === TEAM.length - 2 ? ' and ' : '.'}
                </span>
              ))}
            </p>
            <div className="btn-row">
              <Link to="/app" className="sbtn sbtn-primary">
                Open the prototype <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <DocButtons />
            <div>
            </div>
          </div>
          <ol className="stage-list">
            <li>
              <Link to="/site/team">
                <span className="stage-n">01</span>
                <span className="stage-body">
                  <span className="stage-title">Company website and team</span>
                  <span className="stage-sum">Our identity, developers and their profiles, and links to every deliverable.</span>
                </span>
                <ArrowUpRight size={18} className="stage-arrow" aria-hidden="true" />
              </Link>
            </li>
            {PARTS.map((p) => (
              <li key={p.n}>
                <Link to={`/site/projects/cold-storage/${p.n}`}>
                  <span className="stage-n">0{p.n}</span>
                  <span className="stage-body">
                    <span className="stage-title">{p.title}</span>
                    <span className="stage-sum">{p.summary}</span>
                  </span>
                  <ArrowUpRight size={18} className="stage-arrow" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="strip">
        <div className="s-wrap strip-grid">
          {[
            ['Research first', 'Every project starts with the people who will use it.'],
            ['Designed to be tested', 'Alternatives and prototypes are evaluated before we build.'],
            ['Built for real conditions', 'Low-cost phones, slow networks and every kind of user.'],
            ['Accessible by default', 'Keyboard, screen-reader and large-text support from day one.'],
          ].map(([t, d]) => (
            <div key={t} className="strip-item">
              <CheckCircle2 size={20} className="red" aria-hidden="true" />
              <h2>{t}</h2>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="band mist">
        <div className="s-wrap about-grid">
          <div className="about-visual" aria-hidden="true">
            <div className="about-panel">
              <span className="about-num">Est. {COMPANY.founded}</span>
              <span>A human-centred software company based in {COMPANY.location}</span>
            </div>
            <div className="about-corner" />
          </div>
          <div>
            <Eyebrow>About {COMPANY.short}</Eyebrow>
            <h2 className="display-md">A software company built on human-centred design.</h2>
            <p className="s-lede">{COMPANY.description}</p>
            <p className="s-text">{COMPANY.presence}</p>
            <ul className="dash-list">
              <li>Honest, evidence-led design</li>
              <li>Inclusive and accessible</li>
              <li>Mobile-first engineering</li>
              <li>Continuous evaluation</li>
            </ul>
            <Link to="/site/team" className="sbtn sbtn-outline">
              Meet our developers <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="s-wrap">
          <SectionHead
            eyebrow="What we do"
            title="From the first interview to a working product."
            action={
              <Link to="/site/projects" className="text-link">
                See our work <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          >
            One accountable team for the whole design process: research, requirements, design, prototyping, development
            and evaluation.
          </SectionHead>
          <ul className="service-grid">
            {SERVICES.map((s, i) => (
              <li key={s.title} className="service-card">
                <div className="service-top">
                  <span className="service-icon" aria-hidden="true"><s.icon size={22} /></span>
                  <span className="service-n" aria-hidden="true">0{i + 1}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band navy on-dark">
        <div className="s-wrap feature-grid">
          <div className="feature-copy">
            <Eyebrow light>Featured project</Eyebrow>
            <h2 className="display-md">Cold Storage: shared cold rooms farmers can plan from a phone.</h2>
            <p className="s-lede">
              A cold-storage management system that shows farmers what a facility accepts, how many crates are free and
              what storage will cost before they travel, then guides them through inspection, booking and collection.
            </p>
            <div className="btn-row">
              <Link to="/app" className="sbtn sbtn-primary">
                Open the system <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/site/projects/cold-storage/2" className="sbtn sbtn-ghost-light">
                Read the case study
              </Link>
            </div>
            <DocButtons light />
            <div>
            </div>
          </div>
          <StageList light />
        </div>
      </section>

      <section className="band mist">
        <div className="s-wrap">
          <SectionHead
            eyebrow="Our developers"
            title="The people behind the work."
            action={
              <Link to="/site/team" className="text-link">
                All profiles <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
          <TeamGrid />
        </div>
      </section>

      <section className="band navy stripes on-dark">
        <div className="s-wrap cta-grid">
          <div>
            <Eyebrow light>Talk to us</Eyebrow>
            <h2 className="display-md">Have a system your users struggle with?</h2>
            <p className="s-lede">
              Tell us who uses it and where it goes wrong. We will listen first, then show you what a better design could
              look like.
            </p>
            <div className="btn-row">
              <Link to="/site/contact" className="sbtn sbtn-primary">
                Contact our team <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a href={`mailto:${COMPANY.email}`} className="sbtn sbtn-ghost-light">
                {COMPANY.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* =================================================================== Projects */
function DocCard({ doc, onView }) {
  return (
    <li className="doc-card">
      <div className={`doc-thumb ${doc.type}`} aria-hidden="true">
        <span>{doc.type === 'pptx' ? 'P' : 'W'}</span>
        <em>.{doc.type}</em>
      </div>
      <div className="doc-info">
        <p className="doc-meta">{doc.meta}</p>
        <h3>{doc.title}</h3>
        <p>{doc.blurb}</p>
        <div className="doc-actions">
          <button type="button" className="sbtn sbtn-primary sbtn-sm" onClick={() => onView(doc)}>
            <Eye size={16} aria-hidden="true" /> View {doc.type === 'pptx' ? 'presentation' : 'report'}
          </button>
          <a className="sbtn sbtn-outline sbtn-sm" href={doc.file} download={doc.download}>
            <Download size={16} aria-hidden="true" /> Download
            <span className="sr-only"> {doc.title}</span>
          </a>
        </div>
      </div>
    </li>
  );
}

export function SiteProjects() {
  useSiteTitle('Projects');
  const { hash } = useLocation();
  const { openDoc } = useDocs();

  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
  }, [hash]);

  return (
    <>
      <PageHero eyebrow="Projects" title="Our work.">
        <p>
          Every project we take on follows the same path: understand the people, define the requirements, explore
          alternatives, prototype, and evaluate until it works for them.
        </p>
      </PageHero>

      <section className="band" id="cold-storage">
        <div className="s-wrap project-grid">
          <div>
            <Eyebrow>Featured project · Agriculture</Eyebrow>
            <h2 className="display-md">Cold Storage Management System</h2>
            <p className="s-lede">{GROUP.problem.split('. ')[0]}.</p>
            <p className="s-text">
              Our guided workflow takes produce owners from requirements and produce details through inspection, storage
              and charges to a confirmed booking, keeps drafts safe when the connection drops, and gives facility staff one
              shared record of intake, capacity and collection.
            </p>
            <ul className="tag-list" aria-label="Project tags">
              {['User research', 'Task analysis', 'Interaction design', 'React', 'Accessibility'].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="btn-row">
              <Link to="/app" className="sbtn sbtn-primary">
                Open the system <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/site/projects/cold-storage/2" className="sbtn sbtn-outline">
                Read the case study
              </Link>
            </div>
            <DocButtons />
            <h3 className="mini-h">Project team</h3>
            <ul className="person-list">
              {TEAM.map((m) => (
                <li key={m.id}><PersonLink id={m.id}>{m.role}</PersonLink></li>
              ))}
            </ul>
          </div>
          <figure className="framed-shot">
            <img src="./preview-request.png" alt="The Cold Storage Management System: the produce details step of a storage request." width="1440" height="900" />
          </figure>
        </div>
      </section>

      <section className="band mist" id="all">
        <div className="s-wrap">
          <SectionHead eyebrow="More of our work" title="Other projects.">
            Every project started with research into the people who use it and was evaluated against design principles.
          </SectionHead>
          <ul className="proj-grid">
            {PROJECTS.filter((p) => p.slug !== 'cold-storage').map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </ul>
        </div>
      </section>

      <section className="band" id="documents">
        <div className="s-wrap">
          <SectionHead eyebrow="Cold Storage project documents" title="Presentation and report.">
            Open any document right here on the page. Use the arrows to move between slides or pages, and download a copy
            at any time.
          </SectionHead>
          <ul className="doc-grid">
            {DOCS.map((d) => (
              <DocCard key={d.id} doc={d} onView={(doc) => openDoc(doc.id)} />
            ))}
          </ul>
        </div>
      </section>

      <section className="band mist">
        <div className="s-wrap">
          <SectionHead eyebrow="Case study" title="How we designed the Cold Storage system.">
            Parts 2 to 6 of the project, from user research to a final prototype shaped by continuous evaluation.
          </SectionHead>
          <StageList />
        </div>
      </section>

      <section className="band navy on-dark">
        <div className="s-wrap try-grid">
          <div>
            <Eyebrow light>Try it yourself</Eyebrow>
            <h2 className="display-md">Book cold storage as a farmer, or inspect and allocate produce as staff.</h2>
            <p className="s-lede">Use these details to explore the full system.</p>
            <Link to="/app" className="sbtn sbtn-primary">
              Open the Cold Storage system <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <Credentials light />
        </div>
      </section>
    </>
  );
}

export function SiteProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  useSiteTitle(p ? p.title : 'Projects');
  if (!p) return <Navigate to="/site/projects" replace />;
  if (p.slug === 'cold-storage') return <Navigate to={p.to} replace />;
  const Icon = PROJECT_ICONS[p.icon];
  const others = PROJECTS.filter((o) => o.slug !== p.slug);

  return (
    <>
      <PageHero
        eyebrow={`${p.sector} · ${p.status}`}
        title={p.title}
        crumbs={[{ to: '/site/projects', label: 'Projects' }, { label: p.name }]}
      >
        <p>{p.tagline}</p>
      </PageHero>

      <section className="band">
        <div className="s-wrap profile-grid">
          <div className="doc-body flush">
            <div className="proj-intro">
              <span className="proj-icon" aria-hidden="true"><Icon size={28} /></span>
              <p className="s-lede">{p.summary}</p>
            </div>

            <h2>The problem</h2>
            <ul className="dash-list column">
              {p.problem.map((x) => <li key={x}>{x}</li>)}
            </ul>

            <h2>Who we designed for</h2>
            <ul className="user-list">
              {p.users.map(([who, what]) => (
                <li key={who}><strong>{who}.</strong> {what}</li>
              ))}
            </ul>

            <h2>How we worked</h2>
            <ol className="step-list">
              {p.approach.map(([stage, text], i) => (
                <li key={stage}>
                  <span className="step-n" aria-hidden="true">0{i + 1}</span>
                  <span><strong>{stage}.</strong> {text}</span>
                </li>
              ))}
            </ol>

            <h2>What we built</h2>
            <ul className="feature-list">
              {p.features.map(([t, d]) => (
                <li key={t}>
                  <CheckCircle2 size={20} className="red" aria-hidden="true" />
                  <div><h3>{t}</h3><p>{d}</p></div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="profile-aside" aria-label={`${p.name}: project facts`}>
            <h2>Client</h2>
            <p className="aside-role">{p.client}</p>
            <h2>Year and length</h2>
            <p className="aside-role">{p.year} · {p.duration}</p>
            <h2>Status</h2>
            <p className="aside-role">{p.status}</p>
            <h2>Project team</h2>
            <ul className="person-list tight">
              {p.team.map(([id, role]) => (
                <li key={id}><PersonLink id={id}>{role}</PersonLink></li>
              ))}
            </ul>
            <h2>Methods and tools</h2>
            <ul className="tag-list">
              {p.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </aside>
        </div>
      </section>

      <section className="band navy on-dark">
        <div className="s-wrap">
          <SectionHead light eyebrow="Results" title="What changed." />
          <dl className="stat-grid">
            {p.outcomes.map(([v, l]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band mist">
        <div className="s-wrap">
          <SectionHead
            eyebrow="Keep exploring"
            title="More projects."
            action={
              <Link to="/site/projects" className="text-link">
                All projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          />
          <ul className="proj-grid">
            {others.map((o) => <ProjectCard key={o.slug} p={o} />)}
          </ul>
        </div>
      </section>
    </>
  );
}

export function SiteStage() {
  const { n } = useParams();
  const idx = PARTS.findIndex((p) => String(p.n) === n);
  const part = PARTS[idx];
  useSiteTitle(part ? `${part.title} · Cold Storage` : 'Projects');
  if (!part) return <Navigate to="/site/projects" replace />;
  const prev = PARTS[idx - 1];
  const next = PARTS[idx + 1];
  const { Content } = part;

  return (
    <>
      <PageHero
        eyebrow={`Cold Storage · Part ${part.n} of 6`}
        title={part.title}
        crumbs={[{ to: '/site/projects', label: 'Projects' }, { to: '/site/projects', label: 'Cold Storage' }, { label: `Part ${part.n}` }]}
      >
        <p>{part.summary}</p>
      </PageHero>
      <div className="stage-docs">
        <div className="s-wrap stage-docs-inner">
          <span>Project documents</span>
          <DocButtons />
        </div>
      </div>
      <div className="stage-tabs-bar">
        <nav className="s-wrap stage-tabs" aria-label="Case study stages">
          {PARTS.map((p) => (
            <NavLink key={p.n} to={`/site/projects/cold-storage/${p.n}`} className="stage-tab">
              <span aria-hidden="true">0{p.n}</span> {p.short}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="s-wrap">
        <article className="doc-body">
          <Content />
          <nav className="pager" aria-label="Previous and next stage">
            {prev ? (
              <Link to={`/site/projects/cold-storage/${prev.n}`}>
                <span>Previous</span>
                {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/site/projects/cold-storage/${next.n}`} className="next">
                <span>Next</span>
                {next.title}
              </Link>
            ) : (
              <Link to="/site/projects#documents" className="next">
                <span>Next</span>
                Presentation and report
              </Link>
            )}
          </nav>
        </article>
      </div>
    </>
  );
}

/* =================================================================== Team */
export function SiteTeam() {
  useSiteTitle('Team');
  return (
    <>
      <PageHero eyebrow="Our people" title="The team.">
        <p>
          {TEAM.length} developers covering research, design, engineering and quality. Our CEO leads the company, and each
          department head reports to the CEO. Select anyone to see their profile.
        </p>
      </PageHero>
      <section className="band">
        <div className="s-wrap">
          <SectionHead eyebrow="Company structure" title="How the company is organised." />
          <div className="org">
            <div className="org-top">
              <OrgCard m={LEADER} lead />
            </div>
            <ul className="org-row">
              {reportsOf(LEADER.id).map((m) => (
                <li key={m.id}><OrgCard m={m} /></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="band mist">
        <div className="s-wrap">
          <SectionHead eyebrow="Profiles" title="Meet the team." />
          <TeamGrid />
        </div>
      </section>
    </>
  );
}

function OrgCard({ m, lead }) {
  return (
    <Link to={`/site/team/${m.id}`} className={`org-card${lead ? ' lead' : ''}`}>
      <span className="avatar" aria-hidden="true">{m.initials}</span>
      <span className="org-text">
        <span className="org-pos">{m.position}</span>
        <span className="org-name">{m.name}</span>
        <span className="org-dept">{m.department}</span>
      </span>
    </Link>
  );
}

export function SiteProfile() {
  const { id } = useParams();
  const m = TEAM.find((t) => t.id === id);
  useSiteTitle(m ? m.name : 'Team');
  if (!m) return <Navigate to="/site/team" replace />;
  const others = TEAM.filter((t) => t.id !== m.id);
  const manager = m.reportsTo && memberById(m.reportsTo);
  const reports = reportsOf(m.id);
  const projects = PROJECTS.filter((p) => p.slug === 'cold-storage' || p.team?.some(([id]) => id === m.id));

  return (
    <>
      <section className="page-hero on-dark">
        <div className="s-wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link to="/site/team">Team</Link><span aria-hidden="true">/</span></li>
              <li><span aria-current="page">{m.name}</span></li>
            </ol>
          </nav>
          <div className="profile-head">
            <span className="avatar xl" aria-hidden="true">{m.initials}</span>
            <div>
              <Eyebrow light>{m.department}</Eyebrow>
              <h1 className="display-lg">{m.name}</h1>
              <p className="page-hero-lede">{m.position} · {m.role}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="s-wrap profile-grid">
          <div className="doc-body flush">
            <h2>About</h2>
            {m.bio.map((b) => (
              <p key={b.slice(0, 24)}>{b}</p>
            ))}
            <h2>Contributions to the Cold Storage system</h2>
            <ul className="dash-list column">
              {m.contributions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <aside className="profile-aside" aria-label={`${m.name}: contact and skills`}>
            <h2>Find me online</h2>
            <SocialLinks
              person={m.name}
              links={{ ...m.social, portfolio: m.social.portfolio === `/site/team/${m.id}` ? '' : m.social.portfolio }}
              labels
            />
            <h2>Registration number</h2>
            <p className="aside-role">{m.reg}</p>
            <h2>Position</h2>
            <p className="aside-role">{m.position}</p>
            <p className="aside-text">{m.role}</p>
            {manager && (
              <>
                <h2>Reports to</h2>
                <PersonLink id={manager.id}>{manager.position}</PersonLink>
              </>
            )}
            {reports.length > 0 && (
              <>
                <h2>Leads</h2>
                <ul className="person-list tight">
                  {reports.map((r) => (
                    <li key={r.id}><PersonLink id={r.id}>{r.position}</PersonLink></li>
                  ))}
                </ul>
              </>
            )}
            <h2>Projects</h2>
            <ul className="plain-links">
              {projects.map((p) => (
                <li key={p.slug}><Link to={projectHref(p)}>{p.title}</Link></li>
              ))}
            </ul>
            <h2>Skills</h2>
            <ul className="tag-list">
              {m.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h2>Work with us</h2>
            <p className="aside-text">Have a project in mind? Send the team a message.</p>
            <Link to="/site/contact" className="sbtn sbtn-primary sbtn-sm sbtn-block">
              Contact us <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
      <section className="band mist">
        <div className="s-wrap">
          <SectionHead eyebrow="The rest of the team" title="Other team members." />
          <ul className="team-grid three">
            {others.map((o) => (
              <li key={o.id}>
                <Link to={`/site/team/${o.id}`} className="member-card">
                  <span className="avatar" aria-hidden="true">{o.initials}</span>
                  <span className="member-pos">{o.position}</span>
                  <span className="member-name">{o.name}</span>
                  <span className="member-role">{o.role}</span>
                  <span className="member-more">View profile <ArrowRight size={15} aria-hidden="true" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

/* =================================================================== Contact */
const TOPICS = ['A new project', 'The Cold Storage system', 'Our project documents', 'Something else'];

export function SiteContact() {
  useSiteTitle('Contact');
  const uid = useId();
  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fid = (k) => `${uid}-${k}`;

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter an email address like name@example.com.';
    if (form.message.trim().length < 10) errs.message = 'Tell us a little more (at least 10 characters).';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(fid(first))?.focus();
      return;
    }
    setSent(true);
  };

  const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(`${form.topic} - ${form.name}`)}&body=${encodeURIComponent(
    `${form.message}\n\n${form.name}\n${form.email}`
  )}`;

  const field = (k, label, input) => (
    <div className={`field${errors[k] ? ' has-error' : ''}`}>
      <label htmlFor={fid(k)}>{label}</label>
      {input}
      {errors[k] && (
        <p className="field-error" id={`${fid(k)}-err`}>
          {errors[k]}
        </p>
      )}
    </div>
  );
  const aria = (k) => ({ id: fid(k), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${fid(k)}-err` : undefined });

  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk.">
        <p>Questions about our work, the Cold Storage system or a project of your own? Send us a message, or contact one of our developers.</p>
      </PageHero>
      <section className="band">
        <div className="s-wrap contact-grid">
          <div className="contact-form-wrap">
            {sent ? (
              <div className="sent" role="status">
                <CheckCircle2 size={28} className="red" aria-hidden="true" />
                <h2>Thank you, {form.name.split(' ')[0]}.</h2>
                <p>
                  Your message is ready to go. Press the button below to send it from your email app, or write to us
                  directly at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. We reply within two working days.
                </p>
                <div className="btn-row">
                  <a className="sbtn sbtn-primary" href={mailto}>
                    <Mail size={17} aria-hidden="true" /> Send with my email app
                  </a>
                  <button type="button" className="sbtn sbtn-outline" onClick={() => setSent(false)}>
                    Edit message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="form-h">Send us a message</h2>
                <p className="muted-s">All fields are required.</p>
                {Object.keys(errors).length > 0 && (
                  <div className="form-alert" role="alert">
                    Please fix {Object.keys(errors).length === 1 ? 'the highlighted field' : `${Object.keys(errors).length} highlighted fields`}.
                  </div>
                )}
                <div className="field-row">
                  {field('name', 'Your name', <input type="text" autoComplete="name" value={form.name} onChange={set('name')} {...aria('name')} />)}
                  {field('email', 'Email address', <input type="email" autoComplete="email" value={form.email} onChange={set('email')} {...aria('email')} />)}
                </div>
                {field(
                  'topic',
                  'What is it about?',
                  <select value={form.topic} onChange={set('topic')} id={fid('topic')}>
                    {TOPICS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                )}
                {field('message', 'Message', <textarea rows={6} value={form.message} onChange={set('message')} {...aria('message')} />)}
                <button type="submit" className="sbtn sbtn-primary">
                  Send message <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          <aside className="contact-aside" aria-label="Contact details">
            <ul className="c-list">
              <li>
                <span className="ci" aria-hidden="true"><Mail size={18} /></span>
                <div><h2>Email</h2><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></div>
              </li>
              <li>
                <span className="ci" aria-hidden="true"><MapPin size={18} /></span>
                <div><h2>Find us</h2><p>{COMPANY.address}</p></div>
              </li>
              <li>
                <span className="ci" aria-hidden="true"><Clock size={18} /></span>
                <div><h2>Hours</h2><p>{COMPANY.hours}</p></div>
              </li>
            </ul>
            <div className="online">
              <h2>Find us online</h2>
              <ul className="plain-links">
                {COMPANY.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href}>{s.label} <ArrowUpRight size={14} aria-hidden="true" /></a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="aside-cta on-dark">
              <h2>Looking for the Cold Storage system?</h2>
              <p>Sign in with a test account to try it.</p>
              <Link to="/app" className="sbtn sbtn-primary sbtn-sm">
                Open the Cold Storage system <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
      <section className="band mist">
        <div className="s-wrap">
          <SectionHead
            eyebrow="Our developers"
            title="Contact a developer."
            action={
              <Link to="/site/team" className="text-link">
                Team structure <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          >
            Open a profile to see each developer's role, contributions and links.
          </SectionHead>
          <TeamGrid />
        </div>
      </section>
    </>
  );
}

/* Old routes from the previous version of the site. */
export function LegacyPart() {
  const { n } = useParams();
  return <Navigate to={`/site/projects/cold-storage/${Math.min(Number(n) || 1, PARTS.length)}`} replace />;
}
