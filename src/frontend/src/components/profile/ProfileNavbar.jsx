import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function ProfileNavbar({
  scrolled,
  displayName,
  drawerOpen,
  onToggleDrawer,
  onOpenEditModal,
}) {
  const initials = initialsOf(displayName);

  return (
    <nav className={`nav-bar ${scrolled ? 'scrolled' : ''}`} id="navBar">
      <div className="wrap">
        <div className="nav">
          <Link to="/home" className="logo">
            <span className="mark">✱</span> 1RM
          </Link>
          <div className="nav-links">
            <Link to="/home">Home</Link>
            <Link to="/discover">Discover</Link>
          </div>
          <div className="nav-acts">
            <Link
              to="/workout"
              className="plus-btn"
              aria-label="Start workout"
              title="Start workout"
            >
              +
            </Link>
            <button
              type="button"
              className="av-btn"
              id="navAvBtn"
              aria-label="Your profile"
              onClick={onOpenEditModal}
            >
              <span className="av current_user_initials">{initials}</span>
            </button>
            <button
              type="button"
              className={`burger ${drawerOpen ? 'open' : ''}`}
              id="burgerBtn"
              aria-label="Menu"
              aria-expanded={drawerOpen}
              onClick={onToggleDrawer}
            >
              <i />
              <i />
              <i />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
