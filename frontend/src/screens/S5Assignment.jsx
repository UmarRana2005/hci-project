import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { send } from '../api.js';
import { checkLink } from '../checks.js';
import { Field } from '../components/Field.jsx';
import { LeaveGuard } from '../components/LeaveGuard.jsx';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage, ErrorMessage } from '../components/Message.jsx';
import { BackLink, Breadcrumb, PageTitle } from '../components/Page.jsx';
import { WorkStatus } from '../components/Status.jsx';
import { WorkLink } from '../components/WorkLink.jsx';
import { formatDay, formatTime, isPast, relativeDay } from '../dates.js';
import { useLoad } from '../useLoad.js';
import { useUser } from '../user.jsx';

// S5 Assignment (F4, F5)
export function S5Assignment() {
  const { assignmentId } = useParams();
  const cameFromMyWork = useLocation().state?.from === 'my-work';
  const load = useLoad(`/assignments/${assignmentId}`);

  return (
    <Loaded load={load} title="Assignment" shape="panel">
      {(assignment) => {
        const { course } = assignment;
        const coursePath = `/courses/${course.id}`;
        return (
          <>
            <Breadcrumb
              parts={[
                { label: 'Courses', to: '/courses' },
                { label: course.title, to: coursePath },
                { label: assignment.title },
              ]}
            />
            {cameFromMyWork ? (
              <BackLink to="/my-work" name="My work" />
            ) : (
              <BackLink to={coursePath} name={course.title} />
            )}
            <PageTitle
              below={
                <p className="facts">
                  <span>
                    Due {formatDay(assignment.dueDate)}, 11:59 pm ({relativeDay(assignment.dueDate)})
                  </span>
                  <span>Total marks: {assignment.totalMarks}</span>
                </p>
              }
            >
              {assignment.title}
            </PageTitle>
            <section className="instructions">
              <h2>Instructions</h2>
              <p className="typed-text">{assignment.instructions || 'Your teacher gave no instructions.'}</p>
            </section>
            <SubmissionPanel
              assignment={assignment}
              onSaved={(submission) => load.setData({ ...assignment, submission })}
            />
          </>
        );
      }}
    </Loaded>
  );
}

// The one part of S5 that changes with the state of the work.
function SubmissionPanel({ assignment, onSaved }) {
  const { submission } = assignment;
  const pressedSubmit = useLocation().state?.submit === true; // came from a Submit button on S2 or S4
  const [replacing, setReplacing] = useState(false);
  const [undone, setUndone] = useState(null); // the link and note that Undo took back
  const [doneText, setDoneText] = useState('');
  const heading = useRef(null);
  const showForm = !submission || replacing;
  const formBefore = useRef(showForm);

  // When the form is replaced by the result, move the keyboard to the result.
  useEffect(() => {
    if (formBefore.current && !showForm) heading.current.focus();
    formBefore.current = showForm;
  }, [showForm]);

  function saved(newSubmission) {
    setReplacing(false);
    setUndone(null);
    setDoneText(
      newSubmission.late
        ? 'Submitted late. Your teacher can still mark it.'
        : 'Submitted. Your teacher can now open your link.',
    );
    onSaved(newSubmission);
  }

  function takenBack() {
    setUndone({ link: submission.link, note: submission.note });
    setDoneText('Undone. Your work is not submitted now. Your link is still in the form.');
    onSaved(null);
  }

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1}>
        Your submission
      </h2>
      <DoneMessage>{!replacing && doneText}</DoneMessage>
      {showForm ? (
        <SubmitForm
          assignment={assignment}
          typed={undone}
          startInLink={pressedSubmit || replacing || undone !== null}
          onSaved={saved}
          onKeep={replacing ? () => setReplacing(false) : null}
        />
      ) : (
        <Result
          assignment={assignment}
          onUndone={takenBack}
          onChanged={onSaved}
          onReplace={() => {
            setDoneText('');
            setReplacing(true);
          }}
        />
      )}
    </section>
  );
}

