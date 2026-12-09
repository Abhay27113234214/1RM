export default function ExerciseRow({ row }) {
  return (
    <div
      className={`disc-p-row flex justify-between items-center gap-3 border rounded-[12px] py-[11px] px-[14px] text-[13.5px] transition-colors duration-250 ${
        row.pr
          ? 'border-[rgba(255,74,17,0.4)] bg-[rgba(255,74,17,0.06)]'
          : 'border-line bg-bg'
      }`}
      style={{ '--c': row.c }}
    >
      <span className="disc-nm flex items-center gap-[9px] font-bold">{row.nm}</span>
      <span className="text-[12px] text-muted whitespace-nowrap flex items-center gap-2">
        {row.pr && (
          <b className="text-[9px] tracking-[0.16em] uppercase font-bold text-white bg-accent rounded-full py-[3px] px-[9px]">
            PR
          </b>
        )}
        {row.mt}
      </span>
    </div>
  );
}
