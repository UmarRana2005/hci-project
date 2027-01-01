import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import { send } from '../api.js';
import { checkMark } from '../checks.js';
import { Field } from '../components/Field.jsx';
import { LeaveGuard } from '../components/LeaveGuard.jsx';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage, ErrorMessage } from '../components/Message.jsx';
import { BackLink, Breadcrumb, PageTitle } from '../components/Page.jsx';
import { WorkLink } from '../components/WorkLink.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { formatTime } from '../dates.js';
import { avatarFor } from '../lib/media.js';
import { useLoad } from '../useLoad.js';
import { useUser } from '../user.jsx';

// S8 Mark submission (F6)
export function S8MarkSubmission() {
  const { submissionId } = useParams();
  const load = useLoad(`/teaching/submissions/${submissionId}`);

  return (
    <Loaded load={load} title="Mark submission" shape="panel">
      {/* key: start with an empty form for each submission */}
      {(submission) => <MarkSubmission key={submission.id} submission={submission} />}
    </Loaded>
  );
}

function MarkSubmission({ submission }) {
  const { user } = useUser();
  const { setCourseOfSubmission } = useOutletContext();
  const { state } = useLocation();
  const { assignment, student } = submission;
  const { course } = assignment;

  // Lights the tab of the course that this work belongs to.
  useEffect(() => {
    setCourseOfSubmission(course.id);
    return () => setCourseOfSubmission(null);
  }, [course.id, setCourseOfSubmission]);

  // The Back link leads to S7 if the teacher came from there, and to S6 if not.
  const fromCourse = user.courses.find((item) => item.id === state?.fromCourse);

  return (
    <>
      <Breadcrumb
        parts={[
          { label: 'To mark', to: '/teaching' },
          { label: course.title, to: `/teaching/courses/${course.id}` },
          { label: 'Mark submission' },
        ]}
      />
      {fromCourse ? (
        <BackLink to={`/teaching/courses/${fromCourse.id}?open=${assignment.id}`} name={fromCourse.title} />
      ) : (
        <BackLink to="/teaching" name="To mark" />
      )}
      <PageTitle
        below={
          <p className="person-row soft">
            <img src={avatarFor(student)} alt="" className="avatar-sm" aria-hidden="true" />
            <span>
              {student}, {assignment.title}
            </span>
          </p>
        }
      >
        Mark submission
      </PageTitle>
      <DoneMessage>{state?.saved && 'Mark saved. This is the next submission.'}</DoneMessage>

      <Card>
        <h2>Student’s work</h2>
        <p className="facts">
          {submission.late ? (
            <Badge tone="amber">Submitted, late</Badge>
          ) : (
            <Badge tone="green">Submitted, on time</Badge>
          )}
          <span>{formatTime(submission.submittedAt)}</span>
        </p>
        <h3>Link</h3>
        <WorkLink href={submission.link} />
        <h3>Note from the student</h3>
        <p className="typed-text">{submission.note || 'No note.'}</p>
      </Card>

      <MarkForm submission={submission} />
    </>
  );
}

function MarkForm({ submission }) {
  const { setUser } = useUser();
  const { state } = useLocation();
  const navigate = useNavigate();
  const total = submission.assignment.totalMarks;

  // What is saved now. The form is compared with it to find unsaved text.
  const [saved, setSaved] = useState({
    mark: submission.mark === null ? '' : String(submission.mark),
    comment: submission.comment,
  });
  const [mark, setMark] = useState(saved.mark);
  const [comment, setComment] = useState(saved.comment);
  const [markError, setMarkError] = useState(null);
  const [sendError, setSendError] = useState(null);
  const [doneText, setDoneText] = useState('');
  const [busy, setBusy] = useState(false);
  const markField = useRef(null);

  const unsaved = mark !== saved.mark || comment !== saved.comment;

  async function save(openNext) {
    if (busy) return;
    const error = checkMark(mark, total);
    setMarkError(error);
    setSendError(null);
    setDoneText('');
    if (error) {
      markField.current.focus();
      return;
    }

    setBusy(true);
    try {
      const body = { mark: Number(mark), comment };
      const answer = await send('PUT', `/teaching/submissions/${submission.id}/mark`, body);
      if (openNext) {
        const next = answer.nextSubmissionId;
        navigate(next ? `/teaching/submissions/${next}` : '/teaching', {
          state: { ...state, saved: true },
        });
      } else {
        setSaved({ mark, comment });
        setDoneText(`Mark saved: ${Number(mark)} out of ${total}.`);
      }
    } catch (problem) {
      if (problem.kind === 'signedOut') setUser(null);
      else if (problem.field === 'mark') setMarkError(problem.message);
      else setSendError({ kind: problem.kind, message: problem.message, openNext });
    }
    setBusy(false);
  }

  return (
    <form
      className="panel"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save(true);
      }}
    >
      <h2>Your mark</h2>
      <Field
        id="mark"
        label="Mark"
        unit={`out of ${total}`}
        inputMode="numeric"
        autoComplete="off"
        inputRef={markField}
        value={mark}
        error={markError}
        onChange={(event) => setMark(event.target.value)}
      />
      <Field
        id="comment"
        label="Comment (optional)"
        long
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      {sendError?.kind === 'connection' && (
        <ErrorMessage tryAgain={() => save(sendError.openNext)}>
          The connection was lost, so the mark was not saved. Your mark and comment are still here.
        </ErrorMessage>
      )}
      {sendError && sendError.kind !== 'connection' && <ErrorMessage>{sendError.message}</ErrorMessage>}
      <DoneMessage>{doneText}</DoneMessage>
      <div className="button-row">
        <Button type="submit" variant="main">
          Save and open next
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
        <Button type="button" onClick={() => save(false)}>
          <Check size={17} aria-hidden="true" />
          Save mark
        </Button>
      </div>
      <LeaveGuard unsaved={unsaved} />
    </form>
  );
}
