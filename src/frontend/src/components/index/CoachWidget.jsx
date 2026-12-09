import { useEffect, useRef, useState } from 'react';

const COACH_EXERCISES = [
  { name: 'Bench Press', last: '5 × 5 @ 82.5 kg', w: 82.5, inc: 2.5, hist: [77.5, 80, 80, 82.5] },
  { name: 'Back Squat', last: '4 × 6 @ 120 kg', w: 120, inc: 5, hist: [110, 112.5, 115, 120] },
  { name: 'Deadlift', last: '3 × 5 @ 150 kg', w: 150, inc: 5, hist: [140, 142.5, 147.5, 150] },
  { name: 'Overhead Press', last: '4 × 8 @ 47.5 kg', w: 47.5, inc: 2.5, hist: [42.5, 45, 45, 47.5] },
  { name: 'Barbell Row', last: '4 × 8 @ 70 kg', w: 70, inc: 2.5, hist: [65, 67.5, 70, 70] },
];

const RIR_LABELS = ['0', '1', '2', '3+'];

const roundHalf = (v) => Math.round(v * 2) / 2;
const trim = (v) => String(+v.toFixed(1));

function computeRecommendation(ex, rirVal) {
  if (rirVal === 0) {
    return {
      next: roundHalf(ex.w * 0.9),
      cls: 'out-down',
      badge: '−10% · rebuild week',
      lead: 'Deload.',
      body: 'You grinded to zero reserve. Drop the load, move clean, and come back stronger next block.',
    };
  }
  if (rirVal === 1) {
    return {
      next: ex.w,
      cls: 'out-hold',
      badge: 'same load · chase +1 rep',
      lead: 'Hold.',
      body: 'One rep in reserve means the weight is exactly right. Keep it, and add a rep next time.',
    };
  }
  return {
    next: ex.w + ex.inc,
    cls: 'out-up',
    badge: `+${ex.inc} kg · next session`,
    lead: 'Add load.',
    body: `You finished every rep with ${rirVal} in reserve. Add ${ex.inc} kg and keep the reps identical.`,
  };
}

export default function CoachWidget() {
  const [coachIdx, setCoachIdx] = useState(0);
  const [rirVal, setRirVal] = useState(2);
  const [swapCount, setSwapCount] = useState(0);

  const ex = COACH_EXERCISES[coachIdx];
  const rec = computeRecommendation(ex, rirVal);

  const [displayWeight, setDisplayWeight] = useState(() => trim(rec.next));
  const currentNumRef = useRef(rec.next);

  useEffect(() => {
    const from = currentNumRef.current;
    const to = rec.next;

    if (Math.abs(to - from) < 0.01) {
      currentNumRef.current = to;
      return;
    }

    let rafId = 0;
    const t0 = performance.now();
    const dur = 550;

    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const val = from + (to - from) * e;
      currentNumRef.current = val;
      setDisplayWeight(trim(val));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentNumRef.current = to;
        setDisplayWeight(trim(to));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [rec.next]);

  const trendValues = [...ex.hist, rec.next];
  const trendMax = Math.max(...trendValues);

  const handleSelectExercise = (idx) => {
    setCoachIdx(idx);
    setSwapCount((c) => c + 1);
  };

  const handleSelectRir = (val) => {
    setRirVal(val);
    setSwapCount((c) => c + 1);
  };

  return (
    <section className="spot reveal" id="coach">
      <div className="spot-copy">
        <div className="arm-doodle" aria-hidden="true">
          <svg className="doodle" viewBox="0 0 100 96" width="88">
            <path pathLength="1" className="si" d="M16 86 C 12 66 20 54 36 49" />
            <path
              pathLength="1"
              className="si"
              style={{ '--dd': '.2s' }}
              d="M36 49 C 28 32 40 16 58 18 C 74 20 82 34 76 46"
            />
            <path
              pathLength="1"
              className="si"
              style={{ '--dd': '.4s' }}
              d="M76 46 C 88 46 96 56 92 66 C 88 76 76 78 70 72"
            />
            <path
              pathLength="1"
              className="si"
              style={{ '--dd': '.6s' }}
              d="M70 72 C 64 80 52 82 44 76 C 36 82 24 88 16 86"
            />
            <path pathLength="1" className="sa" style={{ '--dd': '.85s' }} d="M54 10 l6 -8" />
            <path pathLength="1" className="sa" style={{ '--dd': '.95s' }} d="M68 14 l10 -5" />
          </svg>
        </div>
        <div className="eyebrow">Smart weights</div>
        <h2>
          Know exactly
          <br />
          <em>what to load.</em>
        </h2>
        <p>
          Every set you log teaches 1RM your strength curve. Before your next session it hands you
          a number — add weight, hold, or back off — based on reps in reserve, not vibes.
        </p>
        <ul className="tick-list">
          <li>Progression calls tuned to each lift, not generic percentages</li>
          <li>Reads how close you were to failure, set by set</li>
          <li>Works on catalogue exercises and your custom ones too</li>
        </ul>
      </div>

      <div className="offset-wrap">
        <div className="panel">
          <div className="demo-head">
            <span className="demo-title">Coach ✱ smart weights</span>
            <span className="live">
              <span className="live-dot" />
              auto
            </span>
          </div>

          <div className="chips coach-ex" id="coachChips">
            {COACH_EXERCISES.map((item, i) => (
              <button
                key={item.name}
                type="button"
                className={`chip ${coachIdx === i ? 'active' : ''}`}
                onClick={() => handleSelectExercise(i)}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="coach-last">
            Last session ·{' '}
            <b id="coachLast">
              {ex.name} · {ex.last}
            </b>
          </div>

          <div className="rir-row">
            <span className="rir-label">Reps in reserve</span>
            <div className="seg" id="rirBtns">
              {RIR_LABELS.map((lbl, i) => (
                <button
                  key={lbl}
                  type="button"
                  className={rirVal === i ? 'on' : ''}
                  onClick={() => handleSelectRir(i)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div
            key={swapCount}
            className={`coach-out ${rec.cls} ${swapCount > 0 ? 'swap' : ''}`}
            id="coachOut"
          >
            <div>
              <span className="coach-num" id="coachNum">
                {displayWeight}
              </span>
              <span className="coach-unit">kg</span>
            </div>
            <div>
              <span className="coach-badge" id="coachBadge">
                {rec.badge}
              </span>
              <p className="coach-note" id="coachNote">
                <strong>{rec.lead}</strong> {rec.body}
              </p>
            </div>
          </div>

          <div className="coach-trend-row">
            <span className="trend-lbl">last 4 sessions → next</span>
            <div className="coach-trend" id="coachTrend" key={`${coachIdx}-${rirVal}`}>
              {trendValues.map((v, i) => (
                <div
                  key={i}
                  className="tbar"
                  style={{
                    height: `${Math.max(6, Math.round((v / trendMax) * 38))}px`,
                    animationDelay: `${i * 60}ms`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
