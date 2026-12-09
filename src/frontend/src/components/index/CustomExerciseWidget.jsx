import { useEffect, useRef, useState } from 'react';

const MUSCLE_GROUPS = ['Push', 'Pull', 'Legs', 'Core', 'Cardio'];
const EQUIPMENT_LIST = ['Bodyweight', 'Barbell', 'Dumbbell', 'Machine'];
const TRACK_BY_LIST = ['Time', 'Reps', 'Distance'];

export default function CustomExerciseWidget() {
  const [muscleGroup, setMuscleGroup] = useState('Core');
  const [equipment, setEquipment] = useState('Bodyweight');
  const [trackBy, setTrackBy] = useState('Time');
  const [saved, setSaved] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSave = () => {
    if (saved) return;
    setSaved(true);
    timerRef.current = setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <section className="spot flip reveal" id="custom">
      <div className="spot-copy">
        <div className="eyebrow">Custom exercises</div>
        <h2>
          If it exists,
          <br />
          <em>you can log it.</em>
        </h2>
        <p>
          Copenhagen planks, farmer carries, your coach&apos;s cursed circuit — create custom
          movements with their own muscle group, equipment and tracking style. They join your
          catalogue like they were always there, and the smart weight calls work on them too.
        </p>
        <ul className="tick-list">
          <li>Track by reps, time, or distance</li>
          <li>Own muscle group and equipment tags</li>
          <li>Full history and recommendations included</li>
        </ul>
      </div>

      <div className="offset-wrap">
        <div className="panel">
          <div className="demo-head">
            <span className="demo-title">New exercise ✱ draft</span>
            <span className="live">
              <span className="live-dot" />
              editing
            </span>
          </div>

          <div className="mock-field">
            <label>Name</label>
            <div className="mock-input">Copenhagen Plank</div>
          </div>

          <div className="mock-field">
            <label>Muscle group</label>
            <div className="chips" data-group="mg">
              {MUSCLE_GROUPS.map((mg) => (
                <button
                  key={mg}
                  type="button"
                  className={`chip ${muscleGroup === mg ? 'active' : ''}`}
                  onClick={() => setMuscleGroup(mg)}
                >
                  {mg}
                </button>
              ))}
            </div>
          </div>

          <div className="mock-field">
            <label>Equipment</label>
            <div className="chips" data-group="eq">
              {EQUIPMENT_LIST.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  className={`chip ${equipment === eq ? 'active' : ''}`}
                  onClick={() => setEquipment(eq)}
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>

          <div className="mock-field">
            <label>Track by</label>
            <div
              className="seg"
              data-group="tb"
              style={{ display: 'flex', width: 'max-content' }}
            >
              {TRACK_BY_LIST.map((tb) => (
                <button
                  key={tb}
                  type="button"
                  className={trackBy === tb ? 'on' : ''}
                  onClick={() => setTrackBy(tb)}
                >
                  {tb}
                </button>
              ))}
            </div>
          </div>

          <button
            className={`save-btn ${saved ? 'saved' : ''}`}
            id="saveEx"
            type="button"
            onClick={handleSave}
          >
            {saved ? 'Saved to catalogue ✓' : 'Save to catalogue ✱'}
          </button>
        </div>
      </div>
    </section>
  );
}
