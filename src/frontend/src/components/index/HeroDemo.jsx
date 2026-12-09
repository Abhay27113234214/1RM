import { useEffect, useMemo, useRef, useState } from 'react';

const DEMO_ITEMS = [
  { name: 'Bench Press', meta: '5 × 5 · 82.5 kg', c: '#FF4A11' },
  { name: 'Back Squat', meta: '4 × 6 · 120 kg', c: '#1E9E6A' },
  { name: 'Weighted Pull-ups', meta: '4 × 6 · +20 kg', c: '#3B6FE0' },
  { name: 'Plank', meta: '3 × 60s', c: '#D89B0B' },
  { name: '5K Run', meta: '26:12 · easy', c: '#D6486F' },
];

export default function HeroDemo() {
  const [typedText, setTypedText] = useState('');
  const [rows, setRows] = useState([]);
  const [streak, setStreak] = useState(6);
  const [rowStep, setRowStep] = useState(53);

  const pausedRef = useRef(false);
  const uidRef = useRef(0);
  const firstRowRef = useRef(null);

  const demoDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  useEffect(() => {
    if (firstRowRef.current) {
      const h = firstRowRef.current.offsetHeight;
      if (h > 0 && h + 8 !== rowStep) {
        setRowStep(h + 8);
      }
    }
  }, [rows, rowStep]);

  useEffect(() => {
    let cancelled = false;
    const timeouts = new Set();

    const sleep = (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(() => {
          timeouts.delete(id);
          resolve();
        }, ms);
        timeouts.add(id);
      });

    const waitGo = async () => {
      while (!cancelled && pausedRef.current) {
        await sleep(150);
      }
    };

    const addDemoRow = (item) => {
      const uid = ++uidRef.current;
      setRows((prev) => {
        const next = [
          { uid, ...item, entering: true, leaving: false },
          ...prev,
        ];
        if (next.length > 3) {
          next[3] = { ...next[3], leaving: true };
        }
        return next.slice(0, 4);
      });

      setStreak((s) => s + 1);

      requestAnimationFrame(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          if (cancelled) return;
          setRows((prev) =>
            prev.map((r) => (r.uid === uid ? { ...r, entering: false } : r))
          );
        });
      });

      const cleanId = setTimeout(() => {
        timeouts.delete(cleanId);
        if (!cancelled) {
          setRows((prev) => prev.filter((r) => !r.leaving));
        }
      }, 340);
      timeouts.add(cleanId);
    };

    async function runLoop() {
      await sleep(900);
      let idx = 0;

      while (!cancelled) {
        await waitGo();
        if (cancelled) break;

        const item = DEMO_ITEMS[idx % DEMO_ITEMS.length];
        idx += 1;
        setTypedText('');

        for (const ch of item.name) {
          await waitGo();
          if (cancelled) return;
          setTypedText((prev) => prev + ch);
          await sleep(36 + Math.random() * 44);
        }

        await sleep(420);
        if (cancelled) break;

        addDemoRow(item);
        setTypedText('');
        await sleep(1500);
      }
    }

    runLoop();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => clearTimeout(id));
      timeouts.clear();
    };
  }, []);

  return (
    <div className="hero-demo">
      <div className="hero-doodle doodle auto" aria-hidden="true" />
      <div className="float-chip fc1">
        <b>+2.5 kg</b> · next session
      </div>
      <div className="float-chip fc2">
        <b>✱</b> 6-day streak
      </div>
      <div className="float-chip fc3">
        PR · bench <b>85 kg</b>
      </div>
      <div
        className="offset-wrap"
        id="demoWrap"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
      >
        <div className="panel">
          <div className="demo-head">
            <span className="demo-title">
              Today ✱ <span id="demoDate">{demoDate}</span>
            </span>
            <span className="live">
              <span className="live-dot" />
              live
            </span>
          </div>
          <div className="demo-input">
            <span id="typeTarget">{typedText}</span>
            <span className="cursor" />
          </div>
          <div
            className="demo-list"
            id="demoList"
            style={{ height: `${3 * rowStep}px` }}
          >
            {rows.map((row, i) => {
              const offset = row.entering ? -rowStep : i * rowStep;
              const opacity = row.entering || row.leaving ? 0 : 1;
              return (
                <div
                  key={row.uid}
                  ref={i === 0 ? firstRowRef : null}
                  className="demo-row"
                  style={{
                    '--c': row.c,
                    transform: `translateY(${offset}px)`,
                    opacity,
                  }}
                >
                  <span className="nm">{row.name}</span>
                  <span className="mt">{row.meta}</span>
                </div>
              );
            })}
          </div>
          <div className="demo-foot">
            <span>
              streak · <b id="demoStreak">{streak}</b> days
            </span>
            <span>
              volume · <b>12,480</b> kg
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
