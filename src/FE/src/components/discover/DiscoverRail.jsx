import { useEffect, useRef, useState } from 'react';
import { SUGGESTED_CREATORS, TRENDING_CREATORS } from './discoverData';

export default function DiscoverRail({ followingSet, onToggleFollow }) {
  const railRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);

  useEffect(() => {
    const railEl = railRef.current;
    if (!railEl) return;

    const syncDots = () => {
      const slides = Array.from(railEl.children).filter(
        (c) => !c.classList.contains('disc-rail-foot')
      );
      if (!slides.length) return;

      const left = railEl.getBoundingClientRect().left;
      let idx = 0;
      let best = Infinity;
      slides.forEach((slide, i) => {
        const d = Math.abs(slide.getBoundingClientRect().left - left - 20);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
      setActiveDot(idx);
    };

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncDots);
    };

    railEl.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncDots);
    syncDots();

    return () => {
      cancelAnimationFrame(rafId);
      railEl.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncDots);
    };
  }, []);

  return (
    <>
      <aside ref={railRef} className="disc-rail grid gap-[18px]">
        <div className="bg-surface border border-line rounded-[20px] p-5 min-[481px]:p-6">
          <div className="disc-r-h text-[11px] tracking-[0.2em] uppercase text-muted flex items-center gap-2 mb-4!">
            Trending creators
          </div>
          {TRENDING_CREATORS.map((item, idx) => (
            <div
              key={item.name}
              className={`flex items-baseline gap-[10px] py-[10px] ${
                idx > 0 ? 'border-t border-line' : 'pt-0'
              } ${idx === TRENDING_CREATORS.length - 1 ? 'pb-0' : ''}`}
            >
              <span className="font-bold text-[13px]">{item.name}</span>
              <span className="text-[11px] text-muted">{item.role}</span>
              <span className="ml-auto! font-serif italic font-semibold text-accent text-[1.05rem] whitespace-nowrap">
                {item.delta}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-surface border border-line rounded-[20px] p-5 min-[481px]:p-6">
          <div className="disc-r-h text-[11px] tracking-[0.2em] uppercase text-muted flex items-center gap-2 mb-4!">
            Suggested for you
          </div>
          {SUGGESTED_CREATORS.map((lifter, idx) => {
            const isFollowing = followingSet.has(lifter.handle);
            return (
              <div
                key={lifter.handle}
                className={`flex items-center gap-[11px] py-[10px] ${
                  idx > 0 ? 'border-t border-line' : 'pt-0'
                } ${idx === SUGGESTED_CREATORS.length - 1 ? 'pb-0' : ''}`}
              >
                <span className="w-8 h-8 rounded-full shrink-0 inline-flex items-center justify-center font-serif italic font-semibold text-[13px] text-surface bg-ink select-none">
                  {lifter.initials}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[13.5px]">{lifter.name}</div>
                  <div className="text-[11.5px] text-muted">{lifter.meta}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFollow(lifter.handle)}
                  className={`ml-auto! shrink-0 py-[6px] px-[14px] border rounded-full text-[11px] tracking-[0.1em] uppercase font-bold cursor-pointer transition-all duration-200 ${
                    isFollowing
                      ? 'bg-ink border-ink text-surface'
                      : 'border-line bg-transparent text-ink hover:border-ink hover:-translate-y-px'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-surface border border-line rounded-[20px] p-5 min-[481px]:p-6">
          <div className="disc-r-h text-[11px] tracking-[0.2em] uppercase text-muted flex items-center gap-2 mb-4!">
            Community pulse
          </div>
          <div className="flex gap-7 mt-[18px]! pt-4 border-t border-line">
            <div>
              <div className="font-serif font-semibold text-[1.5rem] leading-none tabular-nums">
                1,284
              </div>
              <div className="text-[10px] tracking-[0.14em] uppercase text-muted mt-[5px]!">
                public creators
              </div>
            </div>
            <div>
              <div className="font-serif font-semibold text-[1.5rem] leading-none tabular-nums">
                96
              </div>
              <div className="text-[10px] tracking-[0.14em] uppercase text-muted mt-[5px]!">
                collabs today
              </div>
            </div>
          </div>
        </div>

        <div className="disc-rail-foot text-[11px] tracking-[0.1em] text-muted px-[6px]">
          ✱ <b className="text-accent font-normal">1RM</b>
        </div>
      </aside>

      <div
        className="disc-rail-dots hidden max-[980px]:flex justify-center gap-[7px] -mt-3!"
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            className={`h-[6px] rounded-full transition-all duration-300 ${
              activeDot === i ? 'w-5 bg-accent' : 'w-[6px] bg-line'
            }`}
          />
        ))}
      </div>
    </>
  );
}
