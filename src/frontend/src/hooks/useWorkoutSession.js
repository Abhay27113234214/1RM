import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { colorForExercise, fmtClock } from '../utils/workoutMetadata';

const STORAGE_KEY = 'current_user_workout';

let uidCounter = 0;
const nextUid = (prefix) => `${prefix}-${Date.now()}-${++uidCounter}`;

function makeEmptySet(copyFrom) {
  return {
    uid: nextUid('set'),
    kg: copyFrom?.kg ?? '',
    reps: copyFrom?.reps ?? '',
    time: copyFrom?.time ?? '',
    distance: copyFrom?.distance ?? '',
    done: false,
  };
}

/**
 * Converts our React card array into the exact localStorage dictionary shape
 * expected by HomePage's ResumeFloat and the backend submitWorkout payload.
 */
function buildExercisesDictionary(cards) {
  const dict = {};
  cards.forEach((card) => {
    const completedSets = {};
    let setIdx = 0;
    card.sets.forEach((set) => {
      if (!set.done) return;
      setIdx += 1;
      const vals = {};
      if (set.kg !== '') vals.kg = set.kg;
      if (set.reps !== '') vals.reps = set.reps;
      if (set.time !== '') vals.time = set.time;
      if (set.distance !== '') vals.distance = set.distance;
      completedSets[String(setIdx)] = vals;
    });

    const hasCompletedSets = setIdx > 0;
    const hasNotes = Boolean(card.notes && card.notes.trim() !== '');

    if (hasCompletedSets || hasNotes) {
      dict[card.name] = {
        id: card.id || '',
        type: card.type || 'weight_and_reps',
        color: card.color || '#FF4A11',
        sets: completedSets,
        ...(hasNotes ? { notes: card.notes } : {}),
      };
    }
  });
  return dict;
}

function hydrateInitialSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    const hasSavedExercises = saved?.exercises && Object.keys(saved.exercises).length > 0;
    if (saved && (saved.start_time || saved.startedAt || hasSavedExercises)) {
      let bankedTime = 0;
      if (typeof saved.elapsed_time === 'number') {
        bankedTime = saved.elapsed_time;
      } else if (saved.pause_time && (saved.start_time || saved.startedAt)) {
        bankedTime = Math.max(0, saved.pause_time - (saved.start_time || saved.startedAt));
      }

      const startedAt = Date.now() - bankedTime;
      const cards = Object.entries(saved.exercises || {}).map(([name, exData]) => {
        const type = exData?.type || 'weight_and_reps';
        const setValues = Object.entries(exData?.sets || {})
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([, s]) => ({
            uid: nextUid('set'),
            kg: s?.kg ?? '',
            reps: s?.reps ?? '',
            time: s?.time ?? '',
            distance: s?.distance ?? '',
            done: true,
          }));

        return {
          uid: nextUid('ex'),
          id: exData?.id || '',
          name,
          type,
          color: exData?.color || colorForExercise(name),
          lastText: 'resuming your session ✱',
          notes: exData?.notes || '',
          noteOpen: Boolean(exData?.notes),
          sets: setValues.length > 0 ? setValues : [makeEmptySet()],
        };
      });

      const restoredPayload = {
        start_time: startedAt,
        startedAt,
        elapsed_time: bankedTime,
        time: fmtClock(bankedTime),
        exercises: saved.exercises || {},
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(restoredPayload));

      return { startedAt, cards };
    }
  } catch {
    // Corrupted localStorage falls back to a fresh session
  }

  const freshStart = Date.now();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      start_time: freshStart,
      startedAt: freshStart,
      exercises: {},
    })
  );
  return { startedAt: freshStart, cards: [] };
}

/**
 * Manages the active workout session state, volume/count stats,
 * and reliable localStorage persistence across pagehide / beforeunload / unmount.
 */
