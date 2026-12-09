import { Link, useNavigate } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function HomeNavbar({
  scrolled,
  currentUser,
  drawerOpen,
  onToggleDrawer,
}) {
  const navigate = useNavigate();
  const initials = initialsOf(currentUser?.name);

  return (
    <header className={`nav-bar ${scrolled ? 'scrolled' : ''}`} id="navBar">
      <div className="wrap nav">
        <Link className="logo" to="/home">
          <span className="mark">✱</span>1RM
        </Link>
        <nav className="nav-links">
          <Link to="/home" className="here">
            Home
          </Link>
          <Link to="/discover">Discover</Link>
        </nav>
        <div className="nav-acts">
          <Link
            className="plus-btn"
            to="/workout"
            aria-label="Log a session"
            title="Log a session"
          >
            +
          </Link>
          <button
            type="button"
            className="av-btn"
            aria-label="My profile"
            onClick={() => navigate('/profile')}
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
    </header>
  );
}
