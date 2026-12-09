import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CreatorCard from '../components/discover/CreatorCard';
import {
  EXTRA_CREATORS,
  INITIAL_CREATORS,
} from '../components/discover/discoverData';
import DiscoverDrawer from '../components/discover/DiscoverDrawer';
import DiscoverNavbar from '../components/discover/DiscoverNavbar';
import DiscoverRail from '../components/discover/DiscoverRail';
import { useFlashMessages } from '../hooks/useFlashMessages';
import { useToast } from '../hooks/useToast';
import { authenticate, getCurrentUser, logout } from '../services/authService';
import '../styles/discover.css';

export default function Discover() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  useFlashMessages();

  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 10
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [extraLoaded, setExtraLoaded] = useState(false);
  const [followingSet, setFollowingSet] = useState(() => new Set());

  const signOutTimerRef = useRef(null);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  useEffect(() => {
    document.title = '1RM ✱ Discover';

    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let cancelled = false;
    async function bootstrap() {
      const ok = await authenticate();
      if (cancelled) return;

      if (!ok) {
        logout();
        navigate('/?message=not_logged_in&from=home&status=error', {
          replace: true,
        });
        return;
      }

      const user = await getCurrentUser();
      if (cancelled) return;

      if (!user) {
        logout();
        navigate('/?message=not_logged_in&from=home&status=error', {
          replace: true,
        });
        return;
      }

      setCurrentUser(user);
    }

    bootstrap();

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      if (signOutTimerRef.current) clearTimeout(signOutTimerRef.current);
    };
  }, [navigate]);

  const handleSignOut = useCallback(() => {
    logout();
    showToast('Signed out ✱ see you at the rack.');
    signOutTimerRef.current = setTimeout(() => {
      navigate('/?message=logged_out&status=success', { replace: true });
    }, 900);
  }, [navigate, showToast]);

  const handleToggleFollow = useCallback(
    (handle) => {
      setFollowingSet((prev) => {
        const next = new Set(prev);
        if (next.has(handle)) {
          next.delete(handle);
        } else {
          next.add(handle);
          showToast(`Following ${handle} ✱ Their posts will show in your feed.`);
        }
        return next;
      });
    },
    [showToast]
  );

  const creators = useMemo(
    () => (extraLoaded ? [...INITIAL_CREATORS, ...EXTRA_CREATORS] : INITIAL_CREATORS),
    [extraLoaded]
  );

  const todayCreators = useMemo(
    () => creators.filter((c) => c.day === 'today'),
    [creators]
  );

  const weekCreators = useMemo(
    () => creators.filter((c) => c.day === 'week'),
    [creators]
  );

  return (
    <div className="discover-page">
      <DiscoverNavbar
        scrolled={scrolled}
        currentUser={currentUser}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
      />

      <DiscoverDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentUser={currentUser}
        onSignOut={handleSignOut}
      />

      <main className="wrap">
        <section className="pt-11 min-[981px]:pt-[60px] pb-[6px]">
          <div className="disc-eyebrow text-[12px] tracking-[0.22em] uppercase text-muted flex items-center gap-[10px]">
            Discover Feed
          </div>
          <h1 className="text-[clamp(2.1rem,7vw,3.8rem)] leading-[1.02] tracking-[-0.035em] font-bold uppercase mt-[18px]!">
            Discover{' '}
            <em className="disc-greet-em font-serif italic font-semibold normal-case tracking-[-0.02em]">
              the open gym
            </em>
          </h1>
          <p className="max-w-[46ch] text-muted text-[16px] mt-[14px]!">
            Follow creators worth copying, see how they train, and collab on a
            session. Every profile here is public.
          </p>
          <div className="flex gap-2 flex-wrap mt-5!">
            <span className="inline-flex items-center gap-[7px] bg-surface border border-line rounded-full py-2 px-[15px] text-[12px] font-medium text-muted shadow-[0_6px_18px_rgba(25,23,19,0.06)]">
              <b className="text-accent font-bold">✱</b> 128 creators online
            </span>
            <span className="inline-flex items-center gap-[7px] bg-surface border border-line rounded-full py-2 px-[15px] text-[12px] font-medium text-muted shadow-[0_6px_18px_rgba(25,23,19,0.06)]">
              <b className="text-accent font-bold">342</b> new this week
            </span>
            <span className="inline-flex items-center gap-[7px] bg-surface border border-line rounded-full py-2 px-[15px] text-[12px] font-medium text-muted shadow-[0_6px_18px_rgba(25,23,19,0.06)]">
              Trending: <b className="text-accent font-bold">Push day</b>
            </span>
          </div>
          <div
            id="todayLine"
            className="mt-4! text-[11px] tracking-[0.2em] uppercase text-muted flex items-center gap-2"
          >
            <b className="text-accent font-normal">✱</b> {todayFormatted}{' '}
            <span className="disc-live-dot w-[7px] h-[7px] rounded-full bg-accent" />
          </div>
        </section>

        <section className="disc-home">
          <div className="min-w-0">
            <div id="feed">
              {creators.length === 0 ? (
                <div className="text-center py-[70px] px-5 text-muted border border-dashed border-line rounded-[20px] bg-surface">
                  <b className="block mb-[6px]! font-serif italic font-semibold text-[1.5rem] text-ink">
                    No public <span className="text-accent">creators</span> yet ✱
                  </b>
                  Check back soon — the open gym is opening.
                </div>
              ) : (
                <>
                  <div className="disc-day-sep flex items-center gap-[14px] mt-[30px]! mb-4! text-[11px] tracking-[0.22em] uppercase text-muted">
                    {creators.length} public{' '}
                    {creators.length === 1 ? 'creator' : 'creators'}
                  </div>

                  {todayCreators.map((creator) => (
                    <CreatorCard
                      key={creator.id}
                      creator={creator}
                      isFollowing={followingSet.has(creator.handle)}
                      onToggleFollow={handleToggleFollow}
                    />
                  ))}

                  {weekCreators.length > 0 && (
                    <>
                      <div className="disc-day-sep flex items-center gap-[14px] mt-[30px]! mb-4! text-[11px] tracking-[0.22em] uppercase text-muted">
                        Earlier this week
                      </div>
                      {weekCreators.map((creator) => (
                        <CreatorCard
                          key={creator.id}
                          creator={creator}
                          isFollowing={followingSet.has(creator.handle)}
                          onToggleFollow={handleToggleFollow}
                        />
                      ))}
                    </>
                  )}
                </>
              )}
            </div>

            <div className="text-center mt-[34px]!">
              <button
                type="button"
                id="loadMore"
                disabled={extraLoaded}
                onClick={() => setExtraLoaded(true)}
                className={`inline-flex items-center gap-2 bg-transparent border-x-0 border-t-0 border-b-[1.5px] py-[13px] px-1 text-[14px] transition-colors duration-250 ${
                  extraLoaded
                    ? 'pointer-events-none opacity-55 border-line text-muted'
                    : 'cursor-pointer text-ink border-ink hover:text-accent hover:border-accent'
                }`}
              >
                {extraLoaded ? "You're all caught up ✱" : 'Load more creators ✱'}
              </button>
            </div>
          </div>

          <DiscoverRail
            followingSet={followingSet}
            onToggleFollow={handleToggleFollow}
          />
        </section>
      </main>

      <footer className="pt-11 pb-[calc(52px+env(safe-area-inset-bottom))] text-center text-[12px] tracking-[0.08em] text-muted">
        <div className="wrap">
          © 2026 <b className="text-accent font-normal">1RM</b> · Built for lifters, by lifters ✱
        </div>
      </footer>
    </div>
  );
}