function Result({ assignment, onUndone, onChanged, onReplace }) {
  const { submission } = assignment;
  const { setUser } = useUser();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const isMarked = submission.mark !== null;
  const wouldBecomeLate = !submission.late && isPast(assignment.dueDate);

  async function undo() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await send('DELETE', `/assignments/${assignment.id}/submission`);
      onUndone();
    } catch (problem) {
      setBusy(false);
      if (problem.kind === 'signedOut') setUser(null);
      else if (problem.kind === 'notFound') onUndone(); // already undone, for example in another tab
      else setError(problem);
      if (problem.kind === 'refused') showMark();
    }
  }

  // The teacher marked the work while this page was open, so get the mark.
  async function showMark() {
    try {
      onChanged((await send('GET', `/assignments/${assignment.id}`)).submission);
    } catch {
      // The message already says why Undo did not work.
    }
  }

  return (
    <>
      {error?.kind === 'connection' && (
        <ErrorMessage tryAgain={undo}>The connection was lost, so your work is still submitted.</ErrorMessage>
      )}
      {error && error.kind !== 'connection' && <ErrorMessage>{error.message}</ErrorMessage>}
      <p className="facts">
        <WorkStatus submission={submission} assignment={assignment} />
        <span>
          Submitted {formatTime(submission.submittedAt)}
          {isMarked && submission.late && ', late'}
        </span>
      </p>
      {isMarked && (
        <>
          <h3>Teacher’s comment</h3>
          <p className="typed-text">{submission.comment || 'Your teacher did not write a comment.'}</p>
        </>
      )}
      <h3>Your link</h3>
      <WorkLink href={submission.link} />
      {submission.note && (
        <>
          <h3>Your note</h3>
          <p className="typed-text">{submission.note}</p>
        </>
      )}
      {!isMarked && (
        <>
          <div className="button-row">
            <button type="button" className="button" onClick={undo}>
              {busy ? 'Undoing…' : 'Undo'}
            </button>
            <button type="button" className="button" onClick={onReplace}>
              Replace link
            </button>
          </div>
          <p className="small soft after-buttons">
            {wouldBecomeLate
              ? 'The due date has passed. If you undo or replace your work now, it becomes late.'
              : 'You can undo or replace your work until your teacher marks it.'}
          </p>
        </>
      )}
    </>
  );
}

// typed:       the link and note to start with after Undo
// startInLink: puts the cursor in the link field
// onKeep:      given only when the student is replacing an earlier link
function SubmitForm({ assignment, typed, startInLink, onSaved, onKeep }) {
  const { setUser } = useUser();
  const before = assignment.submission ?? { link: '', note: '' };
  const [link, setLink] = useState(typed?.link ?? before.link);
  const [note, setNote] = useState(typed?.note ?? before.note);
  const [linkError, setLinkError] = useState(null);
  const [sendError, setSendError] = useState(null);
  const [busy, setBusy] = useState(false);
  const form = useRef(null);
  const linkField = useRef(null);

  const isReplacing = onKeep !== null;
  const unsaved = link !== before.link || note !== before.note;

  // Show the whole form, so that the Submit assignment button is on the screen too.
  useEffect(() => {
    if (!startInLink) return;
    form.current.scrollIntoView({ block: 'nearest' });
    linkField.current.focus();
  }, [startInLink]);

  async function submit(event) {
    event?.preventDefault(); // there is no event when Try again is pressed
    if (busy) return;
    const error = checkLink(link);
    setLinkError(error);
    setSendError(null);
    if (error) {
      linkField.current.focus();
      return;
    }

    setBusy(true);
    try {
      onSaved(await send('PUT', `/assignments/${assignment.id}/submission`, { link, note }));
    } catch (problem) {
      setBusy(false);
      if (problem.kind === 'signedOut') setUser(null);
      else if (problem.field === 'link') setLinkError(problem.message);
      else setSendError(problem);
    }
  }

  return (
    <form ref={form} className="submit-form" onSubmit={submit} noValidate>
      {!isReplacing && (
        <p>
          <WorkStatus submission={null} assignment={assignment} />
        </p>
      )}
      {isReplacing && <p className="soft">Replacing the link gives your work a new submitted time.</p>}
      <Field
        id="link"
        label="Link to your work"
        hint="It starts with http:// or https://, such as a Google Drive or GitHub link."
        type="url"
        autoComplete="off"
        inputRef={linkField}
        value={link}
        error={linkError}
        onChange={(event) => setLink(event.target.value)}
      />
      <Field
        id="note"
        label="Note to your teacher (optional)"
        long
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {sendError?.kind === 'connection' && (
        <ErrorMessage tryAgain={submit}>
          The connection was lost, so your work was not submitted. Your link and note are still here.
        </ErrorMessage>
      )}
      {sendError && sendError.kind !== 'connection' && <ErrorMessage>{sendError.message}</ErrorMessage>}
      <div className="button-row">
        <button type="submit" className="button button-main">
          {busy ? 'Submitting…' : 'Submit assignment'}
        </button>
        {isReplacing && (
          <button type="button" className="button" onClick={onKeep}>
            Keep current link
          </button>
        )}
      </div>
      <LeaveGuard unsaved={unsaved} />
    </form>
  );
}
