import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { Plus } from 'lucide-react';
import { send } from '../api.js';
import { Loaded } from '../components/Loading.jsx';
import { DoneMessage } from '../components/Message.jsx';
import { Breadcrumb, PageTitle } from '../components/Page.jsx';
import { Register, RegisterRow } from '../components/Register.jsx';
import { SetAssignmentDialog } from '../components/SetAssignmentDialog.jsx';
import { WorkStatus } from '../components/Status.jsx';
import { Button } from '../components/ui/Button.jsx';
import { formatDay } from '../dates.js';
import { avatarFor, courseImageFor } from '../lib/media.js';
import { useLoad } from '../useLoad.js';

// S7 Class register (F6, F7)
export function S7ClassRegister() {
  const { courseId } = useParams();
  const load = useLoad(`/teaching/courses/${courseId}`);

  return (
    <Loaded load={load} title="Class register" shape="register">
      {/* key: start fresh when the teacher moves to another course */}
      {(register) => <ClassRegister key={courseId} register={register} setRegister={load.setData} />}
    </Loaded>
  );
}

function ClassRegister({ register, setRegister }) {
  const { course, studentCount, assignments } = register;
  const [searchParams] = useSearchParams();
  // S8 returns here with ?open=<assignment id>, so the same row is open again.
  const [openRows, setOpenRows] = useState([Number(searchParams.get('open'))]);
  const [setting, setSetting] = useState(false);
  const [doneText, setDoneText] = useState('');

  function toggle(id) {
    setOpenRows(openRows.includes(id) ? openRows.filter((row) => row !== id) : [...openRows, id]);
  }

  async function assignmentSaved(assignment) {
    setSetting(false);
    setDoneText(`“${assignment.title}” is set. It is due ${formatDay(assignment.dueDate)}.`);
    try {
      setRegister(await send('GET', `/teaching/courses/${course.id}`));
    } catch {
      setDoneText(`“${assignment.title}” is set. Refresh the page to see it in the list.`);
    }
  }

  return (
    <>
      <Breadcrumb parts={[{ label: 'To mark', to: '/teaching' }, { label: course.title }]} />
      <div className="course-header-card">
        <img src={courseImageFor(course.title)} alt="" className="course-header-thumb" aria-hidden="true" />
        <PageTitle
          below={<p className="soft">Class register, {studentCount} students</p>}
          button={
            <Button type="button" variant="main" onClick={() => setSetting(true)}>
              <Plus size={18} aria-hidden="true" />
              Set an assignment
            </Button>
          }
        >
          {course.title}
        </PageTitle>
      </div>
      <DoneMessage>{doneText}</DoneMessage>

      {assignments.length === 0 ? (
        <div className="empty">
          <p>No assignments yet. Choose “Set an assignment” to add the first one.</p>
        </div>
      ) : (
        <Register>
          <ul>
            {assignments.map((assignment) => (
              <AssignmentWithStudents
                key={assignment.id}
                assignment={assignment}
                courseId={course.id}
                isOpen={openRows.includes(assignment.id)}
                onToggle={() => toggle(assignment.id)}
              />
            ))}
          </ul>
        </Register>
      )}

      {setting && (
        <SetAssignmentDialog
          courseId={course.id}
          onSaved={assignmentSaved}
          onClose={() => setSetting(false)}
        />
      )}
    </>
  );
}

function AssignmentWithStudents({ assignment, courseId, isOpen, onToggle }) {
  const { students, submittedCount, toMarkCount } = assignment;
  return (
    <RegisterRow
      date={assignment.dueDate}
      dateMeaning="Due"
      title={assignment.title}
      details={`${submittedCount} of ${students.length} submitted, ${toMarkCount} to mark`}
      end={
        <Button type="button" aria-expanded={isOpen} onClick={onToggle}>
          {isOpen ? 'Hide students' : 'Show students'}
          <span className="hidden-text"> for {assignment.title}</span>
        </Button>
      }
    >
      {isOpen && (
        <ul className="student-list">
          {students.map((student) => (
            <li key={student.id}>
              <span className="person-row">
                <img src={avatarFor(student.name)} alt="" className="avatar-sm" aria-hidden="true" />
                <span>{student.name}</span>
              </span>
              <span>
                <WorkStatus submission={student.submission} assignment={assignment} forTeacher />
              </span>
              {student.submission && (
                <Link
                  to={`/teaching/submissions/${student.submission.id}`}
                  state={{ fromCourse: courseId }}
                  className="button"
                >
                  {student.submission.mark === null ? 'Mark' : 'Change mark'}
                  <span className="hidden-text"> {student.name}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </RegisterRow>
  );
}
