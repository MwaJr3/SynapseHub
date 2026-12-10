import { Link } from 'react-router-dom';
import { LegalPage } from '@/components/layout/LegalPage';
import { workspaceConfigured } from '@/config/site';

/**
 * Cookie policy. The honest headline: this site sets no advertising or
 * analytics cookies — it uses browser localStorage instead — so this page
 * documents that storage rather than pretending a cookie banner is needed.
 */
export default function CookiePolicyPage() {
  return (
    <LegalPage
      currentPath="/cookies"
      meta={{
        path: '/cookies',
        title: 'Cookie policy',
        description:
          'This site sets no advertising or analytics cookies; it uses browser localStorage for theme and prototype data. What is stored, and how to clear it.',
      }}
      eyebrow="Legal"
      heading="Cookie policy"
      summary={
        <>
          The short version: this site sets no advertising cookies, no
          analytics cookies and no tracking cookies. It uses browser storage
          for preferences and prototype saves instead — and you can clear all
          of it in one step.
        </>
      }
      sections={[
        {
          id: 'what-are-cookies',
          title: '1. What cookies are',
          body: (
            <p>
              Cookies are small text files a website asks your browser to
              store. They can keep you signed in, remember preferences, or —
              in the case of tracking cookies — follow you across sites. This
              policy explains which of those, if any, this site uses.
            </p>
          ),
        },
        {
          id: 'cookies-used',
          title: '2. Cookies set by this site',
          body: (
            <>
              <p>
                <strong>None.</strong> This site does not set cookies of its
                own — no session cookies, no analytics cookies, no
                advertising cookies and no social-media pixels. There is no
                third-party font or script service either: fonts are bundled
                with the site itself.
              </p>
              <p>
                That is also why you do not see a cookie consent banner: there
                is no optional tracking to consent to.
              </p>
            </>
          ),
        },
        {
          id: 'local-storage',
          title: '3. Browser storage this site does use',
          body: (
            <>
              <p>
                Instead of cookies, the site keeps a small amount of data in
                your browser’s localStorage. Prototype saves and preferences
                never leave your device:
              </p>
              <ul>
                <li>
                  <code>mwangala.theme</code> — your colour-theme preference
                  (light, dark or system).
                </li>
                <li>
                  Prototype saves such as{' '}
                  <code>mwangala.local-app.&lt;slug&gt;.v1</code>,{' '}
                  <code>mwangala.markdown.&lt;slug&gt;</code> and{' '}
                  <code>mwangala.products.&lt;slug&gt;</code> — boards,
                  documents and catalogues you created in a prototype.
                </li>
                <li>
                  Your personal operating system workspace, if you saved one
                  on the system page.
                </li>
                <li>
                  Workspace state for the optional SynapseHub feature, when it
                  is configured.
                </li>
              </ul>
              <p>
                You can erase every one of these at once from the{' '}
                <Link to="/privacy#your-choices">privacy choices</Link> page
                with the “clear local data” control.
              </p>
              {workspaceConfigured ? (
                <p>
                  One exception to “never leaves your device”: when the
                  optional workspace sign-in is configured, the authentication
                  provider keeps its session tokens in browser storage too.
                  Those tokens are not prototype data — they are sent to the
                  authentication provider to keep you signed in, and to the
                  workspace API to authenticate your workspace requests, and
                  signing out removes them. Workspace content itself reaches
                  the server only when you explicitly Push or Upload it, and
                  research questions you ask in the workspace go to the
                  workspace API (only with your explicit consent are they
                  passed to the inference service). Details live in the{' '}
                  <Link to="/privacy#use">privacy policy</Link>.
                </p>
              ) : null}
            </>
          ),
        },
        {
          id: 'third-parties',
          title: '4. Third parties',
          body: (
            <>
              <p>
                Following an external link — to GitHub, LinkedIn or any other
                site — means that site may set its own cookies under its own
                policy. This portfolio has no visibility into or control over
                those.
              </p>
              <p>
                A few prototypes also query public search APIs when you submit
                a search — GitHub, Dictionary API, TheMealDB, Open Library and
                Frankfurter — sending only what you typed, directly from your
                browser. Those requests set no cookies from this site; the
                named services process them under their own policies. The full
                list lives in the{' '}
                <Link to="/privacy#external-requests">
                  privacy policy
                </Link>
                .
              </p>
              <p>
                If the optional SynapseHub workspace is enabled on this
                domain, sign-in tokens are kept in browser storage by the
                authentication provider rather than in cookies, and are used
                to keep you signed in and to authenticate your requests to
                the workspace API. No advertising or analytics provider is
                involved.
              </p>
            </>
          ),
        },
        {
          id: 'managing',
          title: '5. How to control storage',
          body: (
            <ul>
              <li>
                Use the{' '}
                <Link to="/privacy#your-choices">clear local data</Link>{' '}
                control to remove everything this site stored in one step.
              </li>
              <li>
                Your browser’s settings can block or delete storage per site —
                blocking it entirely is fine; the site will simply forget your
                theme and prototype saves between visits.
              </li>
              <li>
                Clearing storage while a prototype holds unsaved work removes
                that work, since local-first means local.
              </li>
            </ul>
          ),
        },
        {
          id: 'changes',
          title: '6. Changes to this policy',
          body: (
            <p>
              If the site ever starts using a technology this page does not
              describe, this page will be updated first and the “last updated”
              date on every policy will change. Questions go through the{' '}
              <Link to="/contact">contact page</Link>; see also the{' '}
              <Link to="/privacy">privacy policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
