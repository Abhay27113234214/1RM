import { REST_PRESETS } from '../../hooks/useRestTimer';

export default function RestTimerDock({
  visible,
  isOpen,
  mode,
  selectedSec,
  subtitle,
  timeText,
  progressPct,
  onClose,
  onStartRest,
  onAddSeconds,
  onSkip,
}) {
  if (!visible) return null;

  return (
    <div
      id="restDock"
      className={`wk-rest-dock fixed left-0 right-0 bottom-0 z-[70] flex justify-center pointer-events-none ${
        isOpen ? 'open' : ''
      }`}
    >
      <div className="wk-rd-card pointer-events-auto w-full max-w-[460px] bg-ink text-surface rounded-[18px] py-4 px-[18px] shadow-[0_18px_50px_rgba(25,23,19,0.35)]">
        {mode === 'pick' && (
          <div id="rdPick">
            <div className="flex items-center justify-between mb-3!">
              <span className="wk-rd-lbl text-[10px] tracking-[0.2em] uppercase text-accent flex items-center gap-[7px]">
                Rest timer
              </span>
              <button
                type="button"
                id="rdClose"
                aria-label="Close"
                onClick={onClose}
                className="bg-transparent border-none text-[rgba(251,249,242,0.5)] cursor-pointer text-[12px] p-1 transition-colors duration-200 hover:text-surface"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {REST_PRESETS.map((preset) => {
                const isSelected = selectedSec === preset.sec;
                return (
                  <button
                    key={preset.sec}
                    type="button"
                    onClick={() => onStartRest(preset.sec)}
                    className={`py-3 px-1 rounded-[12px] border font-bold text-[13px] tabular-nums cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'bg-[rgba(255,74,17,0.2)] border-accent text-white'
                        : 'border-[rgba(251,249,242,0.18)] bg-transparent text-[rgba(251,249,242,0.85)] hover:border-[rgba(251,249,242,0.5)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              id="rdStart"
              onClick={() => onStartRest(selectedSec)}
              className="w-full mt-3! bg-accent text-white border-none cursor-pointer p-[14px] rounded-[12px] font-bold text-[12px] tracking-[0.12em] uppercase flex justify-center items-center gap-2 transition-all duration-200 hover:brightness-108 active:scale-98"
            >
              Start rest <span>→</span>
            </button>
          </div>
        )}

        {mode === 'live' && (
          <div id="rdLive" className="grid grid-cols-[auto_1fr_auto] gap-[14px] items-center">
            <div
              id="rdTime"
              className="font-serif font-semibold text-[2.5rem] leading-none tabular-nums min-w-[3.2ch]"
            >
              {timeText}
            </div>

            <div className="min-w-0">
              <div
                id="rdSub"
                className="text-[11px] tracking-[0.1em] uppercase text-[rgba(251,249,242,0.55)] whitespace-nowrap overflow-hidden text-ellipsis"
              >
                {subtitle}
              </div>
              <div className="h-[3px] bg-[rgba(251,249,242,0.15)] rounded-[3px] mt-[10px]! overflow-hidden">
                <i
                  id="rdBar"
                  className="block h-full bg-accent rounded-[3px] transition-[width] duration-200 linear"
                  style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <button
                type="button"
                id="rdAdd"
                onClick={() => onAddSeconds(15)}
                className="py-[10px] px-[14px] rounded-[10px] border border-[rgba(251,249,242,0.18)] bg-transparent text-surface font-bold text-[11px] tracking-[0.1em] uppercase cursor-pointer transition-all duration-200 whitespace-nowrap hover:border-[rgba(251,249,242,0.5)]"
              >
                +15s
              </button>
              <button
                type="button"
                id="rdSkip"
                onClick={onSkip}
                className="py-[10px] px-[14px] rounded-[10px] border border-accent bg-accent text-surface font-bold text-[11px] tracking-[0.1em] uppercase cursor-pointer transition-all duration-200 whitespace-nowrap hover:brightness-108"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {mode === 'done' && (
          <div id="rdDone" className="wk-rd-done text-center pt-[10px] pb-[6px]">
            <div className="font-serif italic font-semibold text-[1.7rem]">
              Time to lift <em className="text-accent not-italic wk-rd-done-star">✱</em>
            </div>
            <div className="text-[11px] tracking-[0.1em] uppercase text-[rgba(251,249,242,0.55)] mt-1!">
              back under the bar
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
