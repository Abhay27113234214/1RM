import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function PostDrawer({ isOpen, onClose, currentUser, onSignOut }) {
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

  const rawName = String(currentUser?.name || 'Athlete').trim();
  const displayName = rawName
    ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
    : 'Athlete';
  const username = currentUser?.username ? `@${currentUser.username}` : '@athlete';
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
            <div className="drawer-name current_user_name">{displayName}</div>
            <div className="drawer-streak">
              <span>{username}</span>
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
          <Link to="/profile" onClick={onClose}>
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
            <Link to="/profile#settings" onClick={onClose}>
              Settings
            </Link>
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
