const ECG_BEAT = 'h36 l7 -9 l6 14 l9 -30 l9 40 l7 -24 l6 9 h36 ';
const ECG_PATH = `M0 30 ${ECG_BEAT.repeat(10)}`;

export default function EcgPulse() {
  return (
    <div className="ecg-sec" aria-hidden="true">
      <svg id="ecgSvg" viewBox="0 0 1160 60" preserveAspectRatio="none">
        <path d={ECG_PATH} className="ecg-base" />
        <path d={ECG_PATH} className="ecg-pulse" pathLength="1" />
      </svg>
    </div>
  );
}
