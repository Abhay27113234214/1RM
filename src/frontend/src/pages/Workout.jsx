import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CreateExerciseDialog from '../components/workout/CreateExerciseDialog';
import ExerciseCard from '../components/workout/ExerciseCard';
import ExerciseSearchDock from '../components/workout/ExerciseSearchDock';
import FinishDialog from '../components/workout/FinishDialog';
import RestTimerDock from '../components/workout/RestTimerDock';
import StatsBar from '../components/workout/StatsBar';
import { useFlashMessages } from '../hooks/useFlashMessages';
import { useRestTimer } from '../hooks/useRestTimer';
import { useToast } from '../hooks/useToast';
import { useWorkoutSession } from '../hooks/useWorkoutSession';
import { useWorkoutTimer } from '../hooks/useWorkoutTimer';
import { authenticate, getCurrentUser, logout } from '../services/authService';
import {
  fetchAllExercises,
  readCachedExercises,
  writeCachedExercises,
} from '../services/exerciseApi';
import { submitWorkoutSession } from '../services/workoutApi';
import { localDateKey } from '../utils/workoutFormatters';
import { compressImage } from '../utils/workoutMetadata';
import '../styles/workout.css';

export default function Workout() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  useFlashMessages();

  const [currentUser, setCurrentUser] = useState(null);
  const [catalog, setCatalog] = useState(() => readCachedExercises());
  const [isFetchingCatalog, setIsFetchingCatalog] = useState(false);
  const [autoFocusUid, setAutoFocusUid] = useState(null);

  const [finishOpen, setFinishOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const mountedRef = useRef(true);
  const fetchingCatalogRef = useRef(false);

  const {
    startedAt,
    exercises,
    stats,
    addExercise,
    removeExercise,
    addSet,
    removeSet,
    updateSetField,
    toggleSetDone,
    toggleNoteBox,
    updateNote,
    clearSession,
  } = useWorkoutSession();

  const { elapsedMs, formattedTime } = useWorkoutTimer(startedAt);
  const restTimer = useRestTimer();

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  const handleUnauthorized = useCallback(() => {
    logout();
    navigate('/?message=not_logged_in&from=workout&status=error', {
      replace: true,
    });
  }, [navigate]);

  const loadExercises = useCallback(async () => {
    if (fetchingCatalogRef.current) return;
    fetchingCatalogRef.current = true;
    await Promise.resolve();
    if (!mountedRef.current) return;
    setIsFetchingCatalog(true);
    const res = await fetchAllExercises();
    fetchingCatalogRef.current = false;
    if (!mountedRef.current) return;
    setIsFetchingCatalog(false);

    if (res.unauthorized) {
      handleUnauthorized();
      return;
    }

    if (res.success) {
      setCatalog(res.exercises);
    } else if (catalog.length === 0) {
      showToast('Could not load exercise list. Check backend connection.', 'error');
    }
  }, [catalog.length, handleUnauthorized, showToast]);

  useEffect(() => {
    mountedRef.current = true;
    document.title = '1RM ✱ Session';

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
    }

    async function initCatalog() {
      if (fetchingCatalogRef.current) return;
      fetchingCatalogRef.current = true;
      const res = await fetchAllExercises();
      fetchingCatalogRef.current = false;
      if (cancelled || !mountedRef.current) return;

      if (res.unauthorized) {
        handleUnauthorized();
        return;
      }

      if (res.success) {
        setCatalog(res.exercises);
      } else if (catalog.length === 0) {
        showToast('Could not load exercise list. Check backend connection.', 'error');
      }
    }

    bootstrap();
    initCatalog();

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectExercise = useCallback(
    (exercise) => {
      const uid = addExercise(exercise);
      setAutoFocusUid(uid);
    },
    [addExercise]
  );

  const handleCustomExerciseCreated = useCallback(
    (created) => {
      setCatalog((prev) => {
        const next = [...prev, created];
        writeCachedExercises(next);
        return next;
      });
      const uid = addExercise(created);
      setAutoFocusUid(uid);
    },
    [addExercise]
  );

  const handleToggleSetDone = useCallback(
    (exUid, setUid) => {
      const completedInfo = toggleSetDone(exUid, setUid);
      if (completedInfo) {
        restTimer.openDock(
          `next · ${completedInfo.exName} · set ${completedInfo.nextSetNo}`
        );
      }
    },
    [restTimer, toggleSetDone]
  );

  const handleOpenFinish = () => {
    if (!stats.exercisesDict || Object.keys(stats.exercisesDict).length === 0) {
      showToast('Workout Cannot be empty!', 'error');
      return;
    }
    setFinishOpen(true);
  };

  const handleSubmitWorkout = async ({ withDetails, title, description, photos }) => {
    if (submitting) return;

    setSubmitting(true);
    try {
      const compressedPhotos = [];
      if (withDetails && photos.length > 0) {
        showToast('Compressing & uploading photos…');
        for (const file of photos) {
          compressedPhotos.push(await compressImage(file));
        }
      }

      const userId = String(currentUser?.id || currentUser?._id || '');
      const res = await submitWorkoutSession({
        title: withDetails ? title.trim() || 'Grinded' : 'Grinded',
        description: withDetails ? description.trim() : '',
        date: localDateKey(),
        userId,
        startedAt,
        elapsedMs,
        totalVolume: stats.totalVolume,
        exercises: stats.exercisesDict,
        photos: withDetails ? compressedPhotos : [],
      });

      if (res.unauthorized) {
        setSubmitting(false);
        showToast('You are not logged in. Redirecting...', 'error');
        setTimeout(() => {
          navigate('/?message=not_logged_in&from=workout&status=error', {
            replace: true,
          });
        }, 500);
        return;
      }

      if (res.success) {
        clearSession();
        setSavedSuccess(true);
        setFinishOpen(false);
        showToast('Workout Completed ✱ Redirecting...');
        navigate('/home?message=workout_completed&from=workout', {
          replace: true,
        });
        return;
      }

      setSubmitting(false);
      if (res.tooLarge) {
        showToast(
          'Workout photos are too large (>10MB). Please remove some photos.',
          'error'
        );
      } else if (res.networkError) {
        showToast('Network error: Could not reach backend server. Try again.', 'error');
      } else {
        showToast(res.reason || 'Could not save the workout. Try again.', 'error');
      }
    } catch {
      setSubmitting(false);
      showToast('Network error: Could not reach backend server. Try again.', 'error');
    }
  };

  return (
    <div className="workout-page">
      <header className="wk-bar sticky top-0 z-40">
        <div className="max-w-[680px] mx-auto! px-4 h-[60px] flex items-center gap-3">
          <Link
            className="wk-logo font-bold tracking-[0.14em] text-[14px] flex items-center gap-[7px] whitespace-nowrap"
            to="/home"
          >
            <span className="wk-mark text-accent inline-block text-[17px]">✱</span>1RM
          </Link>

          <div
            id="barDate"
            className="text-[10px] tracking-[0.18em] uppercase text-muted mx-auto! whitespace-nowrap overflow-hidden text-ellipsis"
          >
            {todayLabel}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="restBtn"
              aria-label="Rest timer"
              onClick={() => restTimer.openDock()}
              className="w-[38px] h-[38px] rounded-full cursor-pointer shrink-0 inline-flex items-center justify-center transition-all duration-200 bg-[rgba(255,74,17,0.08)] border border-[rgba(255,74,17,0.4)] text-accent hover:bg-[rgba(255,74,17,0.15)] hover:border-accent"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9.5v3.5l2.4 2.4" />
                <path d="M9.5 2h5" />
              </svg>
            </button>

            <button
              type="button"
              id="finishBtn"
              onClick={handleOpenFinish}
              className="bg-ink text-white border-none cursor-pointer py-[10px] px-[18px] rounded-full font-bold text-[11px] tracking-[0.12em] uppercase whitespace-nowrap shadow-[0_8px_18px_rgba(255,74,17,0.28)] transition-all duration-250 hover:brightness-108 active:scale-96"
            >
              Finish ✱
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[680px] mx-auto! pt-4 md:pt-[26px] px-4 pb-[calc(130px+env(safe-area-inset-bottom))]">
        <StatsBar
          elapsedTime={formattedTime}
          exerciseCount={stats.exerciseCount}
          totalVolume={stats.totalVolume}
        />

        <div id="exList">
          {exercises.map((ex) => (
            <ExerciseCard
              key={ex.uid}
              exercise={ex}
              autoFocusOnMount={ex.uid === autoFocusUid}
              onRemoveExercise={removeExercise}
              onAddSet={addSet}
              onRemoveSet={removeSet}
              onFieldChange={updateSetField}
              onToggleSetDone={handleToggleSetDone}
              onToggleNote={toggleNoteBox}
              onNoteChange={updateNote}
            />
          ))}
        </div>

        <ExerciseSearchDock
          exercises={catalog}
          isFetching={isFetchingCatalog}
          onSelectExercise={handleSelectExercise}
          onOpenCreateExercise={() => setCreateOpen(true)}
          onEnsureLoaded={loadExercises}
        />
      </main>

      <RestTimerDock
        visible={restTimer.visible}
        isOpen={restTimer.isOpen}
        mode={restTimer.mode}
        selectedSec={restTimer.selectedSec}
        subtitle={restTimer.subtitle}
        timeText={restTimer.timeText}
        progressPct={restTimer.progressPct}
        onClose={restTimer.closeDock}
        onStartRest={restTimer.startRest}
        onAddSeconds={restTimer.addSeconds}
        onSkip={restTimer.skipRest}
      />

      <FinishDialog
        isOpen={finishOpen}
        elapsedTime={formattedTime}
        completedSets={stats.completedSets}
        totalVolume={stats.totalVolume}
        submitting={submitting}
        savedSuccess={savedSuccess}
        onClose={() => setFinishOpen(false)}
        onSubmit={handleSubmitWorkout}
      />

      <CreateExerciseDialog
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onUnauthorized={handleUnauthorized}
        onCreated={handleCustomExerciseCreated}
      />
    </div>
  );
}
