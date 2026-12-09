import { getUserById } from '../services/authService';
import { formatTotalTime } from './workoutFormatters';

export const EX_COLORS = ['#FF4A11', '#1E9E6A', '#3B6FE0', '#D89B0B', '#D6486F'];

export const TYPE_LABEL = {
  weight_and_reps: 'weight × reps',
  weighted_bodyweight: 'weighted bodyweight',
  bodyweight_and_reps: 'bodyweight',
  bodyweight_reps: 'bodyweight',
  assisted_bodyweight: 'assisted bodyweight',
  duration: 'time',
  duration_and_weight: 'weight · time',
  weight_and_duration: 'weight · time',
  distance_and_duration: 'distance · time',
  weight_and_distance: 'weight · distance',
  distance: 'distance',
  reps_and_duration: 'reps · time',
};

export const TYPE_TAG = {
  weight_and_reps: 'strength',
  weighted_bodyweight: 'strength',
  bodyweight_and_reps: 'strength',
  bodyweight_reps: 'strength',
  assisted_bodyweight: 'strength',
  duration_and_weight: 'conditioning',
  weight_and_duration: 'conditioning',
  reps_and_duration: 'conditioning',
  distance_and_duration: 'cardio',
  weight_and_distance: 'conditioning',
  distance: 'cardio',
  duration: 'cardio',
};

export function fmtDistance(m) {
  const num = +m || 0;
  if (num >= 1000) {
    const km = Math.round(num / 100) / 10;
    return `${Number.isInteger(km) ? km : km.toFixed(1)} km`;
  }
  return `${num} m`;
}

export function fmtDurationValue(raw) {
  if (raw === undefined || raw === null || raw === '') return '—';
  if (typeof raw === 'number' || /^\d+$/.test(String(raw).trim())) {
    const totalSec = Math.max(0, Math.round(Number(raw)));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
  }
  return String(raw);
}

/**
 * Returns structured tokens [{ value, dim? }] for safe JSX rendering without innerHTML.
 */
export function fmtSetParts(set, type) {
  if (!set) return [{ value: '—' }];

  if (
    type === 'weight_and_reps' ||
    type === 'weighted_bodyweight' ||
    type === 'assisted_bodyweight'
  ) {
    const hasKg = set.kg !== undefined && set.kg !== '' && set.kg !== null;
    const hasReps = set.reps !== undefined && set.reps !== '' && set.reps !== null;
    return [
      { value: hasKg ? `${set.kg} kg` : '—' },
      { value: '×', dim: true },
      { value: hasReps ? String(set.reps) : '—' },
    ];
  }

  if (type === 'distance_and_duration') {
    return [
      { value: fmtDistance(set.distance) },
      { value: '·', dim: true },
      { value: fmtDurationValue(set.time) },
    ];
  }

  if (type === 'weight_and_distance') {
    const hasKg = set.kg !== undefined && set.kg !== '' && set.kg !== null;
    return [
      { value: hasKg ? `${set.kg} kg` : '—' },
      { value: '·', dim: true },
      { value: fmtDistance(set.distance) },
    ];
  }

  if (type === 'duration_and_weight' || type === 'weight_and_duration') {
    const hasKg = set.kg !== undefined && set.kg !== '' && set.kg !== null;
    return [
      { value: hasKg ? `${set.kg} kg` : '—' },
      { value: '·', dim: true },
      { value: fmtDurationValue(set.time) },
    ];
  }

  if (type === 'bodyweight_reps' || type === 'bodyweight_and_reps') {
    return [
      { value: set.reps !== undefined && set.reps !== '' ? String(set.reps) : '—' },
      { value: 'reps', dim: true },
    ];
  }

  if (type === 'duration') {
    return [{ value: fmtDurationValue(set.time) }];
  }

  if (type === 'distance') {
    return [{ value: fmtDistance(set.distance) }];
  }

  const entries = Object.entries(set).filter(
    ([k, v]) => k !== '_id' && v !== undefined && v !== '' && v !== null
  );
  if (entries.length === 0) return [{ value: '—' }];

  const parts = [];
  entries.forEach(([k, v], idx) => {
    if (idx > 0) parts.push({ value: '·', dim: true });
    parts.push({ value: k === 'time' ? fmtDurationValue(v) : String(v) });
    if (k !== 'time') parts.push({ value: k, dim: true });
  });
  return parts;
}

