import { Link, useLocation } from 'react-router';
import { BookOpen, CheckSquare, Clock } from 'lucide-react';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage } from '../components/Message.jsx';
import { PageTitle } from '../components/Page.jsx';
import { Register, RegisterRow } from '../components/Register.jsx';
import { Badge } from '../components/ui/Badge.jsx';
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
  const { user } = useUser();
  const lateCount = waiting.filter((item) => item.late).length;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon stat-icon-blue" aria-hidden="true">
            <CheckSquare size={20} />
          </span>
          <div>
            <div className="stat-value">{waiting.length}</div>
            <div className="stat-label">Waiting to mark</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon-violet" aria-hidden="true">
            <BookOpen size={20} />
          </span>
          <div>
            <div className="stat-value">{user.courses.length}</div>
            <div className="stat-label">Active courses</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon-red" aria-hidden="true">
            <Clock size={20} />
          </span>
          <div>
            <div className="stat-value">{lateCount}</div>
            <div className="stat-label">Submitted late</div>
          </div>
        </div>
      </div>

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
                    <Badge tone="amber">Late</Badge>
                  ) : (
                    <Badge tone="neutral">On time</Badge>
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
    </>
  );
}
