import { useEffect, useRef, useState } from 'react';
import { colsFor, fieldHead, fieldsFor } from '../../utils/workoutMetadata';
import SetRow from './SetRow';

export default function ExerciseCard({
  exercise,
  autoFocusOnMount,
  onRemoveExercise,
  onAddSet,
  onRemoveSet,
  onFieldChange,
  onToggleSetDone,
  onToggleNote,
  onNoteChange,
}) {
  const [removing, setRemoving] = useState(false);
  const cardRef = useRef(null);
  const noteInputRef = useRef(null);
  const removeTimerRef = useRef(null);

  useEffect(() => {
    if (autoFocusOnMount && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [autoFocusOnMount]);

  useEffect(() => {
    return () => {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  const handleRemoveCard = () => {
    if (removing) return;
    setRemoving(true);
    removeTimerRef.current = setTimeout(() => {
      onRemoveExercise(exercise.uid);
    }, 280);
  };

  const handleToggleNote = () => {
    const nextOpen = !exercise.noteOpen;
    onToggleNote(exercise.uid);
    if (nextOpen) {
      requestAnimationFrame(() => noteInputRef.current?.focus());
    }
  };

  const fields = fieldsFor(exercise.type);
  const hasNote = Boolean(exercise.notes && exercise.notes.trim() !== '');

  return (
    <article
      ref={cardRef}
      className={`wk-ex-card bg-surface border border-line rounded-[18px] p-[18px] md:p-[22px] mb-[14px]! ${
        removing ? 'out' : ''
      }`}
      style={{ '--c': exercise.color }}
    >
      <div className="flex items-center gap-[10px]">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: exercise.color || 'var(--accent)' }}
        />
        <h3 className="text-[16px] font-bold tracking-[-0.01em] flex-1 min-w-0">
          {exercise.name}
        </h3>
        <span className="text-[9px] tracking-[0.14em] uppercase text-muted border border-line rounded-full px-[10px] py-1 whitespace-nowrap">
          {exercise.type}
        </span>
        <button
          type="button"
          aria-label="Remove exercise"
          onClick={handleRemoveCard}
          className="bg-transparent border-none text-muted cursor-pointer text-[12px] p-[6px] rounded-full transition-all duration-200 shrink-0 leading-none hover:text-accent hover:bg-[rgba(255,74,17,0.08)]"
        >
          ✕
        </button>
      </div>

      <div className="mt-2! text-[12px] text-muted">{exercise.lastText}</div>

      <div className="wk-sets mt-[14px]!" style={{ '--cols': colsFor(exercise.type) }}>
        <div className="wk-sets-head px-[2px] pb-2 text-[9px] tracking-[0.16em] uppercase text-muted">
          <span>set</span>
          <span>last</span>
          {fields.map((field) => (
            <span key={field}>{fieldHead(field, exercise.type)}</span>
          ))}
          <span className="text-center text-accent">✓</span>
        </div>

        {exercise.sets.map((set, idx) => (
          <SetRow
            key={set.uid}
            set={set}
            index={idx}
            type={exercise.type}
            totalSets={exercise.sets.length}
            autoFocusFirst={autoFocusOnMount && idx === 0}
            onFieldChange={(field, val) => onFieldChange(exercise.uid, set.uid, field, val)}
            onToggleDone={() => onToggleSetDone(exercise.uid, set.uid)}
            onRemove={() => onRemoveSet(exercise.uid, set.uid)}
          />
        ))}
      </div>

      <div className="flex justify-between items-center mt-3! pt-3 border-t border-line">
        <button
          type="button"
          onClick={() => onAddSet(exercise.uid)}
          className="bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-transparent cursor-pointer text-[11px] tracking-[0.12em] uppercase font-bold text-muted py-[6px] px-[2px] transition-all duration-200 hover:text-accent hover:border-accent"
        >
          + add set
        </button>
        <button
          type="button"
          onClick={handleToggleNote}
          className={`bg-transparent border-x-0 border-t-0 border-b-[1.5px] cursor-pointer text-[11px] tracking-[0.12em] uppercase font-bold py-[6px] px-[2px] transition-all duration-200 hover:text-accent hover:border-accent ${
            hasNote ? 'text-accent border-accent' : 'text-muted border-transparent'
          }`}
        >
          ✱ add note
        </button>
      </div>

      <div className={`wk-note-box ${exercise.noteOpen ? 'open' : ''}`}>
        <div>
          <textarea
            ref={noteInputRef}
            value={exercise.notes}
            onChange={(e) => onNoteChange(exercise.uid, e.target.value)}
            placeholder="How did it feel? Tempo, cues, anything worth remembering…"
            className="w-full mt-3! min-h-[76px] resize-y bg-bg border border-line rounded-[12px] py-3 px-[14px] text-[14px] text-ink transition-colors duration-200 focus:outline-none focus:border-accent placeholder:text-muted"
          />
        </div>
      </div>
    </article>
  );
}
