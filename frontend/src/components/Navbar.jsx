import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  if (!user) return null;

  const isOwner = user.role === 'shop_owner';

  return (
    <header className="no-print bg-emerald-800 text-white shadow">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-lg font-bold tracking-tight">
          VetShop Manager
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link to="/" className="hover:text-emerald-200">
            Dashboard
          </Link>
          <Link to="/medicines" className="hover:text-emerald-200">
            Medicines
          </Link>
          <Link to="/stock" className="hover:text-emerald-200">
            Stock
          </Link>
          <Link to="/sales" className="hover:text-emerald-200">
            Sales & Billing
          </Link>
          {isOwner && (
            <Link to="/users" className="hover:text-emerald-200">
              Users
            </Link>
          )}
          <Link to="/change-password" className="hover:text-emerald-200">
            Password
          </Link>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded bg-emerald-900 px-2.5 py-1 text-xs">
            {user.name} ({isOwner ? 'Shop Owner' : 'Shop Staff'})
          </span>
          <button
            onClick={handleLogout}
            className="rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold hover:bg-rose-700"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
