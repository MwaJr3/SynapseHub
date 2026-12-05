import { useState } from 'react';
import type { FormEvent } from 'react';

type RecordRow = { id: string; name: string; status: string };

export function FormPatternExample() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form className="example-card" onSubmit={submit}>
      <h2>Invite a teammate</h2>
      <label htmlFor="invite-email">Email address</label>
      <input
        id="invite-email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-describedby="invite-help"
      />
      <p id="invite-help">We will send a single-use invitation link.</p>
      <button type="submit" disabled={!email.includes('@')}>Send invitation</button>
      {submitted && <p role="status">Invitation queued.</p>}
    </form>
  );
}

export function NavigationPatternExample() {
  return (
    <nav aria-label="Workspace navigation">
      <a href="/overview" aria-current="page">Overview</a>
      <a href="/members">Members</a>
      <a href="/settings">Settings</a>
    </nav>
  );
}

export function TablePatternExample({ rows }: { rows: RecordRow[] }) {
  return (
    <>
      {/* Focusable overflow region supports keyboard scrolling; it is intentionally tabbable. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="table-scroll" role="region" aria-label="Team members" tabIndex={0}>
      <table>
        <caption>Team members and account status</caption>
        <thead>
          <tr><th scope="col">Name</th><th scope="col">Status</th></tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={2}>No team members yet.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}><th scope="row">{row.name}</th><td>{row.status}</td></tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

export function DialogPatternExample() {
  return (
    <dialog open aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description">
      <h2 id="confirm-title">Archive this project?</h2>
      <p id="confirm-description">Members will retain read-only access.</p>
      <button type="button" aria-label="Close archive confirmation">Close</button>
    </dialog>
  );
}

export function FeedbackPatternExample({ error }: { error?: string }) {
  return error
    ? <p role="alert">{error}</p>
    : <p role="status" aria-live="polite">Changes saved.</p>;
}

export function DataStatesPatternExample({
  loading,
  error,
  rows,
}: {
  loading: boolean;
  error?: string;
  rows: RecordRow[];
}) {
  return (
    <section aria-labelledby="data-title" aria-busy={loading}>
      <h2 id="data-title">Recent activity</h2>
      {loading ? (
        <p role="status">Loading activity…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : rows.length === 0 ? (
        <p>No activity yet. Your latest changes will appear here.</p>
      ) : (
        <ul>{rows.map((row) => <li key={row.id}>{row.name}: {row.status}</li>)}</ul>
      )}
    </section>
  );
}
