import { localDateKey, workoutVolume } from './workoutFormatters';

export const DEFAULT_BIO =
  '"Show up. Put in the work. The rack remembers every kilo." Everything below is yours alone — edit any number and the smart coach recalibrates on the spot.';

export const DEFAULT_PROGRAMS = [
  {
    id: 'prog-1',
    title: 'Push Day A — Chest, Delts & Triceps',
    focus: 'Chest & Anterior Delts',
    schedule: 'Monday · Day 1',
    color: '#FF4A11',
    exercises: [
      'Barbell Bench Press · 4 × 6',
      'Incline Dumbbell Press · 3 × 8',
      'Seated Overhead Press · 3 × 8',
      'Weighted Dips · 3 × 12',
      'Lateral Raises · 4 × 15',
    ],
    cue: '2s eccentric on bench press. Drive upper back into the pad. Rest 2–3m on heavy sets.',
    isDefault: true,
  },
  {
    id: 'prog-2',
    title: 'Pull Day A — Lats & Posterior Chain',
    focus: 'Back, Rear Delts & Biceps',
    schedule: 'Tuesday · Day 2',
    color: '#3B6FE0',
    exercises: [
      'Conventional Deadlift · 4 × 4',
      'Weighted Pull-ups · 4 × 6',
      'Barbell Chest-Supported Row · 3 × 8',
      'Face Pulls · 3 × 20',
      'Incline DB Curls · 3 × 12',
    ],
    cue: 'Lock lats in before breaking the floor. Pull elbow back rather than curling weight.',
    isDefault: true,
  },
  {
    id: 'prog-3',
    title: 'Leg Day A — Quad & Knee Flexion',
    focus: 'Quads, Calves & Abs',
    schedule: 'Wednesday · Day 3',
    color: '#1E9E6A',
    exercises: [
      'Barbell Back Squat · 4 × 6',
      'Romanian Deadlift · 3 × 8',
      'Bulgarian Split Squat · 3 × 10',
      'Standing Calf Raise · 4 × 15',
      'Hanging Leg Raise · 3 × 15',
    ],
    cue: 'Hit full depth with brace. Push floor apart on squat ascent.',
    isDefault: true,
  },
  {
    id: 'prog-4',
    title: 'Upper Power — Density & Volume',
    focus: 'Upper Body Power & Hypertrophy',
    schedule: 'Friday · Day 5',
    color: '#D89B0B',
    exercises: [
      'Paused Bench Press · 3 × 3',
      'Barbell Pendlay Row · 4 × 6',
      'Overhead Press · 3 × 6',
      'Incline Hammer Curls · 3 × 12',
      'Overhead Cable Ext · 3 × 15',
    ],
    cue: 'Strict pause at chest before pressing. Zero leg drive on Pendlay rows.',
    isDefault: true,
  },
];

export const DEFAULT_SETTINGS = {
  kilograms: true,
  restTimer: true,
  soundEffects: false,
  weeklyReport: true,
};

export function getUserStorageId(user) {
  return String(user?.id || user?._id || user?.username || 'user');
}

export function getProfileMeta(user) {
  const uid = getUserStorageId(user);
  let data = {};
  try {
    const stored = localStorage.getItem(`user_profile_meta_${uid}`);
    if (stored) data = JSON.parse(stored);
  } catch {
    // Ignore storage read errors
  }

  return {
    name: data.name || user?.name || 'Alex Kowalski',
    bio:
      data.bio !== undefined
        ? data.bio
        : user?.bio || DEFAULT_BIO,
    socialLinks: data.socialLinks ||
      user?.socialLinks || {
        instagram: 'alexk_fit',
        youtube: 'alexk_fit',
        twitter: 'alexk_fit',
        website: '',
      },
    followersCount:
      data.followersCount ||
      (Array.isArray(user?.followers) ? user.followers.length : user?.followersCount) ||
      '0',
    followingCount:
      data.followingCount ||
      (Array.isArray(user?.following) ? user.following.length : user?.followingCount) ||
      '0',
  };
}

export function saveProfileMeta(user, meta) {
  const uid = getUserStorageId(user);
  try {
    localStorage.setItem(`user_profile_meta_${uid}`, JSON.stringify(meta));
  } catch {
    // Ignore storage write errors
  }
}

