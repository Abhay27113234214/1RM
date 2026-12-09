import { cleanHandle, fmtInt } from '../../utils/profileHelpers';
import { initialsOf } from '../../utils/workoutFormatters';

export default function ProfileHero({
  todayFormatted,
  displayName,
  username,
  bio,
  socialLinks,
  followersCount,
  followingCount,
  workoutCount,
  bestWeek,
  totalVolume,
  activeDaysCount,
  measurements,
  preferences,
  onOpenEditModal,
  onSignOut,
}) {
  const trimmedName = String(displayName || 'Alex Kowalski').trim();
  const initials = initialsOf(trimmedName);
  const parts = trimmedName.split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ');

  const normalizedHandle = `@${String(username || 'athlete').replace(/^@/, '')}`;

  const ig = socialLinks?.instagram?.trim();
  const yt = socialLinks?.youtube?.trim();
  const tw = socialLinks?.twitter?.trim();
  const web = socialLinks?.website?.trim();

  const igClean = ig ? cleanHandle(ig) : '';
  const ytClean = yt ? cleanHandle(yt) : '';
  const twClean = tw ? cleanHandle(tw) : '';
  const webDisplay = web
    ? web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
    : '';

  const hasAnyLink = Boolean(ig || yt || tw || web);

  return (
    <section className="wrap hero-wrap">
      <div className="profile-hero panel-flat reveal">
        <span className="spark" style={{ top: '22px', right: '48px' }} aria-hidden="true">
          ✱
        </span>
        <span
          className="spark"
          style={{ bottom: '32px', right: '120px', animationDelay: '1.4s' }}
          aria-hidden="true"
        >
          ✱
        </span>

        {/* hero utility top row */}
        <div className="hero-top-bar">
          <div className="hero-status-tag">
            <span className="live-dot" />
            <span>Active Lifter · In Season</span>
          </div>
          <div className="greet-date" id="dateLine">
            <b>✱</b> {todayFormatted} <span className="live-dot" />
          </div>
        </div>

        {/* hero profile main info row */}
        <div className="hero-main">
          <div className="hero-av-box">
            <div className="hero-av-ring">
              <span className="av xl current_user_initials">{initials}</span>
            </div>
            <button
              type="button"
              className="hero-av-edit"
              id="avBtn"
              aria-label="Edit profile"
              title="Edit Profile"
              onClick={onOpenEditModal}
            >
              ✎
            </button>
          </div>

          <div className="hero-id">
            <div className="hero-eyebrow">
              <span>Athlete Profile</span>
              <span className="dot-sep">·</span>
              <span>ID #1RM-2026</span>
            </div>

            <div className="hero-header-row">
              <h1 className="hero-name" id="greetName">
                {firstName.toUpperCase()}
                {lastName ? (
                  <>
                    {' '}
                    <em>{lastName}</em>
                  </>
                ) : null}
              </h1>
              <div className="hero-stats-strip">
                <div className="hero-stat-cell">
                  <span className="hero-stat-val" id="heroWorkoutCount">
                    {workoutCount}
                  </span>
                  <span className="hero-stat-lbl">workouts</span>
                </div>
                <span className="hero-stat-sep">·</span>
                <div className="hero-stat-cell">
                  <span className="hero-stat-val" id="heroFollowers">
                    {followersCount}
                  </span>
                  <span className="hero-stat-lbl">followers</span>
                </div>
                <span className="hero-stat-sep">·</span>
                <div className="hero-stat-cell">
                  <span className="hero-stat-val" id="heroFollowing">
                    {followingCount}
                  </span>
                  <span className="hero-stat-lbl">following</span>
                </div>
              </div>
            </div>

            <div className="hero-badges-row">
              <span className="hero-handle current_user_username">{normalizedHandle}</span>
              <span className="hero-badge pro">
                <b>✱</b> Pro member
              </span>
              <span className="hero-badge joined">Joined Mar 2024</span>
            </div>

            <p className="hero-bio" id="heroBio">
              {bio}
            </p>

            <div className="hero-links" id="heroSocialLinks">
              {ig && (
                <a
                  href={/^https?:\/\//i.test(ig) ? ig : `https://instagram.com/${igClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-link-pill"
                  title={`Instagram: @${igClean}`}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  <span>{igClean}</span>
                </a>
              )}

              {yt && (
                <a
                  href={/^https?:\/\//i.test(yt) ? yt : `https://youtube.com/@${ytClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-link-pill"
                  title={`YouTube: ${ytClean}`}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  <span>{ytClean}</span>
                </a>
              )}

              {tw && (
                <a
                  href={/^https?:\/\//i.test(tw) ? tw : `https://x.com/${twClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-link-pill"
                  title={`X: @${twClean}`}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>{twClean}</span>
                </a>
              )}

              {web && (
                <a
                  href={/^https?:\/\//i.test(web) ? web : `https://${web}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-link-pill"
                  title={`Website: ${webDisplay}`}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                  </svg>
                  <span>{webDisplay}</span>
                </a>
              )}

              {!hasAnyLink && (
                <button
                  className="hero-link-pill add-link"
                  id="heroAddLinksBtn"
                  type="button"
                  onClick={onOpenEditModal}
                >
                  <span>+ Add links</span>
                </button>
              )}
            </div>

            <div className="hero-tags">
              <span className="htag">
                <b>Goal:</b> {preferences.goal}
              </span>
              <span className="htag">
                <b>Split:</b> {preferences.trainingDays} days/wk
              </span>
              <span className="htag">
                <b>Body:</b> <span id="heroWeight">{measurements.weight}</span>kg ·{' '}
                <span id="heroHeight">{measurements.height}</span>cm
              </span>
              <span className="htag">
                <b>Level:</b> {preferences.experience}
              </span>
            </div>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              id="editProfileBtn"
              onClick={onOpenEditModal}
            >
              <span className="btn-icon">✎</span>
              <span>Edit profile</span>
              <span className="arr">→</span>
            </button>
            <button
              type="button"
              className="act danger"
              id="signOutBtn"
              title="Sign out"
              onClick={onSignOut}
            >
              Sign out
            </button>
          </div>
        </div>

        {/* hero athletic summary stats ribbon */}
        <div className="hero-stats-bar">
          <div className="hero-stat">
            <div className="hero-hv hv-workouts" id="heroTotalWorkoutsStat">
              {workoutCount}
            </div>
            <div className="hero-hl">total workouts · logged</div>
          </div>
          <div className="hero-stat-sep" />
          <div className="hero-stat">
            <div className="hero-hv hv-bestweek">{bestWeek}</div>
            <div className="hero-hl">best week · sessions</div>
          </div>
          <div className="hero-stat-sep" />
          <div className="hero-stat">
            <div className="hero-hv hv-volume">{fmtInt(totalVolume)}</div>
            <div className="hero-hl">all-time volume · kg</div>
          </div>
          <div className="hero-stat-sep" />
          <div className="hero-stat">
            <div className="hero-hv hv-sessions">{activeDaysCount}</div>
            <div className="hero-hl">active training days</div>
          </div>
        </div>
      </div>
    </section>
  );
}
