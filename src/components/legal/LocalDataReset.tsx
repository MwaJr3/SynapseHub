import { clearOwnedLocalData } from '@/lib/localData';
import { useState } from 'react';

/**
 * Two-step "clear local data" control for the privacy policy.
 *
 * This is a real deletion option, not a link to one: it removes the keys this
 * site owns (the inventory in `src/lib/localData.ts`), leaves unrelated
 * same-origin keys untouched, then announces the result in a polite live
 * region. Nothing is cleared without an explicit confirmation step, and a
 * cancelled confirmation reports that too.
 */
export function LocalDataReset() {
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');

  const clearNow = () => {
    try {
      const { removed, preserved } = clearOwnedLocalData();
      const untouched =
        preserved.length > 0
          ? ` ${preserved.length} unrelated ${
              preserved.length === 1 ? 'item was' : 'items were'
            } left untouched.`
          : '';
      setStatus(
        removed.length === 0
          ? `No local data this site stored was found on this device, so there was nothing to clear.${untouched}`
          : `Cleared ${removed.length} local ${
              removed.length === 1 ? 'item' : 'items'
            } (theme preference and prototype saves) from this browser.${untouched} Stored preferences reset on the next page load.`,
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
