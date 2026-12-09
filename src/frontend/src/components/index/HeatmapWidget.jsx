import { useMemo } from 'react';

const HEAT_DAYS = 112;
const STREAK_TAIL = 6;

function buildHeatmapCells() {
  let hseed = 7;
  const hrnd = () => {
    hseed = (hseed * 1103515245 + 12345) % 2147483648;
    return hseed / 2147483648;
  };

  const result = [];
  for (let n = 0; n < HEAT_DAYS; n++) {
    const ago = HEAT_DAYS - 1 - n;
    const d = new Date();
    d.setDate(d.getDate() - ago);

    let level;
    if (ago < STREAK_TAIL) {
      level = 2 + (n % 2);
    } else {
      const prog = n / HEAT_DAYS;
      level =
        hrnd() < 0.24 + prog * 0.5
          ? Math.min(4, 1 + Math.floor(hrnd() * 3) + (hrnd() < 0.12 ? 1 : 0))
          : 0;
    }

    const dstr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    let tip;
    if (level === 0) {
      tip = `${dstr} · rest day`;
    } else {
      const sessions = level > 2 ? 3 : level;
      const vol = sessions * (18 + Math.floor(hrnd() * 26)) * 100;
      tip = `${dstr} · ${sessions} ${sessions > 1 ? 'sessions' : 'session'} · ${vol.toLocaleString('en-US')} kg`;
    }

    result.push({ key: n, level, tip });
  }
  return result;
}

export default function HeatmapWidget() {
  const cells = useMemo(() => buildHeatmapCells(), []);

  return (
    <section className="spot flip reveal" id="report">
      <div className="spot-copy">
        <div className="eyebrow">The weekly report</div>
        <h2>
          Your weeks,
          <br />
          <em>at a glance.</em>
        </h2>
        <p>
          Sixteen weeks of showing up, drawn as a heatmap. Darker means more work. Empty means rest
          — which is part of the plan too. Best weeks, longest streaks and total volume, all
          without opening a single menu.
        </p>
        <ul className="tick-list">
          <li>Sixteen weeks, one honest picture</li>
          <li>Rest days included — recovery is training too</li>
          <li>Hover any square to relive the session</li>
        </ul>
      </div>

      <div className="panel-flat">
        <div className="demo-head">
          <span className="demo-title">Consistency ✱ 16 weeks</span>
          <span className="live">
            <span className="live-dot" />
            updating
          </span>
        </div>

        <div className="heat-wrap">
          <div className="heat-note" aria-hidden="true" />
          <div className="heat" id="heat">
            {cells.map((cell) => (
              <div
                key={cell.key}
                className={`heat-cell l${cell.level}`}
                data-tip={cell.tip}
              />
            ))}
          </div>
        </div>

        <div className="heat-legend">
          less <span className="gap" />
          <i className="l0" />
          <i className="l1" />
          <i className="l2" />
          <i className="l3" />
          <i className="l4" />
          <span className="gap" /> more
        </div>

        <div className="heat-stats">
          <div className="hs">
            <div className="hv">21</div>
            <div className="hl">longest streak · days</div>
          </div>
          <div className="hs">
            <div className="hv">6</div>
            <div className="hl">best week · sessions</div>
          </div>
          <div className="hs">
            <div className="hv">48,920</div>
            <div className="hl">total volume · kg</div>
          </div>
        </div>
      </div>
    </section>
  );
}
