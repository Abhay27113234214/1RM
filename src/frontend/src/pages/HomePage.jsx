import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeNavbar from '../components/home/HomeNavbar';
import HomeRail from '../components/home/HomeRail';
import NavDrawer from '../components/home/NavDrawer';
import ProfileBanner from '../components/home/ProfileBanner';
import ResumeFloat from '../components/home/ResumeFloat';
import StartWorkoutCard from '../components/home/StartWorkoutCard';
import WorkoutCard from '../components/workout/WorkoutCard';
import { useFlashMessages } from '../hooks/useFlashMessages';
import { useToast } from '../hooks/useToast';
import { authenticate, getCurrentUser, logout } from '../services/authService';
import { getWorkouts } from '../services/workoutService';
import {
  computeUserStats,
  getWorkoutAuthorId,
  localDateKey,
} from '../utils/workoutFormatters';
import '../styles/homePage.css';

const PAGE_SIZE = 10;

export default function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  useFlashMessages({
    workout_completed: () => {
      localStorage.removeItem('current_user_workout');
    },
  });

  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 10
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const signOutTimerRef = useRef(null);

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
    document.title = '1RM ✱ Home';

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
      const list = await getWorkouts({}, { date: -1 });
      if (cancelled) return;

      setWorkouts(Array.isArray(list) ? list : []);
      setLoading(false);
    }

    bootstrap();

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      if (signOutTimerRef.current) clearTimeout(signOutTimerRef.current);
    };
  }, [navigate]);

  const handleSignOut = useCallback(() => {
    logout();
    showToast('Signed out ✱ see you at the rack.');
    signOutTimerRef.current = setTimeout(() => {
      navigate('/?message=logged_out&status=success', { replace: true });
    }, 900);
  }, [navigate, showToast]);

  const handleWorkoutChange = useCallback((workoutId, updater) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        const id = w._id || w.id;
        if (String(id) !== String(workoutId)) return w;
        return typeof updater === 'function' ? updater(w) : { ...w, ...updater };
      })
    );
  }, []);

  const currentUserId = String(currentUser?.id || currentUser?._id || '');
  const todayKey = localDateKey();

  const { mineToday, feedList, userStats } = useMemo(() => {
    const mine = [];
    const others = [];

    workouts.forEach((w) => {
      const wUserId = getWorkoutAuthorId(w);
      const wDate = localDateKey(w.date || w.createdAt || w.start_time);

      if (currentUserId && wUserId === currentUserId) {
        if (wDate === todayKey) mine.push(w);
      } else {
        others.push(w);
      }
    });

    return {
      mineToday: mine,
      feedList: others,
      userStats: computeUserStats(workouts, currentUserId),
    };
  }, [workouts, currentUserId, todayKey]);

  const visibleFeed = feedList.slice(0, visibleCount);
  const hasMoreFeed = feedList.length > visibleCount;

  return (
    <div className="home-page">
      <HomeNavbar
        scrolled={scrolled}
        currentUser={currentUser}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
      />

      <ProfileBanner incomplete={currentUser?.incomplete === true} />

      <NavDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentUser={currentUser}
        onSignOut={handleSignOut}
      />

      {/* Greeting */}
      <section className="wrap greet">
        <div className="eyebrow">Home feed</div>
        <h1>
          Your people <em>showed up.</em>
        </h1>
        <p className="greet-sub">
          Sessions from lifters you follow — fresh from the floor. Cheer them, steal the program,
          then log your own.
        </p>
        <div className="greet-chips">
          <span className="gchip">
            <b>✱ {userStats.streak}</b> day streak
          </span>
          <span className="gchip">
            <b>{userStats.totalSessions}</b> sessions
          </span>
          <span className="gchip">
            <b>{userStats.thisWeek}</b> this week
          </span>
          <span className="gchip">
            <b>{Array.isArray(currentUser?.exercises) ? currentUser.exercises.length : 0}</b> PRs
          </span>
        </div>
        <div className="greet-date" id="todayLine">
          <b>✱</b> {todayFormatted} <span className="live-dot" />
        </div>
      </section>

      <main className="wrap home">
        <section className="feed-col">
          <StartWorkoutCard visible={!loading && mineToday.length === 0} />

          {mineToday.length > 0 && (
            <div className="my-today" id="myToday">
              <div className="my-today-lbl">your sessions today</div>
              {mineToday.map((workout) => (
                <WorkoutCard
                  key={workout._id || workout.id}
                  workout={workout}
                  currentUser={currentUser}
                  onWorkoutChange={handleWorkoutChange}
                />
              ))}
            </div>
          )}

          <div className="day-sep">Feed</div>

          <div id="feed">
            {loading ? (
              <div className="feed-state">
                Loading sessions <b>✱</b>
              </div>
            ) : visibleFeed.length === 0 ? (
              <div className="feed-state">
                No feed sessions yet — start a workout or follow more lifters <b>✱</b>
              </div>
            ) : (
              visibleFeed.map((workout) => (
                <WorkoutCard
                  key={workout._id || workout.id}
                  workout={workout}
                  currentUser={currentUser}
                  onWorkoutChange={handleWorkoutChange}
                />
              ))
            )}
          </div>

          {!loading && hasMoreFeed && (
            <div className="load-wrap">
              <button
                type="button"
                className="btn-quiet"
                id="loadMore"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Load older sessions ✱
              </button>
            </div>
          )}
        </section>

        <HomeRail currentUser={currentUser} workouts={workouts} />
      </main>

      <footer>
        <b>✱</b> 1RM © 2026 — made for the ones who show up.
      </footer>

      <ResumeFloat />
    </div>
  );
}
