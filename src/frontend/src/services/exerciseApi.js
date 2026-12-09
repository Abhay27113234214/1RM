import { apiFetch } from './api';
import { logout } from './authService';
import { colorForExercise } from '../utils/workoutMetadata';

const CACHE_KEY = 'cached_exercises';

/**
 * Normalizes an exercise document returned by GET /api/exercises,
 * GET /api/exercises/custom, or POST /api/exercises.
 */
export function normalizeExerciseRecord(ex) {
  if (!ex || typeof ex !== 'object') return null;

  const type =
    typeof ex.exercise_type === 'object' && ex.exercise_type !== null
      ? ex.exercise_type.type || 'weight_and_reps'
      : ex.exercise_type || 'weight_and_reps';

  const primaryMuscle =
    typeof ex.primary_muscle_group === 'object' && ex.primary_muscle_group !== null
      ? ex.primary_muscle_group.name || ''
      : ex.primary_muscle_group || '';

  return {
    id: String(ex.id || ex._id || ''),
    name: String(ex.name || '').trim(),
    type,
    equipment: ex.equipment_type || 'other',
    primaryMuscle,
    isCustom: Boolean(ex.is_custom),
    color: colorForExercise(ex.name || '', primaryMuscle),
  };
}

export function readCachedExercises() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (!Array.isArray(raw) || raw.length === 0) return [];
    // Handle both legacy vanilla tuple format [name, type, color] and object format
    return raw
      .map((item) => {
        if (Array.isArray(item)) {
          return {
            id: '',
            name: String(item[0] || ''),
            type: typeof item[1] === 'object' ? item[1]?.type || 'weight_and_reps' : item[1] || 'weight_and_reps',
            color: item[2] || '#FF4A11',
            equipment: 'other',
            primaryMuscle: '',
            isCustom: false,
          };
        }
        return item && item.name ? item : null;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function writeCachedExercises(list) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    // Ignore sessionStorage quota failures
  }
}

/**
 * Fetches global exercises (GET /api/exercises) and user's custom exercises
 * (GET /api/exercises/custom) in parallel.
 */
export async function fetchAllExercises() {
  const [globalRes, customRes] = await Promise.all([
    apiFetch('/exercises', { method: 'GET' }),
    apiFetch('/exercises/custom', { method: 'GET' }),
  ]);

  if (globalRes?._httpStatus === 401 || customRes?._httpStatus === 401) {
    logout();
    return { success: false, unauthorized: true, exercises: [] };
  }

  const globalList = Array.isArray(globalRes)
    ? globalRes
    : Array.isArray(globalRes?.exercises)
      ? globalRes.exercises
      : null;

  if (!globalList) {
    return {
      success: false,
      unauthorized: false,
      exercises: [],
      reason: globalRes?.reason || 'Could not load exercise list. Check backend connection.',
    };
  }

  const customList = Array.isArray(customRes?.exercises) ? customRes.exercises : [];

  const merged = [];
  const seen = new Set();

  [...customList, ...globalList].forEach((raw) => {
    const norm = normalizeExerciseRecord(raw);
    if (!norm || !norm.name) return;
    const dedupKey = norm.id || norm.name.toLowerCase();
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);
    merged.push(norm);
  });

  writeCachedExercises(merged);
  return { success: true, exercises: merged };
}

const ERROR_REASON_MAP = {
  exercise_already_exists: 'An exercise with this name already exists in your library.',
  muscle_group_not_found: 'One of the muscle groups was not found in the database.',
  exercise_type_not_found: 'Selected exercise type is not available on the server.',
  complete_info_not_provided: 'Please fill in the exercise name, muscle group, and type.',
};

/**
 * Creates a new custom exercise via POST /api/exercises.
 */
export async function createCustomExercise({
  name,
  equipment_type,
  primary_muscle_group,
  other_muscles,
  exercise_type,
}) {
  const res = await apiFetch('/exercises', {
    method: 'POST',
    body: {
      asset: 'None',
      name,
      equipment_type,
      primary_muscle_group,
      other_muscles,
      exercise_type,
    },
  });

  if (res?._httpStatus === 401) {
    logout();
    return { success: false, unauthorized: true };
  }

  if (res?._httpStatus === 201 || (res?.success && res?.savedExercise)) {
    const rawExercise = res.savedExercise || res.exercise || res;
    const exercise = normalizeExerciseRecord(rawExercise);
    return { success: true, exercise };
  }

  const reason = res?.reason;
  const friendlyMessage =
    ERROR_REASON_MAP[reason] ||
    res?.message ||
    (res?.reason === 'network_error'
      ? 'Network error: Could not reach backend server.'
      : 'Could not save the exercise. Try again.');

  return {
    success: false,
    reason,
    message: friendlyMessage,
  };
}
