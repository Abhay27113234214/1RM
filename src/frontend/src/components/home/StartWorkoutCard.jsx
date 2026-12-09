import { Link } from 'react-router-dom';

export default function StartWorkoutCard({ visible }) {
  if (!visible) return null;

  return (
    <div className="offset-wrap reveal" id="startWorkout">
      <div className="panel start-panel">
        <div>
          <div className="s-eyebrow">Today · nothing logged</div>
          <h2 className="start-title">
            The rack is <em>waiting.</em>
          </h2>
          <p className="start-sub">
            Start your session and today counts toward the streak.
          </p>
        </div>
        <Link className="btn-primary" to="/workout">
          <span className="sb-plus">+</span>Start workout
          <span className="arr">→</span>
        </Link>
      </div>
    </div>
  );
}
