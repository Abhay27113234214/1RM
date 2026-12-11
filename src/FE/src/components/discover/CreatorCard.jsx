import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import ExerciseRow from './ExerciseRow';

export default function CreatorCard({
  creator,
  isFollowing,
  onToggleFollow,
}) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [spotted, setSpotted] = useState(false);
  const [collabed, setCollabed] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  const commentInputRef = useRef(null);

  const openCreatorProfile = () => {
    navigate(`/creator?id=${encodeURIComponent(creator.id)}`);
  };

  const handleCardClick = (e) => {
    if (e.target.closest('button, a, input')) return;
    openCreatorProfile();
  };

  const handleCardKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('button, a, input')) return;
    e.preventDefault();
    openCreatorProfile();
  };

  const handleToggleCollab = () => {
    const next = !collabed;
    setCollabed(next);
    if (next) {
      showToast(`Collab request sent to ${creator.name} ✱`);
    }
  };

  const handleToggleComment = () => {
    setCommentOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => commentInputRef.current?.focus());
      }
      return next;
    });
  };

  const handlePostComment = (e) => {
    e?.preventDefault();
    if (!commentInput.trim()) {
      showToast('Write something first ✱', 'error');
      return;
    }
    showToast('Comment posted ✱');
    setCommentInput('');
    setCommentOpen(false);
  };

  const handleShare = () => {
    const url = `${window.location.origin}/discover#${creator.id}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast('Profile link copied ✱');
  };

  const spotCount = creator.spots + (spotted ? 1 : 0);
  const collabCount = creator.collabs + (collabed ? 1 : 0);

  const actBtnClass = (active) =>
    `disc-act inline-flex items-center gap-[7px] py-2 px-4 border rounded-full text-[11px] tracking-[0.12em] uppercase font-bold cursor-pointer transition-all duration-200 ${
      active
        ? 'on bg-accent border-accent text-white'
        : 'border-line bg-transparent text-muted hover:border-ink hover:text-ink hover:-translate-y-px'
    }`;

  return (
    <div className="disc-post-shell relative mb-[18px]!" data-id={creator.id}>
      <article
        tabIndex={0}
        role="button"
        aria-label={`Open ${creator.name}'s profile`}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
        className="disc-post relative bg-surface border border-line rounded-[20px] p-5 min-[481px]:p-[26px] cursor-pointer"
      >
        <div className="flex items-center gap-[13px]">
          <span className="w-[42px] h-[42px] rounded-full shrink-0 inline-flex items-center justify-center font-serif italic font-semibold text-[16px] text-surface bg-ink select-none">
            {creator.initials}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[15px] tracking-[-0.01em]">
              {creator.name}
              {creator.verified && (
                <i
                  title="Verified"
                  className="inline-flex items-center justify-center w-[15px] h-[15px] ml-[6px]! rounded-full bg-accent text-white font-sans font-bold not-italic text-[8px] leading-none align-[2px]"
                >
                  ✱
                </i>
              )}
            </div>
            <div className="text-[12px] text-muted">
              {creator.handle} · {creator.followers} followers · {creator.when}
            </div>
          </div>
          <span className="ml-auto! whitespace-nowrap inline-flex items-center gap-[6px] text-[10px] tracking-[0.14em] uppercase text-accent bg-[rgba(255,74,17,0.08)] border border-[rgba(255,74,17,0.3)] py-[6px] px-3 rounded-full">
            ✱ {creator.streak}-day streak
          </span>
        </div>

        <h3 className="font-serif italic font-semibold text-[1.5rem] tracking-[-0.01em] mt-[18px]!">
          {creator.title}
        </h3>

        <div className="relative mt-4! rounded-[14px] overflow-hidden border border-line aspect-[4/3] min-[481px]:aspect-[16/9] bg-bg">
          <img
            src={creator.img}
            alt={`${creator.name} training`}
            loading="lazy"
            className="disc-post-img w-full h-full object-cover block"
          />
          <span className="absolute top-3 left-3 z-[2] bg-[rgba(25,23,19,0.82)] text-surface text-[10px] tracking-[0.16em] uppercase py-[6px] px-3 rounded-full">
            ✱ <b className="text-accent font-normal">{creator.tag}</b>
          </span>
        </div>

        <div className="mt-4! grid gap-2">
          {creator.rows.map((row) => (
            <ExerciseRow key={`${creator.id}-${row.nm}`} row={row} />
          ))}
        </div>

        <div className="flex gap-[22px] flex-wrap mt-4! pt-[14px] border-t border-line text-[11px] tracking-[0.1em] uppercase text-muted">
          <span>
            <b className="text-accent font-bold">{creator.followers}</b> followers
          </span>
          <span>
            <b className="text-accent font-bold">{creator.plans}</b> plans shared
          </span>
          <span>
            <b className="text-accent font-bold">{creator.collabs}</b> collabs
          </span>
        </div>

        <div className="flex items-center gap-2 gap-y-[10px] mt-4! flex-wrap">
          <button
            type="button"
            onClick={() => setSpotted((prev) => !prev)}
            className={actBtnClass(spotted)}
          >
            <span className="disc-st inline-block text-accent">✱</span>
            Spot · <span>{spotCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFollow(creator.handle)}
            className={actBtnClass(isFollowing)}
          >
            <span className="disc-st inline-block text-accent">✱</span>
            <span>{isFollowing ? 'Following' : 'Follow'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleCollab}
            className={actBtnClass(collabed)}
          >
            <span className="disc-st inline-block text-accent">✱</span>
            <span>Collab</span> · <b>{collabCount}</b>
          </button>

          <button
            type="button"
            onClick={handleToggleComment}
            className={actBtnClass(false)}
          >
            <span>Comment</span> · <b>{creator.comments}</b>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className={`${actBtnClass(false)} min-[721px]:ml-auto!`}
          >
            <span>Share</span>
          </button>
        </div>

        <div className="mt-4! py-[13px] px-4 bg-bg rounded-[12px] font-serif italic font-semibold text-[15px] leading-[1.5]">
          <b className="font-sans not-italic text-[12px] tracking-[0.06em] text-muted block mb-[3px]! font-bold">
            {creator.comment.who} · {creator.comment.when}
          </b>
          &ldquo;{creator.comment.text}&rdquo;
        </div>

        {commentOpen && (
          <form onSubmit={handlePostComment} className="mt-[14px]! flex gap-[10px] items-center">
            <input
              ref={commentInputRef}
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Say something nice…"
              className="flex-1 min-w-0 bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line py-2 text-[14.5px] font-sans text-ink transition-colors duration-300 rounded-none focus:outline-none focus:border-accent"
            />
            <button type="submit" className={actBtnClass(false)}>
              Post
            </button>
          </form>
        )}
      </article>
    </div>
  );
}
