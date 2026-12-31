import { Link } from 'react-router';
import { RegisterRow } from './Register.jsx';
import { WorkStatus } from './Status.jsx';

// One assignment on S2 or S4. The title opens S5.
// from tells S5 where its Back link should lead.
export function AssignmentRow({ assignment, from, details, date, dateMeaning = 'Due' }) {
  return (
    <RegisterRow
      date={date ?? assignment.dueDate}
      dateMeaning={dateMeaning}
      title={
        <Link to={`/assignments/${assignment.id}`} state={{ from }}>
          {assignment.title}
        </Link>
      }
      details={details}
      end={<WorkStatus submission={assignment.submission} assignment={assignment} />}
    />
  );
}
