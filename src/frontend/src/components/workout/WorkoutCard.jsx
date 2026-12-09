import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import defaultWorkoutImage from '../../assets/default_workout_image.png';
import { useToast } from '../../hooks/useToast';
import {
  commentOnWorkout,
  spotWorkout,
  unspotWorkout,
} from '../../services/workoutService';
import {
  dotColorFor,
  formatTotalTime,
  getProperTimeFromStart,
  initialsOf,
  summarizeSet,
  workoutVolume,
} from '../../utils/workoutFormatters';
import './WorkoutCard.css';

function normalizeExercises(exercises) {
  if (!exercises) return [];

  if (Array.isArray(exercises)) {
    return exercises.map((exItem, idx) => {
      const name = exItem?.exercise?.name || exItem?.name || 'Exercise';
      const sets = Array.isArray(exItem?.sets)
        ? exItem.sets
        : Object.values(exItem?.sets || {});
      return {
        key: exItem?._id || exItem?.exercise?._id || `${name}-${idx}`,
        name,
        sets,
        isPR: Boolean(exItem?.isPR),
      };
    });
  }

  return Object.entries(exercises).map(([name, ex], idx) => {
    const sets = Array.isArray(ex?.sets) ? ex.sets : Object.values(ex?.sets || {});
    return {
      key: `${name}-${idx}`,
      name,
      sets,
      isPR: Boolean(ex?.isPR),
    };
  });
}

