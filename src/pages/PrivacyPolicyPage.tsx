import { Link } from 'react-router-dom';
import { LegalPage, LEGAL_UPDATED } from '@/components/layout/LegalPage';
import { LocalDataReset } from '@/components/legal/LocalDataReset';
import { contactConfig, links, workspaceConfigured } from '@/config/site';

/**
 * Privacy policy for the portfolio. Every claim mirrors how the site actually
 * behaves today: no analytics, no advertising, local-first prototypes, and an
 * optional Supabase-backed workspace that is only active when configured.
 */
export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      currentPath="/privacy"
      meta={{
        path: '/privacy',
        title: 'Privacy policy',
        description:
          'How this portfolio handles data: no analytics or advertising, what local storage is used, and how to unsubscribe, clear local data or request deletion.',
      }}
      eyebrow="Privacy"
      heading="Privacy policy"
      summary={
        <>
          This site is a personal portfolio built to be honest about data the
          same way it is honest about everything else: it collects as little as
          possible, stores most things only in your browser, and never sells
          or rents anything to anyone.
        </>
      }
      sections={[
        {
          id: 'overview',
          title: '1. Who this policy covers',
          body: (
            <>
              <p>
                This privacy policy applies to this portfolio website and its
                local-first prototypes. It is operated by Mwangala, an
                independent developer. Where this policy says “I” or “we”, that
                is who it means.
              </p>
              <p>
                It does not cover websites you reach through external links.
                Those sites have their own policies, and you should read them
                before sharing anything.
              </p>
            </>
          ),
        },
        {
          id: 'collect',
          title: '2. Information this site collects',
          body: (
            <>
              <p>The site itself does not ask for or record personal data in the background:</p>
              <ul>
                <li>
                  <strong>No analytics, advertising or tracking.</strong> There
                  is no Google Analytics, no advertising pixel, no session
                  replay and no fingerprinting script on this site.
                </li>
                <li>
                  <strong>No account is required</strong> to browse projects,
                  read case studies or use the prototypes.
                </li>
                <li>
                  <strong>Information you choose to send</strong> — such as the
                  contents of an email you compose — is received only if you
                  initiate contact through a configured channel.
                </li>
                <li>
                  <strong>An optional workspace feature</strong> may allow you
                  to create an account. When that feature is configured, it
                  uses Supabase — authentication and database hosting — to
                  store your sign-in details and, if you push or upload, your
                  workspace content; when it is not configured, no account
                  system is active at all.
                </li>
              </ul>
              <p>
                Your web host may process standard server logs (such as IP
                address and browser type) to deliver the site securely. Those
                logs are handled by the host under its own policy and are not
                accessible from this site’s code.
              </p>
            </>
          ),
        },
        {
          id: 'external-requests',
          title: '3. Search queries that leave your browser',
          body: (
            <>
              <p>
                Browsing this site stays local. Some prototypes, however, are
                demos of real public web APIs, and when you submit a search in
                one of them your query is sent to the named service:
              </p>
              <ul>
                <li>
                  <strong>GitHub public API</strong> (api.github.com) — the
                  GitHub user-search prototype sends the username you type.
                </li>
                <li>
                  <strong>Dictionary API</strong> (api.dictionaryapi.dev) — the
                  dictionary prototype sends the word you look up.
                </li>
                <li>
                  <strong>TheMealDB</strong> (themealdb.com) — the recipe-search
                  prototype sends your search term.
                </li>
                <li>
                  <strong>Open Library</strong> (openlibrary.org) — the
                  book-search prototypes send your book query.
                </li>
                <li>
                  <strong>Frankfurter</strong> (api.frankfurter.app) — the
                  currency converter sends the amount and currencies you enter.
                </li>
              </ul>
              <p>
                These requests travel directly from your browser to the
                service; they do not pass through a server of this site, and no
                account or tracking identifier is attached. Only what you typed
                is sent. Each service processes the query under its own
                privacy policy and may be rate-limited or unavailable. This is
                about network requests only — anything a prototype saves
                afterwards stays in your browser, as described next.
              </p>
            </>
          ),
        },
        {
          id: 'local-storage',
          title: '4. What is stored in your browser',
          body: (
            <>
              <p>
                This site is local-first: most data never leaves your device.
                Browser storage is used for:
              </p>
              <ul>
                <li>Your colour-theme preference (light, dark or system).</li>
                <li>
                  Prototype saves — for example a Kanban board, a markdown
                  document, a collection list or a local poll you created.
                </li>
                <li>
                  Your personal operating system workspace, if you use that
                  page.
                </li>
                <li>
                  Workspace state for the optional SynapseHub feature, when it
                  is configured.
                </li>
              </ul>
              <p>
                The first three items — theme, prototype saves and your
                personal operating system — never leave your browser: this
                site does not transmit them and nothing is uploaded
                automatically. Workspace state is different: the copy in your
                browser is a local cache, and it reaches the server only when
                you explicitly Push or Upload it (section 5). You can delete
                all of it at once with the control in section 7 — the reset
                removes only keys this site owns, and anything else stored on
                this origin is left untouched.
              </p>
              {workspaceConfigured ? (
                <p>
                  One additional item lives in browser storage when the
                  optional workspace sign-in is configured: the authentication
                  provider&apos;s session (sign-in tokens) for your account.
                  That is session state, not prototype data. The token is sent
                  to the authentication provider to keep you signed in, and to
                  the workspace API as a bearer token whenever you use a cloud
                  workspace feature (push, pull, the PDF library, evidence
                  search) so those requests can be verified. It is never sent
                  to the prototype search services from section 3, and signing
                  out removes it.
                </p>
              ) : null}
            </>
          ),
        },
        {
          id: 'use',
          title: '5. How information is used',
          body: (
            <ul>
              <li>
                To operate the site and remember the preferences you set (for
                example your theme choice).
              </li>
              <li>
                To keep prototype data you created available to you on the same
                device.
              </li>
              <li>
                To respond to a message you sent, if you contacted me and a
                channel is configured.
              </li>
              <li>
                To maintain an account you explicitly created, if the optional
                workspace feature is enabled.
              </li>
              <li>
                To hold content you <strong>explicitly</strong> send to the
                configured workspace: the workspace API receives the PDF you
                choose to upload, extracts its text for search, and stores
                the PDF together with those extracted chunks in the
                workspace database (Supabase, the same service that provides
                sign-in); a workspace snapshot you choose to Push is stored
                there as well. Nothing is uploaded automatically — snapshots
                and PDFs leave your browser only when you use Push or Upload
                and review the result yourself; sending a research question
                is a separate transmission, made only when you ask it (next
                bullet).
              </li>
              <li>
                To answer a research question you ask in the workspace: the
                question text and the document IDs you select are sent to the
                workspace API, which runs the search as a database function
                on Supabase — a search over the documents you chose, not an
                AI answer. If you additionally tick the consent box and
                choose Generate cited answer, the question and the retrieved
                passages are sent to the configured inference service (an
                operator-configured Ollama endpoint or Ollama Cloud); the
                server refuses that step without your explicit consent. Those
                passages travel with their document title (usually the
                PDF&apos;s filename), page number, the document&apos;s
                internal ID, that row&apos;s own evidence (chunk) ID, and
                search rank — a filename can itself contain identifying
                information, which is one reason the step is consent-gated.
              </li>
            </ul>
          ),
        },
        {
          id: 'sharing',
          title: '6. What is never done with your data',
          body: (
            <ul>
              <li>Personal data is never sold, rented or traded.</li>
              <li>
                Nothing on this site builds advertising or marketing profiles.
              </li>
              <li>
                Prototype data stored in your browser is never uploaded — the
                prototypes are deliberately local-only.
              </li>
              <li>
                I do not use anything you do here to train models, and I do
                not submit your content to anyone&apos;s training pipeline.
                When generation is enabled, your question and retrieved
                passages are processed by one of two inference paths: a
                model at an Ollama endpoint configured by the site
                operator, or Ollama Cloud (ollama.com) — the hosted service
                this feature is set up to use. Both run under that
                provider&apos;s own terms (for Ollama Cloud, Ollama&apos;s
                terms of service); I do not control how an external provider
                processes its inputs.
              </li>
              <li>
                Evidence search never invokes a model. Only the separate,
                consent-gated Generate cited answer step sends anything to an
                inference service — your question and the retrieved passages,
                to the configured model — and never without your explicit
                opt-in (section 5).
              </li>
            </ul>
          ),
        },
        {
          id: 'your-choices',
          title: '7. Your choices: unsubscribe, clear, delete',
          body: (
            <>
              <h3>Unsubscribe</h3>
              <p>
                This portfolio does not run a newsletter, mailing list or
                marketing email. If you received a direct email from me and do
                not want further messages, unsubscribe here:
              </p>
              {links.mailto ? (
                <p className="legal-actions">
                  <a
                    className="btn btn-secondary"
                    href={`mailto:${contactConfig.email}?subject=Unsubscribe%20request&body=Please%20stop%20sending%20me%20email.`}
                  >
                    Unsubscribe by email
                  </a>
                </p>
              ) : (
                <p>
                  No contact address is configured in this build, so this site
                  cannot send email at all — there is nothing to unsubscribe
                  from.
                </p>
              )}

              <h3>Clear local data on this device</h3>
              <p>
                One click removes the items this site has stored in your
                browser (theme preference and prototype saves included). Keys
                this site does not own on the same origin are left untouched:
              </p>
              <LocalDataReset />

              <h3>Request deletion of data held outside this browser</h3>
              <p>
                If you emailed me or created a workspace account, you can ask
                for that data to be deleted. Requests are fulfilled without
                needing a reason, and this is exactly what gets removed:
              </p>
              <ul>
                <li>
                  Your sign-in is removed from the authentication provider.
                  There is no self-serve delete button in the product — I
                  action the request myself.
                </li>
                <li>
                  Any documents you uploaded to the workspace are deleted
                  from the workspace database (Supabase), together with the
                  searchable text extracted from them, and your workspace
                  snapshot is cleared. You can also delete individual
                  documents yourself at any time from the workspace&apos;s
                  own delete control.
                </li>
                <li>
                  Emails you sent me are deleted from my mailbox.
                </li>
              </ul>
              <p>
                Everything else — prototype saves, your local workspace, your
                theme — never left your browser in the first place; the
                control above removes it there. Standard hosting logs
                (section 2) sit outside this site&apos;s control and are
                handled by the host under its own retention.
              </p>
              {links.mailto ? (
                <p className="legal-actions">
                  <a
                    className="btn btn-secondary"
                    href={`mailto:${contactConfig.email}?subject=Data%20deletion%20request&body=Please%20delete%20any%20data%20associated%20with%20my%20name%20or%20email%20address.`}
                  >
                    Request data deletion
                  </a>
                </p>
              ) : workspaceConfigured && links.github ? (
                <p>
                  No contact address is configured in this build, so deletion
                  requests cannot be emailed — reach me through my{' '}
                  <a href={links.github}>GitHub profile</a> and I will remove
                  your sign-in and workspace data.
                </p>
              ) : workspaceConfigured ? (
                <p>
                  No contact address is configured in this build, so deletion
                  requests cannot be received from this page. A workspace
                  sign-in may still be active; clear local workspace data with
                  the control above.
                </p>
              ) : (
                <p>
                  No contact address and no workspace sign-in are configured in
                  this build, so no account or message data is held outside
                  this browser to delete.
                </p>
              )}
            </>
          ),
        },
        {
          id: 'children',
          title: '8. Children’s privacy',
          body: (
            <p>
              This portfolio is a professional showcase and is not directed at
              children. Because the site collects no personal data in the
              background, it does not knowingly collect information from
              children either. If you believe a child has sent personal
              information through a contact channel, use the deletion request
              above and it will be removed.
            </p>
          ),
        },
        {
          id: 'changes',
          title: '9. Changes to this policy',
          body: (
            <p>
              If the way this site handles data changes, this page changes with
              it — the “last updated” date at the top of every policy marks the
              current version. The live date for this version is{' '}
              {LEGAL_UPDATED}.
            </p>
          ),
        },
        {
          id: 'contact',
          title: '10. Contact',
          body: (
            <p>
              Questions about privacy go through the{' '}
              <Link to="/contact">contact page</Link>. The related{' '}
              <Link to="/cookies">cookie policy</Link> explains browser
              storage in more detail, and the{' '}
              <Link to="/terms">terms of service</Link> cover use of the site
              itself.
            </p>
          ),
        },
      ]}
    />
  );
}
