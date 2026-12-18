import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { config } from '@/core/config';
import { useSessionStore } from '@/features/auth/session-store';
import { useLockStore } from '@/features/security/lock-store';
import { useSecurityStore } from '@/features/security/security-store';
import { isInactive, shouldLockOnResume } from '@/features/security/session-timers';

/**
 * Bank-style session rules, active while signed in:
 * - no touch for 5 minutes: log out
 * - back from the background after 30 s: ask for the PIN again
 * - while the app isn't in front: cover the screen (app switcher privacy)
 */
export function useSessionGuard() {
  const lastActivityAt = useRef(Date.now());
  const backgroundedAt = useRef<number | null>(null);
  const [obscured, setObscured] = useState(false);

  useEffect(() => {
    const timeOutIfIdle = () => {
      const { status, signOut } = useSessionStore.getState();
      if (status === 'signedIn' && isInactive(lastActivityAt.current, Date.now(), config.sessionTimeoutMs)) {
        void signOut('timeout');
        return true;
      }
      return false;
    };

    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') {
        setObscured(true);
        if (next === 'background') backgroundedAt.current ??= Date.now();
        return;
      }
      setObscured(false);
      // Timers don't run in the background, so check both rules on return.
      if (
        !timeOutIfIdle() &&
        useSecurityStore.getState().pinEnabled &&
        shouldLockOnResume(backgroundedAt.current, Date.now(), config.lockGraceMs)
      ) {
        useLockStore.getState().lock();
      }
      backgroundedAt.current = null;
    });

    const timer = setInterval(timeOutIfIdle, 15_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, []);

  const markActivity = () => {
    lastActivityAt.current = Date.now();
  };

  return { markActivity, obscured };
}
