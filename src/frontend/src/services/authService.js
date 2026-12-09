import { apiFetch, getToken, setToken, clearSessionStorage } from './api';

export async function authenticate() {
  const token = getToken();
  if (!token) return false;

  const res = await apiFetch('/auth', { method: 'GET' });
  return Boolean(res?.success);
}

export async function register(user) {
  const res = await apiFetch('/auth/register', {
    method: 'POST',
    body: user,
  });

  if (res?.success && res?.token) {
    setToken(res.token);
    return { success: true };
  }
  return res || { success: false, reason: 'some_error_occurred' };
}

export async function login(email, password) {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  if (res?.success && res?.token) {
    setToken(res.token);
    return { success: true, user: res.user || null };
  }
  return res || { success: false, reason: 'some_error_occurred' };
}

export function logout() {
  clearSessionStorage();
  localStorage.removeItem('current_user');
  localStorage.removeItem('current_user_workout');
  localStorage.removeItem('current_user_workout_incomplete');
}

export async function getUserById(id) {
  if (!id) return null;
  const res = await apiFetch(`/auth/${id}`, { method: 'GET' });
  if (res?.success && res?.user) {
    return res.user;
  }
  return null;
}

export async function getCurrentUser() {
  const res = await apiFetch('/auth/get', { method: 'GET' });
  if (!res?.success) return null;

  const id = res.id || res._id;
  const baseUser = {
    id,
    _id: id,
    email: res.email,
    username: res.username,
    name: res.name,
  };

  // Enrich with full user profile fields (incomplete, training_days, following, etc.)
  const fullUser = await getUserById(id);
  if (fullUser) {
    return {
      ...fullUser,
      ...baseUser,
      id: id || fullUser._id,
      _id: fullUser._id || id,
    };
  }

  return baseUser;
}

const SEX_MAP = {
  Woman: 'Woman',
  Man: 'Man',
  'Non-binary': 'Other',
};

export async function addMeasurements(measurements, id) {
  if (!id) {
    return { success: false, reason: 'user_not_found' };
  }

  const update = {
    incomplete: false,
    main_goal: measurements.goal,
    experience: measurements.experience,
    training_days: parseInt(measurements.trainingDays, 10) || 0,
  };

  const ageNum = Number(measurements.age);
  if (measurements.age !== '' && measurements.age !== undefined && !Number.isNaN(ageNum) && ageNum > 0) {
    update.age = ageNum;
  }

  if (measurements.sex && SEX_MAP[measurements.sex]) {
    update.sex = SEX_MAP[measurements.sex];
  }

  const measureObj = {};
  const heightNum = Number(measurements.height);
  if (measurements.height !== '' && measurements.height !== undefined && !Number.isNaN(heightNum) && heightNum > 0) {
    measureObj.height = heightNum;
  }
  const weightNum = Number(measurements.weight);
  if (measurements.weight !== '' && measurements.weight !== undefined && !Number.isNaN(weightNum) && weightNum > 0) {
    measureObj.weight = weightNum;
  }
  const bodyFatNum = Number(measurements.bodyFat);
  if (measurements.bodyFat !== '' && measurements.bodyFat !== undefined && !Number.isNaN(bodyFatNum) && bodyFatNum >= 0) {
    measureObj.body_fat = bodyFatNum;
  }

  if (Object.keys(measureObj).length > 0) {
    update.measurements = measureObj;
  }

  return apiFetch(`/auth/${id}`, {
    method: 'PATCH',
    body: update,
  });
}

export async function followUser(id) {
  return apiFetch(`/auth/follow/${id}`, { method: 'PATCH' });
}

export async function unfollowUser(id) {
  return apiFetch(`/auth/unfollow/${id}`, { method: 'PATCH' });
}