export function getUserPrograms() {
  try {
    const stored = localStorage.getItem('user_programs');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PROGRAMS;
}

export function saveUserPrograms(progs) {
  try {
    localStorage.setItem('user_programs', JSON.stringify(progs));
  } catch {
    // Ignore storage write errors
  }
}

export function getUserSettings(user) {
  const uid = getUserStorageId(user);
  try {
    const stored = localStorage.getItem(`user_settings_${uid}`);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_SETTINGS;
}

export function saveUserSettings(user, settings) {
  const uid = getUserStorageId(user);
  try {
    localStorage.setItem(`user_settings_${uid}`, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}

export function fmtInt(n) {
  return Math.round(n || 0).toLocaleString('en-US');
}

export function cleanHandle(val) {
  return String(val || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/^(instagram\.com|youtube\.com|x\.com|twitter\.com)\/?/i, '')
    .replace(/^@/, '')
    .replace(/\/$/, '');
}

export function dayLabel(dateVal) {
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return 'Session';
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const checkD = new Date(d);
  checkD.setHours(0, 0, 0, 0);
  const diff = Math.round((t - checkD) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function groupWorkoutsByDay(workouts) {
  const byDay = {};
  (Array.isArray(workouts) ? workouts : []).forEach((w) => {
    const rawDate = w.date || w.createdAt || w.start_time;
    if (!rawDate) return;
    const dk = localDateKey(new Date(rawDate));
    if (!dk) return;
    if (!byDay[dk]) byDay[dk] = { sessions: 0, volume: 0 };
    byDay[dk].sessions += 1;
    byDay[dk].volume += workoutVolume(w);
  });
  return byDay;
}

export function intensityFor(entry) {
  if (!entry) return 0;
  if (entry.sessions >= 2) return 4;
  if (entry.volume >= 9000) return 4;
  if (entry.volume >= 6000) return 3;
  if (entry.volume >= 2500) return 2;
  return 1;
}

export function tooltipFor(entry, label) {
  if (!entry) return `${label} · rest day`;
  const vol = Math.round(entry.volume).toLocaleString('en-US');
  return `${label} · ${entry.sessions} session${entry.sessions > 1 ? 's' : ''}${
    entry.volume > 0 ? ` · ${vol} kg` : ' · bodyweight / cardio'
  }`;
}

export function computeProfileStats(myWorkouts) {
  const list = Array.isArray(myWorkouts) ? myWorkouts : [];
  const byDay = groupWorkoutsByDay(list);
  const keys = Object.keys(byDay).sort();

  let longestStreak = 0;
  let run = 0;
  let prev = null;
  keys.forEach((k) => {
    const d = new Date(`${k}T00:00:00`);
    run = prev && d - prev === 86400000 ? run + 1 : 1;
    if (run > longestStreak) longestStreak = run;
    prev = d;
  });

  const weeks = {};
  list.forEach((w) => {
    const rawDate = w.date || w.createdAt || w.start_time;
    if (!rawDate) return;
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return;
    const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const wk = localDateKey(monday);
    weeks[wk] = (weeks[wk] || 0) + 1;
  });

  const bestWeek = Math.max(0, ...Object.values(weeks));
  const totalVolume = list.reduce((acc, w) => acc + workoutVolume(w), 0);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const thisMonday = new Date(now);
  thisMonday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const lastFourWeeks = [0, 0, 0, 0];

  list.forEach((w) => {
    const rawDate = w.date || w.createdAt || w.start_time;
    if (!rawDate) return;
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return;
    d.setHours(0, 0, 0, 0);
    const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const diff = Math.round((thisMonday - monday) / (7 * 86400000));
    if (diff >= 0 && diff < 4) {
      lastFourWeeks[3 - diff] += workoutVolume(w);
    }
  });

  return {
    byDay,
    longestStreak,
    bestWeek,
    totalVolume,
    activeDaysCount: keys.length,
    lastFourWeeks,
  };
}

export function mapTrainingDaysLabel(trainingDays) {
  if (typeof trainingDays === 'string') {
    if (['2-3', '4-5', '6-7'].includes(trainingDays)) return trainingDays;
  }
  const num = Number(trainingDays);
  if (Number.isFinite(num) && num > 0) {
    if (num <= 3) return '2-3';
    if (num <= 5) return '4-5';
    return '6-7';
  }
  return '6-7';
}

export function mapTrainingDaysToNumber(label) {
  if (label === '2-3') return 3;
  if (label === '4-5') return 5;
  if (label === '6-7') return 6;
  const parsed = parseInt(label, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function mapSexToUi(sex) {
  if (sex === 'Woman' || sex === 'Man') return sex;
  if (sex === 'Other' || sex === 'Non-binary') return 'Non-binary';
  return 'Man';
}

export function mapSexToApi(uiSex) {
  if (uiSex === 'Woman' || uiSex === 'Man') return uiSex;
  return 'Other';
}