export default function WorkoutCard({
  workout,
  currentUser,
  onWorkoutChange,
  onOpen,
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [commentBoxOpen, setCommentBoxOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [spotting, setSpotting] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);
  const [opening, setOpening] = useState(false);

  const commentInputRef = useRef(null);
  const openTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  if (!workout) return null;

  const workoutId = workout._id || workout.id;
  const currentUserId = String(currentUser?.id || currentUser?._id || '');

  const author =
    typeof workout.user === 'object' && workout.user !== null
      ? workout.user
      : {
          name: currentUser?.name || 'Athlete',
          username: currentUser?.username || 'athlete',
        };

  const initials = initialsOf(author.name);
  const photo =
    Array.isArray(workout.photos) && workout.photos.length >= 1
      ? workout.photos[0]
      : defaultWorkoutImage;

  const spots = Array.isArray(workout.spots) ? workout.spots : [];
  const comments = Array.isArray(workout.comments) ? workout.comments : [];

  const isSpotted =
    typeof workout.hasSpotted === 'boolean'
      ? workout.hasSpotted
      : spots.some((s) => String(s?._id ?? s) === currentUserId);

  const lastComment = comments.length > 0 ? comments[comments.length - 1] : null;
  const lastCommentAuthor =
    lastComment?.n || lastComment?.user?.name || currentUser?.name || 'User';
  const lastCommentTime = getProperTimeFromStart(
    lastComment?.t || lastComment?.createdAt
  );
  const lastCommentBody = lastComment?.x || lastComment?.comment || '';

  const exerciseRows = normalizeExercises(workout.exercises);

  const displayVolume =
    workout.total_volume !== undefined &&
    workout.total_volume !== null &&
    workout.total_volume !== ''
      ? workout.total_volume
      : Math.round(workoutVolume(workout));

  const triggerOpen = () => {
    if (!workoutId || opening) return;
    setOpening(true);
    openTimerRef.current = setTimeout(() => {
      if (typeof onOpen === 'function') {
        onOpen(workoutId);
      } else {
        navigate(`/post/${workoutId}`);
      }
    }, 250);
  };

  const handleCardClick = (e) => {
    if (e.target.closest('button, a, input, textarea')) return;
    triggerOpen();
  };

  const handleCardKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('input, textarea, button, a')) return;
    e.preventDefault();
    triggerOpen();
  };

  const handleSpotToggle = async () => {
    if (!workoutId || spotting) return;
    setSpotting(true);

    const prevSpots = spots;
    const prevHasSpotted = isSpotted;

    const nextHasSpotted = !prevHasSpotted;
    const nextSpots = prevHasSpotted
      ? prevSpots.filter((uid) => String(uid?._id ?? uid) !== currentUserId)
      : [...prevSpots, currentUserId];

    // Optimistic update
    onWorkoutChange?.(workoutId, (prev) => ({
      ...prev,
      spots: nextSpots,
      hasSpotted: nextHasSpotted,
    }));

    const res = prevHasSpotted
      ? await unspotWorkout(workoutId)
      : await spotWorkout(workoutId);

    setSpotting(false);

    if (!res?.success) {
      // Revert on failure
      onWorkoutChange?.(workoutId, (prev) => ({
        ...prev,
        spots: prevSpots,
        hasSpotted: prevHasSpotted,
      }));
      showToast('Could not update spot. Please try again.', 'error');
    }
  };

  const handleToggleCommentBox = () => {
    setCommentBoxOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => commentInputRef.current?.focus());
      }
      return next;
    });
  };

  const handleSendComment = async (e) => {
    e?.preventDefault();
    if (sendingComment) return;

    const trimmed = commentText.trim();
    if (!trimmed || !workoutId) {
      commentInputRef.current?.focus();
      return;
    }

    setSendingComment(true);
    const optimisticComment = {
      _id: `temp-${Date.now()}`,
      user: {
        _id: currentUserId,
        name: currentUser?.name || 'Athlete',
        username: currentUser?.username || 'athlete',
      },
      comment: trimmed,
      createdAt: new Date().toISOString(),
    };

    const prevComments = comments;
    onWorkoutChange?.(workoutId, (prev) => ({
      ...prev,
      comments: [...(Array.isArray(prev.comments) ? prev.comments : []), optimisticComment],
    }));

    const res = await commentOnWorkout(workoutId, trimmed);
    setSendingComment(false);

    if (res?.success) {
      setCommentText('');
      setCommentBoxOpen(false);
    } else {
      onWorkoutChange?.(workoutId, (prev) => ({
        ...prev,
        comments: prevComments,
      }));
      showToast('Could not post comment. Please try again.', 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = workoutId
      ? `${window.location.origin}/post/${workoutId}`
      : window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showToast('Link copied ✱ share the grind.');
    } catch {
      showToast('Link ready ✱ copy from address bar.');
    }
  };

  return (
    <div className={`post-shell ${opening ? 'opening' : ''}`} data-id={workoutId}>
      <article
        className="post"
        tabIndex={0}
        role="button"
        aria-label={`Open ${author.name || 'Athlete'}'s workout`}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
      >
        <div className="p-head">
          <span className="av" style={{ background: '#FF4A11' }}>
            {initials}
          </span>
          <div className="p-who">
            <div className="p-name">{author.name || 'Athlete'}</div>
            <div className="p-meta">
              <span>@{author.username || 'athlete'}</span>
              <span>·</span>
              <span>
                {getProperTimeFromStart(workout.start_time || workout.date || workout.createdAt)}{' '}
                ago
              </span>
            </div>
          </div>
          {Boolean(workout.streak) && <span className="streak">✱ {workout.streak}d</span>}
        </div>

        <h3 className="p-title">{workout.title || 'Untitled session'}</h3>

        <div className="p-img">
          <img src={photo} alt="workout photo" loading="lazy" />
          <span className="img-tag">
            <b>✱</b> {workout.tag || 'strength'}
          </span>
        </div>

        <div className="p-rows">
          {exerciseRows.map((row) => {
            const count = row.sets.length;
            const lastSet = row.sets[count - 1] || {};
            return (
              <div
                key={row.key}
                className={`p-row ${row.isPR ? 'pr' : ''}`}
                style={{ '--c': dotColorFor(row.name) }}
              >
                <span className="nm">{row.name}</span>
                <span className="mt">
                  {row.isPR && <span className="pr-tag">PR</span>}
                  {count} set{count !== 1 ? 's' : ''} · {summarizeSet(lastSet)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="p-foot">
          <span>
            volume <b>{displayVolume || '0'} kg</b>
          </span>
          <span>
            time <b>{formatTotalTime(workout.total_time)}</b>
          </span>
        </div>

        <div className="p-acts">
          <button
            type="button"
            className={`act ${isSpotted ? 'on' : ''}`}
            data-action="spot"
            disabled={spotting}
            onClick={handleSpotToggle}
          >
            <span className="st">✱</span>Spot · <span data-count>{spots.length}</span>
          </button>

          <button
            type="button"
            className="act"
            data-action="comment"
            onClick={handleToggleCommentBox}
          >
            Comment · <span data-ccount>{comments.length}</span>
          </button>

          <button
            type="button"
            className="act share"
            data-action="share"
            onClick={handleShare}
          >
            Share
          </button>
        </div>

        {lastComment && (
          <div className="p-comment">
            <b>
              {lastCommentAuthor} · {lastCommentTime} ago
            </b>
            “{lastCommentBody}”
          </div>
        )}

        <form className="p-cbox" hidden={!commentBoxOpen} onSubmit={handleSendComment}>
          <input
            ref={commentInputRef}
            type="text"
            placeholder="Say something nice…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button
            className="btn-primary"
            type="submit"
            data-action="send"
            disabled={sendingComment}
          >
            {sendingComment ? 'Posting…' : 'Post'}
          </button>
        </form>
      </article>
    </div>
  );
}
