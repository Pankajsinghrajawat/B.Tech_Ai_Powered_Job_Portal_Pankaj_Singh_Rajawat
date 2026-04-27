import React, { useState } from 'react'; // 'R' should be Capital
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../store/slices/authSlice';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import ThemeToggle from './ThemeToggle';

export default function Navigation() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap(); // unwrap() use karein taaki error handling asaan ho
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const isActive = (path) => 
    location.pathname === path 
      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
      : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400';

  // Role based links
  const navLinks = {
    job_seeker: [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Browse Jobs', path: '/jobs' },
      { label: 'My Applications', path: '/applications' },
      { label: 'Interview Prep', path: '/interview-questions' },
      { label: 'Resume Analyzer', path: '/resume' },
      { label: 'My Profile', path: '/profile' }
    ],
    recruiter: [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Post a Job', path: '/post-job' },
      { label: 'My Jobs', path: '/my-jobs' },
      { label: 'Interview Prep', path: '/interview-questions' },
      { label: 'Company Profile', path: '/company-profile' }
    ],
    admin: [
      { label: 'Dashboard', path: '/admin' },
      { label: 'Manage Users', path: '/admin/users' },
      { label: 'Manage Jobs', path: '/admin/jobs' },
      { label: 'Interview Questions', path: '/admin/interview-questions' }
    ]
  };

  const links = isAuthenticated ? (navLinks[user?.role] || navLinks.job_seeker) : [];

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-lg sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            JobPortal
          </Link>

          {/* Desktop Navigation (Only for Authenticated Users) */}
          <div className="hidden md:flex space-x-8">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`py-2 px-3 border-b-2 border-transparent transition-colors font-medium ${isActive(link.path)}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <div className="hidden sm:block text-right mr-2">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-none">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-blue-500 dark:text-blue-400 capitalize">{user?.role?.replace('_', ' ')}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition shadow-md"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="space-x-2">
                <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2">Login</Link>
                <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            {isAuthenticated && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-gray-700 text-2xl focus:outline-none"
              >
                {mobileMenuOpen ? '✕' : '☰'}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && isAuthenticated && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 py-4 space-y-2 bg-white dark:bg-gray-800">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}