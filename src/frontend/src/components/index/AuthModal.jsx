import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  addMeasurements,
  getCurrentUser,
  login,
  register,
} from '../../services/authService';
import { useToast } from '../../hooks/useToast';

const SEX_OPTIONS = ['Woman', 'Man', 'Non-binary', 'Prefer not to say'];
const GOAL_OPTIONS = ['Build muscle', 'Get stronger', 'Lose fat', 'Just move'];
const EXP_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];
const DAYS_OPTIONS = ['2-3', '4-5', '6-7'];

export default function AuthModal({ isOpen, view, onViewChange, onClose }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Sign-in state
  const [siEmail, setSiEmail] = useState('');
  const [siPass, setSiPass] = useState('');
  const [siErr, setSiErr] = useState('');
  const [siLoading, setSiLoading] = useState(false);

  // Sign-up state
  const [suName, setSuName] = useState('');
  const [suUsername, setSuUsername] = useState('');
  const [suEmail, setSuEmail] = useState('');
  const [suPass, setSuPass] = useState('');
  const [suErr, setSuErr] = useState('');
  const [suLoading, setSuLoading] = useState(false);

  // Onboarding measurements state
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('Prefer not to say');
  const [goal, setGoal] = useState('Build muscle');
  const [experience, setExperience] = useState('Beginner');
  const [trainingDays, setTrainingDays] = useState('4-5');
  const [obErr, setObErr] = useState('');
  const [obLoading, setObLoading] = useState(false);

  const siEmailRef = useRef(null);
  const suNameRef = useRef(null);
  const heightRef = useRef(null);
  const timersRef = useRef([]);

  const scheduleNav = (ms) => {
    const id = setTimeout(() => {
      onClose();
      navigate('/home');
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      if (view === 'signin') siEmailRef.current?.focus({ preventScroll: true });
      else if (view === 'signup') suNameRef.current?.focus({ preventScroll: true });
      else if (view === 'measure') heightRef.current?.focus({ preventScroll: true });
    }, 220);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, view, onClose]);

  const switchAuthTab = (nextView) => {
    setSiErr('');
    setSuErr('');
    onViewChange(nextView);
  };

  const handleSigninSubmit = async (e) => {
    e.preventDefault();
    if (siLoading) return;

    const email = siEmail.trim();
    const password = siPass;

    if (!email || !password) {
      showToast('Please fill the required fields!');
      setSiErr('Please enter both your email and password.');
      return;
    }

    setSiErr('');
    setSiLoading(true);
    const result = await login(email, password);
    setSiLoading(false);

    if (result?.success) {
      showToast('User Logged in successfully!!');
      scheduleNav(1200);
    } else if (result?.reason === 'user_not_found') {
      showToast('No account with that email — create one first.', 'error', 4600);
      switchAuthTab('signup');
    } else if (result?.reason === 'invalid_password') {
      showToast('Wrong password. Check it and try again.', 'error');
      setSiErr('Wrong password. Check it and try again.');
    } else {
      showToast('Could not sign in. Please try again.', 'error');
      setSiErr('Could not sign in. Check your connection and try again.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (suLoading) return;

    const name = suName.trim();
    const username = suUsername.trim();
    const email = suEmail.trim();
    const password = suPass;

    if (!name || !username || !email || !password) {
      showToast('Please fill the required fields!');
      setSuErr('All fields are required to create your log.');
      return;
    }

    setSuErr('');
    setSuLoading(true);
    const result = await register({ name, username, email, password });
    setSuLoading(false);

    if (result?.success) {
      showToast('Account created ✱ Your log is ready.');
      setObErr('');
      onViewChange('measure');
    } else if (result?.reason === 'user_already_exists') {
      showToast('That email already has a log — sign in instead.', 'error', 4600);
      switchAuthTab('signin');
    } else {
      showToast('Something went wrong on our side. Try again.', 'error');
      setSuErr('Could not create your account. Try again.');
    }
  };

  const handleSaveMeasurements = async () => {
    if (obLoading) return;
    setObErr('');
    setObLoading(true);

    const currentUser = await getCurrentUser();
    if (!currentUser?.id) {
      setObLoading(false);
      showToast('There was an error. Try again later', 'error');
      setObErr('Session expired. Please sign in again.');
      return;
    }

    const result = await addMeasurements(
      {
        height,
        weight,
        bodyFat,
        age,
        sex,
        goal,
        experience,
        trainingDays,
      },
      currentUser.id
    );
    setObLoading(false);

    if (result?.success) {
      showToast('Measurements and goals aligned!');
      scheduleNav(1400);
    } else {
      showToast('There was an error. Try again later', 'error');
      setObErr('Could not save measurements right now.');
    }
  };

  const handleSkipMeasurements = () => {
    if (obLoading) return;
    showToast('No worries, You can fill them later on!');
    scheduleNav(1400);
  };

  const isMeasure = view === 'measure';
  const isSignup = view === 'signup';

  return (
    <div
      className={`modal ${isOpen ? 'open' : ''}`}
      id="authModal"
      aria-hidden={!isOpen}
    >
      <div className="modal-back" onClick={onClose} />
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="authTitle"
      >
        <button
          type="button"
          className="modal-x"
          aria-label="Close dialog"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Dialog 1: sign in / create account */}
        <div
          key={isMeasure ? 'auth-hidden' : 'auth-visible'}
          className={`modal-card ${!isMeasure ? 'card-swap' : ''}`}
          id="authCard"
          hidden={isMeasure}
        >
          <div className="demo-head" style={{ marginBottom: '6px' }}>
            <span
              key={view}
              className="demo-title title-swap"
              id="authTitle"
            >
              {isSignup ? '1RM ✱ Create your log' : '1RM ✱ Welcome back'}
            </span>
            <span className="live">
              <span className="live-dot" />
              private
            </span>
          </div>

          <div className="seg auth-seg" id="authSeg">
            <button
              type="button"
              id="tabSignin"
              className={!isSignup ? 'on' : ''}
              onClick={() => switchAuthTab('signin')}
            >
              Sign in
            </button>
            <button
              type="button"
              id="tabSignup"
              className={isSignup ? 'on' : ''}
              onClick={() => switchAuthTab('signup')}
            >
              Create account
            </button>
          </div>

          {!isSignup ? (
            <form id="signinForm" noValidate onSubmit={handleSigninSubmit}>
              <div className="m-field">
                <label htmlFor="siEmail">Email</label>
                <input
                  ref={siEmailRef}
                  id="siEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="you@iron.club"
                  value={siEmail}
                  onChange={(e) => setSiEmail(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="siPass">Password</label>
                <input
                  id="siPass"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={siPass}
                  onChange={(e) => setSiPass(e.target.value)}
                />
              </div>
              <div className="m-err" id="siErr" aria-live="polite">
                {siErr}
              </div>
              <button className="m-submit" type="submit" disabled={siLoading}>
                {siLoading ? 'Entering…' : 'Enter the log'}{' '}
                <span className="arr">→</span>
              </button>
              <p className="auth-alt">
                New here?{' '}
                <button
                  type="button"
                  id="toSignup"
                  onClick={() => switchAuthTab('signup')}
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form id="signupForm" noValidate onSubmit={handleSignupSubmit}>
              <div className="step-lbl">step 1 of 2 · the basics</div>
              <div className="m-field">
                <label htmlFor="suName">Name</label>
                <input
                  ref={suNameRef}
                  id="suName"
                  type="text"
                  autoComplete="name"
                  placeholder="Mara K."
                  value={suName}
                  onChange={(e) => setSuName(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="suUsername">Username</label>
                <input
                  id="suUsername"
                  type="text"
                  autoComplete="username"
                  placeholder="mara_k"
                  value={suUsername}
                  onChange={(e) => setSuUsername(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="suEmail">Email</label>
                <input
                  id="suEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="you@iron.club"
                  value={suEmail}
                  onChange={(e) => setSuEmail(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="suPass">Password</label>
                <input
                  id="suPass"
                  type="password"
                  autoComplete="new-password"
                  placeholder="6+ characters"
                  value={suPass}
                  onChange={(e) => setSuPass(e.target.value)}
                />
              </div>
              <div className="m-err" id="suErr1" aria-live="polite">
                {suErr}
              </div>
              <button
                className="m-submit"
                type="submit"
                id="suContinue"
                disabled={suLoading}
              >
                {suLoading ? 'Creating…' : 'Continue'}{' '}
                <span className="arr">→</span>
              </button>
              <p className="m-note" style={{ marginTop: '14px' }}>
                Next up: optional measurements to calibrate your smart coach.
              </p>
            </form>
          )}
        </div>

        {/* Dialog 2: measurements onboarding */}
        <div
          key={isMeasure ? 'onboard-visible' : 'onboard-hidden'}
          className={`modal-card ${isMeasure ? 'card-swap' : ''}`}
          id="onboardCard"
          hidden={!isMeasure}
        >
          <div className="demo-head" style={{ marginBottom: 0 }}>
            <span className="demo-title">1RM ✱ Account created</span>
            <span className="live">
              <span className="live-dot" />
              step 2 of 2
            </span>
          </div>
          <div className="ob-check">✓ basics done — one optional step left</div>
          <h3 className="ob-title">
            Now, your <em>numbers.</em>
          </h3>
          <p className="m-note">
            Height, weight, body fat if you know it — this is what sharpens the smart coach:
            starting weights, targets, progression. Skip anything you don&apos;t know. Totally
            optional, fill it in later anytime.
          </p>

          <div id="obFields">
            <div className="m-grid">
              <div className="m-field">
                <label htmlFor="mHeight">Height · cm</label>
                <input
                  ref={heightRef}
                  id="mHeight"
                  className="mHeight"
                  type="number"
                  min="0"
                  max="272"
                  placeholder="175"
                  inputMode="decimal"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="mWeight">Weight · kg</label>
                <input
                  id="mWeight"
                  className="mWeight"
                  type="number"
                  min="0"
                  max="400"
                  step="0.1"
                  placeholder="72.5"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div className="m-field">
                <label htmlFor="mBodyFat">Body fat · % · optional</label>
                <input
                  id="mBodyFat"
                  className="mBodyFat"
                  type="number"
                  min="0"
                  max="70"
                  step="0.1"
                  placeholder="18"
                  inputMode="decimal"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                />
              </div>
            </div>

            <div className="m-field">
              <label htmlFor="mAge">Age</label>
              <input
                id="mAge"
                className="mAge"
                type="number"
                min="10"
                max="120"
                placeholder="28"
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div className="m-field">
              <label>Sex</label>
              <div className="chips m-chips" data-mgroup="sex">
                {SEX_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`chip ${sex === opt ? 'active' : ''}`}
                    onClick={() => setSex(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="m-field">
              <label>Main goal</label>
              <div className="chips m-chips" data-mgroup="goal">
                {GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`chip ${goal === opt ? 'active' : ''}`}
                    onClick={() => setGoal(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="m-field">
              <label>Experience</label>
              <div
                className="seg"
                data-mgroup="exp"
                style={{ display: 'flex', width: 'max-content' }}
              >
                {EXP_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={experience === opt ? 'on' : ''}
                    onClick={() => setExperience(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="m-field">
              <label>Training days / week</label>
              <div
                className="seg"
                data-mgroup="days"
                style={{ display: 'flex', width: 'max-content' }}
              >
                {DAYS_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={trainingDays === opt ? 'on' : ''}
                    onClick={() => setTrainingDays(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="m-err" id="obErr" aria-live="polite">
            {obErr}
          </div>

          <div className="m-row">
            <button
              className="m-skip"
              type="button"
              id="obSkip"
              disabled={obLoading}
              onClick={handleSkipMeasurements}
            >
              Skip — fill it later
            </button>
            <button
              className="m-submit"
              type="button"
              id="obSave"
              disabled={obLoading}
              onClick={handleSaveMeasurements}
            >
              {obLoading ? 'Saving…' : 'Save & unlock coach'}{' '}
              <span className="arr">→</span>
            </button>
          </div>
          <p className="ob-foot">✱ You can update these anytime from your profile.</p>
        </div>
      </div>
    </div>
  );
}
