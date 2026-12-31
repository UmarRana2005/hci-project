import { isPast } from '../dates.js';

// The state of a piece of work, always as a word and never as colour alone.
// Teachers read "Not submitted, overdue", because they look at other people's work.
export function WorkStatus({ submission, assignment, forTeacher = false }) {
  if (!submission) {
    return isPast(assignment.dueDate) ? (
      <span className="status status-red">{forTeacher ? 'Not submitted, overdue' : 'Overdue'}</span>
    ) : (
      <span className="status">Not submitted</span>
    );
  }
  if (submission.mark !== null) {
    return (
      <span className="status status-green">
        Marked, {submission.mark} out of {assignment.totalMarks}
      </span>
    );
  }
  return submission.late ? (
    <span className="status status-amber">Submitted, late</span>
  ) : (
    <span className="status status-green">Submitted, on time</span>
  );
}
