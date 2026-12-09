import { useState } from 'react';

const CATALOG = [
  ['Bench Press', 'barbell', 'Push'],
  ['Overhead Press', 'barbell', 'Push'],
  ['Incline DB Press', 'dumbbell', 'Push'],
  ['Dips', 'bodyweight', 'Push'],
  ['Push-ups', 'bodyweight', 'Push'],
  ['Lateral Raise', 'dumbbell', 'Push'],
  ['Deadlift', 'barbell', 'Pull'],
  ['Pull-ups', 'bodyweight', 'Pull'],
  ['Barbell Row', 'barbell', 'Pull'],
  ['Face Pulls', 'cable', 'Pull'],
  ['Lat Pulldown', 'machine', 'Pull'],
  ['Bicep Curl', 'dumbbell', 'Pull'],
  ['Back Squat', 'barbell', 'Legs'],
  ['Front Squat', 'barbell', 'Legs'],
  ['Romanian Deadlift', 'barbell', 'Legs'],
  ['Walking Lunges', 'dumbbell', 'Legs'],
  ['Leg Press', 'machine', 'Legs'],
  ['Calf Raise', 'machine', 'Legs'],
  ['Plank', 'bodyweight', 'Core'],
  ['Hanging Leg Raise', 'bodyweight', 'Core'],
  ['Ab Wheel', 'wheel', 'Core'],
  ['Russian Twist', 'kettlebell', 'Core'],
  ['Cable Crunch', 'cable', 'Core'],
  ['Side Plank', 'bodyweight', 'Core'],
  ['5K Run', 'track', 'Cardio'],
  ['Rowing', 'erg', 'Cardio'],
  ['Cycling', 'bike', 'Cardio'],
  ['Jump Rope', 'rope', 'Cardio'],
  ['Incline Walk', 'treadmill', 'Cardio'],
  ['Swimming', 'pool', 'Cardio'],
];

const CAT_COLORS = {
  Push: '#FF4A11',
  Pull: '#3B6FE0',
  Legs: '#1E9E6A',
  Core: '#D89B0B',
  Cardio: '#D6486F',
};

const FILTERS = ['All', 'Push', 'Pull', 'Legs', 'Core', 'Cardio'];

export default function CatalogWidget() {
  const [catFilter, setCatFilter] = useState('All');

  const list = CATALOG.filter((item) => catFilter === 'All' || item[2] === catFilter);

  return (
    <section className="spot reveal" id="catalog">
      <div className="spot-copy">
        <div className="eyebrow">The catalogue</div>
        <h2>
          Every lift,
          <br />
          <em>indexed.</em>
        </h2>
        <p>
          Barbell or bodyweight, erg or pool — 1,240 exercises with muscle groups, equipment and
          difficulty built in. Filter, find, log. No more typing &quot;shoulder thing&quot; into a
          notes app.
        </p>
        <ul className="tick-list">
          <li>Organised by movement pattern and equipment</li>
          <li>Each exercise carries its own progression rules</li>
          <li>
            Can&apos;t find it?{' '}
            <a href="#custom" style={{ borderBottom: '1.5px solid var(--accent)' }}>
              Build your own ↓
            </a>
          </li>
        </ul>
      </div>

      <div className="cat-panel">
        <div className="demo-head">
          <span className="demo-title">Browse ✱ catalogue</span>
          <span className="cat-count" id="catCount">
            {list.length} shown · 1,240 total
          </span>
        </div>

        <div className="chips" id="catChips">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`chip ${catFilter === f ? 'active' : ''}`}
              onClick={() => setCatFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="ex-grid" id="exGrid" key={catFilter}>
          {list.map(([name, eq, group], i) => (
            <div
              key={name}
              className="ex-item"
              style={{
                '--c': CAT_COLORS[group],
                animationDelay: `${i * 28}ms`,
              }}
            >
              <span className="ex-name">{name}</span>
              <span className="ex-tag">{eq}</span>
            </div>
          ))}
        </div>

        <div className="cat-foot">
          <span className="cat-count">…and 1,200 more inside</span>
          <a href="#custom">Request one ✱</a>
        </div>
      </div>
    </section>
  );
}
