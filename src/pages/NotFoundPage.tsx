import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div>
      <h1>404</h1>
      <p>Page not found</p>
      <p>
        Try going back to the <Link to="/">home page</Link>
      </p>
    </div>
  );
}
