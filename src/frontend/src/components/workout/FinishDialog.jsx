import { useEffect, useRef, useState } from 'react';

export default function FinishDialog({
  isOpen,
  elapsedTime,
  completedSets,
  totalVolume,
  submitting,
  savedSuccess,
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState([]); // { id, file, url }
  const titleInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const photosRef = useRef([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      titleInputRef.current?.focus({ preventScroll: true });
    }, 350);

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, submitting]);

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    const additions = selected
      .filter((file) => file.type.startsWith('image/'))
      .map((file, idx) => ({
        id: `${Date.now()}-${idx}-${file.name}`,
        file,
        url: URL.createObjectURL(file),
      }));

    if (additions.length > 0) {
      setPhotos((prev) => [...prev, ...additions]);
    }
    e.target.value = '';
  };

  const handleRemovePhoto = (id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleBackdropClick = () => {
    if (!submitting) onClose();
  };

  return (
    <div
      id="finishModal"
      aria-hidden={!isOpen}
      className={`wk-modal fixed inset-0 z-[100] flex items-center justify-center p-6 ${
        isOpen ? 'open' : ''
      }`}
    >
      <div
        className="wk-modal-back absolute inset-0"
        onClick={handleBackdropClick}
      />

      <div className="wk-modal-panel relative w-[min(480px,100%)]">
        <button
          type="button"
          aria-label="Close"
          onClick={handleBackdropClick}
          className="absolute -top-3 -right-3 z-[3] bg-surface border border-line w-[34px] h-[34px] rounded-full cursor-pointer text-[13px] text-muted transition-all duration-200 leading-none hover:bg-accent hover:text-white hover:border-accent"
        >
          ✕
        </button>

        <div className="relative bg-surface border border-line rounded-[20px] p-[22px] sm:p-7 max-h-[min(84vh,660px)] overflow-y-auto">
          <div className="wk-eyebrow text-[11px] tracking-[0.18em] uppercase text-muted flex items-center gap-2">
            wrap it up
          </div>
          <h3 className="font-serif font-semibold text-[2rem] leading-[1.1] tracking-[-0.01em] mt-[10px]!">
            Name <em className="italic text-accent">this one.</em>
          </h3>
          <p className="text-[13px] text-muted mt-2!">
            A title, a few words, photos if you want — then it goes in the ledger.
          </p>

          <div
            id="fmStats"
            className="flex gap-[18px] flex-wrap mt-[14px]! py-3 px-[14px] border border-line rounded-[12px] bg-bg text-[11px] tracking-[0.12em] uppercase text-muted"
          >
            <span>
              time <b className="text-accent">{elapsedTime}</b>
            </span>
            <span>
              sets <b className="text-accent">{completedSets}</b>
            </span>
            <span>
              volume <b className="text-accent">{totalVolume.toLocaleString('en-US')} kg</b>
            </span>
          </div>

          <div className="mt-[18px]!">
            <label
              htmlFor="fmTitle"
              className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="fmTitle"
              type="text"
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Leg day — everything heavy."
              className="w-full bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line py-2 text-[15.5px] font-sans text-ink transition-colors duration-300 rounded-none focus:outline-none focus:border-accent placeholder:text-muted placeholder:opacity-70"
            />
          </div>

          <div className="mt-[18px]!">
            <label
              htmlFor="fmDesc"
              className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!"
            >
              Description · optional
            </label>
            <textarea
              id="fmDesc"
              rows={3}
              maxLength={280}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How did it feel? Worth remembering?"
              className="w-full bg-transparent border-x-0 border-t-0 border-b-[1.5px] border-line py-2 text-[15.5px] font-sans text-ink transition-colors duration-300 rounded-none resize-y min-h-[64px] leading-[1.5] focus:outline-none focus:border-accent placeholder:text-muted placeholder:opacity-70"
            />
          </div>

          <div className="mt-[18px]!">
            <label className="text-[11px] tracking-[0.15em] uppercase text-muted block mb-[6px]!">
              Photos · optional
            </label>
            <div id="fmShots" className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="wk-fm-shot relative aspect-square rounded-[12px] overflow-hidden border border-line m-0!"
                >
                  <img
                    src={photo.url}
                    alt="workout photo"
                    className="w-full h-full object-cover block"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => handleRemovePhoto(photo.id)}
                    className="absolute top-[6px] right-[6px] w-[22px] h-[22px] rounded-full border-none bg-[rgba(25,23,19,0.7)] text-white text-[10px] cursor-pointer transition-colors duration-200 hover:bg-accent"
                  >
                    ✕
                  </button>
                </figure>
              ))}

              <label
                htmlFor="fmPhotos"
                className="aspect-square border-[1.5px] border-dashed border-[rgba(255,74,17,0.5)] rounded-[12px] flex flex-col items-center justify-center gap-[2px] text-accent text-[20px] cursor-pointer transition-all duration-250 select-none hover:bg-[rgba(255,74,17,0.06)] hover:border-accent mb-0!"
              >
                +
                <span className="text-[9px] tracking-[0.14em] uppercase font-bold">
                  add photo
                </span>
              </label>
            </div>
            <input
              ref={fileInputRef}
              id="fmPhotos"
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFileSelect}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-6!">
            <button
              type="button"
              id="fmSkip"
              disabled={submitting}
              onClick={() =>
                onSubmit({
                  withDetails: false,
                  title: '',
                  description: '',
                  photos: [],
                })
              }
              className="flex-1 bg-transparent border border-line rounded-[12px] text-muted font-bold text-[12px] tracking-[0.1em] uppercase cursor-pointer py-[14px] px-3 transition-all duration-250 hover:border-ink hover:text-ink disabled:opacity-60 disabled:pointer-events-none"
            >
              Skip — save as is
            </button>

            <button
              type="button"
              id="fmSave"
              disabled={submitting}
              onClick={() =>
                onSubmit({
                  withDetails: true,
                  title,
                  description,
                  photos: photos.map((p) => p.file),
                })
              }
              className="wk-fm-save flex-[1.4] flex justify-center items-center gap-[9px] bg-ink text-surface border-none p-[14px] rounded-[12px] font-bold text-[13px] tracking-[0.12em] uppercase cursor-pointer transition-all duration-250 hover:bg-accent active:scale-98 disabled:opacity-60 disabled:pointer-events-none"
            >
              {savedSuccess ? (
                'Saved! ✱'
              ) : submitting ? (
                <>
                  Saving… <span className="inline-block w-[7px] h-[7px] rounded-full bg-accent animate-pulse" />
                </>
              ) : (
                <>
                  Save workout <span className="wk-arr">→</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
