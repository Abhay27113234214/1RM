export default function StatsBar({ elapsedTime, exerciseCount, totalVolume }) {
  return (
    <div className="wk-sess-strip grid grid-cols-3 gap-px bg-line border border-line rounded-[16px] overflow-hidden mb-[18px]!">
      <div className="bg-surface py-[14px] px-[10px] md:py-[18px] text-center">
        <span
          id="ssTime"
          className="font-serif font-semibold text-[1.4rem] md:text-[1.7rem] leading-none tabular-nums block text-accent"
        >
          {elapsedTime}
        </span>
        <span className="block mt-[5px]! text-[9px] tracking-[0.16em] uppercase text-muted">
          elapsed
        </span>
      </div>

      <div className="bg-surface py-[14px] px-[10px] md:py-[18px] text-center">
        <span
          id="ssCount"
          className="font-serif font-semibold text-[1.4rem] md:text-[1.7rem] leading-none tabular-nums block"
        >
          {exerciseCount}
        </span>
        <span className="block mt-[5px]! text-[9px] tracking-[0.16em] uppercase text-muted">
          exercises
        </span>
      </div>

      <div className="bg-surface py-[14px] px-[10px] md:py-[18px] text-center">
        <span className="font-serif font-semibold text-[1.4rem] md:text-[1.7rem] leading-none tabular-nums block">
          <b id="ssVol" className="font-semibold">
            {totalVolume.toLocaleString('en-US')}
          </b>
          <i className="not-italic text-[0.55em] font-sans font-medium text-muted"> kg</i>
        </span>
        <span className="block mt-[5px]! text-[9px] tracking-[0.16em] uppercase text-muted">
          volume
        </span>
      </div>
    </div>
  );
}
