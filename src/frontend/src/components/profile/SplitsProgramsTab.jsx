import { Link } from 'react-router-dom';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SPLIT_DAYS = [
  { t: 'Push A', c: '#FF4A11' },
  { t: 'Pull A', c: '#3B6FE0' },
  { t: 'Legs A', c: '#1E9E6A' },
  { t: 'Push B', c: '#FF4A11' },
  { t: 'Pull B', c: '#3B6FE0' },
  { t: 'Upper', c: '#D89B0B' },
  { t: 'Rest', c: 'var(--muted)', rest: true },
];

export default function SplitsProgramsTab({
  hidden,
  programs,
  onOpenProgramModal,
  onDeleteProgram,
}) {
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <div
      className={`tab-view ${hidden ? '' : 'active'}`}
      id="tabSplits"
      role="tabpanel"
      aria-labelledby="tabBtnSplits"
      hidden={hidden}
    >
      <div className="day-sep">Current Training Split</div>

      <div className="panel-flat split-summary-panel">
        <div className="split-head-row">
          <div>
            <div className="r-h">Weekly Routine Architecture</div>
            <div className="split-title">Push · Pull · Legs · Upper Hypertrophy</div>
          </div>
          <button
            type="button"
            className="btn-primary sm-btn"
            id="createProgramBtn"
            onClick={onOpenProgramModal}
          >
            + New Program
          </button>
        </div>
        <p className="split-sub">
          6 active training days / week · Rest and light mobility on Sunday · Programmed
          for continuous progressive overload.
        </p>
        <div className="split-week-grid" id="splitWeekGrid">
          {SPLIT_DAYS.map((item, i) => (
            <div
              key={DAYS[i]}
              className={`sp-day ${item.rest ? 'rest' : ''} ${
                i === todayIdx ? 'today' : ''
              }`}
            >
              <span className="d">{DAYS[i]}</span>
              <span className="t" style={{ '--sc': item.c }}>
                {item.t}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="day-sep">User Created Programs</div>
      <div className="programs-list" id="programsList">
        {!programs.length ? (
          <div className="panel-flat">
            <p className="month-sub">
              No custom programs yet. Click &quot;+ New Program&quot; above to create your
              first routine.
            </p>
          </div>
        ) : (
          programs.map((prog) => {
            const exercises = Array.isArray(prog.exercises)
              ? prog.exercises
              : String(prog.exercises || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);

            return (
              <article
                key={prog.id}
                className="panel-flat program-card"
                data-prog-id={prog.id}
              >
                <div className="prog-top">
                  <div className="prog-title-row">
                    <span
                      className="prog-dot"
                      style={{ background: prog.color || '#FF4A11' }}
                    />
                    <h3 className="prog-title">{prog.title}</h3>
                    {!prog.isDefault && (
                      <button
                        type="button"
                        className="prog-del-btn"
                        title="Delete program"
                        onClick={() => onDeleteProgram(prog.id)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <div className="prog-meta">
                    <span className="prog-badge">
                      <b>✱</b> {prog.focus || 'Strength'}
                    </span>
                    <span className="prog-sched">{prog.schedule || 'Scheduled'}</span>
                  </div>
                </div>

                <div className="prog-exercises">
                  {exercises.map((ex, idx) => (
                    <span key={`${prog.id}-ex-${idx}`} className="prog-ex-pill">
                      {ex}
                    </span>
                  ))}
                </div>

                {prog.cue && (
                  <div className="prog-cue">
                    <b>Coach Note:</b> “{prog.cue}”
                  </div>
                )}

                <div className="prog-acts">
                  <Link to="/workout" className="btn-start-prog">
                    <span className="dc-plus">+</span>
                    <span>Start this routine</span>
                    <span className="arr">→</span>
                  </Link>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
