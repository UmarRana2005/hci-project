import { Link } from 'react-router';
import { homeOf, useUser } from '../user.jsx';
import { PageTitle } from './Page.jsx';

export function PageNotFound() {
  const home = homeOf(useUser().user);
  return (
    <>
      <PageTitle>Page not found</PageTitle>
      <div className="empty">
        <p>This address is wrong, or the page belongs to someone else.</p>
        <Link to={home.path} className="button button-main">
          Go to {home.name}
        </Link>
      </div>
    </>
  );
}
