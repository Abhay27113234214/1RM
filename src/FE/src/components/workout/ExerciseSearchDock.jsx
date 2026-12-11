import { useEffect, useMemo, useRef, useState } from 'react';

export default function ExerciseSearchDock({
  exercises,
  isFetching,
  onSelectExercise,
  onOpenCreateExercise,
  onEnsureLoaded,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef(null);

  const closeDock = () => {
    setOpen(false);
    setQuery('');
  };

  const openDock = () => {
    setOpen(true);
    if (exercises.length === 0) {
      onEnsureLoaded?.();
    }
  };

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => searchInputRef.current?.focus(), 50);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDock();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filteredExercises = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return exercises;
    return exercises.filter((ex) => ex.name.toLowerCase().includes(trimmed));
  }, [exercises, query]);

  return (
    <div className="mt-1!">
      {!open ? (
        <button
          type="button"
          id="addExBtn"
          onClick={openDock}
          className="w-full border-[1.5px] border-dashed border-[rgba(255,74,17,0.5)] bg-transparent rounded-[16px] p-[18px] font-bold text-[12px] tracking-[0.12em] uppercase text-accent cursor-pointer transition-all duration-250 hover:border-accent hover:bg-[rgba(255,74,17,0.06)]"
        >
          + Add exercise ✱
        </button>
      ) : (
        <div
          id="addExBox"
          className="wk-add-ex-box bg-surface border border-line rounded-[16px] p-4"
        >
          <div className="flex justify-between items-center mb-3!">
            <span className="wk-eyebrow text-[10px] tracking-[0.2em] uppercase text-muted flex items-center gap-[7px]">
              add exercise
            </span>
            <button
              type="button"
              id="addExClose"
              aria-label="Close"
              onClick={closeDock}
              className="w-[30px] h-[30px] rounded-full border border-line bg-surface text-muted text-[11px] cursor-pointer p-0 leading-none transition-all duration-200 shrink-0 hover:bg-accent hover:border-accent hover:text-white"
            >
              ✕
            </button>
          </div>

          <input
            ref={searchInputRef}
            id="exSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 1,240 exercises…"
            className="w-full bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line pt-2 pb-[10px] text-[16px] font-medium text-ink transition-colors duration-200 focus:outline-none focus:border-accent"
          />

          <div
            id="suggList"
            className="mt-3! grid gap-2 max-h-[260px] overflow-y-auto"
          >
            {isFetching && exercises.length === 0 ? (
              <div className="text-[13px] text-muted py-2 px-[2px]">
                Loading exercises ✱
              </div>
            ) : filteredExercises.length === 0 ? (
              <div className="text-[13px] text-muted py-2 px-[2px]">
                Nothing found — build it as a custom exercise ✱
              </div>
            ) : (
              filteredExercises.map((ex) => (
                <button
                  key={ex.id || `${ex.name}-${ex.type}`}
                  type="button"
                  onClick={() => {
                    onSelectExercise(ex);
                    closeDock();
                  }}
                  className="flex items-center gap-[10px] border border-line bg-bg rounded-[12px] py-[11px] px-[14px] text-[13.5px] cursor-pointer transition-all duration-200 text-left hover:border-ink hover:-translate-y-px"
                >
                  <span
                    className="w-[7px] h-[7px] rounded-full shrink-0"
                    style={{ backgroundColor: ex.color || 'var(--accent)' }}
                  />
                  <span className="font-bold">{ex.name}</span>
                  <span className="ml-auto! text-[10px] tracking-[0.1em] uppercase text-muted">
                    {ex.type}
                  </span>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            id="createExBtn"
            onClick={() => {
              onOpenCreateExercise();
            }}
            className="wk-create-ex w-full bg-transparent flex items-center gap-[10px] mt-3! py-[14px] px-4 border-[1.5px] border-dashed border-[rgba(255,74,17,0.5)] rounded-[12px] text-[12.5px] font-bold text-ink cursor-pointer transition-all duration-250 hover:border-accent hover:bg-[rgba(255,74,17,0.06)]"
          >
            <span className="wk-ce-star text-accent text-[15px] inline-block shrink-0">
              ✱
            </span>
            <span>
              Can&apos;t find it?{' '}
              <em className="font-serif italic font-semibold text-[14.5px] text-accent">
                create your own
              </em>
            </span>
            <span className="wk-arr ml-auto! text-accent">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
