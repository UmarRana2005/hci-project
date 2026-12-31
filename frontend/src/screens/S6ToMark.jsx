import { Link, useLocation } from 'react-router';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage } from '../components/Message.jsx';
import { PageTitle } from '../components/Page.jsx';
import { Register, RegisterRow } from '../components/Register.jsx';
import { useLoad } from '../useLoad.js';
import { useUser } from '../user.jsx';

// S6 To mark (F6)
export function S6ToMark() {
  const load = useLoad('/teaching/to-mark');
  const justSaved = useLocation().state?.saved; // set by S8 after the last mark

  return (
    <Loaded load={load} title="To mark" shape="register">
      {(waiting) => (
        <>
          <PageTitle below={waiting.length > 0 && <p className="soft">{countText(waiting.length)}</p>}>
            To mark
          </PageTitle>
          <DoneMessage>{justSaved && 'Mark saved.'}</DoneMessage>
          {waiting.length === 0 ? <NothingWaiting /> : <WaitingList waiting={waiting} />}
        </>
      )}
    </Loaded>
  );
}

function countText(count) {
  return count === 1 ? '1 submission is waiting.' : `${count} submissions are waiting. The oldest is first.`;
}

function NothingWaiting() {
  const { user } = useUser();
  return (
    <div className="empty">
      <p>Nothing is waiting to be marked. Open a course to see its class register.</p>
      <ul>
        {user.courses.map((course) => (
          <li key={course.id}>
            <Link to={`/teaching/courses/${course.id}`}>{course.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WaitingList({ waiting }) {
  return (
    <Register>
      <ul>
        {waiting.map((submission) => (
          <RegisterRow
            key={submission.id}
            date={submission.submittedAt}
            dateMeaning="Submitted"
            title={submission.student}
            details={`${submission.assignment.title}, ${submission.assignment.course.title}`}
            end={
              <>
                {submission.late ? (
                  <span className="status status-amber">Late</span>
                ) : (
                  <span className="status">On time</span>
                )}
                <Link to={`/teaching/submissions/${submission.id}`} className="button">
                  Mark
                  <span className="hidden-text">
                    {' '}
                    {submission.student}, {submission.assignment.title}
                  </span>
                </Link>
              </>
            }
          />
        ))}
      </ul>
    </Register>
  );
}
