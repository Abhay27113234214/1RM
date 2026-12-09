import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function ProfileBanner({ incomplete }) {
  const [dismissed, setDismissed] = useState(false);
  const [closing, setClosing] = useState(false);
  const bannerRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!incomplete || dismissed) return null;

  const handleDismiss = () => {
    const el = bannerRef.current;
    if (el) {
      el.style.height = `${el.offsetHeight}px`;
      requestAnimationFrame(() => {
        setClosing(true);
        el.style.height = '0px';
        el.style.marginTop = '0';
        el.style.paddingTop = '0';
        el.style.paddingBottom = '0';
      });
    } else {
      setClosing(true);
    }

    timerRef.current = setTimeout(() => {
      setDismissed(true);
    }, 450);
  };

  return (
    <div
      ref={bannerRef}
      className={`p-banner ${closing ? 'bye' : ''}`}
      id="profileBanner"
    >
      <div className="pb-card">
        <Link to="/profile?setup=1" className="pb-main" id="profileBannerLink">
          <span className="pb-star">✱</span>
          <span className="pb-msg">
            Your coach is guessing — <em>finish your profile</em> so the smart weight calls are
            actually yours.
          </span>
          <span className="pb-go">
            Complete<span className="arr">→</span>
          </span>
        </Link>
        <button
          type="button"
          className="pb-x"
          id="profileBannerX"
          aria-label="Dismiss"
          onClick={handleDismiss}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
