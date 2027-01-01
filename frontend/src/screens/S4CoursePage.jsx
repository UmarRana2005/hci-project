import { useParams } from 'react-router';
import { AssignmentRow } from '../components/AssignmentRow.jsx';
import { Loaded } from '../components/Loading.jsx';
import { BackLink, Breadcrumb, PageTitle } from '../components/Page.jsx';
import { Register, RegisterGroup } from '../components/Register.jsx';
import { courseImageFor } from '../lib/media.js';
import { useLoad } from '../useLoad.js';

// S4 Course page (F2)
export function S4CoursePage() {
  const { courseId } = useParams();
  const load = useLoad(`/courses/${courseId}`);

  return (
    <Loaded load={load} title="Course page" shape="register">
      {({ course, toDo, submitted, marked }) => (
        <>
          <Breadcrumb parts={[{ label: 'Courses', to: '/courses' }, { label: course.title }]} />
          <BackLink to="/courses" name="Courses" />
          <div className="course-header-card">
            <img src={courseImageFor(course.title)} alt="" className="course-header-thumb" aria-hidden="true" />
            <PageTitle below={<p className="soft">Taught by {course.teacher}</p>}>{course.title}</PageTitle>
          </div>
          {toDo.length + submitted.length + marked.length === 0 ? (
            <div className="empty">
              <p>No assignments yet. They appear here when {course.teacher} sets them.</p>
            </div>
          ) : (
            <Register>
              <Group title="To do" emptyText="Nothing left to do in this course." work={toDo} />
              <Group title="Submitted" emptyText="No work is waiting for a mark." work={submitted} />
              <Group title="Marked" emptyText="No marks yet." work={marked} />
            </Register>
          )}
        </>
      )}
    </Loaded>
  );
}

function Group({ title, emptyText, work }) {
  return (
    <RegisterGroup title={title} emptyText={emptyText}>
      {work.map((assignment) => (
        <AssignmentRow
          key={assignment.id}
          assignment={assignment}
          from="course"
          details={`${assignment.totalMarks} marks`}
        />
      ))}
    </RegisterGroup>
  );
}
