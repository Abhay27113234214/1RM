import { apiFetch } from './api';

const cleanWorkoutId = (id) => (String(id).startsWith(':') ? String(id).slice(1) : String(id));

export async function getWorkouts(filter = {}, sort = { date: -1 }) {
  const res = await apiFetch('/workouts/get', {
    method: 'POST',
    body: { filter, sort },
  });

  if (res?.success && Array.isArray(res.workouts)) {
    return res.workouts;
  }
  return [];
}

export async function getWorkout(id) {
  const cleanId = cleanWorkoutId(id);
  return apiFetch(`/workouts/${cleanId}`, { method: 'GET' });
}

export async function patchWorkout(id, changes) {
  const cleanId = cleanWorkoutId(id);
  return apiFetch(`/workouts/${cleanId}`, {
    method: 'PATCH',
    body: changes,
  });
}

export async function spotWorkout(id) {
  const cleanId = cleanWorkoutId(id);
  return apiFetch(`/workouts/spot/${cleanId}`, {
    method: 'PATCH',
  });
}

export async function unspotWorkout(id) {
  const cleanId = cleanWorkoutId(id);
  return apiFetch(`/workouts/unspot/${cleanId}`, {
    method: 'PATCH',
  });
}

export async function commentOnWorkout(id, comment) {
  const cleanId = cleanWorkoutId(id);
  return apiFetch(`/workouts/comment/${cleanId}`, {
    method: 'PATCH',
    body: { comment },
  });
}
