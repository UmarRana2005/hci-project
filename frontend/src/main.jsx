import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import './tokens.css';
import './app.css';
import { UserProvider } from './user.jsx';
import { GoHome, Layout, OnlyFor, SignOut } from './components/Layout.jsx';
import { PageNotFound } from './components/PageNotFound.jsx';
import { S1SignIn } from './screens/S1SignIn.jsx';
import { S2MyWork } from './screens/S2MyWork.jsx';
import { S3Courses } from './screens/S3Courses.jsx';
import { S4CoursePage } from './screens/S4CoursePage.jsx';
import { S5Assignment } from './screens/S5Assignment.jsx';
import { S6ToMark } from './screens/S6ToMark.jsx';
import { S7ClassRegister } from './screens/S7ClassRegister.jsx';
import { S8MarkSubmission } from './screens/S8MarkSubmission.jsx';

const router = createBrowserRouter([
  { path: '/', element: <GoHome /> },
  { path: '/sign-in', element: <S1SignIn /> },
  { path: '/sign-out', element: <SignOut /> },
  {
    element: <Layout />,
    children: [
      {
        element: <OnlyFor role="student" />,
        children: [
          { path: '/my-work', element: <S2MyWork /> },
          { path: '/courses', element: <S3Courses /> },
          { path: '/courses/:courseId', element: <S4CoursePage /> },
          { path: '/assignments/:assignmentId', element: <S5Assignment /> },
        ],
      },
      {
        element: <OnlyFor role="teacher" />,
        children: [
          { path: '/teaching', element: <S6ToMark /> },
          { path: '/teaching/courses/:courseId', element: <S7ClassRegister /> },
          { path: '/teaching/submissions/:submissionId', element: <S8MarkSubmission /> },
        ],
      },
      { path: '*', element: <PageNotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UserProvider>
      <RouterProvider router={router} />
    </UserProvider>
  </StrictMode>,
);
