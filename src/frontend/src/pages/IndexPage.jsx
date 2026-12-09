import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFlashMessages } from '../hooks/useFlashMessages';
import AuthModal from '../components/index/AuthModal';
import CatalogWidget from '../components/index/CatalogWidget';
import CoachWidget from '../components/index/CoachWidget';
import CustomExerciseWidget from '../components/index/CustomExerciseWidget';
import EcgPulse from '../components/index/EcgPulse';
import HeatmapWidget from '../components/index/HeatmapWidget';
import HeroDemo from '../components/index/HeroDemo';
import '../styles/indexPage.css';

const FEATURES = [
  {
    titleLead: 'Logged in ',
    titleEm: 'seconds',
    desc: 'Name, sets, reps, weight, done. A form so fast you can log between sets without losing your pump.',
  },
  {
    titleLead: 'Coach-grade ',
    titleEm: 'weight calls',
    desc: 'Tell 1RM how the set felt; it tells you what to load next. Progress, hold, or deload — never guess at the rack again.',
  },
  {
    titleLead: 'A catalogue with ',
    titleEm: 'no gaps',
    desc: "1,240+ exercises with muscle groups and equipment baked in. And if something's missing — build it yourself.",
  },
  {
    titleLead: 'Progress you can ',
    titleEm: 'see',
    desc: 'Sixteen-week heatmaps, day streaks and week-over-week deltas. The trend is the motivation.',
  },
  {
    titleLead: 'Yours ',
    titleEm: 'alone',
    desc: "Your data lives in your browser. No account, no cloud, no tracking. Close the tab, it's still yours.",
  },
  {
    titleLead: 'Built for ',
    titleEm: 'focus',
    desc: 'No feed, no badges, no guilt notifications. Just a quiet ledger of every time you showed up.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is 1RM actually free?',
    a: "Yes. Completely — no trial, no paywall, no premium tier hiding your own data. It's a log, not a business model.",
  },
  {
    q: 'Why do you ask for my measurements?',
    a: "Height, weight, body fat (if you know it) and a few basics let the coach calibrate smarter starting weights and progression calls for your body. It's completely optional — skip it and fill it in later whenever you feel like it.",
  },
  {
    q: 'How do the smart weight recommendations work?',
    a: "1RM reads your recent sets — weight, reps, and how close you were to failure (reps in reserve). From that it makes one of three calls: add load, hold and chase an extra rep, or deload and rebuild. It's the same simple progression logic a good coach uses, applied automatically to your actual numbers.",
  },
  {
    q: "What's in the exercise catalogue?",
    a: 'More than 1,200 movements across push, pull, legs, core and cardio — each tagged with muscle groups, equipment and difficulty, and each carrying its own progression rules for the recommendation engine.',
  },
  {
    q: "Can I add exercises that aren't in the catalogue?",
    a: "Absolutely. Build custom exercises with a name, muscle group, equipment and how they're measured — reps, time or distance. They join your catalogue instantly and get the same history, charts and smart recommendations as built-in lifts.",
  },
  {
    q: 'Where is my data stored?',
    a: "In your browser's local storage. Nothing is uploaded anywhere, and we couldn't read it even if we wanted to. Clearing browser data clears the log, so treat it like a gym bag — keep it with you.",
  },
  {
    q: 'Does it work on my phone?',
    a: 'Fully responsive. Log a set from the rack with one thumb, review your week from the couch with both.',
  },
];

const LOVE_CARDS = [
  {
    quote:
      '"The weight suggestions are scarily good. It\'s like my old coach — minus the yelling, plus the patience."',
    who: 'Jonas B.',
    meta: 'powerlifter · logging 9 months',
  },
  {
    quote:
      '"I\'ve kept a 40-day streak because of that little heatmap. Numbers don\'t lie, and neither does the grid."',
    who: 'Priya S.',
    meta: 'runner · logging 1 year',
  },
  {
    quote:
      '"Made a custom \'farmer carry up the stairs\' exercise. 1RM didn\'t judge me. It just logged it."',
    who: 'Theo R.',
    meta: 'strongman hopeful · logging 4 months',
  },
];

