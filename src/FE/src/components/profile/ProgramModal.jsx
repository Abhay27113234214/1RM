import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../hooks/useToast';

function ProgramForm({ onSave }) {
  const { showToast } = useToast();
  const titleInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [focus, setFocus] = useState('');
  const [schedule, setSchedule] = useState('');
  const [exercisesStr, setExercisesStr] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      titleInputRef.current?.focus({ preventScroll: true });
    }, 280);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedExercises = exercisesStr.trim();

    if (!trimmedTitle || !trimmedExercises) {
      showToast('Provide a program title and exercises ✱', 'error');
      return;
    }

    onSave({
      id: `prog-${Date.now()}`,
      title: trimmedTitle,
      focus: focus.trim() || 'Strength',
      schedule: schedule.trim() || 'Custom',
      color: '#FF4A11',
      exercises: trimmedExercises
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      cue: notes.trim(),
      isDefault: false,
    });
  };

  return (
    <form id="programForm" onSubmit={handleSubmit}>
      <div className="m-field">
        <label htmlFor="pmTitle">Program Name</label>
        <input
          ref={titleInputRef}
          type="text"
          id="pmTitle"
          placeholder="e.g. Heavy Push Day A"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="m-grid">
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="pmFocus">Target Focus</label>
          <input
            type="text"
            id="pmFocus"
            placeholder="e.g. Chest & Triceps"
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            required
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="pmDays">Day / Schedule</label>
          <input
            type="text"
            id="pmDays"
            placeholder="e.g. Monday · Day 1"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="m-field">
        <label htmlFor="pmExercises">Exercises &amp; Sets (Comma separated)</label>
        <input
          type="text"
          id="pmExercises"
          placeholder="e.g. Barbell Bench Press 4x6, Incline DB Press 3x8, Dips 3x12"
          value={exercisesStr}
          onChange={(e) => setExercisesStr(e.target.value)}
          required
        />
      </div>

      <div className="m-field">
        <label htmlFor="pmNotes">Coach Note / Cue</label>
        <input
          type="text"
          id="pmNotes"
          placeholder="e.g. 2 min rest on compounds, control the eccentric"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button type="submit" className="m-submit">
        Save Program <span className="arr">→</span>
      </button>
    </form>
  );
}

export default function ProgramModal({ isOpen, formKey, onClose, onSave }) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`modal ${isOpen ? 'open' : ''}`}
      id="programModal"
      aria-hidden={!isOpen}
    >
      <div className="modal-back" onClick={onClose} />
      <div className="modal-panel">
        <button
          type="button"
          className="modal-x"
          aria-label="Close modal"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="modal-card">
          <div className="step-lbl">program builder</div>
          <h2 className="ob-title">
            Build a <em>routine.</em>
          </h2>
          {isOpen && <ProgramForm key={formKey} onSave={onSave} />}
          <div className="ob-foot">
            ✱ Saved routines are ready to load into today&apos;s session with one click.
          </div>
        </div>
      </div>
    </div>
  );
}
