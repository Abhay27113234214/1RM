import { useEffect, useRef, useState } from 'react';

function MeasureForm({ measurements, onSave }) {
  const weightInputRef = useRef(null);

  const [height, setHeight] = useState(String(measurements.height ?? '182'));
  const [weight, setWeight] = useState(String(measurements.weight ?? '84.5'));
  const [bodyFat, setBodyFat] = useState(String(measurements.bodyFat ?? '14.2'));

  useEffect(() => {
    const t = setTimeout(() => {
      weightInputRef.current?.focus({ preventScroll: true });
    }, 320);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      height: height !== '' ? height : measurements.height,
      weight: weight !== '' ? weight : measurements.weight,
      bodyFat: bodyFat !== '' ? bodyFat : measurements.bodyFat,
    });
  };

  return (
    <form id="measureForm" onSubmit={handleSubmit}>
      <div className="m-grid">
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="mfHeight">Height · cm</label>
          <input
            type="number"
            id="mfHeight"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="mfWeight">Weight · kg</label>
          <input
            ref={weightInputRef}
            type="number"
            step="0.1"
            id="mfWeight"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="mfFat">Body fat · %</label>
          <input
            type="number"
            step="0.1"
            id="mfFat"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
          />
        </div>
      </div>
      <button type="submit" className="m-submit">
        Save Vitals <span className="arr">→</span>
      </button>
    </form>
  );
}

export default function MeasureModal({
  isOpen,
  formKey,
  onClose,
  measurements,
  onSave,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`modal ${isOpen ? 'open' : ''}`}
      id="measureModal"
      aria-hidden={!isOpen}
    >
      <div className="modal-back" onClick={onClose} />
      <div className="modal-panel">
        <button
          type="button"
          className="modal-x"
          aria-label="Close modal"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="modal-card">
          <div className="step-lbl">body vitals</div>
          <h2 className="ob-title">
            Update <em>Measurements.</em>
          </h2>
          {isOpen && (
            <MeasureForm
              key={formKey}
              measurements={measurements}
              onSave={onSave}
            />
          )}
          <div className="ob-foot">
            ✱ You can update these anytime — the smart coach recalibrates instantly.
          </div>
        </div>
      </div>
    </div>
  );
}
