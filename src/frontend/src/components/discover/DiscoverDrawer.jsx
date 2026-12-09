import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';

export default function DiscoverDrawer({ isOpen, onClose, currentUser, onSignOut }) {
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

  const rawName = currentUser?.name || 'Lifter';
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const username = currentUser?.username ? `@${currentUser.username}` : '@lifter';
  const initials = initialsOf(rawName);

  return (
    <>
      <div
        id="drawerBack"
        onClick={onClose}
        className={`disc-drawer-back fixed inset-0 z-[85] ${isOpen ? 'open' : ''}`}
      />

      <aside
        id="drawer"
        aria-hidden={!isOpen}
        className={`disc-drawer fixed top-0 left-0 bottom-0 z-[90] w-[min(330px,86vw)] border-r border-line flex flex-col p-6 overflow-y-auto ${
          isOpen ? 'open' : ''
        }`}
      >
        <div className="flex items-center gap-[13px]">
          <span className="w-[54px] h-[54px] rounded-full shrink-0 inline-flex items-center justify-center font-serif italic font-semibold text-[20px] text-surface bg-ink select-none">
            {initials}
          </span>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-[15px] tracking-[-0.01em] truncate">
              {displayName}
            </div>
            <div className="text-[11.5px] text-muted mt-[1px]! truncate">
              {username}
            </div>
          </div>
          <button
            type="button"
            id="drawerX"
            aria-label="Close menu"
            onClick={onClose}
            className="w-[34px] h-[34px] rounded-full border border-line bg-surface text-muted cursor-pointer text-[12px] transition-all duration-200 shrink-0 hover:bg-accent hover:border-accent hover:text-white"
          >
            ✕
          </button>
        </div>

        <nav className="disc-drawer-nav mt-6! grid">
          <Link
            to="/home"
            onClick={onClose}
            className="flex items-center gap-[14px] py-[15px] px-1 font-bold text-[15px] text-muted transition-all duration-250 hover:text-ink hover:translate-x-1"
          >
            Home
          </Link>
          <Link
            to="/discover"
            onClick={onClose}
            className="here flex items-center gap-[14px] py-[15px] px-1 border-t border-line font-bold text-[15px] text-ink transition-all duration-250 hover:translate-x-1"
          >
            Discover
          </Link>
          <Link
            to="/profile"
            onClick={onClose}
            className="flex items-center gap-[14px] py-[15px] px-1 border-t border-line font-bold text-[15px] text-muted transition-all duration-250 hover:text-ink hover:translate-x-1"
          >
            My profile
          </Link>
        </nav>

        <Link
          to="/profile#settings"
          onClick={onClose}
          className="disc-drawer-cta mt-6! flex items-center gap-3 bg-ink text-surface rounded-[14px] py-[14px] px-[18px] font-bold text-[12px] tracking-[0.12em] uppercase transition-colors duration-250 hover:bg-accent"
        >
          <span className="disc-dc-plus w-[26px] h-[26px] rounded-full bg-accent text-white inline-flex items-center justify-center text-[16px] shrink-0">
            ✱
          </span>
          <span>Settings &amp; sign out</span>
          <span className="disc-arr ml-auto!">→</span>
        </Link>

        <div className="mt-auto! pt-[26px] grid gap-[10px]">
          <div className="flex gap-[18px] text-[11px] tracking-[0.14em] uppercase text-muted">
            <Link to="/#about" onClick={onClose} className="hover:text-accent">
              About
            </Link>
            <Link to="/#privacy" onClick={onClose} className="hover:text-accent">
              Privacy
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="bg-transparent border-none p-0 text-inherit text-[length:inherit] tracking-[inherit] uppercase cursor-pointer hover:text-accent"
            >
              Sign out
            </button>
          </div>
          <div className="text-[11px] text-muted">
            © 2026 <b className="text-accent font-normal">1RM</b> · Built for lifters
          </div>
        </div>
      </aside>
    </>
  );
}
