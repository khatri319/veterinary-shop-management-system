import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  shop_owner: 'Shop Owner',
  shop_staff: 'Shop Staff',
  consumer: 'Consumer',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  if (!user) return null;

  const isOwner = user.role === 'shop_owner';
  const isStaffOrOwner = user.role === 'shop_owner' || user.role === 'shop_staff';
  const homePath = user.role === 'consumer' ? '/catalog' : '/';

  return (
    <header className="no-print bg-emerald-800 text-white shadow">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link
          to={homePath}
          className="text-lg font-bold tracking-tight transition-colors duration-200 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          VetShop Manager
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
          {isStaffOrOwner ? (
            <>
              <Link to="/" className="nav-link">
                Dashboard
              </Link>
              <Link to="/medicines" className="nav-link">
                Products
              </Link>
              <Link to="/catalog" className="nav-link">
                Catalog
              </Link>
              <Link to="/stock" className="nav-link">
                Stock
              </Link>
              <Link to="/sales" className="nav-link">
                Sales &amp; Billing
              </Link>
              <Link to="/sales/daily" className="nav-link">
                Daily Sales
              </Link>
              {isOwner && (
                <Link to="/users" className="nav-link">
                  Users
                </Link>
              )}
              {isOwner && (
                <Link to="/settings" className="nav-link">
                  Shop Details
                </Link>
              )}
            </>
          ) : (
            <Link to="/catalog" className="nav-link">
              Product Catalog
            </Link>
          )}
          <Link to="/change-password" className="nav-link">
            Password
          </Link>
        </nav>

        <div className="flex items-center gap-3 text-sm">
          <span className="rounded bg-emerald-900 px-2.5 py-1 text-xs font-medium">
            {user.name} ({ROLE_LABELS[user.role] || user.role})
          </span>
          <button type="button" onClick={handleLogout} className="btn-danger">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
