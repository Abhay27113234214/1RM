import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function ProfileDrawer({
  isOpen,
  onClose,
  displayName,
  longestStreak,
  onScrollToSettings,
  onSignOut,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const rawName = String(displayName || 'Athlete').trim();
  const formattedName = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : 'Athlete';
  const initials = initialsOf(rawName);

  return (
    <>
      <div
        className={`drawer-back ${isOpen ? 'open' : ''}`}
        id="drawerBack"
        onClick={onClose}
      />
      <aside
        className={`drawer ${isOpen ? 'open' : ''}`}
        id="drawer"
        aria-hidden={!isOpen}
      >
        <div className="drawer-head">
          <span className="av lg current_user_initials">{initials}</span>
          <div className="who">
            <div className="drawer-name current_user_name">{formattedName}</div>
            <div className="drawer-streak">
              ✱ <b>{longestStreak || 0}-day streak</b> · personal best
            </div>
          </div>
          <button
            type="button"
            className="drawer-x"
            id="drawerX"
            aria-label="Close menu"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <nav className="drawer-nav">
          <Link to="/home" onClick={onClose}>
            Home
          </Link>
          <Link to="/discover" onClick={onClose}>
            Discover
          </Link>
          <Link to="/profile" className="here" onClick={onClose}>
            My profile
          </Link>
          <Link to="/workout" onClick={onClose}>
            + Log a session
          </Link>
        </nav>

        <Link to="/workout" className="drawer-cta" onClick={onClose}>
          <span className="dc-plus">+</span>
          <span>Start workout</span>
          <span className="arr">→</span>
        </Link>

        <div className="drawer-foot">
          <div className="links">
            <a
              href="#settingsPanel"
              onClick={(e) => {
                e.preventDefault();
                onClose();
                onScrollToSettings();
              }}
            >
              Settings
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
            >
              Sign out
            </button>
          </div>
          <div className="copy">
            ✱ 1RM © 2026 — made for the ones who <b>show up.</b>
          </div>
        </div>
      </aside>
    </>
  );
}
