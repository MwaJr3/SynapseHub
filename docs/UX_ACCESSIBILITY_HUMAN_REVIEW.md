# Human accessibility review record

**Status: NOT SIGNED OFF — a human assistive-technology review is still required.**

This record is intentionally not marked complete by automated tests. Playwright, axe-core, static scanning and browser accessibility-tree inspection are useful evidence, but they do not reproduce a person's use of NVDA, VoiceOver or TalkBack.

## Review setup and evidence fields

For each session, a reviewer must record:

| Field | Required value |
| --- | --- |
| Reviewer | Full name or approved team identifier |
| Date/time | Local date, time and time zone |
| Application build | Git commit SHA and deployed/test URL |
| Assistive technology | NVDA, VoiceOver or TalkBack plus exact version |
| Browser / OS | Browser and version; OS and version |
| Viewport / zoom | Device or viewport size and zoom level |
| Journey | One of the journeys below |
| Result | Pass / Fail / Blocked |
| Observed announcement and focus behaviour | Actual output and deviations, not expected output |
| Evidence | Redacted screen recording, annotated screenshot, or issue link |
| Follow-up | Owner, issue/PR and retest date |

Do not record real user data, personal feed contents, or credentials in evidence artifacts. Use the repository's fictional fixtures and test accounts.

## Required human sessions

### 1. TranscriptWise — learning workflow

**Routes / journey:** landing → create transcript from pasted text or the supplied test sample → transcript review → learning guide → quiz → flashcards → personal notes → edit-section dialog.

**Assistive technology:** NVDA with Firefox or Chrome on Windows; VoiceOver with Safari on macOS. A mobile VoiceOver or TalkBack pass should additionally check the responsive navigation.

Reviewer tasks:
- Navigate by landmarks, headings and form controls. Confirm the page title, main landmark, guide title, section navigation and active section are announced meaningfully.
- Complete the transcript field and save-review workflow using only the keyboard. Confirm labels, required state, validation errors and success messages are announced.
- Navigate guide sections and scrollable review/reading regions. Confirm the scroll region can receive focus when necessary and that the user can continue through its content without focus being lost.
- Open the section-edit dialog. Confirm dialog name/role, focus entering the dialog, containment while open, Escape/close behaviour, and focus returning to the invoking control.
- Complete a quiz, reveal a flashcard answer, change its rating, and save notes. Confirm dynamic results and status announcements are announced once and do not steal focus.
- Repeat with reduced motion enabled; no content or state should depend on animation to become available.

**Expected evidence:** actual landmark/heading announcement order, form/error/status announcements, dialog focus and return focus, scroll-container keyboard operation, and any confusing or duplicated announcements.

### 2. FrontPage — guest reader and navigation

**Routes / journey:** landing → Try as guest → All articles → open a full article → close reader → Discover / Settings → command palette and shortcuts dialog.

Reviewer tasks:
- Use the mobile navigation and desktop sidebar using Tab, Shift+Tab, Enter and Escape. Confirm the active destination is announced and focus returns to the correct control when a drawer/dialog closes.
- Scroll the sidebar when the category list exceeds the viewport. Confirm focus can enter and leave the region without a keyboard trap.
- Open an article. Confirm the reader landmark/label, article title, publication metadata and reading content are announced in a useful order.
- Navigate the article's vertically scrollable reading region and any horizontally scrollable code/table content using the keyboard.
- Open the command palette and shortcuts dialog. Confirm each dialog has an announced name, focus enters and remains inside it, Escape closes it, and focus returns to the launcher.
- Change the reader preferences and theme using keyboard controls. Confirm selected state is announced and the change does not depend on color alone.

**Expected evidence:** sidebar and reader scroll operation, dialog focus lifecycle, article heading/metadata announcements, selected-state announcements and mobile navigation focus restoration.

### 3. ChessScope — chessboard and promotion dialog

