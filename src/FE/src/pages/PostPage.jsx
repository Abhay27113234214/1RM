import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PostCommentsTab from '../components/post/PostCommentsTab';
import PostDrawer from '../components/post/PostDrawer';
import PostHeroCard from '../components/post/PostHeroCard';
import PostNavbar from '../components/post/PostNavbar';
import PostWorkoutTab from '../components/post/PostWorkoutTab';
import { useFlashMessages } from '../hooks/useFlashMessages';
import { useToast } from '../hooks/useToast';
import {
  authenticate,
  followUser,
  getCurrentUser,
  logout,
  unfollowUser,
} from '../services/authService';
import {
  commentOnWorkout,
  getWorkout,
  spotWorkout,
  unspotWorkout,
} from '../services/workoutService';
import {
  normalizePostExercises,
  resolvePostAuthor,
} from '../utils/postHelpers';
import '../styles/postPage.css';

export default function PostPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  useFlashMessages();

  const rawId = paramId || searchParams.get('id') || '';
  const workoutId = rawId.startsWith(':') ? rawId.slice(1) : rawId;

  const pageRef = useRef(null);
  const signOutTimerRef = useRef(null);

  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 10
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [workout, setWorkout] = useState(null);
  const [author, setAuthor] = useState({
    id: '',
    name: '…',
    username: '',
    self: false,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('workout');

  const [spotting, setSpotting] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followingBusy, setFollowingBusy] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (signOutTimerRef.current) clearTimeout(signOutTimerRef.current);
    };
  }, []);

  useEffect(() => {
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

      if (!workoutId) {
        showToast('No session specified.', 'error');
        navigate('/home', { replace: true });
        return;
      }

      const data = await getWorkout(workoutId);
      if (cancelled) return;

      const loadedWorkout =
        data?.workout || (data?._id || data?.id ? data : null);

      if (!loadedWorkout) {
        if (data?.reason === 'network_error') {
          showToast('Could not load session. Check backend connection.', 'error');
          setLoading(false);
          return;
        }
        navigate('/home?message=session_not_found&status=error', {
          replace: true,
        });
        return;
      }

      const resolvedAuthor = await resolvePostAuthor(loadedWorkout, user);
      if (cancelled) return;

      const followingIds = Array.isArray(user.following)
        ? user.following.map((f) => String(f?._id || f?.id || f))
        : [];

      document.title = `1RM ✱ ${loadedWorkout.title || 'Session'}`;
      setWorkout(loadedWorkout);
      setAuthor(resolvedAuthor);
      setIsFollowing(
        Boolean(resolvedAuthor.id && followingIds.includes(resolvedAuthor.id))
      );
      setLoading(false);
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [navigate, showToast, workoutId]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const reveals = Array.from(root.querySelectorAll('.reveal'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));

    return () => io.disconnect();
  }, [loading, workout, activeTab]);

  const handleSignOut = useCallback(() => {
    logout();
    showToast('Signed out ✱ see you at the rack.');
    signOutTimerRef.current = setTimeout(() => {
      navigate('/?message=logged_out&status=success', { replace: true });
    }, 1200);
  }, [navigate, showToast]);

  const currentUserId = String(currentUser?.id || currentUser?._id || '');

  const exList = useMemo(
    () => normalizePostExercises(workout?.exercises),
    [workout]
  );

  const spots = useMemo(
    () => (Array.isArray(workout?.spots) ? workout.spots : []),
    [workout]
  );

  const comments = useMemo(
    () => (Array.isArray(workout?.comments) ? workout.comments : []),
    [workout]
  );

  const isSpotted = useMemo(() => {
    if (!workout) return false;
    if (typeof workout.hasSpotted === 'boolean') return workout.hasSpotted;
    return spots.some((s) => String(s?._id ?? s) === currentUserId);
  }, [workout, spots, currentUserId]);

  const handleSpotToggle = useCallback(async () => {
    if (!workout || spotting) return;
    const id = workout._id || workout.id || workoutId;
    if (!id) return;

    setSpotting(true);
    const prevSpots = spots;
    const prevHasSpotted = isSpotted;
    const nextHasSpotted = !prevHasSpotted;

    const nextSpots = prevHasSpotted
      ? prevSpots.filter((s) => String(s?._id ?? s) !== currentUserId)
      : [...prevSpots, currentUserId];

    setWorkout((prev) =>
      prev ? { ...prev, spots: nextSpots, hasSpotted: nextHasSpotted } : prev
    );

    if (nextHasSpotted) {
      showToast('Spotted ✱');
    }

    const res = prevHasSpotted
      ? await unspotWorkout(id)
      : await spotWorkout(id);

    setSpotting(false);

    if (!res?.success) {
      setWorkout((prev) =>
        prev ? { ...prev, spots: prevSpots, hasSpotted: prevHasSpotted } : prev
      );
      showToast('Could not update spot. Please try again.', 'error');
    }
  }, [workout, spotting, workoutId, spots, isSpotted, currentUserId, showToast]);

  const handleFollowToggle = useCallback(async () => {
    if (!author.id || author.self || followingBusy) return;

    const prevFollowing = isFollowing;
    const nextFollowing = !prevFollowing;

    setFollowingBusy(true);
    setIsFollowing(nextFollowing);

    const res = prevFollowing
      ? await unfollowUser(author.id)
      : await followUser(author.id);

    setFollowingBusy(false);

    if (res?.success) {
      showToast(
        nextFollowing
          ? 'Following ✱ their sessions will hit your feed.'
          : 'Unfollowed — no hard feelings.'
      );
    } else {
      setIsFollowing(prevFollowing);
      showToast('Could not update follow status. Try again.', 'error');
    }
  }, [author.id, author.self, followingBusy, isFollowing, showToast]);

  const handleShare = useCallback(async () => {
    const shareUrl = `${window.location.origin}/post/${workoutId}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showToast('Link copied ✱ share the grind.');
    } catch {
      showToast('Link ready ✱ copy from address bar.');
    }
  }, [workoutId, showToast]);

  const handleAddComment = useCallback(
    async (text) => {
      if (!workout || commentSubmitting) return false;
      const id = workout._id || workout.id || workoutId;
      if (!id) return false;

      setCommentSubmitting(true);
      const prevComments = comments;
      const optimisticComment = {
        _id: `temp-${Date.now()}`,
        user: {
          _id: currentUserId,
          name: currentUser?.name || 'Athlete',
          username: currentUser?.username || 'athlete',
        },
        comment: text,
        createdAt: new Date().toISOString(),
      };

      setWorkout((prev) =>
        prev
          ? {
              ...prev,
              comments: [...(Array.isArray(prev.comments) ? prev.comments : []), optimisticComment],
            }
          : prev
      );

      const res = await commentOnWorkout(id, text);
      setCommentSubmitting(false);

      if (!res?.success) {
        setWorkout((prev) =>
          prev ? { ...prev, comments: prevComments } : prev
        );
        showToast('Could not post comment. Please try again.', 'error');
        return false;
      }

      return true;
    },
    [workout, commentSubmitting, workoutId, comments, currentUserId, currentUser, showToast]
  );

  return (
    <div className="post-page" ref={pageRef}>
      <PostNavbar
        scrolled={scrolled}
        currentUser={currentUser}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
      />

      <PostDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentUser={currentUser}
        onSignOut={handleSignOut}
      />

      {loading ? (
        <main className="wrap narrow">
          <div className="post-loading">
            Loading session <b>✱</b>
          </div>
        </main>
      ) : workout ? (
        <>
          <PostHeroCard
            workout={workout}
            author={author}
            exList={exList}
            isSpotted={isSpotted}
            spotting={spotting}
            isFollowing={isFollowing}
            followingBusy={followingBusy}
            onSpotToggle={handleSpotToggle}
            onFollowToggle={handleFollowToggle}
            onShare={handleShare}
          />

          <div className="tab-bar" id="tabBar">
            <div className="wrap narrow">
              <div className="tabs">
                <button
                  type="button"
                  className={`tab ${activeTab === 'workout' ? 'on' : ''}`}
                  data-tab="workout"
                  onClick={() => setActiveTab('workout')}
                >
                  <span className="tb-star">✱</span> Workout
                </button>
                <button
                  type="button"
                  className={`tab ${activeTab === 'comments' ? 'on' : ''}`}
                  data-tab="comments"
                  onClick={() => setActiveTab('comments')}
                >
                  Comments · <span id="cmtCount">{comments.length}</span>
                </button>
              </div>
            </div>
          </div>

          {activeTab === 'workout' ? (
            <PostWorkoutTab workout={workout} exList={exList} />
          ) : (
            <PostCommentsTab
              comments={comments}
              currentUser={currentUser}
              submitting={commentSubmitting}
              onAddComment={handleAddComment}
            />
          )}
        </>
      ) : null}

      <footer>
        <div className="wrap">
          <b>✱</b> 1RM © 2026 — made for the ones who show up.
        </div>
      </footer>
    </div>
  );
}
