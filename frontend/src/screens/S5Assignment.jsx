import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { send } from '../api.js';
import { checkLink } from '../checks.js';
import { Dialog } from '../components/Dialog.jsx';
import { Field } from '../components/Field.jsx';
import { LeaveGuard } from '../components/LeaveGuard.jsx';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage, ErrorMessage } from '../components/Message.jsx';
import { BackLink, Breadcrumb, PageTitle } from '../components/Page.jsx';
import { WorkStatus } from '../components/Status.jsx';
import { WorkLink } from '../components/WorkLink.jsx';
import { formatDay, formatTime, relativeDay } from '../dates.js';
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
  const [replacing, setReplacing] = useState(false);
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
    setDoneText(
      newSubmission.late
        ? 'Submitted late. Your teacher can still mark it.'
        : 'Submitted. Your teacher can now open your link.',
    );
    onSaved(newSubmission);
  }

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1}>
        Your submission
      </h2>
      <DoneMessage>{!showForm && doneText}</DoneMessage>
      {showForm ? (
        <SubmitForm
          assignment={assignment}
          onSaved={saved}
          onKeep={replacing ? () => setReplacing(false) : null}
        />
      ) : (
        <Result
          assignment={assignment}
          onReplace={() => {
            setDoneText('');
            setReplacing(true);
          }}
        />
      )}
    </section>
  );
}

function Result({ assignment, onReplace }) {
  const { submission } = assignment;
  const isMarked = submission.mark !== null;

  return (
    <>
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
        <div className="button-row">
          <button type="button" className="button" onClick={onReplace}>
            Replace link
          </button>
        </div>
      )}
    </>
  );
}

// onKeep is given only when the student is replacing an earlier link.
function SubmitForm({ assignment, onSaved, onKeep }) {
  const { setUser } = useUser();
  const before = assignment.submission ?? { link: '', note: '' };
  const [link, setLink] = useState(before.link);
  const [note, setNote] = useState(before.note);
  const [linkError, setLinkError] = useState(null);
  const [sendError, setSendError] = useState(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const linkField = useRef(null);

  const isReplacing = onKeep !== null;
  const unsaved = link !== before.link || note !== before.note;

  useEffect(() => {
    if (isReplacing) linkField.current.focus();
  }, [isReplacing]);

  function check(event) {
    event.preventDefault();
    const error = checkLink(link);
    setLinkError(error);
    setSendError(null);
    if (error) linkField.current.focus();
    else setAsking(true);
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    setSendError(null);
    try {
      onSaved(await send('PUT', `/assignments/${assignment.id}/submission`, { link, note }));
    } catch (error) {
      setAsking(false);
      setBusy(false);
      if (error.kind === 'signedOut') setUser(null);
      else if (error.field === 'link') setLinkError(error.message);
      else setSendError(error);
    }
  }

  return (
    <form onSubmit={check} noValidate>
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
          {busy && !asking ? 'Submitting…' : 'Submit assignment'}
        </button>
        {isReplacing && (
          <button type="button" className="button" onClick={onKeep}>
            Keep current link
          </button>
        )}
      </div>

      {asking && (
        <Dialog title="Submit this assignment?" onCancel={() => setAsking(false)}>
          <p>Your teacher will be able to open this link:</p>
          <p className="typed-text">{link.trim()}</p>
          <div className="button-row">
            <button type="button" className="button button-main" onClick={submit}>
              {busy ? 'Submitting…' : 'Submit'}
            </button>
            <button type="button" className="button" onClick={() => setAsking(false)}>
              Cancel
            </button>
          </div>
        </Dialog>
      )}
      <LeaveGuard unsaved={unsaved} />
    </form>
  );
}
