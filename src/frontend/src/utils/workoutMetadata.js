export const FIELD_META = {
  kg: { head: 'kg', ph: 'kg', mode: 'decimal', cls: 's-kg' },
  reps: { head: 'reps', ph: 'reps', mode: 'numeric', cls: 's-reps' },
  time: { head: 'time', ph: 'm:ss', mode: '', cls: 's-time' },
  distance: { head: 'dist', ph: 'm', mode: 'decimal', cls: 's-dist' },
};

export const TYPE_FIELDS = {
  weight_and_reps: ['kg', 'reps'],
  bodyweight_reps: ['reps'],
  weighted_bodyweight: ['kg', 'reps'],
  assisted_bodyweight: ['kg', 'reps'],
  duration: ['time'],
  duration_and_weight: ['kg', 'time'],
  distance_and_duration: ['distance', 'time'],
  weight_and_distance: ['kg', 'distance'],
};

export const FIELD_COLS = {
  kg: 'var(--w-kg)',
  reps: 'var(--w-reps)',
  time: 'var(--w-time)',
  distance: 'var(--w-dist)',
};

export const EQUIPMENT_OPTIONS = [
  'None',
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
];

export const PRIMARY_MUSCLE_OPTIONS = [
  'chest',
  'back',
  'legs',
  'glutes',
  'shoulders',
  'arms',
  'core',
  'full body',
];

export const EXERCISE_TYPE_OPTIONS = [
  { value: 'weight_and_reps', label: 'weight × reps' },
  { value: 'bodyweight_reps', label: 'bodyweight reps' },
  { value: 'weighted_bodyweight', label: 'weighted bodyweight' },
  { value: 'assisted_bodyweight', label: 'assisted bodyweight' },
  { value: 'duration', label: 'duration' },
  { value: 'duration_and_weight', label: 'duration × weight' },
  { value: 'distance_and_duration', label: 'distance × duration' },
  { value: 'weight_and_distance', label: 'weight × distance' },
];

export function fieldsFor(type) {
  return TYPE_FIELDS[type] || TYPE_FIELDS.weight_and_reps;
}

export function colsFor(type) {
  return (
    '28px minmax(0, 1fr) ' +
    fieldsFor(type)
      .map((f) => FIELD_COLS[f])
      .join(' ') +
    ' 38px 28px'
  );
}

export function fieldHead(field, type) {
  if (field === 'kg' && type === 'weighted_bodyweight') return '+kg';
  if (field === 'kg' && type === 'assisted_bodyweight') return 'assist';
  return FIELD_META[field].head;
}

export function fmtClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(ss).padStart(2, '0');
}

export function fmtRest(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function colorForExercise(name = '', muscle = '') {
  const text = `${name} ${muscle}`.toLowerCase();
  if (/(squat|deadlift|lunge|calf|leg|glute|quad|hamstring)/.test(text)) return '#1E9E6A';
  if (/(row|pull|lat|curl|back|bicep)/.test(text)) return '#3B6FE0';
  if (/(plank|crunch|raise|twist|ab|core)/.test(text)) return '#D89B0B';
  if (/(run|cycle|swim|jump|walk|rope|cardio)/.test(text)) return '#D6486F';
  return '#FF4A11';
}

export async function compressImage(file, maxWidth = 1200, quality = 0.75) {
  if (!file || !file.type || !file.type.startsWith('image/')) return file;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const newName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
              resolve(new File([blob], newName, { type: 'image/jpeg' }));
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}
