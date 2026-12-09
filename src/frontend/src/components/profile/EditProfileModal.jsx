import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../hooks/useToast';

function EditProfileForm({
  initialName,
  username,
  email,
  initialBio,
  initialSocialLinks,
  onSave,
}) {
  const { showToast } = useToast();
  const nameInputRef = useRef(null);

  const [fullName, setFullName] = useState(initialName || '');
  const [bio, setBio] = useState(initialBio ?? '');
  const [instagram, setInstagram] = useState(initialSocialLinks?.instagram || '');
  const [youtube, setYoutube] = useState(initialSocialLinks?.youtube || '');
  const [twitter, setTwitter] = useState(initialSocialLinks?.twitter || '');
  const [website, setWebsite] = useState(initialSocialLinks?.website || '');

  useEffect(() => {
    const t = setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 320);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      showToast('Please enter your full name ✱', 'error');
      return;
    }

    onSave({
      name: trimmedName,
      bio: bio.trim(),
      socialLinks: {
        instagram: instagram.trim(),
        youtube: youtube.trim(),
        twitter: twitter.trim(),
        website: website.trim(),
      },
    });
  };

  return (
    <form id="editForm" onSubmit={handleSubmit}>
      <div className="m-field" style={{ marginTop: 0 }}>
        <label htmlFor="efFullName">Full name</label>
        <input
          ref={nameInputRef}
          type="text"
          id="efFullName"
          placeholder="e.g. Alex Kowalski"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="m-grid">
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efUser">
            Username <span className="lbl-locked">🔒 non-editable</span>
          </label>
          <input
            type="text"
            id="efUser"
            value={`@${String(username || 'athlete').replace(/^@/, '')}`}
            disabled
            readOnly
            className="input-locked"
            title="Username cannot be changed"
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efEmail">
            Email <span className="lbl-locked">🔒 non-editable</span>
          </label>
          <input
            type="email"
            id="efEmail"
            value={email || ''}
            disabled
            readOnly
            className="input-locked"
            title="Email cannot be changed"
          />
        </div>
      </div>

      <div className="m-field">
        <label htmlFor="efBio">Bio</label>
        <textarea
          id="efBio"
          rows={3}
          placeholder="Tell the community about yourself, your training philosophy, or current PR targets..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
      </div>

      <div className="m-section-label">Social Media &amp; Links</div>

      <div className="m-grid">
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efInstagram">Instagram</label>
          <input
            type="text"
            id="efInstagram"
            placeholder="e.g. alexk_fit or instagram.com/..."
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efYoutube">YouTube</label>
          <input
            type="text"
            id="efYoutube"
            placeholder="e.g. @alexk_fit or youtube.com/..."
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
          />
        </div>
      </div>

      <div className="m-grid">
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efTwitter">X (Twitter)</label>
          <input
            type="text"
            id="efTwitter"
            placeholder="e.g. alexk_fit or x.com/..."
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
          />
        </div>
        <div className="m-field" style={{ marginTop: 0 }}>
          <label htmlFor="efWebsite">Website / Link</label>
          <input
            type="text"
            id="efWebsite"
            placeholder="e.g. https://mywebsite.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
      </div>

      <button type="submit" className="m-submit">
        Save changes <span className="arr">→</span>
      </button>
    </form>
  );
}

export default function EditProfileModal({
  isOpen,
  formKey,
  onClose,
  initialName,
  username,
  email,
  initialBio,
  initialSocialLinks,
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
      id="editModal"
      aria-hidden={!isOpen}
    >
      <div className="modal-back" onClick={onClose} />
      <div className="modal-panel">
        <button
          type="button"
          className="modal-x"
          aria-label="Close edit modal"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="modal-card">
          <div className="step-lbl">athlete profile</div>
          <h2 className="ob-title">
            Edit <em>Profile.</em>
          </h2>
          {isOpen && (
            <EditProfileForm
              key={formKey}
              initialName={initialName}
              username={username}
              email={email}
              initialBio={initialBio}
              initialSocialLinks={initialSocialLinks}
              onSave={onSave}
            />
          )}
          <div className="ob-foot">
            ✱ Your name, bio, and social links are publicly visible on your profile.
            Username &amp; email cannot be changed.
          </div>
        </div>
      </div>
    </div>
  );
}
