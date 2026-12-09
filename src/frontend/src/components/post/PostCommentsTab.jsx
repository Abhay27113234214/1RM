import { useRef, useState } from 'react';
import { useToast } from '../../hooks/useToast';
import {
  getProperTimeFromStart,
  initialsOf,
} from '../../utils/workoutFormatters';

export default function PostCommentsTab({
  comments,
  currentUser,
  submitting,
  onAddComment,
}) {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = text.trim();
    if (!trimmed) {
      showToast('Say something first ✱', 'error');
      inputRef.current?.focus();
      return;
    }

    const ok = await onAddComment(trimmed);
    if (ok) {
      setText('');
      inputRef.current?.focus();
    }
  };

  return (
    <section className="tab-panel swap" id="panel-comments">
      <div className="wrap narrow">
        <div className="panel-flat">
          <div className="r-h">Add your voice</div>
          <form className="cmt-form" onSubmit={handleSubmit}>
            <span className="av sm current_user_initials">
              {initialsOf(currentUser?.name)}
            </span>
            <input
              ref={inputRef}
              type="text"
              id="cmtInput"
              placeholder="Say something kind — or useful…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button
              type="submit"
              className="btn-primary"
              id="cmtPost"
              disabled={submitting}
            >
              {submitting ? 'Posting…' : 'Post'}{' '}
              <span className="arr">→</span>
            </button>
          </form>
        </div>

        <div className="cmt-list" id="cmtList">
          {comments.length === 0 ? (
            <div className="cmt-empty">
              No comments yet — leave the first note ✱
            </div>
          ) : (
            comments.map((c, i) => {
              const name = c.n || c.user?.name || 'User';
              const initial = c.i || initialsOf(name);
              const handle =
                c.h || (c.user?.username ? `@${c.user.username}` : '@user');
              const rawTime = c.t || c.createdAt;
              const timeRel = rawTime
                ? getProperTimeFromStart(rawTime)
                : 'just now';
              const timeText =
                timeRel === 'just now' ? 'just now' : `${timeRel} ago`;
              const body = c.comment || c.x || '';

              return (
                <div
                  key={c._id || `${name}-${i}`}
                  className="cmt-card"
                  style={{ '--ad': `${Math.min(i, 8) * 80}ms` }}
                >
                  <span className="av sm">{initial}</span>
                  <div className="cmt-body">
                    <div className="cmt-meta">
                      <b>{name}</b>
                      <span>
                        {handle} · {timeText}
                      </span>
                    </div>
                    <p>{body}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
