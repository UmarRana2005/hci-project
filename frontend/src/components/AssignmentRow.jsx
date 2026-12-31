import { Link } from 'react-router';
import { RegisterRow } from './Register.jsx';
import { WorkStatus } from './Status.jsx';

// One assignment on S2 or S4. The title opens S5 at the top of the page.
// Submit opens S5 with the cursor in the link field.
// from tells S5 where its Back link should lead.
export function AssignmentRow({ assignment, from, details, date, dateMeaning = 'Due' }) {
  const address = `/assignments/${assignment.id}`;
  return (
    <RegisterRow
      date={date ?? assignment.dueDate}
      dateMeaning={dateMeaning}
      title={
        <Link to={address} state={{ from }}>
          {assignment.title}
        </Link>
      }
      details={details}
      end={
        <>
          <WorkStatus submission={assignment.submission} assignment={assignment} />
          {!assignment.submission && (
            <Link to={address} state={{ from, submit: true }} className="button">
              Submit<span className="hidden-text"> {assignment.title}</span>
            </Link>
          )}
        </>
      }
    />
  );
}
