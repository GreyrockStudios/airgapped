import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';

const WARNING_MINUTES = 5;
const LOGOUT_MINUTES = Number(import.meta.env.VITE_SESSION_TIMEOUT_MINUTES) || 30;

export default function InactivityWarning() {
  const { logout } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(WARNING_MINUTES * 60);

  const resetTimer = useCallback(() => {
    setShowWarning(false);
    setRemainingSeconds(WARNING_MINUTES * 60);
  }, []);

  useEffect(() => {
    let warningTimeout: ReturnType<typeof setTimeout>;
    let intervalId: ReturnType<typeof setInterval>;

    const startWarningTimer = () => {
      const warningMs = (LOGOUT_MINUTES - WARNING_MINUTES) * 60 * 1000;
      warningTimeout = setTimeout(() => {
        setShowWarning(true);
        setRemainingSeconds(WARNING_MINUTES * 60);
        intervalId = setInterval(() => {
          setRemainingSeconds((prev) => {
            if (prev <= 1) {
              clearInterval(intervalId);
              logout();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }, warningMs);
    };

    startWarningTimer();

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    const handleActivity = () => {
      clearTimeout(warningTimeout);
      clearInterval(intervalId);
      setShowWarning(false);
      startWarningTimer();
    };

    events.forEach((event) => document.addEventListener(event, handleActivity));

    return () => {
      clearTimeout(warningTimeout);
      clearInterval(intervalId);
      events.forEach((event) => document.removeEventListener(event, handleActivity));
    };
  }, [logout]);

  if (!showWarning) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 bg-warning/10 text-warning rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-exclamation-triangle text-2xl" />
        </div>
        <h2 className="text-xl font-bold text-text-primary dark:text-white mb-2">
          Session Timeout Warning
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Your session will expire in{' '}
          <span className="font-semibold text-error">
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>{' '}
          due to inactivity.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={resetTimer}
            className="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium"
          >
            Continue Session
          </button>
          <button
            onClick={logout}
            className="px-6 py-2.5 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-elevated transition-colors font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