export default function IndexPage() {
  useFlashMessages();

  const pageRef = useRef(null);
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 10
  );
  const [openFaq, setOpenFaq] = useState(null);
  const [modal, setModal] = useState({ open: false, view: 'signin' });

  const openDialog = useCallback((view = 'signin') => {
    setModal({ open: true, view });
  }, []);

  const closeDialog = useCallback(() => {
    setModal((m) => ({ ...m, open: false }));
  }, []);

  useEffect(() => {
    document.title = '1RM ✱ The Minimal Workout Log';

    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const root = pageRef.current;
    if (!root) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const revealEls = Array.from(root.querySelectorAll('.reveal'));
    const countEls = Array.from(root.querySelectorAll('[data-count]'));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((x) => {
          if (x.isIntersecting) {
            x.target.classList.add('in');
            io.unobserve(x.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));

    const rafIds = [];
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((x) => {
          if (!x.isIntersecting) return;
          cio.unobserve(x.target);
          const el = x.target;
          const target = parseFloat(el.dataset.count);
          const dec = parseInt(el.dataset.dec || '0', 10);
          const t0 = performance.now();
          const dur = 1400;

          const tick = (t) => {
            const p = Math.min(1, (t - t0) / dur);
            const e = 1 - Math.pow(1 - p, 3);
            const v = target * e;
            el.textContent =
              dec > 0 ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
            if (p < 1) {
              rafIds.push(requestAnimationFrame(tick));
            }
          };
          rafIds.push(requestAnimationFrame(tick));
        });
      },
      { threshold: 0.5 }
    );
    countEls.forEach((el) => cio.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      cio.disconnect();
      rafIds.forEach((id) => cancelAnimationFrame(id));
    };
  }, []);

  return (
    <div className="index-page" ref={pageRef}>
      <div className={`nav-bar ${scrolled ? 'scrolled' : ''}`} id="navBar">
        <div className="wrap nav">
          <a className="logo" href="#top">
            <span className="mark">✱</span>1RM
          </a>
          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#coach">Coach</a>
            <a href="#report">Report</a>
            <a href="#catalog">Catalog</a>
            <a href="#faq">FAQ</a>
            <button
              type="button"
              className="btn-primary nav-cta"
              id="authBtn"
              onClick={() => openDialog('signin')}
            >
              Sign in
            </button>
          </nav>
        </div>
      </div>

      <main id="top">
        <div className="wrap">
          <section className="hero">
            <div>
              <div className="eyebrow">The minimal workout log</div>
              <h1>
                Train hard.
                <br />
                <em>log everything.</em>
              </h1>
              <p className="hero-sub">
                1RM is a quiet place for loud progress. Ten seconds to log a session, zero noise in
                return — plus smart weight calls, a full catalogue, and a weekly report you&apos;ll
                actually want to read.
              </p>
              <div className="hero-ctas">
                <button
                  type="button"
                  className="btn-primary"
                  id="heroCta"
                  onClick={() => openDialog('signup')}
                >
                  Sign in — it&apos;s free <span className="arr">→</span>
                </button>
                <a className="btn-quiet" href="#coach">
                  Meet the coach ↓
                </a>
              </div>
            </div>

            <HeroDemo />
          </section>
        </div>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            <span>
              consistency beats intensity<b>✱</b>no skipped mondays<b>✱</b>progressive overload
              <b>✱</b>trust the process<b>✱</b>show up anyway<b>✱</b>
            </span>
            <span>
              consistency beats intensity<b>✱</b>no skipped mondays<b>✱</b>progressive overload
              <b>✱</b>trust the process<b>✱</b>show up anyway<b>✱</b>
            </span>
          </div>
        </div>

        <div className="wrap">
          <section className="stats reveal">
            <div className="stat">
              <div className="num">
                <span data-count="128400">0</span>
                <span className="sfx">+</span>
              </div>
              <div className="lbl">sets logged</div>
            </div>
            <div className="stat">
              <div className="num">
                <span data-count="6.2" data-dec="1">
                  0
                </span>
                <span className="sfx">M kg</span>
              </div>
              <div className="lbl">lifted this year</div>
            </div>
            <div className="stat">
              <div className="num">
                <span data-count="1240">0</span>
                <span className="sfx">+</span>
              </div>
              <div className="lbl">exercises indexed</div>
            </div>
            <div className="stat">
              <div className="num">
                <span data-count="4300">0</span>
                <span className="sfx">+</span>
              </div>
              <div className="lbl">lifters logging weekly</div>
            </div>
          </section>
        </div>

        <EcgPulse />

        <div className="wrap">
          <section className="section" id="features">
            <div className="sec-head reveal">
              <div className="eyebrow">Why 1RM</div>
              <h2>
                Everything you need.
                <br />
                <em>nothing you don&apos;t.</em>
              </h2>
              <p>
                Most fitness apps want your attention. 1RM just wants your numbers — then quietly
                hands you back better ones.
              </p>
            </div>
            <div className="features">
              {FEATURES.map((f) => (
                <div key={f.titleEm} className="feat reveal">
                  <span className="fx">✱</span>
                  <h3>
                    {f.titleLead}
                    <em>{f.titleEm}</em>
                  </h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ paddingBottom: '40px' }}>
            <div className="banner reveal">
              <img
                src="https://image.qwenlm.ai/public_source/8293be0c-4a96-47cb-a823-cd6c43511e6e/1f14c468b-5122-49e4-b9fe-bd5b7d51fd6e.png"
                alt="A quiet gym at golden hour, a single loaded barbell resting on a squat rack with light streaming through a high window"
                loading="lazy"
              />
              <div className="banner-content">
                <div className="banner-eyebrow">The philosophy</div>
                <h2>
                  Loud effort.
                  <br />
                  <em>quiet app.</em>
                </h2>
                <p>
                  The work happens on the floor — chalk, iron, breath. 1RM just makes sure none of
                  it gets forgotten.
                </p>
              </div>
            </div>
          </section>

          <CoachWidget />

          <HeatmapWidget />

          <CatalogWidget />

          <CustomExerciseWidget />

          <section className="section" id="versus" style={{ paddingTop: '20px' }}>
            <div className="sec-head reveal">
              <div className="eyebrow">The difference</div>
              <h2>
                Most apps want <em>your attention.</em>
              </h2>
              <p>
                We looked at everything a fitness app could be, and removed almost all of it.
                Here&apos;s what remains when you design for the workout instead of the screen
                time.
              </p>
            </div>
            <div className="versus">
              <div className="vs-col vs-them reveal">
                <div className="vs-head">typical fitness apps</div>
                <div className="vs-row">
                  <span className="vs-k">signup</span>
                  <span className="vs-v">Email, password, paywall</span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">log a set</span>
                  <span className="vs-v">Six taps through menus</span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">your data</span>
                  <span className="vs-v">Their cloud, their rules</span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">motivation</span>
                  <span className="vs-v">Guilt notifications</span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">price</span>
                  <span className="vs-v">$9.99 a month</span>
                </div>
              </div>
              <div className="vs-col vs-us reveal">
                <div className="vs-head">✱ 1RM</div>
                <div className="vs-row">
                  <span className="vs-k">signup</span>
                  <span className="vs-v">Open the page. Start.</span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">log a set</span>
                  <span className="vs-v">
                    Ten seconds, <em>flat</em>
                  </span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">your data</span>
                  <span className="vs-v">
                    Your browser, <em>yours</em>
                  </span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">motivation</span>
                  <span className="vs-v">
                    A quiet streak <em>✱</em>
                  </span>
                </div>
                <div className="vs-row">
                  <span className="vs-k">price</span>
                  <span className="vs-v">
                    <em>Free forever</em>
                  </span>
                </div>
              </div>
            </div>
          </section>

          <div className="bb-sec reveal" aria-hidden="true">
            <svg className="doodle bb" viewBox="0 0 680 96">
              <path pathLength="1" className="si solid" d="M40 48 C 220 45 460 45 640 48" />
              <g className="bb-l">
                <path className="si solid" d="M93 20 h16 v56 h-16 Z" />
                <path className="si solid" d="M113 28 h12 v40 h-12 Z" />
                <path className="si solid" d="M129 40 h6 v16 h-6 Z" />
              </g>
              <g className="bb-r">
                <path className="si solid" d="M571 20 h16 v56 h-16 Z" />
                <path className="si solid" d="M555 28 h12 v40 h-12 Z" />
                <path className="si solid" d="M545 40 h6 v16 h-6 Z" />
              </g>
              <path
                pathLength="1"
                className="sa"
                style={{ '--dd': '.8s' }}
                d="M340 30 c2 8 6 12 14 14 c-8 2 -12 6 -14 14 c-2 -8 -6 -12 -14 -14 c8 -2 12 -6 14 -14 Z"
              />
            </svg>
            <div className="bb-cap">add plate. repeat.</div>
          </div>

          <section className="section" id="method" style={{ paddingTop: '60px' }}>
            <div className="sec-head reveal">
              <div className="eyebrow">The method</div>
              <h2>
                Three steps.
                <br />
                <em>that&apos;s the whole system.</em>
              </h2>
            </div>
            <div className="method reveal">
              <div className="step">
                <div className="step-doodle" aria-hidden="true">
                  <svg className="doodle" viewBox="0 0 48 48" width="46">
                    <path pathLength="1" className="si" d="M12 42 V8 H30 V42" />
                    <circle pathLength="1" className="si" style={{ '--dd': '.3s' }} cx="26" cy="25" r="1.6" />
                    <path
                      pathLength="1"
                      className="sa"
                      style={{ '--dd': '.45s' }}
                      d="M46 25 H32 M32 25 l5 -4 M32 25 l5 4"
                    />
                  </svg>
                </div>
                <div className="no">01</div>
                <h3>Show up</h3>
                <p>
                  The hardest part is the door. 1RM doesn&apos;t fix that — it just makes everything
                  after it easier.
                </p>
              </div>
              <div className="step">
                <div className="step-doodle" aria-hidden="true">
                  <svg className="doodle" viewBox="0 0 48 48" width="46">
                    <path pathLength="1" className="si" d="M12 32 L30 14 l6 6 L18 38 Z" />
                    <path pathLength="1" className="si" style={{ '--dd': '.3s' }} d="M12 32 l-2 8 8 -2" />
                    <path pathLength="1" className="sa" style={{ '--dd': '.5s' }} d="M24 44 C 30 42 38 46 44 44" />
                  </svg>
                </div>
                <div className="no">02</div>
                <h3>Log it</h3>
                <p>
                  Ten seconds per exercise. Sets, reps, weight. The log remembers what your memory
                  won&apos;t.
                </p>
              </div>
              <div className="step">
                <div className="step-doodle" aria-hidden="true">
                  <svg className="doodle" viewBox="0 0 48 48" width="46">
                    <path pathLength="1" className="si" d="M6 40 H42" />
                    <path pathLength="1" className="si" style={{ '--dd': '.2s' }} d="M12 40 V30 M21 40 V22 M30 40 V12" />
                    <path
                      pathLength="1"
                      className="sa"
                      style={{ '--dd': '.45s' }}
                      d="M8 26 C 18 20 30 12 40 6 M40 6 l-8 1 M40 6 l-2 8"
                    />
                  </svg>
                </div>
                <div className="no">03</div>
                <h3>Compound</h3>
                <p>
                  Small numbers stacked daily become unrecognizable totals. Watch the chart do the
                  talking.
                </p>
              </div>
            </div>
          </section>

          <section className="section" id="floor" style={{ paddingTop: '30px' }}>
            <div className="sec-head reveal">
              <div className="eyebrow">From the floor</div>
              <h2>
                Where the numbers
                <br />
                <em>come from.</em>
              </h2>
              <p>
                No renders, no stock smiles. Just the places the logs get written — the rack, the
                bar, the track.
              </p>
            </div>
            <div className="strip">
              <figure className="reveal">
                <div className="img-box">
                  <span className="img-tag">
                    <b>✱</b> strength
                  </span>
                  <img
                    src="https://image.qwenlm.ai/public_source/8293be0c-4a96-47cb-a823-cd6c43511e6e/1028405d0-bf68-43c0-a483-67798be57277.png"
                    alt="Close-up of a chalked barbell sleeve loaded with iron plates"
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <span className="cap-no">01</span>
                  <span className="cap-tx">Chalk, knurl and a number worth beating.</span>
                </figcaption>
              </figure>
              <figure className="reveal">
                <div className="img-box">
                  <span className="img-tag">
                    <b>✱</b> show up
                  </span>
                  <img
                    src="https://image.qwenlm.ai/public_source/8293be0c-4a96-47cb-a823-cd6c43511e6e/177511d9a-6c6c-445f-979e-f97d29e5a74c.png"
                    alt="An athlete holding the bottom position of a back squat in a minimal concrete gym"
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <span className="cap-no">02</span>
                  <span className="cap-tx">The hardest set is the one through the door.</span>
                </figcaption>
              </figure>
              <figure className="reveal">
                <div className="img-box">
                  <span className="img-tag">
                    <b>✱</b> cardio
                  </span>
                  <img
                    src="https://image.qwenlm.ai/public_source/8293be0c-4a96-47cb-a823-cd6c43511e6e/1c5ff1b3e-9414-411b-9ebe-cd5f3713fe22.png"
                    alt="A lone runner on an empty athletics track at dawn, long shadow on the lanes"
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <span className="cap-no">03</span>
                  <span className="cap-tx">Miles count. So do the easy ones.</span>
                </figcaption>
              </figure>
            </div>
          </section>
        </div>

        <section className="section" id="love" style={{ paddingTop: '30px' }}>
          <svg
            className="spark"
            style={{ top: '70px', left: '4%' }}
            width="26"
            height="26"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              d="M12 2 C 13 8 16 11 22 12 C 16 13 13 16 12 22 C 11 16 8 13 2 12 C 8 11 11 8 12 2 Z"
            />
          </svg>
          <svg
            className="spark"
            style={{ top: '150px', right: '5%', animationDelay: '1.1s' }}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              d="M12 2 C 13 8 16 11 22 12 C 16 13 13 16 12 22 C 11 16 8 13 2 12 C 8 11 11 8 12 2 Z"
            />
          </svg>
          <svg
            className="spark"
            style={{ bottom: '50px', left: '11%', animationDelay: '2s' }}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              d="M12 2 C 13 8 16 11 22 12 C 16 13 13 16 12 22 C 11 16 8 13 2 12 C 8 11 11 8 12 2 Z"
            />
          </svg>
          <div className="wrap">
            <div className="sec-head reveal">
              <div className="eyebrow">Wall of love</div>
              <h2>
                Lifters <em>talk.</em>
              </h2>
            </div>
            <div className="love-grid">
              {LOVE_CARDS.map((card) => (
                <div key={card.who} className="love-card reveal">
                  <span className="fx">✱</span>
                  <p className="lq">{card.quote}</p>
                  <div className="lwho">
                    <b>{card.who}</b>
                    {card.meta}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="wrap">
          <section className="section" id="faq" style={{ paddingTop: '20px' }}>
            <div className="sec-head reveal">
              <div className="eyebrow">FAQ</div>
              <h2>
                Fine print,
                <br />
                <em>in large print.</em>
              </h2>
            </div>
            <div className="faq-list reveal">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      {item.q}
                      <span className="faq-icon">+</span>
                    </button>
                    <div className="faq-a">
                      <div className="faq-a-inner">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="reveal" style={{ paddingBottom: '110px' }}>
            <div className="cta-block">
              <span className="cta-star s1">✱</span>
              <span className="cta-star s2">✱</span>
              <div className="eyebrow">Free forever · No paywall</div>
              <h2>
                Start <em>today.</em>
              </h2>
              <p>
                Your first set is ten seconds away — and the coach already has a suggestion for the
                next one.
              </p>
              <div className="cta-btn-wrap">
                <Link className="btn-accent" to="/home">
                  Open the log <span className="arr">→</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer>
        <div className="wrap">
          <div>
            <b>✱</b> 1RM © 2026 — made for the ones who show up.
          </div>
          <div className="foot-links">
            <a href="#features">Features</a>
            <a href="#coach">Coach</a>
            <a href="#report">Report</a>
            <a href="#catalog">Catalog</a>
            <a href="#faq">FAQ</a>
            <Link to="/home">The log</Link>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={modal.open}
        view={modal.view}
        onViewChange={(view) => setModal((m) => ({ ...m, view }))}
        onClose={closeDialog}
      />
    </div>
  );
}
