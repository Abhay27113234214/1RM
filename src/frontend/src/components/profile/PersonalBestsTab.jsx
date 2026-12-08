import { useToast } from '../../hooks/useToast';

const MAIN_PRS = [
  { name: 'Bench Press', value: '102.5', date: 'Dec 14' },
  { name: 'Back Squat', value: '155.0', date: 'Dec 18' },
  { name: 'Deadlift', value: '185.0', date: 'Dec 12' },
  { name: 'Overhead Press', value: '62.5', date: 'Nov 28' },
];

const SECONDARY_PRS = [
  { name: 'Weighted Pull-up', meta: 'Dec 16 · bodyweight + 32kg', value: '+32.0 kg' },
  { name: 'Weighted Dips', meta: 'Nov 15 · bodyweight + 40kg', value: '+40.0 kg' },
  { name: 'Barbell Pendlay Row', meta: 'Dec 04 · strict floor pull', value: '92.5 kg' },
  { name: 'Incline Dumbbell Press', meta: 'Dec 08 · 38kg dumbbells', value: '76.0 kg' },
  { name: 'Romanian Deadlift (RDL)', meta: 'Nov 22 · hamstring focus', value: '140.0 kg' },
];

export default function PersonalBestsTab({ hidden }) {
  const { showToast } = useToast();

  return (
    <div
      className={`tab-view ${hidden ? '' : 'active'}`}
      id="tabPrs"
      role="tabpanel"
      aria-labelledby="tabBtnPrs"
      hidden={hidden}
    >
      <div className="day-sep">All-Time Records &amp; Milestones</div>

      <div className="panel-flat pr-banner-panel">
        <span className="pr-star" aria-hidden="true">
          ✱
        </span>
        <div className="r-h">✱ Fresh Personal Bests</div>
        <div className="pr-club-badge">
          <div className="pr-club-title">The 500 kg Barbell Club</div>
          <div className="pr-club-sub">
            Combined 3-lift total: <b>442.5 kg</b> (88.5% to next 500kg elite plateau)
          </div>
        </div>

        <div className="pr-metrics-grid">
          {MAIN_PRS.map((pr) => (
            <div key={pr.name} className="pr-metric-card">
              <div className="pr-lift-name">{pr.name}</div>
              <div className="pr-lift-val">
                {pr.value} <span className="u">kg</span>
              </div>
              <div className="pr-lift-meta">
                <span className="pr-badge">PR</span> · {pr.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="day-sep">Calisthenics &amp; Secondary Movements</div>
      <div className="panel-flat">
        <div className="r-h">Weighted &amp; Accessory PRs</div>
        <div className="pr-rows">
          {SECONDARY_PRS.map((row) => (
            <div key={row.name} className="pr-row">
              <span className="w">{row.name}</span>
              <span className="l">{row.meta}</span>
              <span className="v">{row.value}</span>
            </div>
          ))}
        </div>
        <div className="pr-foot-actions">
          <button
            type="button"
            className="btn-quiet"
            id="prHistory"
            onClick={() =>
              showToast('Full PR history opens here ✱ wire up the page.')
            }
          >
            Full PR history ↓
          </button>
        </div>
      </div>
    </div>
  );
}
