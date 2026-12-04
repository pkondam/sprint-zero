import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/SessionProvider.jsx';

export default function Layout() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/feed" className="brand">Stridely</Link>
          <nav className="nav">
            <NavLink to="/feed" data-testid="nav-feed">Feed</NavLink>
            <NavLink to="/me" data-testid="nav-my-activities">My activities</NavLink>
          </nav>
          <div className="header-user">
            <span className="user-name" data-testid="header-user-name">{user?.name}</span>
            <button type="button" className="btn" data-testid="logout-button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </>
  );
}
