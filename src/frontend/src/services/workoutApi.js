import { apiFetch, getToken } from './api';
import { logout } from './authService';

/**
 * Formats an integer or numeric string into seconds for the backend Workout schema.
 */
function toNumericSeconds(value) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;

  const trimmed = String(value).trim();
  if (!trimmed) return undefined;

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':').map(Number);
    if (parts.some((n) => Number.isNaN(n) || n < 0)) return undefined;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return undefined;
  }

  const num = Number(trimmed);
  return Number.isFinite(num) ? num : undefined;
}

/**
 * Appends nested exercise entries using bracket-notation keys so Multer's field
 * parser reconstructs `req.body.exercises` as an object for `workoutController.submitWorkout`.
 */
function appendExercisesToFormData(formData, exercisesDict) {
  const entries = Object.entries(exercisesDict || {});
  if (entries.length === 0) {
    formData.append('exercises', '');
    return;
  }

  entries.forEach(([exerciseName, exData]) => {
    // Strip brackets from keys so Multer's append-field parser cannot misparse names
    const safeKey = String(exerciseName).replace(/[[\]]/g, '') || String(exData?.id || 'exercise');
    const prefix = `exercises[${safeKey}]`;

    if (exData?.id) {
      formData.append(`${prefix}[id]`, String(exData.id));
    }
    formData.append(`${prefix}[notes]`, String(exData?.notes || ''));

    const sets = exData?.sets || {};
    const setEntries = Object.entries(sets);
    if (setEntries.length === 0) {
      return;
    }

    setEntries.forEach(([setNumber, setVals]) => {
      const setPrefix = `${prefix}[sets][${setNumber}]`;
      if (setVals?.kg !== undefined && setVals.kg !== '') {
        formData.append(`${setPrefix}[kg]`, String(setVals.kg));
      }
      if (setVals?.reps !== undefined && setVals.reps !== '') {
        formData.append(`${setPrefix}[reps]`, String(setVals.reps));
      }
      const sec = toNumericSeconds(setVals?.time);
      if (sec !== undefined) {
        formData.append(`${setPrefix}[time]`, String(sec));
      }
      if (setVals?.distance !== undefined && setVals.distance !== '') {
        formData.append(`${setPrefix}[distance]`, String(setVals.distance));
      }
    });
  });
}

/**
 * Submits a completed workout to POST /api/workouts as multipart/form-data.
 * Returns normalized status flags so callers can handle 201, 401, and 413 cleanly.
 */
export async function submitWorkoutSession({
  title,
  description,
  date,
  userId,
  startedAt,
  elapsedMs,
  totalVolume,
  exercises,
  photos = [],
}) {
  const token = getToken();
  if (!token) {
    return { success: false, unauthorized: true, reason: 'missing_token' };
  }

  const formData = new FormData();
  formData.append('title', title || 'Grinded');
  formData.append('description', description || '');
  formData.append('date', date);
  formData.append('user_id', String(userId || ''));
  formData.append('start_time', new Date(startedAt).toISOString());
  formData.append('total_time', String(Math.max(0, Math.floor((elapsedMs || 0) / 1000))));
  formData.append('total_volume', String(Math.round(Number(totalVolume) || 0)));

  // Omit `comments` when empty so backend doesn't pass JSON string '[]' into Mongoose
  appendExercisesToFormData(formData, exercises);

  photos.forEach((file) => {
    if (file instanceof File || file instanceof Blob) {
      formData.append('photos', file);
    }
  });

  const res = await apiFetch('/workouts', {
    method: 'POST',
    body: formData,
  });

  if (res?._httpStatus === 401) {
    logout();
    return { success: false, unauthorized: true, reason: res.reason };
  }

  if (res?._httpStatus === 413) {
    return {
      success: false,
      tooLarge: true,
      reason: 'Workout photos are too large (>10MB). Please remove some photos.',
    };
  }

  if (res?._ok || res?._httpStatus === 200 || res?._httpStatus === 201) {
    return { success: true, workout: res.workout || null };
  }

  return {
    success: false,
    networkError: res?.reason === 'network_error',
    reason: res?.message || res?.reason || 'Could not save the workout. Try again.',
  };
}
