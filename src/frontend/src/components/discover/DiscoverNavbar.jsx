import { Link, useNavigate } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function DiscoverNavbar({
  scrolled,
  currentUser,
  drawerOpen,
  onToggleDrawer,
}) {
  const navigate = useNavigate();
  const initials = initialsOf(currentUser?.name);

  return (
    <header
      id="navBar"
      className={`disc-nav-bar sticky top-0 z-40 ${scrolled ? 'scrolled' : ''}`}
    >
      <div className="wrap flex justify-between items-center h-16 gap-4">
        <Link
          to="/home"
          className="disc-logo font-bold tracking-[0.16em] text-[15px] flex items-center gap-2 select-none whitespace-nowrap"
        >
          <span className="disc-mark text-accent inline-block text-[18px]">✱</span>
          <span>1RM</span>
        </Link>

        <nav className="hidden min-[721px]:flex items-center gap-7">
          <Link
            to="/home"
            className="disc-nav-link text-[13px] tracking-[0.06em] text-muted relative transition-colors duration-250 hover:text-ink"
          >
            Home
          </Link>
          <Link
            to="/discover"
            className="disc-nav-link here text-[13px] tracking-[0.06em] text-ink relative transition-colors duration-250"
          >
            Discover
          </Link>
        </nav>

        <div className="flex items-center gap-[10px]">
          <Link
            to="/workout"
            aria-label="New workout"
            title="Log a session"
            className="w-[38px] h-[38px] rounded-full bg-accent text-white inline-flex items-center justify-center text-[20px] font-medium leading-none shadow-[0_6px_16px_rgba(255,74,17,0.28)] transition-transform duration-300 hover:rotate-90 hover:scale-[1.08] active:rotate-90 active:scale-[0.94]"
          >
            +
          </Link>

          <button
            type="button"
            aria-label="My profile"
            onClick={() => navigate('/profile')}
            className="bg-transparent border-none p-0 cursor-pointer rounded-full leading-none transition-transform duration-250 hover:scale-[1.08]"
          >
            <span className="w-[42px] h-[42px] rounded-full shrink-0 inline-flex items-center justify-center font-serif italic font-semibold text-[16px] text-surface bg-ink select-none">
              {initials}
            </span>
          </button>

          <button
            type="button"
            id="burgerBtn"
            aria-label="Menu"
            aria-expanded={drawerOpen}
            onClick={onToggleDrawer}
            className={`disc-burger relative w-[38px] h-[38px] rounded-full border border-line bg-surface cursor-pointer inline-flex flex-col items-center justify-center gap-1 transition-colors duration-200 hover:border-ink ${
              drawerOpen ? 'open' : ''
            }`}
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