export function setKg(set) {
  if (!set) return 0;
  const kg = parseFloat(set.kg);
  const reps = parseInt(set.reps, 10);
  return (Number.isNaN(kg) ? 0 : kg) * (Number.isNaN(reps) ? 0 : reps);
}

export function estOneRm(sets) {
  let best = null;
  const setsArr = Array.isArray(sets) ? sets : Object.values(sets || {});
  setsArr.forEach((s) => {
    const kg = parseFloat(s?.kg);
    const reps = parseInt(s?.reps, 10);
    if (Number.isNaN(kg) || kg <= 0 || Number.isNaN(reps) || reps <= 0) return;
    const est = reps === 1 ? kg : kg * (1 + reps / 30);
    if (!best || est > best.est) best = { est };
  });
  return best ? Math.round(best.est * 2) / 2 : null;
}

export function fmtWhen(dateVal, startTime) {
  let out = '';
  const dSrc = dateVal || startTime;
  if (dSrc) {
    const d = new Date(dSrc);
    if (!Number.isNaN(d.getTime())) {
      out = d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } else if (dateVal) {
      out = String(dateVal);
    }
  }

  if (startTime) {
    const t =
      typeof startTime === 'number' || /^\d+$/.test(String(startTime).trim())
        ? new Date(Number(startTime))
        : new Date(startTime);
    if (!Number.isNaN(t.getTime())) {
      const timeStr = t.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      out = out ? `${out} · ${timeStr}` : timeStr;
    }
  }

  return out || '—';
}

export function fmtPostDuration(totalTime) {
  return formatTotalTime(totalTime);
}

export function normalizePostExercises(rawExercises) {
  if (!rawExercises) return [];

  if (Array.isArray(rawExercises)) {
    return rawExercises.map((item, idx) => {
      const exerciseObj = item?.exercise;
      let name = 'Exercise';
      let type = item?.type || 'weight_and_reps';

      if (typeof exerciseObj === 'object' && exerciseObj !== null) {
        name = exerciseObj.name || name;
        const rawType = exerciseObj.exercise_type;
        const resolvedType =
          typeof rawType === 'object' && rawType !== null ? rawType.type : rawType;
        type = item?.type || resolvedType || type;
      } else if (typeof exerciseObj === 'string' && exerciseObj) {
        name = item?.name || exerciseObj;
      } else if (item?.name) {
        name = item.name;
      }

      const sets = Array.isArray(item?.sets)
        ? item.sets
        : item?.sets && typeof item.sets === 'object'
          ? Object.values(item.sets)
          : [];

      return {
        key: item?._id || exerciseObj?._id || exerciseObj?.id || `${name}-${idx}`,
        name,
        type,
        notes: item?.notes || '',
        sets,
      };
    });
  }

  if (typeof rawExercises === 'object') {
    return Object.entries(rawExercises).map(([name, item], idx) => {
      const sets = Array.isArray(item?.sets)
        ? item.sets
        : item?.sets && typeof item.sets === 'object'
          ? Object.values(item.sets)
          : [];
      return {
        key: `${name}-${idx}`,
        name,
        type: item?.type || 'weight_and_reps',
        notes: item?.notes || '',
        sets,
      };
    });
  }

  return [];
}

export async function resolvePostAuthor(wk, currentUser) {
  if (!wk) return { id: '', name: '1RM Lifter', username: '', self: false };

  const currentUserId = String(currentUser?.id || currentUser?._id || '');
  const wkUser = wk.user;
  const wkUserId = String(wkUser?._id || wkUser?.id || wkUser || '');
  const isSelf = Boolean(currentUserId && wkUserId && currentUserId === wkUserId);

  if (typeof wkUser === 'object' && wkUser !== null && wkUser.name) {
    return {
      id: wkUserId,
      name: wkUser.name,
      username: wkUser.username || '',
      self: isSelf,
    };
  }

  if (isSelf) {
    return {
      id: wkUserId,
      name: currentUser.name,
      username: currentUser.username || '',
      self: true,
    };
  }

  if (wkUserId && wkUserId.length === 24) {
    const userObj = await getUserById(wkUserId);
    if (userObj?.name) {
      return {
        id: wkUserId,
        name: userObj.name,
        username: userObj.username || '',
        self: false,
      };
    }
  }

  return { id: wkUserId, name: '1RM Lifter', username: '', self: false };
}
