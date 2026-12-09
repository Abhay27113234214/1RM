export function initialsOf(name) {
  let out = '';
  String(name || '')
    .trim()
    .split(/\s+/)
    .forEach((p) => {
      if (p) out += p[0].toUpperCase();
    });
  return out || '✱';
}

export function localDateKey(d = new Date()) {
  const date = d instanceof Date && !Number.isNaN(d.getTime()) ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

export function getProperTimeFromStart(oldTime) {
  if (!oldTime) return 'just now';
  const timeMs = typeof oldTime === 'number' ? oldTime : new Date(oldTime).getTime();
  if (Number.isNaN(timeMs)) return 'just now';
  const elapsed = Date.now() - timeMs;
  if (elapsed < 60000) return 'just now';

  const days = Math.floor(elapsed / 86400000);
  const hours = Math.floor((elapsed % 86400000) / 3600000);
  const minutes = Math.floor((elapsed % 3600000) / 60000);

  let result = '';
  if (days > 0) result += `${days}d `;
  if (hours > 0) result += `${hours}h `;
  if (minutes > 0) result += `${minutes}m`;
  return result.trim() || 'just now';
}

export const trimNum = (v) => String(+(+v).toFixed(1));

export function dotColorFor(name) {
  const n = (name || '').toLowerCase();
  if (/(squat|deadlift|lunge|calf|leg)/.test(n)) return '#1E9E6A';
  if (/(row|pull|lat|curl)/.test(n)) return '#3B6FE0';
  if (/(plank|crunch|raise|twist|ab)/.test(n)) return '#D89B0B';
  if (/(run|cycle|swim|jump|walk|rope)/.test(n)) return '#D6486F';
  return '#FF4A11';
}

function formatSetDuration(rawTime) {
  if (rawTime === undefined || rawTime === null || rawTime === '') return '';
  if (typeof rawTime === 'number') {
    const total = Math.max(0, Math.round(rawTime));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
  }
  return String(rawTime);
}

export function summarizeSet(set) {
  if (!set) return '—';
  const kg = Array.isArray(set) ? parseFloat(set[0]) || 0 : parseFloat(set.kg) || 0;
  const reps = Array.isArray(set) ? parseFloat(set[1]) || 0 : parseFloat(set.reps) || 0;
  const time = Array.isArray(set) ? '' : formatSetDuration(set.time);
  const dist = Array.isArray(set) ? 0 : parseFloat(set.distance) || 0;

  if (kg && reps) return `${reps} × ${trimNum(kg)} kg`;
  if (time && kg) return `${time} · ${trimNum(kg)} kg`;
  if (dist && time) return `${trimNum(dist)} m · ${time}`;
  if (kg && dist) return `${trimNum(kg)} kg · ${trimNum(dist)} m`;
  if (time) return time;
  if (dist) return `${trimNum(dist)} m`;
  if (reps) return `${reps} reps`;
  return '—';
}

export function formatTotalTime(t) {
  if (t === undefined || t === null || t === '') return '—';

  if (typeof t === 'number' || /^\d+$/.test(String(t).trim())) {
    const totalSec = Math.max(0, Math.round(Number(t)));
    if (totalSec === 0) return '—';
    const h = Math.floor(totalSec / 3600);
    let m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (s >= 30 && (h > 0 || m > 0)) m += 1;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m} min`;
    return `${s}s`;
  }

  const p = String(t).split(':').map(Number);
  if (p.some(Number.isNaN)) return String(t);

  const [h, rawM, s] =
    p.length === 3
      ? [p[0], p[1], p[2]]
      : p.length === 2
        ? [0, p[0], p[1]]
        : [0, 0, p[0]];

  const m = s >= 30 ? rawM + 1 : rawM;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m} min`;
  return `${s}s`;
}

export function workoutVolume(w) {
  let v = 0;
  const exercises = Array.isArray(w?.exercises)
    ? w.exercises
    : Object.values(w?.exercises || {});

  exercises.forEach((ex) => {
    const sets = Array.isArray(ex?.sets) ? ex.sets : Object.values(ex?.sets || {});
    sets.forEach((s) => {
      const kg = Array.isArray(s) ? parseFloat(s[0]) || 0 : parseFloat(s?.kg) || 0;
      const reps = Array.isArray(s) ? parseFloat(s[1]) || 0 : parseFloat(s?.reps) || 0;
      v += kg * reps;
    });
  });

  return v;
}

export function getWorkoutAuthorId(w) {
  if (!w) return '';
  if (typeof w.user === 'object' && w.user !== null) {
    return String(w.user._id || w.user.id || '');
  }
  return String(w.user || w.user_id || '');
}

export function computeUserStats(workouts, userId) {
  const mine = (Array.isArray(workouts) ? workouts : []).filter(
    (w) => getWorkoutAuthorId(w) === String(userId || '')
  );

  const daySet = new Set();
  mine.forEach((w) => {
    const raw = w.date || w.createdAt || w.start_time;
    const key = localDateKey(raw);
    if (key) daySet.add(key);
  });

  // Compute current consecutive day streak ending today or yesterday
  let streak = 0;
  const cursor = new Date();
  if (!daySet.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (daySet.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Compute workouts in current Monday-Sunday week
  const now = new Date();
  const todayIdx = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - todayIdx);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  let thisWeek = 0;
  mine.forEach((w) => {
    const d = new Date(w.date || w.createdAt || w.start_time);
    if (!Number.isNaN(d.getTime()) && d >= monday && d <= sunday) {
      thisWeek += 1;
    }
  });

  return {
    totalSessions: mine.length,
    thisWeek,
    streak,
  };
}
