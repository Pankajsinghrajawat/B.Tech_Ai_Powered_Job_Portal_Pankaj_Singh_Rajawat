import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchDashboardStats } from '../store/slices/adminSlice';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// --- PREMIUM SLEEK CSS ---
const dashboardStyles = `
  .dashboard-wrapper {
    background-color: #050505 !important;
    color: #efefef !important;
    min-height: 100vh;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }

  /* Stat Cards: Modern Border Look */
  .stat-box {
    background: #0f0f0f;
    border: 1px solid #1f1f1f;
    border-radius: 16px;
    padding: 1.5rem;
    transition: all 0.3s ease;
  }
  .stat-box:hover {
    border-color: #3b82f6;
    background: #141414;
  }

  /* Action Cards: Dark Glassmorphism */
  .action-card {
    background: linear-gradient(145deg, #111111, #080808);
    border: 1px solid #1f1f1f;
    border-radius: 20px;
    padding: 2rem;
    position: relative;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  .action-card:hover {
    transform: translateY(-8px);
    border-color: #444;
    box-shadow: 0 20px 40px rgba(0,0,0,0.4);
  }
  
  /* Accent Lines for Cards */
  .action-card::after {
    content: "";
    position: absolute;
    top: 0; left: 0; width: 100%; height: 2px;
    background: linear-gradient(90deg, transparent, #3b82f6, transparent);
    opacity: 0; transition: opacity 0.3s;
  }
  .action-card:hover::after { opacity: 1; }

  .card-icon { font-size: 2rem; margin-bottom: 1.25rem; display: block; }
  .card-title { font-size: 1.25rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
  .card-desc { font-size: 0.9rem; color: #888; line-height: 1.5; }

  .explore-link {
    margin-top: 1.5rem;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.8rem;
    font-weight: 800;
    color: #3b82f6;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* Header Section */
  .glass-header {
    background: rgba(5, 5, 5, 0.8);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid #1f1f1f;
    padding: 1.25rem 2rem;
  }

  /* Charts */
  .chart-container {
    background: #0f0f0f;
    border: 1px solid #1f1f1f;
    border-radius: 20px;
    padding: 2rem;
  }

  .active-dot {
    width: 8px; height: 8px;
    background: #10b981;
    border-radius: 50%;
    box-shadow: 0 0 12px #10b981;
  }

  .btn-logout {
    background: #1f1f1f;
    padding: 0.5rem 1rem;
    border-radius: 8px;
    font-size: 0.85rem;
    color: #fff;
    border: 1px solid #333;
  }
`;

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { stats, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    if (user?.role === 'admin') {
      dispatch(fetchDashboardStats());
    }
  }, [dispatch, user]);

  return (
    <div className="dashboard-wrapper">
      <style>{dashboardStyles}</style>

      <header className="glass-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-white">
              {user?.role === 'admin' ? 'SYSTEM.ADMIN' : 'DASHBOARD'}
            </h1>
            <p className="text-xs text-neutral-500 font-medium">Welcome back, {user?.firstName}</p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-[#111] px-3 py-1.5 rounded-full border border-[#222]">
              <div className="active-dot"></div>
              <span className="text-[10px] font-bold text-emerald-500 uppercase">Live</span>
            </div>
            <div className="h-10 w-10 rounded-full border-2 border-[#333] bg-neutral-900 flex items-center justify-center font-bold text-sm">
              {user?.firstName?.[0]}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {user?.role === 'admin' && <AdminDashboard stats={stats} loading={loading} />}
        {user?.role === 'recruiter' && <RecruiterDashboard />}
        {user?.role === 'jobseeker' && <JobSeekerDashboard />}
      </main>
    </div>
  );
}

// --- VIEW COMPONENTS ---

const AdminDashboard = ({ stats, loading }) => {
  if (loading) return <div className="text-center py-20 text-neutral-500 animate-pulse">Initializing System Stats...</div>;

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <StatBox label="Platform Users" value={stats?.totalUsers} />
        <StatBox label="Active Listings" value={stats?.totalJobs} />
        <StatBox label="Total Apps" value={stats?.totalApplications} />
        <StatBox label="Database Resumes" value={stats?.totalResumes} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <NavCard to="/admin/users" title="User Control" desc="Manage authentication and permissions." icon="⚡" />
        <NavCard to="/admin/jobs" title="Audit Center" desc="Moderation and job status control." icon="🛡️" />
        <NavCard to="/admin/interview-questions" title="QA Library" desc="Curate technical interview sets." icon="💎" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="chart-container">
          <h3 className="text-sm font-bold text-neutral-400 mb-8 tracking-widest uppercase">User Insights</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats?.usersByRole} dataKey="count" nameKey="role" innerRadius="70%" outerRadius="90%" paddingAngle={8} stroke="none">
                  {['#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map((color, i) => <Cell key={i} fill={color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#000', border: '1px solid #222', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="chart-container">
          <h3 className="text-sm font-bold text-neutral-400 mb-8 tracking-widest uppercase">Growth Metrics</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.jobsByStatus}>
                <Tooltip cursor={{fill: '#1a1a1a'}} contentStyle={{ background: '#000', border: '1px solid #222' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const RecruiterDashboard = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <NavCard to="/post-job" title="New Listing" desc="Publish a new career opportunity." icon="➕" />
    <NavCard to="/my-jobs" title="Pipeline" desc="Track applicants and job status." icon="📊" />
    <NavCard to="/profile" title="Brand Profile" desc="Manage your company's public face." icon="🏢" />
  </div>
);

const JobSeekerDashboard = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <NavCard to="/jobs" title="Explore" desc="Find roles matching your stack." icon="🚀" />
    <NavCard to="/resume" title="Identity" desc="Optimize your professional profile." icon="👤" />
    <NavCard to="/applications" title="History" desc="Check your application status." icon="📁" />
  </div>
);

// --- ATOMS ---

const StatBox = ({ label, value }) => (
  <div className="stat-box">
    <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">{label}</span>
    <h2 className="text-3xl font-bold text-white mt-2 tabular-nums">{value || 0}</h2>
  </div>
);

const NavCard = ({ to, title, desc, icon }) => (
  <Link to={to} className="action-card">
    <span className="card-icon">{icon}</span>
    <h3 className="card-title">{title}</h3>
    <p className="card-desc">{desc}</p>
    <div className="explore-link">
      Access Portal <span>→</span>
    </div>
  </Link>
);