**Routes / journey:** sign in using an approved test account → Board → select a piece → navigate legal moves → promotion position → choose or cancel promotion → navigate to another page.

Reviewer tasks:
- Confirm the chessboard is announced as a labelled grid and each square is announced with its coordinate and piece/colour when occupied.
- Use the board's arrow-key movement to reach squares, then Enter/Space to select a piece and a legal destination. Confirm selection and legal-move hints are conveyed to a screen-reader user rather than only through color.
- Reach a pawn promotion position. Confirm the promotion dialog's name and modal state, focus entering the first choice, keyboard wrapping/containment, Escape cancellation, and focus returning to the source square.
- Check evaluation bar and move list labels, including the absence of an evaluation and the source of any displayed analysis.
- Verify reduced motion does not affect board selection, move feedback or dialog access.

**Expected evidence:** grid and cell announcements, square focus/selection state, move confirmation, promotion dialog focus lifecycle and evaluation semantics.

### 4. Vocal Separator — upload, processing and results

**Routes / journey:** application shell → choose a permitted test audio fixture → inspect validation → start a test separation only on an approved non-production test environment → review progress and results.

Reviewer tasks:
- Confirm the file picker has an accessible name and allowed file types/size guidance is announced.
- Trigger a validation error with a safe invalid fixture. Confirm the error is associated with the input and announced without moving focus unexpectedly.
- On a test environment, start a separation and confirm queued/running/completed/failed state changes are announced through a live region.
- Navigate stems, vocal parts and download controls. Confirm each control has a useful name and the audio result can be reached and operated without relying on color or animation.
- Inspect the raw JSON/debug panel and horizontally/vertically scrollable output using the keyboard. Ensure long content can be reached and is not trapped.
- Confirm reduced-motion mode retains progress and completion information.

**Expected evidence:** file input label/format guidance, validation and progress announcements, result-control names, output scrolling and download affordances. Do not use real/private audio.

### 5. Company Platform — public information and contact

**Routes / journey:** homepage → product details → OpenJarvis → Contact.

Reviewer tasks:
- Read the page using headings and landmarks. Confirm the composed OpenJarvis page has a sensible h1/h2/h3 hierarchy.
- Navigate product links, skip link, theme control and contact form using keyboard only.
- Confirm every contact field has an announced name, required state, input type and any validation error.
- Check mobile reflow and zoom without clipped controls or horizontal page scrolling.
- Do not submit the production contact form; test validation in the isolated browser fixture or a designated preview environment.

**Expected evidence:** heading outline, landmarks, skip-link target, contact-field announcements, keyboard focus and responsive behaviour.

## Session sign-off

| Application | NVDA / Windows | VoiceOver / macOS or iOS | TalkBack / Android | Reviewer sign-off |
| --- | --- | --- | --- | --- |
| TranscriptWise | Not run | Not run | Not run | Pending |
| FrontPage | Not run | Not run | Not run | Pending |
| ChessScope | Not run | Not run | Not run | Pending |
| Vocal Separator | Not run | Not run | Not run | Pending |
| Company Platform | Not run | Not run | Not run | Pending |

A row may be changed to **Pass** only after a named human reviewer completes the journey and fills the evidence fields above. A failed or blocked item must become a tracked issue with owner and retest date.

## Automated evidence boundary

CI can prove that a tested browser build:
- renders the tested routes without uncaught page errors;
- reflows at the specified viewport widths;
- passes the configured axe WCAG rule set;
- exposes keyboard focus and can traverse tested controls;
- allows tested scrollable regions to be reached;
- respects reduced-motion preferences; and
- preserves the tested dialog and grid keyboard interactions.

CI cannot prove that spoken announcements are understandable, that speech order matches a person's mental model, or that all real assistive-technology/browser combinations work. These human sessions remain blocking evidence for Phase 5; Phase 6 must not be closed until the sign-off is recorded or a maintainer explicitly accepts a documented residual limitation.
