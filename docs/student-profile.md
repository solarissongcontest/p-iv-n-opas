# Sofia – oppimistila

A separate elementary-school learning UI is selected by the server-verified profile
at the root of StudyOS. It does not mount StudyApp, LOS!, English Master or their
personal data hooks. The initial curriculum has 14 review lessons, 58 practice
questions across four levels and the original eight-section 100-point spelling exam.

## Authentication and rollout

User-facing usernames are Arthur and Sofia, without a daily password. An administrator
enrolls each new browser once using a cryptographically random device setup code.
The signed HttpOnly, SameSite=Strict cookie remembers the profile (180 days).
Use separate browser/OS profiles on shared hardware; local offline caches cannot
protect data from someone with access to the same unlocked browser storage.

Before any release:

1. Back up the existing database and confirm the canonical Arthur owner. No owner
   ID is accepted from a new device as authorization, and no existing owner data is
   reassigned automatically by the new login.
2. Configure server-only `ARTHUR_DEVICE_SETUP_CODE` and `SOFIA_DEVICE_SETUP_CODE`
   (different unpredictable values, at least 24 characters). Never commit these
   values. Keep Arthur's enrollment value private. Rotate values after enrollment
   when no new device enrollment is needed. The normal signed cookie is not affected.
3. Apply the dedicated `student_profile_progress` migration after isolated rehearsal.
   The table is unavailable to anon/authenticated Data API roles; only the backend
   service role can read/write the fixed Sofia row following server-side profile checks.
4. Existing pre-release Arthur access tokens were issued under the old authentication
   model. Before defining the release as strong multi-user isolation, review and
   invalidate old tokens via an approved Supabase signing-key/session migration;
   this can disrupt existing integrations and is **not** automated by this change.
5. The existing Arthur device needs one enrollment on first launch after this upgrade.
   Current canonical study data remains intact. Set the GitHub Actions secret
   `ARTHUR_DEVICE_SETUP_CODE` for explicitly authenticated production E2E tests.
6. Verify new and established Arthur/Sofia sessions, including rejection of an Arthur
   token request from a Sofia profile, direct navigation to legacy screens, logout,
   reload and synchronization on two independent browsers before public release.

## Progress

Student data is saved locally immediately and merged via a server route with
optimistic revision checks. Practice event IDs are deduplicated and submitted exam
drafts never regress to unsubmitted drafts during sync. Simultaneous updates of the
same exam draft use the most recent timestamp; separate exam attempts remain separate.
The UI shows when remote storage is unavailable.

Objective exam answers are checked deterministically with accepted alternatives.
Open correction and reasoning tasks use explicitly labeled self-assessment rubrics;
they are not presented as automatically verified grades. Total: 100 points.
For the combined proofread item, the original text's errors are split into grading
criteria and the final point rewards preserving already-correct spellings.

## Sources

- OPH, Perusopetuksen OPS 2014, T11/S3 and 6. vuosiluokan arviointikriteerit.
- Kielitoimiston ohjepankki: yhdyssanat, alkukirjaimet, lainausmerkit ja vuorosanaviiva.
- Original practice test and instructional material prepared for this project.

## Detailed feedback

Every practice question and every exam item includes an explanation of the underlying
rule and a concrete comparison or memory aid. Objective tasks also identify observable
differences in capitalization, spacing, hyphens, and punctuation when possible. This
is deterministic comparison, not AI assessment of open writing. The submitted
proofreading task includes a complete corrected model text. Feedback remains hidden
until the practice answer is checked or the exam is submitted.

Editorial reference: Kielitoimiston ohjepankki, instructions on compound words,
colour terms, adjective compounds, capitalization of celestial objects, and punctuation
of quotations and speech reporting.

## Automatic exam scoring (version 2)

New exam attempts retain all 100 points and eight sections. Sections 5 and 7
award independent points for the written correction and its structure or rule.
Section 8 awards ten separate proofreading criteria, including independent
capitalization and hyphen points for Etelä-Suomeen, and checks that unaffected
text was preserved. The two permitted spellings of the green colour phrase
remain valid. Word/punctuation diffs show omitted and changed fragments.
Open meaning and reasoning points use explicit choices so that the grade does
not depend on uncertain keyword-based interpretation of a pupil's writing.
Previous exam drafts retain their original self-assessment format; new exams
use the automatic version. Feedback retries do not modify an already submitted
exam attempt; they are independent learning exercises.

School-style practice marks: 4 = 0–24; the whole grades begin at 25, 40,
55, 70, 85 and 95 points for grades 5–10. Passing bands are subdivided
into plus, half and minus grades (for example 8+, 8,5, 9−), with the
complete thresholds displayed in the exam. These are the project's practice
scale, not an official national assessment scale.
