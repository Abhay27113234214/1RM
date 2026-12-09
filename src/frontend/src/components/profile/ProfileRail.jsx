const GOALS = ['Build muscle', 'Get stronger', 'Lose fat', 'Just move'];
const EXPERIENCES = ['Beginner', 'Intermediate', 'Advanced'];
const TRAINING_DAYS = ['2-3', '4-5', '6-7'];
const SEX_OPTIONS = ['Woman', 'Man', 'Non-binary'];

const SETTING_ITEMS = [
  {
    key: 'kilograms',
    label: 'Kilograms',
    name: 'Units · kilograms',
    sub: 'Off switches everything to pounds',
    ariaLabel: 'Toggle units',
  },
  {
    key: 'restTimer',
    label: 'Rest timer',
    name: 'Rest timer',
    sub: 'Auto-starts after every logged set',
    ariaLabel: 'Toggle rest timer',
  },
  {
    key: 'soundEffects',
    label: 'Sound effects',
    name: 'Sound effects',
    sub: 'Quiet clicks for logs and PRs',
    ariaLabel: 'Toggle sounds',
  },
  {
    key: 'weeklyReport',
    label: 'Weekly report',
    name: 'Weekly report',
    sub: 'Your week, every Sunday evening',
    ariaLabel: 'Toggle weekly report',
  },
];

export default function ProfileRail({
  measurements,
  preferences,
  settings,
  onOpenMeasureModal,
  onPreferenceChange,
  onToggleSetting,
}) {
  return (
    <aside className="p-rail">
      {/* Body Measurements panel */}
      <div className="panel-flat reveal" id="measurementsPanel">
        <div className="r-h">Body measurements</div>
        <div className="ms-grid">
          <div className="ms">
            <div className="hv">
              <span id="msHeight">{measurements.height}</span>
              <span className="u">cm</span>
            </div>
            <div className="hl">height</div>
          </div>
          <div className="ms">
            <div className="hv">
              <span id="msWeight">{measurements.weight}</span>
              <span className="u">kg</span>
            </div>
            <div className="hl">weight</div>
          </div>
          <div className="ms">
            <div className="hv">
              <span id="msFat">{measurements.bodyFat}</span>
              <span className="u">%</span>
            </div>
            <div className="hl">body fat</div>
          </div>
          <div className="ms">
            <div className="hv">
              <span id="msAge">{measurements.age}</span>
              <span className="u">yrs</span>
            </div>
            <div className="hl">age</div>
          </div>
        </div>
        <div className="ms-foot">Updated 2 days ago · Dec 18</div>
        <button
          type="button"
          className="btn-quiet"
          id="editMeasureBtn"
          onClick={onOpenMeasureModal}
        >
          Update numbers
        </button>
      </div>

      {/* Goals & Preferences panel */}
      <div className="panel-flat reveal" id="goalsPanel">
        <div className="r-h">Goals &amp; preferences</div>

        <div className="gb">
          <div className="g-lbl">Main goal</div>
          <div className="chips" data-group="goal">
            {GOALS.map((g) => (
              <button
                key={g}
                type="button"
                className={`chip ${preferences.goal === g ? 'active' : ''}`}
                onClick={() => onPreferenceChange('goal', g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="gb">
          <div className="g-lbl">Experience</div>
          <div className="seg" data-group="exp">
            {EXPERIENCES.map((exp) => (
              <button
                key={exp}
                type="button"
                className={preferences.experience === exp ? 'on' : ''}
                onClick={() => onPreferenceChange('experience', exp)}
              >
                {exp}
              </button>
            ))}
          </div>
        </div>

        <div className="gb">
          <div className="g-lbl">Training days / week</div>
          <div className="seg" data-group="days">
            {TRAINING_DAYS.map((d) => (
              <button
                key={d}
                type="button"
                className={preferences.trainingDays === d ? 'on' : ''}
                onClick={() => onPreferenceChange('trainingDays', d)}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="gb">
          <div className="g-lbl">Sex</div>
          <div className="chips" data-group="sex">
            {SEX_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${preferences.sex === s ? 'active' : ''}`}
                onClick={() => onPreferenceChange('sex', s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Settings panel */}
      <div className="panel-flat reveal" id="settingsPanel">
        <div className="r-h">Settings</div>
        {SETTING_ITEMS.map((item) => {
          const isOn = Boolean(settings[item.key]);
          return (
            <div key={item.key} className="set-row">
              <div className="set-info">
                <div className="set-name">{item.name}</div>
                <div className="set-sub">{item.sub}</div>
              </div>
              <button
                type="button"
                className={`toggle ${isOn ? 'on' : ''}`}
                aria-label={item.ariaLabel}
                aria-pressed={isOn}
                onClick={() => onToggleSetting(item.key, item.label)}
              />
            </div>
          );
        })}
        <div className="set-note">
          ✱ Your data lives in this browser. Nothing leaves it.
        </div>
      </div>

      <div className="rail-foot reveal">
        ✱ 1RM © 2026 — made for the ones who <b>show up.</b>
      </div>
    </aside>
  );
}
