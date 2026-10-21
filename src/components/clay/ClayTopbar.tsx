import { Link } from 'react-router-dom';

export default function ClayTopbar() {
  return (
    <nav className="cp-topbar" aria-label="Site">
      <Link to="/" className="mz-box">← Back to the maze</Link>
      <Link to="/cv" className="mz-box">CV view</Link>
    </nav>
  );
}
