import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import EditProfileModal from '../components/profile/EditProfileModal';
import MeasureModal from '../components/profile/MeasureModal';
import MonthGlancePanel from '../components/profile/MonthGlancePanel';
import PersonalBestsTab from '../components/profile/PersonalBestsTab';
import ProfileDrawer from '../components/profile/ProfileDrawer';
import ProfileHero from '../components/profile/ProfileHero';
import ProfileNavbar from '../components/profile/ProfileNavbar';
import ProfileRail from '../components/profile/ProfileRail';
import ProgramModal from '../components/profile/ProgramModal';
import SplitsProgramsTab from '../components/profile/SplitsProgramsTab';
import WorkoutCard from '../components/workout/WorkoutCard';
import { useFlashMessages } from '../hooks/useFlashMessages';
import { useToast } from '../hooks/useToast';
import { apiFetch } from '../services/api';
import { authenticate, getCurrentUser, logout } from '../services/authService';
import { getWorkouts } from '../services/workoutService';
import {
  computeProfileStats,
  dayLabel,
  DEFAULT_BIO,
  DEFAULT_SETTINGS,
  getProfileMeta,
  getUserPrograms,
  getUserSettings,
  mapSexToApi,
  mapSexToUi,
  mapTrainingDaysLabel,
  mapTrainingDaysToNumber,
  saveProfileMeta,
  saveUserPrograms,
  saveUserSettings,
} from '../utils/profileHelpers';
import { getWorkoutAuthorId } from '../utils/workoutFormatters';
import '../styles/profilePage.css';

