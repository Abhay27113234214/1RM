import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from './useToast';

const DEFAULT_FLASH_MESSAGES = {
  not_logged_in: { text: 'Please sign in to continue ✱', type: 'error' },
  logged_out: { text: 'Signed out ✱ see you at the rack.', type: 'ok' },
  workout_completed: { text: 'Workout Completed ✱ logged to feed.', type: 'ok' },
  resume_workout: { text: 'Workout resumed ✱ Welcome back!', type: 'ok' },
  session_not_found: { text: 'Session not found.', type: 'error' },
};

export function useFlashMessages(customActions = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const actionsRef = useRef(customActions);

  useEffect(() => {
    actionsRef.current = customActions;
  });

  useEffect(() => {
    const message = searchParams.get('message');
    if (!message) return;

    const status = searchParams.get('status') || 'ok';
    const from = searchParams.get('from');

    const handler = actionsRef.current?.[message];
    if (typeof handler === 'function') {
      handler({ message, status, from });
    }

    if (DEFAULT_FLASH_MESSAGES[message]) {
      const config = DEFAULT_FLASH_MESSAGES[message];
      showToast(config.text, status === 'error' ? 'error' : config.type);
    } else {
      const fallbackText = message.replace(/_/g, ' ');
      showToast(
        fallbackText.charAt(0).toUpperCase() + fallbackText.slice(1),
        status === 'error' ? 'error' : 'ok'
      );
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('message');
    nextParams.delete('status');
    nextParams.delete('from');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams, showToast]);
}