export function useWorkoutSession() {
  const initial = useMemo(() => hydrateInitialSession(), []);
  const [startedAt] = useState(initial.startedAt);
  const [exercises, setExercises] = useState(initial.cards);

  const submittedRef = useRef(false);
  const latestRef = useRef({ startedAt, exercises });

  useEffect(() => {
    latestRef.current = { startedAt, exercises };
  }, [startedAt, exercises]);

  const persistSnapshot = useCallback((cardsOverride) => {
    if (submittedRef.current) return;
    const { startedAt: sAt, exercises: currentCards } = latestRef.current;
    const cardsToSave = cardsOverride ?? currentCards;
    const elapsed = Math.max(0, Date.now() - sAt);
    const payload = {
      start_time: sAt,
      startedAt: sAt,
      pause_time: Date.now(),
      elapsed_time: elapsed,
      time: fmtClock(elapsed),
      exercises: buildExercisesDictionary(cardsToSave),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    persistSnapshot(exercises);
  }, [exercises, persistSnapshot]);

  useEffect(() => {
    const onHide = () => persistSnapshot();
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
      persistSnapshot();
    };
  }, [persistSnapshot]);

  const clearSession = useCallback(() => {
    submittedRef.current = true;
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const addExercise = useCallback((exercise) => {
    const newUid = nextUid('ex');
    setExercises((prev) => [
      ...prev,
      {
        uid: newUid,
        id: exercise.id || '',
        name: exercise.name,
        type: exercise.type || 'weight_and_reps',
        color: exercise.color || colorForExercise(exercise.name, exercise.primaryMuscle),
        lastText: 'first time logging this one ✱',
        notes: '',
        noteOpen: false,
        sets: [makeEmptySet()],
      },
    ]);
    return newUid;
  }, []);

  const removeExercise = useCallback((exUid) => {
    setExercises((prev) => prev.filter((ex) => ex.uid !== exUid));
  }, []);

  const addSet = useCallback((exUid) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.uid !== exUid) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return { ...ex, sets: [...ex.sets, makeEmptySet(last)] };
      })
    );
  }, []);

  const removeSet = useCallback((exUid, setUid) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.uid !== exUid) return ex;
        if (ex.sets.length <= 1) return ex;
        return { ...ex, sets: ex.sets.filter((s) => s.uid !== setUid) };
      })
    );
  }, []);

  const updateSetField = useCallback((exUid, setUid, field, value) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.uid !== exUid) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.uid === setUid ? { ...s, [field]: value } : s)),
        };
      })
    );
  }, []);

  const toggleSetDone = useCallback((exUid, setUid) => {
    const currentEx = latestRef.current.exercises.find((ex) => ex.uid === exUid);
    const currentSet = currentEx?.sets.find((s) => s.uid === setUid);
    const willBeDone = Boolean(currentSet && !currentSet.done);
    const doneCountAfter = currentEx
      ? currentEx.sets.filter((s) => (s.uid === setUid ? willBeDone : s.done)).length
      : 0;

    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.uid !== exUid) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.uid === setUid ? { ...s, done: !s.done } : s)),
        };
      })
    );

    if (willBeDone && currentEx) {
      return { exName: currentEx.name, nextSetNo: doneCountAfter + 1 };
    }
    return null;
  }, []);

  const toggleNoteBox = useCallback((exUid) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.uid === exUid ? { ...ex, noteOpen: !ex.noteOpen } : ex))
    );
  }, []);

  const updateNote = useCallback((exUid, notes) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.uid === exUid ? { ...ex, notes } : ex))
    );
  }, []);

  const stats = useMemo(() => {
    let totalVolume = 0;
    let completedSets = 0;

    exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (!s.done) return;
        completedSets += 1;
        const kg = parseFloat(s.kg) || 0;
        const reps = parseFloat(s.reps) || 0;
        totalVolume += kg * reps;
      });
    });

    return {
      exerciseCount: exercises.length,
      completedSets,
      totalVolume: Math.round(totalVolume),
      exercisesDict: buildExercisesDictionary(exercises),
    };
  }, [exercises]);

  return {
    startedAt,
    exercises,
    stats,
    addExercise,
    removeExercise,
    addSet,
    removeSet,
    updateSetField,
    toggleSetDone,
    toggleNoteBox,
    updateNote,
    clearSession,
  };
}
