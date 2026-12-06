import { useState } from 'react';

/**
 * Two-step "clear local data" control for the privacy policy.
 *
 * This is a real deletion option, not a link to one: it removes every key the
 * site (or its prototypes) has written to `localStorage` on this device, then
 * announces the result in a polite live region. Nothing is cleared without an
 * explicit confirmation step, and a cancelled confirmation reports that too.
 */
export function LocalDataReset() {
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');

  const clearNow = () => {
    try {
      const keys = Object.keys(window.localStorage);
      for (const key of keys) window.localStorage.removeItem(key);
      setStatus(
        keys.length === 0
          ? 'No local data was stored on this device, so there was nothing to clear.'
          : `Cleared ${keys.length} local ${keys.length === 1 ? 'item' : 'items'} (theme preference and prototype saves) from this browser. Stored preferences reset on the next page load.`,
      );
    } catch {
      setStatus(
        'This browser blocked storage access, so there was nothing to clear.',
      );
    }
    setConfirming(false);
  };

  return (
    <div className="legal-actions">
      {confirming ? (
        <>
          <button type="button" className="btn btn-primary" onClick={clearNow}>
            Yes, clear everything now
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setConfirming(false);
              setStatus('Clear cancelled — nothing was removed.');
            }}
          >
            Cancel
          </button>
        </>
      ) : (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setConfirming(true)}
        >
          Clear local data on this device
        </button>
      )}
      <p role="status" aria-live="polite" className="prose-body text-sm">
        {status}
      </p>
    </div>
  );
}