const PAGE_SIZE = 10;

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  useFlashMessages();

  const pageRef = useRef(null);
  const signOutTimerRef = useRef(null);

  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 10
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('tabSessions');
  const [loading, setLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState(null);
  const [myWorkouts, setMyWorkouts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [profileMeta, setProfileMeta] = useState({
    name: 'Alex Kowalski',
    bio: DEFAULT_BIO,
    socialLinks: {
      instagram: 'alexk_fit',
      youtube: 'alexk_fit',
      twitter: 'alexk_fit',
      website: '',
    },
    followersCount: '0',
    followingCount: '0',
  });

  const [measurements, setMeasurements] = useState({
    height: '182',
    weight: '84.5',
    bodyFat: '14.2',
    age: '27',
  });

  const [preferences, setPreferences] = useState({
    goal: 'Build muscle',
    experience: 'Intermediate',
    trainingDays: '6-7',
    sex: 'Man',
  });

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [programs, setPrograms] = useState(() => getUserPrograms());

  const [editModalState, setEditModalState] = useState({ open: false, key: 0 });
  const [measureModalState, setMeasureModalState] = useState({ open: false, key: 0 });
  const [programModalState, setProgramModalState] = useState({ open: false, key: 0 });

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  useEffect(() => {
    document.title = '1RM ✱ Your Profile';

    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let cancelled = false;

    async function bootstrap() {
      const ok = await authenticate();
      if (cancelled) return;

      if (!ok) {
        logout();
        navigate('/?message=not_logged_in&from=home&status=error', {
          replace: true,
        });
        return;
      }

      const user = await getCurrentUser();
      if (cancelled) return;

      if (!user) {
        logout();
        navigate('/?message=not_logged_in&from=home&status=error', {
          replace: true,
        });
        return;
      }

      setCurrentUser(user);
      setProfileMeta(getProfileMeta(user));
      setSettings(getUserSettings(user));

      setMeasurements({
        height:
          user?.measurements?.height !== undefined &&
          user?.measurements?.height !== null
            ? String(user.measurements.height)
            : '182',
        weight:
          user?.measurements?.weight !== undefined &&
          user?.measurements?.weight !== null
            ? String(user.measurements.weight)
            : '84.5',
        bodyFat:
          user?.measurements?.body_fat !== undefined &&
          user?.measurements?.body_fat !== null
            ? String(user.measurements.body_fat)
            : '14.2',
        age:
          user?.age !== undefined && user?.age !== null
            ? String(user.age)
            : '27',
      });

      setPreferences({
        goal: user?.main_goal || 'Build muscle',
        experience: user?.experience || 'Intermediate',
        trainingDays: mapTrainingDaysLabel(user?.training_days),
        sex: mapSexToUi(user?.sex),
      });

      const currentUserId = String(user?.id || user?._id || '');
      const allWorkouts = await getWorkouts({}, { date: -1 });
      if (cancelled) return;

      const mine = (Array.isArray(allWorkouts) ? allWorkouts : []).filter(
        (w) => getWorkoutAuthorId(w) === currentUserId
      );
      setMyWorkouts(mine);
      setLoading(false);
    }

    bootstrap();

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      if (signOutTimerRef.current) clearTimeout(signOutTimerRef.current);
    };
  }, [navigate]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const revealEls = Array.from(root.querySelectorAll('.reveal'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (location.hash === '#settings' || location.hash === '#settingsPanel') {
      const target = document.getElementById('settingsPanel');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [loading, location.hash]);

  const handleScrollToSettings = useCallback(() => {
    document
      .getElementById('settingsPanel')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleSignOut = useCallback(() => {
    logout();
    showToast('Signed out ✱ see you at the rack.');
    signOutTimerRef.current = setTimeout(() => {
      navigate('/?message=logged_out&status=success', { replace: true });
    }, 900);
  }, [navigate, showToast]);

  const handleWorkoutChange = useCallback((workoutId, updater) => {
    setMyWorkouts((prev) =>
      prev.map((w) => {
        const id = w._id || w.id;
        if (String(id) !== String(workoutId)) return w;
        return typeof updater === 'function' ? updater(w) : { ...w, ...updater };
      })
    );
  }, []);

  const stats = useMemo(() => computeProfileStats(myWorkouts), [myWorkouts]);

  const sortedWorkouts = useMemo(() => {
    return [...myWorkouts].sort((a, b) => {
      const dateA = a.date || a.createdAt || a.start_time || '';
      const dateB = b.date || b.createdAt || b.start_time || '';
      return (
        String(dateB).localeCompare(String(dateA)) ||
        (Number(b.start_time) || 0) - (Number(a.start_time) || 0)
      );
    });
  }, [myWorkouts]);

  const visibleWorkouts = sortedWorkouts.slice(0, visibleCount);
  const hasMoreSessions = sortedWorkouts.length > visibleCount;

  const groupedSessions = useMemo(() => {
    const groups = [];
    let lastLabel = null;
    visibleWorkouts.forEach((workout) => {
      const rawDate = workout.date || workout.createdAt || workout.start_time;
      const label = dayLabel(rawDate);
      if (label !== lastLabel) {
        groups.push({ label, items: [workout] });
        lastLabel = label;
      } else {
        groups[groups.length - 1].items.push(workout);
      }
    });
    return groups;
  }, [visibleWorkouts]);

  const openEditModal = useCallback(() => {
    setEditModalState((prev) => ({ open: true, key: prev.key + 1 }));
  }, []);

  const closeEditModal = useCallback(() => {
    setEditModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const openMeasureModal = useCallback(() => {
    setMeasureModalState((prev) => ({ open: true, key: prev.key + 1 }));
  }, []);

  const closeMeasureModal = useCallback(() => {
    setMeasureModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const openProgramModal = useCallback(() => {
    setProgramModalState((prev) => ({ open: true, key: prev.key + 1 }));
  }, []);

  const closeProgramModal = useCallback(() => {
    setProgramModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const handleSaveProfile = useCallback(
    async ({ name, bio, socialLinks }) => {
      const nextMeta = {
        ...profileMeta,
        name,
        bio,
        socialLinks,
      };
      setProfileMeta(nextMeta);

      if (currentUser) {
        const updatedUser = { ...currentUser, name };
        setCurrentUser(updatedUser);
        saveProfileMeta(updatedUser, nextMeta);

        try {
          localStorage.setItem('current_user', JSON.stringify(updatedUser));
        } catch {
          // Ignore storage write errors
        }

        const userId = currentUser.id || currentUser._id;
        if (userId) {
          await apiFetch(`/auth/${userId}`, {
            method: 'PATCH',
            body: { name },
          });
        }
      }

      closeEditModal();
      showToast("Profile updated ✱ lookin' sharp on the rack.");
    },
    [profileMeta, currentUser, closeEditModal, showToast]
  );

  const handleSaveMeasurements = useCallback(
    async (nextVals) => {
      setMeasurements((prev) => ({ ...prev, ...nextVals }));
      closeMeasureModal();
      showToast('Measurements saved ✱ coach recalibrated.');

      const userId = currentUser?.id || currentUser?._id;
      if (userId) {
        const measurePayload = {};
        const h = Number(nextVals.height);
        const w = Number(nextVals.weight);
        const f = Number(nextVals.bodyFat);
        if (!Number.isNaN(h) && h > 0) measurePayload.height = h;
        if (!Number.isNaN(w) && w > 0) measurePayload.weight = w;
        if (!Number.isNaN(f) && f >= 0) measurePayload.body_fat = f;

        if (Object.keys(measurePayload).length > 0) {
          await apiFetch(`/auth/${userId}`, {
            method: 'PATCH',
            body: { measurements: measurePayload },
          });
        }
      }
    },
    [currentUser, closeMeasureModal, showToast]
  );

  const handlePreferenceChange = useCallback(
    async (key, value) => {
      setPreferences((prev) => ({ ...prev, [key]: value }));
      showToast('Preferences saved ✱ coach recalibrated.');

      const userId = currentUser?.id || currentUser?._id;
      if (!userId) return;

      const patchBody = {};
      if (key === 'goal') patchBody.main_goal = value;
      if (key === 'experience') patchBody.experience = value;
      if (key === 'trainingDays') {
        patchBody.training_days = mapTrainingDaysToNumber(value);
      }
      if (key === 'sex') patchBody.sex = mapSexToApi(value);

      if (Object.keys(patchBody).length > 0) {
        await apiFetch(`/auth/${userId}`, {
          method: 'PATCH',
          body: patchBody,
        });
      }
    },
    [currentUser, showToast]
  );

  const handleToggleSetting = useCallback(
    (key, label) => {
      setSettings((prev) => {
        const nextVal = !prev[key];
        const next = { ...prev, [key]: nextVal };
        if (currentUser) saveUserSettings(currentUser, next);
        showToast(`${label}${nextVal ? ' — on ✱' : ' — off.'}`);
        return next;
      });
    },
    [currentUser, showToast]
  );

  const handleSaveProgram = useCallback(
    (newProg) => {
      setPrograms((prev) => {
        const next = [newProg, ...prev];
        saveUserPrograms(next);
        return next;
      });
      closeProgramModal();
      showToast('Program created ✱ ready to hit the rack.');
    },
    [closeProgramModal, showToast]
  );

  const handleDeleteProgram = useCallback(
    (id) => {
      setPrograms((prev) => {
        const next = prev.filter((p) => p.id !== id);
        saveUserPrograms(next);
        return next;
      });
      showToast('Program removed ✱');
    },
    [showToast]
  );

  const displayName = profileMeta.name || currentUser?.name || 'Alex Kowalski';

  return (
    <div className="profile-page" ref={pageRef}>
      <ProfileNavbar
        scrolled={scrolled}
        displayName={displayName}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
        onOpenEditModal={openEditModal}
      />

      <ProfileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        displayName={displayName}
        longestStreak={stats.longestStreak}
        onScrollToSettings={handleScrollToSettings}
        onSignOut={handleSignOut}
      />

      <ProfileHero
        todayFormatted={todayFormatted}
        displayName={displayName}
        username={currentUser?.username}
        bio={profileMeta.bio}
        socialLinks={profileMeta.socialLinks}
        followersCount={profileMeta.followersCount}
        followingCount={profileMeta.followingCount}
        workoutCount={myWorkouts.length}
        bestWeek={stats.bestWeek}
        totalVolume={stats.totalVolume}
        activeDaysCount={stats.activeDaysCount}
        measurements={measurements}
        preferences={preferences}
        onOpenEditModal={openEditModal}
        onSignOut={handleSignOut}
      />

      <MonthGlancePanel stats={stats} />

      <main className="wrap">
        <div className="profile-dashboard">
          <div className="feed-col">
            <div className="content-tabs-wrap">
              <div className="content-tabs" role="tablist" aria-label="Profile views">
                <button
                  type="button"
                  className={`c-tab ${activeTab === 'tabSessions' ? 'active' : ''}`}
                  id="tabBtnSessions"
                  role="tab"
                  aria-selected={activeTab === 'tabSessions'}
                  onClick={() => setActiveTab('tabSessions')}
                >
                  <span className="tab-mark">✱</span> Recent Sessions
                </button>
                <button
                  type="button"
                  className={`c-tab ${activeTab === 'tabPrs' ? 'active' : ''}`}
                  id="tabBtnPrs"
                  role="tab"
                  aria-selected={activeTab === 'tabPrs'}
                  onClick={() => setActiveTab('tabPrs')}
                >
                  <span className="tab-mark">⚡</span> Personal Bests
                </button>
                <button
                  type="button"
                  className={`c-tab ${activeTab === 'tabSplits' ? 'active' : ''}`}
                  id="tabBtnSplits"
                  role="tab"
                  aria-selected={activeTab === 'tabSplits'}
                  onClick={() => setActiveTab('tabSplits')}
                >
                  <span className="tab-mark">📋</span> Splits &amp; Programs
                </button>
              </div>
            </div>

            {/* TAB VIEW 1: RECENT SESSIONS */}
            <div
              className={`tab-view ${activeTab === 'tabSessions' ? 'active' : ''}`}
              id="tabSessions"
              role="tabpanel"
              aria-labelledby="tabBtnSessions"
              hidden={activeTab !== 'tabSessions'}
            >
              <div className="day-sep">Training History</div>
              <div id="myFeed">
                {loading ? (
                  <div className="day-sep">Loading sessions ✱</div>
                ) : groupedSessions.length === 0 ? (
                  <div className="day-sep">nothing logged yet</div>
                ) : (
                  groupedSessions.map((group) => (
                    <Fragment key={group.label}>
                      <div className="day-sep">{group.label}</div>
                      {group.items.map((workout) => (
                        <WorkoutCard
                          key={workout._id || workout.id}
                          workout={workout}
                          currentUser={currentUser}
                          onWorkoutChange={handleWorkoutChange}
                        />
                      ))}
                    </Fragment>
                  ))
                )}
              </div>
              {!loading && hasMoreSessions && (
                <div className="load-wrap">
                  <button
                    type="button"
                    className="act"
                    id="loadMore"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load older sessions
                  </button>
                </div>
              )}
            </div>

            {/* TAB VIEW 2: PERSONAL BESTS */}
            <PersonalBestsTab hidden={activeTab !== 'tabPrs'} />

            {/* TAB VIEW 3: SPLITS & PROGRAMS */}
            <SplitsProgramsTab
              hidden={activeTab !== 'tabSplits'}
              programs={programs}
              onOpenProgramModal={openProgramModal}
              onDeleteProgram={handleDeleteProgram}
            />
          </div>

          <ProfileRail
            measurements={measurements}
            preferences={preferences}
            settings={settings}
            onOpenMeasureModal={openMeasureModal}
            onPreferenceChange={handlePreferenceChange}
            onToggleSetting={handleToggleSetting}
          />
        </div>
      </main>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>
            the rack remembers <b>✱</b> {stats.longestStreak || 34} days and counting{' '}
            <b>✱</b> earn the next plate <b>✱</b> rest is training too <b>✱</b> no skipped
            mondays <b>✱</b> progressive overload <b>✱</b> show up anyway <b>✱</b> trust
            the process <b>✱</b>
          </span>
          <span>
            the rack remembers <b>✱</b> {stats.longestStreak || 34} days and counting{' '}
            <b>✱</b> earn the next plate <b>✱</b> rest is training too <b>✱</b> no skipped
            mondays <b>✱</b> progressive overload <b>✱</b> show up anyway <b>✱</b> trust
            the process <b>✱</b>
          </span>
        </div>
      </div>

      <footer>
        <div className="wrap">
          <b>✱</b> 1RM © 2026 — made for the ones who show up.
        </div>
      </footer>

      <EditProfileModal
        isOpen={editModalState.open}
        formKey={editModalState.key}
        onClose={closeEditModal}
        initialName={displayName}
        username={currentUser?.username}
        email={currentUser?.email}
        initialBio={profileMeta.bio}
        initialSocialLinks={profileMeta.socialLinks}
        onSave={handleSaveProfile}
      />

      <MeasureModal
        isOpen={measureModalState.open}
        formKey={measureModalState.key}
        onClose={closeMeasureModal}
        measurements={measurements}
        onSave={handleSaveMeasurements}
      />

      <ProgramModal
        isOpen={programModalState.open}
        formKey={programModalState.key}
        onClose={closeProgramModal}
        onSave={handleSaveProgram}
      />
    </div>
  );
}
