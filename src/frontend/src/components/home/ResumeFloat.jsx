import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function readActiveWorkout() {
  try {
    const raw = localStorage.getItem('current_user_workout');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.exercises || Object.keys(parsed.exercises).length === 0) {
      localStorage.removeItem('current_user_workout');
      return null;
    }
    const exerciseNames = Object.keys(parsed.exercises);
    return {
      lastExercise: exerciseNames[exerciseNames.length - 1] || 'Your session',
      hasTime: Boolean(parsed.startedAt || parsed.start_time),
      timeText: parsed.time || '0:00',
    };
  } catch {
    return null;
  }
}

export default function ResumeFloat() {
  const [activeSession, setActiveSession] = useState(() => readActiveWorkout());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => setActiveSession(readActiveWorkout());
    window.addEventListener('pageshow', sync);

    const onVis = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      window.removeEventListener('pageshow', sync);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (!activeSession) return;
    const id = setTimeout(() => setVisible(true), 350);
    return () => clearTimeout(id);
  }, [activeSession]);

  if (!activeSession) return null;

  return (
    <Link
      className={`resume-float ${visible ? 'on' : ''}`}
      id="resumeFloat"
      to="/workout?message=resume_workout&from=home&status=success"
      aria-label="Resume your workout"
    >
      <span className="rf-star">✱</span>
      <span className="rf-body">
        <span className="rf-lbl">
          workout in progress <span className="live-dot" />
        </span>
        <span className="rf-msg">
          <b id="rfEx">{activeSession.lastExercise}</b> isn&apos;t finished
          {activeSession.hasTime && (
            <span id="rfTimeWrap">
              {' '}
              · <span className="rt" id="rfTime">{activeSession.timeText}</span> in
            </span>
          )}
        </span>
      </span>
      <span className="rf-go">
        Resume <span className="arr">→</span>
      </span>
    </Link>
  );
}
