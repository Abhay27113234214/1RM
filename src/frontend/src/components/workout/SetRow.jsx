import { useEffect, useRef, useState } from 'react';
import { FIELD_META, fieldsFor } from '../../utils/workoutMetadata';

export default function SetRow({
  set,
  index,
  type,
  totalSets,
  autoFocusFirst,
  onFieldChange,
  onToggleDone,
  onRemove,
}) {
  const [nope, setNope] = useState(false);
  const [removing, setRemoving] = useState(false);
  const rowRef = useRef(null);
  const firstInputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (autoFocusFirst && firstInputRef.current) {
      firstInputRef.current.focus();
    }
  }, [autoFocusFirst]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const fields = fieldsFor(type);

  const handleDeleteClick = () => {
    if (removing) return;

    if (totalSets <= 1) {
      setNope(false);
      requestAnimationFrame(() => setNope(true));
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setNope(false), 320);
      return;
    }

    const row = rowRef.current;
    if (row) {
      row.style.height = `${row.offsetHeight}px`;
      row.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        setRemoving(true);
      });
    } else {
      setRemoving(true);
    }

    timerRef.current = setTimeout(() => {
      onRemove();
    }, 320);
  };

  return (
    <div
      ref={rowRef}
      className={`wk-set-row py-1 ${set.done ? 'done' : ''} ${nope ? 'nope' : ''}`}
      style={
        removing
          ? {
              height: '0px',
              opacity: 0,
              paddingTop: 0,
              paddingBottom: 0,
              overflow: 'hidden',
            }
          : undefined
      }
    >
      <span
        className={`font-serif italic font-semibold text-[1.05rem] text-center ${
          set.done ? 'text-accent' : 'text-muted'
        }`}
      >
        {index + 1}
      </span>

      <span className="text-[11.5px] text-muted whitespace-nowrap overflow-hidden text-ellipsis">
        —
      </span>

      {fields.map((field, fIdx) => {
        const meta = FIELD_META[field];
        return (
          <input
            key={field}
            ref={fIdx === 0 ? firstInputRef : undefined}
            className="w-full h-[42px] md:h-[46px] bg-bg border border-line rounded-[10px] text-center text-[16px] font-bold text-ink tabular-nums transition-colors duration-200 focus:outline-none focus:border-accent"
            data-field={field}
            type={field === 'time' ? 'text' : 'number'}
            inputMode={meta.mode || undefined}
            placeholder={meta.ph}
            value={set[field] ?? ''}
            onChange={(e) => onFieldChange(field, e.target.value)}
          />
        );
      })}

      <button
        type="button"
        aria-label="Complete set"
        onClick={onToggleDone}
        className={`w-[38px] h-[38px] rounded-full border-[1.5px] text-[14px] cursor-pointer justify-self-center transition-all duration-200 leading-none ${
          set.done
            ? 'bg-accent border-accent text-white scale-105'
            : 'border-line bg-surface text-transparent hover:border-accent hover:text-[rgba(255,74,17,0.5)]'
        }`}
      >
        ✓
      </button>

      <button
        type="button"
        aria-label="Remove set"
        onClick={handleDeleteClick}
        className="wk-del-set w-[28px] h-[28px] rounded-full border-none bg-transparent text-muted text-[11px] cursor-pointer justify-self-center opacity-50 p-0 leading-none transition-all duration-200 hover:text-accent hover:bg-[rgba(255,74,17,0.08)]"
      >
        ✕
      </button>
    </div>
  );
}
