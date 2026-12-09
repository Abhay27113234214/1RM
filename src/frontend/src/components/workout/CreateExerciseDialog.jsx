import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { createCustomExercise } from '../../services/exerciseApi';
import {
  EQUIPMENT_OPTIONS,
  EXERCISE_TYPE_OPTIONS,
  PRIMARY_MUSCLE_OPTIONS,
  fieldsFor,
} from '../../utils/workoutMetadata';

export default function CreateExerciseDialog({
  isOpen,
  onClose,
  onUnauthorized,
  onCreated,
}) {
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [equipment, setEquipment] = useState('None');
  const [muscle, setMuscle] = useState(null);
  const [otherInput, setOtherInput] = useState('');
  const [otherMuscles, setOtherMuscles] = useState([]);
  const [type, setType] = useState('weight_and_reps');
  const [saving, setSaving] = useState(false);

  const nameInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, saving]);

  const handleOtherKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    const cleaned = otherInput.trim().replace(/,+$/, '');
    if (cleaned && !otherMuscles.includes(cleaned)) {
      setOtherMuscles((prev) => [...prev, cleaned]);
    }
    setOtherInput('');
  };

  const handleRemoveOther = (tag) => {
    setOtherMuscles((prev) => prev.filter((item) => item !== tag));
  };

  const handleSave = async () => {
    if (saving) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      showToast('Give the exercise a name ✱', 'error');
      nameInputRef.current?.focus();
      return;
    }
    if (!muscle) {
      showToast('Pick a primary muscle group ✱', 'error');
      return;
    }

    setSaving(true);
    const res = await createCustomExercise({
      name: trimmedName,
      equipment_type: equipment,
      primary_muscle_group: muscle,
      other_muscles: otherMuscles,
      exercise_type: type,
    });
    setSaving(false);

    if (res.unauthorized) {
      onUnauthorized?.();
      return;
    }

    if (res.success && res.exercise) {
      onClose();
      showToast(`“${res.exercise.name}” added to your library ✱`);
      setName('');
      setOtherMuscles([]);
      setOtherInput('');
      onCreated?.(res.exercise);
    } else {
      showToast(res.message || 'Could not save the exercise. Try again.', 'error');
    }
  };

  const chipClass = (active, small = false) =>
    `py-[7px] px-[14px] border rounded-full font-semibold cursor-pointer transition-all duration-200 capitalize ${
      small ? 'text-[11.5px]' : 'text-[12.5px]'
    } ${
      active
        ? 'bg-ink text-surface border-ink'
        : 'bg-transparent border-line text-muted hover:border-ink hover:text-ink'
    }`;

  return (
    <div
      id="createExModal"
      aria-hidden={!isOpen}
      className={`wk-modal fixed inset-0 z-[100] flex items-center justify-center p-6 ${
        isOpen ? 'open' : ''
      }`}
    >
      <div
        className="wk-modal-back absolute inset-0"
        onClick={() => !saving && onClose()}
      />

      <div className="wk-modal-panel relative w-[min(480px,100%)]">
        <button
          type="button"
          aria-label="Close"
          onClick={() => !saving && onClose()}
          className="absolute -top-3 -right-3 z-[3] bg-surface border border-line w-[34px] h-[34px] rounded-full cursor-pointer text-[13px] text-muted transition-all duration-200 leading-none hover:bg-accent hover:text-white hover:border-accent"
        >
          ✕
        </button>

        <div className="relative bg-surface border border-line rounded-[20px] p-[22px] sm:p-7 max-h-[min(84vh,660px)] overflow-y-auto">
          <div className="wk-eyebrow text-[11px] tracking-[0.18em] uppercase text-muted flex items-center gap-2">
            new exercise
          </div>
          <h3 className="font-serif font-semibold text-[2rem] leading-[1.1] tracking-[-0.01em] mt-[10px]!">
            Build your <em className="italic text-accent">own.</em>
          </h3>
          <p className="text-[13px] text-muted mt-2!">
            Name it, tag it, pick how it&apos;s measured — it lands straight in your library.
          </p>

          <div className="mt-[18px]!">
            <label
              htmlFor="cxName"
              className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!"
            >
              Name
            </label>
            <input
              ref={nameInputRef}
              id="cxName"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cable Chest Press"
              className="w-full bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line py-2 text-[15.5px] font-sans text-ink transition-colors duration-300 rounded-none focus:outline-none focus:border-accent placeholder:text-muted placeholder:opacity-70"
            />
          </div>

          <div className="mt-[18px]!">
            <label className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!">
              Equipment
            </label>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setEquipment(opt)}
                  className={chipClass(equipment === opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-[18px]!">
            <label className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!">
              Primary muscle group
            </label>
            <div className="flex flex-wrap gap-2">
              {PRIMARY_MUSCLE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMuscle(opt)}
                  className={chipClass(muscle === opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-[18px]!">
            <label
              htmlFor="cxOther"
              className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!"
            >
              Other muscles{' '}
              <span className="text-muted font-medium tracking-[0.05em] normal-case">
                · optional, Enter to add
              </span>
            </label>
            {otherMuscles.length > 0 && (
              <div id="cxTags" className="flex flex-wrap gap-[6px] mb-2!">
                {otherMuscles.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-[6px] bg-[rgba(255,74,17,0.08)] border border-[rgba(255,74,17,0.35)] text-accent rounded-full py-[5px] px-[10px] text-[12px] font-bold"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => handleRemoveOther(tag)}
                      className="bg-transparent border-none text-inherit cursor-pointer text-[10px] p-0"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              id="cxOther"
              type="text"
              value={otherInput}
              onChange={(e) => setOtherInput(e.target.value)}
              onKeyDown={handleOtherKeyDown}
              placeholder="triceps, front delts…"
              className="w-full bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line py-2 text-[15.5px] font-sans text-ink transition-colors duration-300 rounded-none focus:outline-none focus:border-accent placeholder:text-muted placeholder:opacity-70"
            />
          </div>

          <div className="mt-[18px]!">
            <label className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!">
              Exercise type
            </label>
            <div className="flex flex-wrap gap-2">
              {EXERCISE_TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={chipClass(type === opt.value, true)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-[18px]!">
            <label className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!">
              Measured in
            </label>
            <div id="cxMeasure" className="flex gap-2 flex-wrap">
              {fieldsFor(type).map((field) => (
                <span
                  key={field}
                  className="font-serif italic font-semibold text-[14px] text-accent bg-bg border border-dashed border-[rgba(255,74,17,0.5)] rounded-full py-[6px] px-[14px]"
                >
                  {field}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-6!">
            <button
              type="button"
              id="cxSave"
              disabled={saving}
              onClick={handleSave}
              className="wk-fm-save flex-1 flex justify-center items-center gap-[9px] bg-ink text-surface border-none p-[14px] rounded-[12px] font-bold text-[13px] tracking-[0.12em] uppercase cursor-pointer transition-all duration-250 hover:bg-accent active:scale-98 disabled:opacity-60 disabled:pointer-events-none"
            >
              {saving ? 'Saving…' : 'Save exercise'} <span className="wk-arr">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
