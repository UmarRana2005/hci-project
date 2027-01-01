import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { send } from '../api.js';
import { Field } from '../components/Field.jsx';
import { Loaded } from '../components/Loading.jsx';
import { ErrorMessage } from '../components/Message.jsx';
import { PageTitle } from '../components/Page.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { courseImageFor } from '../lib/media.js';
import { useLoad } from '../useLoad.js';
import { useUser } from '../user.jsx';

// S3 Courses (F2, F3)
export function S3Courses() {
  const load = useLoad('/courses');

  return (
    <Loaded load={load} title="Courses" shape="courses">
      {(courses) => (
        <>
          <PageTitle below={<p className="soft">Open your enrolled courses or join new classes.</p>}>
            Courses
          </PageTitle>
          <section className="section">
            <h2>Your courses</h2>
            <YourCourses courses={courses.yours} />
          </section>
          <OpenForEnrolment courses={courses.open} />
        </>
      )}
    </Loaded>
  );
}

function YourCourses({ courses }) {
  if (courses.length === 0) {
    return <p className="soft">You have no courses yet. Choose one below and enrol.</p>;
  }
  return (
    <ul className="course-list">
      {courses.map((course) => (
        <li key={course.id}>
          <div className="course-identity">
            <img src={courseImageFor(course.title)} alt="" className="course-thumb" aria-hidden="true" />
            <div>
              <h3>{course.title}</h3>
              <p className="small soft">Taught by {course.teacher}</p>
            </div>
          </div>
          <OpenCourse course={course} />
        </li>
      ))}
    </ul>
  );
}

function OpenCourse({ course, linkRef }) {
  return (
    <Link ref={linkRef} to={`/courses/${course.id}`} className="button">
      Open course<span className="hidden-text"> {course.title}</span>
    </Link>
  );
}

function OpenForEnrolment({ courses }) {
  const [search, setSearch] = useState('');
  // What changed since the page opened: { courseId: { course, enrolled } }.
  // A course stays in this list after enrolling, so nothing jumps under the mouse.
  const [changes, setChanges] = useState({});
  const searchField = useRef(null);

  const words = search.trim().toLowerCase();
  const found = courses.filter((course) =>
    `${course.title} ${course.teacher}`.toLowerCase().includes(words),
  );

  return (
    <section className="section">
      <h2>Open for enrolment</h2>
      {courses.length === 0 ? (
        <p className="soft">You are enrolled in every course.</p>
      ) : (
        <>
          <div className="search">
            <Field
              id="search"
              label="Search courses"
              type="search"
              inputRef={searchField}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <p className="hidden-text" role="status">
            {words && `${found.length} found`}
          </p>
          {found.length === 0 ? (
            <div className="empty">
              <p>No course matches “{search.trim()}”. Check the spelling, or search for a teacher.</p>
              <Button
                type="button"
                onClick={() => {
                  setSearch('');
                  searchField.current.focus();
                }}
              >
                Clear search
              </Button>
            </div>
          ) : (
            <ul className="course-list">
              {found.map((course) => (
                <EnrolRow
                  key={course.id}
                  course={changes[course.id]?.course ?? course}
                  enrolled={changes[course.id]?.enrolled ?? false}
                  onChange={(change) => setChanges({ ...changes, [course.id]: change })}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function EnrolRow({ course, enrolled, onChange }) {
  const { setUser } = useUser();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const action = useRef(null); // the Enrol button, or Open course after enrolling
  const enrolledBefore = useRef(enrolled);

  // The button that was pressed is replaced, so move the keyboard to the new one.
  useEffect(() => {
    if (enrolledBefore.current !== enrolled) action.current?.focus();
    enrolledBefore.current = enrolled;
  }, [enrolled]);

  // Enrol, or undo the enrolment.
  async function change(method) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await send(method, `/courses/${course.id}/enrolment`);
      onChange({ course: updated, enrolled: method === 'POST' });
    } catch (problem) {
      if (problem.kind === 'signedOut') return setUser(null);
      setError({ kind: problem.kind, message: problem.message, method });
      // The last place was taken while this page was open.
      if (problem.kind === 'refused' && method === 'POST') {
        onChange({ course: { ...course, placesLeft: 0 }, enrolled: false });
      }
    }
    setBusy(false);
  }

  const isFull = !enrolled && course.placesLeft === 0;

  return (
    <li>
      <div className="course-identity">
        <img src={courseImageFor(course.title)} alt="" className="course-thumb" aria-hidden="true" />
        <div>
          <h3>{course.title}</h3>
          <p className="small soft">
            Taught by {course.teacher}.{!isFull && ` ${course.placesLeft} of ${course.places} places left.`}
          </p>
          <p className="small soft">{course.description}</p>
          <p role="status" className={enrolled ? 'small' : 'hidden-text'}>
            {enrolled && 'You are enrolled.'}
          </p>
          {error?.kind === 'connection' && (
            <ErrorMessage tryAgain={() => change(error.method)}>
              The connection was lost, so nothing changed.
            </ErrorMessage>
          )}
          {error && error.kind !== 'connection' && <ErrorMessage>{error.message}</ErrorMessage>}
        </div>
      </div>
      {isFull ? (
        <div className="course-full">
          <Badge tone="amber">Full</Badge>
          <p className="small soft">All {course.places} places are taken</p>
        </div>
      ) : enrolled ? (
        <div className="course-end">
          <Button type="button" variant="quiet" onClick={() => change('DELETE')}>
            Undo<span className="hidden-text"> enrolment in {course.title}</span>
          </Button>
          <OpenCourse course={course} linkRef={action} />
        </div>
      ) : (
        <div className="course-end">
          <Button ref={action} type="button" onClick={() => change('POST')}>
            Enrol<span className="hidden-text"> in {course.title}</span>
          </Button>
        </div>
      )}
    </li>
  );
}
