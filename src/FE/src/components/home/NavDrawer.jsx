import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function NavDrawer({ isOpen, onClose, currentUser, onSignOut }) {
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const rawName = currentUser?.name || 'Athlete';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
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
            <div className="p-name current_user_name">{displayName}</div>
            <div className="drawer-streak">
              <span className="current_user_username">{username}</span>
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
          <Link to="/home" className="here" onClick={onClose}>
            Home
          </Link>
          <Link to="/discover" onClick={onClose}>
            Discover
          </Link>
          <Link to="/profile" onClick={onClose}>
            My profile
          </Link>
        </nav>

        <Link className="drawer-cta" to="/workout" onClick={onClose}>
          <span className="dc-plus">+</span>Log a session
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
            <b>✱</b> 1RM © 2026 — made for the ones who show up.
          </div>
        </div>
      </aside>
    </>
  );
}
