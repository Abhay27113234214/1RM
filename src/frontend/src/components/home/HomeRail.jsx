import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getWorkoutAuthorId,
  localDateKey,
  workoutVolume,
} from '../../utils/workoutFormatters';

const SUGGESTED_LIFTERS = [
  { id: 's-1', initials: 'DM', color: '#D6486F', name: 'Dorian M.', handle: '@dorianbench · Paris' },
  { id: 's-2', initials: 'AS', color: '#1E9E6A', name: 'Aiko S.', handle: '@aikoruns · Tokyo' },
  { id: 's-3', initials: 'NH', color: '#3B6FE0', name: 'Nina H.', handle: '@ninapulls · Berlin' },
];

const FRESH_PRS = [
  { who: 'Marta K.', lift: 'back squat', val: '120 kg' },
  { who: 'Elif T.', lift: 'snatch', val: '68 kg' },
  { who: 'Dorian M.', lift: 'bench press', val: '100 kg' },
];

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeRail({ currentUser, workouts }) {
  const railRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);
  const [followedMap, setFollowedMap] = useState({});

  const weekSummary = useMemo(() => {
    const currentUserId = String(currentUser?.id || currentUser?._id || '');
    const mine = (Array.isArray(workouts) ? workouts : []).filter(
      (w) => getWorkoutAuthorId(w) === currentUserId
    );

    const now = new Date();
    const todayIdx = (now.getDay() + 6) % 7; // 0 = Monday
    const monday = new Date(now);
    monday.setDate(now.getDate() - todayIdx);

    const weekKeys = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return localDateKey(d);
    });

    const perDay = Array(7).fill(0);
    let weekSessions = 0;
    let weekVol = 0;

    mine.forEach((w) => {
      const rawDate = w.date || w.createdAt || w.start_time;
      const wDateStr = localDateKey(rawDate);
      const dayIndex = weekKeys.indexOf(wDateStr);
      if (dayIndex !== -1) {
        perDay[dayIndex] += 1;
        weekSessions += 1;
        weekVol += workoutVolume(w);
      }
    });

    const rawGoal = currentUser?.training_days || currentUser?.trainingDays;
    let goal = 5;
    if (typeof rawGoal === 'number' && rawGoal > 0) {
      goal = rawGoal;
    } else if (typeof rawGoal === 'string' && rawGoal.includes('-')) {
      goal = parseInt(rawGoal.split('-')[1], 10) || 5;
    } else if (rawGoal) {
      goal = parseInt(rawGoal, 10) || 5;
    }

    return {
      todayIdx,
      perDay,
      weekSessions,
      weekVol: Math.round(weekVol).toLocaleString('en-US'),
      goal,
    };
  }, [workouts, currentUser]);

  useEffect(() => {
    const railEl = railRef.current;
    if (!railEl) return;

    const syncDots = () => {
      const slides = Array.from(railEl.children);
      if (!slides.length) return;
      const left = railEl.getBoundingClientRect().left;
      let idx = 0;
      let best = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.getBoundingClientRect().left - left - 20);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
      setActiveDot(idx);
    };

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncDots);
    };

    railEl.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncDots);
    syncDots();

    return () => {
      cancelAnimationFrame(rafId);
      railEl.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncDots);
    };
  }, []);

  const toggleFollow = (id) => {
    setFollowedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <>
      <aside className="rail" ref={railRef}>
        <div className="offset-wrap offset-sm reveal">
          <div className="panel-flat">
            <div className="r-h">Your week</div>
            <div className="wk">
              {weekSummary.perDay.map((count, i) => {
                const classes = [];
                if (count === 1) classes.push('l2');
                if (count >= 2) classes.push('l4');
                if (i === weekSummary.todayIdx) classes.push('today');
                return <i key={i} className={classes.join(' ')} />;
              })}
            </div>
            <div className="wk-lbls">
              {WEEK_LABELS.map((lbl, idx) => (
                <span key={idx}>{lbl}</span>
              ))}
            </div>
            <div className="hs-row">
              <div>
                <div className="hv">{weekSummary.weekSessions}</div>
                <div className="hl">/ {weekSummary.goal} sessions</div>
              </div>
              <div>
                <div className="hv">{weekSummary.weekVol}</div>
                <div className="hl">kg volume</div>
              </div>
            </div>
          </div>
        </div>

        <div className="panel-flat reveal">
          <div className="r-h">Lifters to follow</div>
          {SUGGESTED_LIFTERS.map((lifter) => {
            const isFollowing = Boolean(followedMap[lifter.id]);
            return (
              <div key={lifter.id} className="f-row">
                <span className="av sm" style={{ background: lifter.color }}>
                  {lifter.initials}
                </span>
                <div className="f-id">
                  <div className="f-nm">{lifter.name}</div>
                  <div className="f-hd">{lifter.handle}</div>
                </div>
                <button
                  type="button"
                  className={`f-btn ${isFollowing ? 'on' : ''}`}
                  data-action="follow"
                  onClick={() => toggleFollow(lifter.id)}
                >
                  {isFollowing ? 'Following ✱' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="panel-flat reveal">
          <div className="r-h">Fresh PRs</div>
          {FRESH_PRS.map((pr) => (
            <div key={`${pr.who}-${pr.lift}`} className="pr-row">
              <span className="w">{pr.who}</span>
              <span className="l">{pr.lift}</span>
              <span className="v">{pr.val}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className="rail-dots" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className={activeDot === i ? 'on' : ''} />
        ))}
      </div>
    </>
  );
}
