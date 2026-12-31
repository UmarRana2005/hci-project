import { Link } from 'react-router';
import { AssignmentRow } from '../components/AssignmentRow.jsx';
import { Loaded } from '../components/Loading.jsx';
import { PageTitle } from '../components/Page.jsx';
import { Register, RegisterGroup } from '../components/Register.jsx';
import { useLoad } from '../useLoad.js';

// S2 My work (F2)
export function S2MyWork() {
  const load = useLoad('/my-work');

  return (
    <Loaded load={load} title="My work" shape="register">
      {(work) => (
        <>
          <PageTitle>My work</PageTitle>
          {work.hasCourses ? <WorkList work={work} /> : <NoCourses />}
        </>
      )}
    </Loaded>
  );
}

function NoCourses() {
  return (
    <div className="empty">
      <p>You have no courses yet. Enrol in one to see its assignments here.</p>
      <Link to="/courses" className="button button-main">
        Go to Courses
      </Link>
    </div>
  );
}

function WorkList({ work }) {
  const row = (assignment) => (
    <AssignmentRow key={assignment.id} assignment={assignment} from="my-work" details={assignment.course.title} />
  );

  return (
    <>
      <Register>
        {work.overdue.length > 0 && <RegisterGroup title="Overdue">{work.overdue.map(row)}</RegisterGroup>}
        <RegisterGroup title="Due in the next 7 days" emptyText="Nothing is due in the next 7 days.">
          {work.dueSoon.map(row)}
        </RegisterGroup>
        <RegisterGroup title="Recently marked" emptyText="Nothing was marked in the last 14 days.">
          {work.recentlyMarked.map((assignment) => (
            <AssignmentRow
              key={assignment.id}
              assignment={assignment}
              from="my-work"
              details={assignment.course.title}
              date={assignment.submission.markedAt}
              dateMeaning="Marked"
            />
          ))}
        </RegisterGroup>
      </Register>
      <div className="after-list">
        <p className="soft">Work due later and work you have submitted are on your course pages.</p>
        <Link to="/courses" className="back-link">
          See all your courses
        </Link>
      </div>
    </>
  );
}
