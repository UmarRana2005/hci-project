import { CircleAlert, CircleCheck, CircleDashed, Clock } from 'lucide-react';
import { isPast } from '../dates.js';
import { Badge } from './ui/Badge.jsx';

// The state of a piece of work, always as a word and never as colour alone.
// Teachers read "Not submitted, overdue", because they look at other people's work.
export function WorkStatus({ submission, assignment, forTeacher = false }) {
  if (!submission) {
    return isPast(assignment.dueDate) ? (
      <Badge tone="red">
        <CircleAlert size={14} aria-hidden="true" />
        {forTeacher ? 'Not submitted, overdue' : 'Overdue'}
      </Badge>
    ) : (
      <Badge tone="neutral">
        <CircleDashed size={14} aria-hidden="true" />
        Not submitted
      </Badge>
    );
  }
  if (submission.mark !== null) {
    return (
      <Badge tone="green">
        <CircleCheck size={14} aria-hidden="true" />
        Marked, {submission.mark} out of {assignment.totalMarks}
      </Badge>
    );
  }
  return submission.late ? (
    <Badge tone="amber">
      <Clock size={14} aria-hidden="true" />
      Submitted, late
    </Badge>
  ) : (
    <Badge tone="green">
      <CircleCheck size={14} aria-hidden="true" />
      Submitted, on time
    </Badge>
  );
}
