import { useState } from 'react';
import { Link } from 'react-router-dom';
import { initialsOf } from '../../utils/workoutFormatters';
import {
  TYPE_TAG,
  fmtPostDuration,
  fmtWhen,
  setKg,
} from '../../utils/postHelpers';

export default function PostHeroCard({
  workout,
  author,
  exList,
  isSpotted,
  spotting,
  isFollowing,
  followingBusy,
  onSpotToggle,
  onFollowToggle,
  onShare,
}) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const whenText = fmtWhen(workout.date, workout.start_time);
  const photos = Array.isArray(workout.photos) ? workout.photos.filter(Boolean) : [];
  const safePhotoIdx = activePhotoIdx < photos.length ? activePhotoIdx : 0;

  const tags = [
    ...new Set(exList.map((e) => TYPE_TAG[e.type] || 'strength').filter(Boolean)),
  ];

  let calculatedVol = 0;
  exList.forEach((ex) => {
    ex.sets.forEach((s) => {
      calculatedVol += setKg(s);
    });
  });

  const hasStoredVolume =
    workout.total_volume !== undefined &&
    workout.total_volume !== null &&
    workout.total_volume !== '';
  const displayVol = hasStoredVolume
    ? Number(workout.total_volume).toLocaleString('en-US')
    : Math.round(calculatedVol).toLocaleString('en-US');

  const displayTime = fmtPostDuration(workout.total_time);
  const spots = Array.isArray(workout.spots) ? workout.spots : [];

  const spotterBadges = spots.slice(0, 3).map((spotter, idx) => {
    if (typeof spotter === 'object' && spotter !== null && spotter.name) {
      return {
        key: String(spotter._id || spotter.id || idx),
        label: initialsOf(spotter.name),
      };
    }
    return {
      key: `${String(spotter || idx)}-${idx}`,
      label: '✱',
    };
  });

  const spottedLabel =
    spots.length === 0
      ? 'be the first to spot'
      : spots.length > 3
        ? `+ ${spots.length - 3} spotted this`
        : `${spots.length} spotted this`;

  return (
    <main className="wrap narrow">
      <div className="back-row reveal">
        <Link to="/home" className="back-link">
          <span className="arr">←</span> back to the feed
        </Link>
        <span className="post-when">
          <b>✱</b> <span id="postWhen">{whenText}</span>
        </span>
      </div>

      <div className="post-shell reveal">
        <article className="post">
          <div className="p-head">
            <span className="av lg" id="authorAv">
              {initialsOf(author.name)}
            </span>
            <div className="p-who">
              <div className="p-name">
                <span id="authorName">{author.name}</span>
                {author.username && (
                  <span className="p-handle" id="authorHandle">
                    @{author.username}
                  </span>
                )}
              </div>
              <div className="p-meta" id="authorMeta">
                <span>{whenText}</span>
              </div>
            </div>
          </div>

          <h1 className="wk-title" id="postTitle">
            <span className="t-star">✱</span>
            {workout.title || 'Untitled session'}
          </h1>

          {Boolean(workout.description) && (
            <p className="wk-desc" id="postDesc">
              {workout.description}
            </p>
          )}

          {photos.length > 0 && (
            <div className="p-img" id="postImgWrap">
              <img
                id="postImg"
                src={photos[safePhotoIdx]}
                alt="Session photo"
              />
              <span className="img-tag" id="imgTag">
                <b>✱</b> {tags[0] || 'session'}
              </span>
            </div>
          )}

          {photos.length > 1 && (
            <div className="p-thumbs" id="postThumbs">
              {photos.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  className={`p-thumb-btn ${idx === safePhotoIdx ? 'active' : ''}`}
                  aria-label={`View photo ${idx + 1}`}
                  onClick={() => setActivePhotoIdx(idx)}
                >
                  <img src={src} alt={`Session photo ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}

          {tags.length > 0 && (
            <div className="wk-tags" id="postTags">
              {tags.map((tag) => (
                <span key={tag} className="wk-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="p-foot">
            <span>
              volume <b id="footVolume">{displayVol} kg</b>
            </span>
            <span>
              time <b id="footTime">{displayTime}</b>
            </span>
            <span>
              exercises <b id="footEx">{exList.length}</b>
            </span>
          </div>
        </article>
      </div>

      <div className="act-row reveal">
        <button
          type="button"
          className={`act ${isSpotted ? 'on' : ''}`}
          id="spotBtn"
          disabled={spotting}
          onClick={onSpotToggle}
        >
          <span className="st">✱</span> Spot ·{' '}
          <span id="spotCount">{spots.length}</span>
        </button>

        {!author.self && (
          <button
            type="button"
            className={`act ${isFollowing ? 'on' : ''}`}
            id="followBtn"
            disabled={followingBusy}
            onClick={onFollowToggle}
          >
            {isFollowing ? 'Following ✱' : 'Follow'}
          </button>
        )}

        <button
          type="button"
          className="act share"
          id="shareBtn"
          onClick={onShare}
        >
          Share
        </button>

        <div className="spotters" aria-hidden="true">
          {spotterBadges.map((b) => (
            <span key={b.key} className="av">
              {b.label}
            </span>
          ))}
          <span className="sp-n" id="spottedBy">
            {spottedLabel}
          </span>
        </div>
      </div>
    </main>
  );
}
