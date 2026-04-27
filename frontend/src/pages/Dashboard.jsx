import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchApplications } from '../store/slices/applicationsSlice';
import { fetchJobs } from '../store/slices/jobsSlice';

// --- INTERNAL CSS ---
const dashboardStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fadeIn 0.5s ease-out forwards;
  }
  .glass-card {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
  .glass-card-dark {
    background: rgba(31, 41, 55, 0.9);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(75, 85, 99, 0.2);
  }
  .card-hover:hover {
    transform: translateY(-5px);
    transition: all 0.3s ease;
  }
`;

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      <style>{dashboardStyles}</style>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          {user?.role === 'admin' ? (
            <AdminDashboardHome user={user} />
          ) : user?.role === 'recruiter' ? (
            <RecruiterDashboardHome user={user} />
          ) : (
            <JobSeekerDashboardHome user={user} />
          )}
        </div>
      </div>
    </>
  );
}

// --- SHARED COMPONENTS ---
const DashboardCard = ({ to, title, subtitle, icon, gradient }) => (
  <Link 
    to={to} 
    className={`card-hover ${gradient} text-white p-8 rounded-2xl shadow-xl flex flex-col justify-between h-48 animate-fade-in`}
  >
    <div>
      <span className="text-4xl mb-4 block">{icon}</span>
      <h3 className="text-2xl font-bold leading-tight">{title}</h3>
      <p className="text-sm opacity-80 mt-1 font-medium">{subtitle}</p>
    </div>
    <div className="text-right">
      <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Explore →</span>
    </div>
  </Link>
);

// --- JOB SEEKER VIEW ---
function JobSeekerDashboardHome({ user }) {
  const dispatch = useDispatch();
  const { applications, loading } = useSelector((state) => state.applications);

  useEffect(() => {
    if (user?.role === 'job_seeker') {
      dispatch(fetchApplications());
    }
  }, [dispatch, user]);

  // Calculate stats
  const totalApplications = applications.length;
  const shortlisted = applications.filter(app => app.status === 'shortlisted').length;
  const rejected = applications.filter(app => app.status === 'rejected').length;

  // Pie chart data
  const pieData = [
    { name: 'Applied', value: applications.filter(app => app.status === 'applied').length, color: '#6366f1' },
    { name: 'Shortlisted', value: shortlisted, color: '#22c55e' },
    { name: 'Rejected', value: rejected, color: '#ef4444' },
    { name: 'Interviewed', value: applications.filter(app => app.status === 'interviewed').length, color: '#a855f7' },
    { name: 'Hired', value: applications.filter(app => app.status === 'hired').length, color: '#f59e0b' },
  ].filter(item => item.value > 0);

  // Bar chart data - last 6 months
  const getLast6Months = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push(date.toLocaleString('default', { month: 'short', year: 'numeric' }));
    }
    return months;
  };

  const barData = getLast6Months().map(month => {
    const count = applications.filter(app => {
      const appDate = new Date(app.appliedAt);
      const appMonth = appDate.toLocaleString('default', { month: 'short', year: 'numeric' });
      return appMonth === month;
    }).length;
    return { month, applications: count };
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Hello, {user?.firstName || 'User'}! 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Your dream career is just a few clicks away.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <span className="text-2xl">📄</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Applications</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalApplications}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Shortlisted</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{shortlisted}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <span className="text-2xl">❌</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Rejected</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{rejected}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Application Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No applications yet</p>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Applications Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="applications" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <DashboardCard 
          to="/jobs" 
          title="Browse Jobs" 
          subtitle="Discover new opportunities" 
          icon="🚀" 
          gradient="bg-gradient-to-br from-indigo-500 to-purple-600"
        />
        <DashboardCard 
          to="/resume" 
          title="My Resume" 
          subtitle="Perfect your profile" 
          icon="📝" 
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
        />
        <DashboardCard 
          to="/applications" 
          title="Applications" 
          subtitle="Track your progress" 
          icon="📈" 
          gradient="bg-gradient-to-br from-orange-500 to-pink-600"
        />
      </div>
    </div>
  );
}

// --- RECRUITER VIEW ---
function RecruiterDashboardHome({ user }) {
  const dispatch = useDispatch();
  const { jobs, loading: jobsLoading } = useSelector((state) => state.jobs);
  const { applications, loading: appsLoading } = useSelector((state) => state.applications);

  useEffect(() => {
    if (user?.role === 'recruiter') {
      dispatch(fetchJobs({ recruiterId: user._id }));
      dispatch(fetchApplications());
    }
  }, [dispatch, user]);

  // Calculate stats
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(job => job.status === 'open').length;
  const totalApplicants = applications.length;

  // Bar chart data - applicants per job
  const barData = jobs.map(job => ({
    job: job.title.length > 20 ? job.title.substring(0, 20) + '...' : job.title,
    applicants: applications.filter(app => app.jobId === job._id).length
  }));

  // Pie chart data - application status
  const pieData = [
    { name: 'Applied', value: applications.filter(app => app.status === 'applied').length, color: '#6366f1' },
    { name: 'Shortlisted', value: applications.filter(app => app.status === 'shortlisted').length, color: '#22c55e' },
    { name: 'Rejected', value: applications.filter(app => app.status === 'rejected').length, color: '#ef4444' },
    { name: 'Interviewed', value: applications.filter(app => app.status === 'interviewed').length, color: '#a855f7' },
    { name: 'Hired', value: applications.filter(app => app.status === 'hired').length, color: '#f59e0b' },
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Recruiter Hub 🏢</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Manage your talent pipeline and job posts.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <span className="text-2xl">💼</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Jobs Posted</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalJobs}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Applicants</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalApplicants}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <span className="text-2xl">📈</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeJobs}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Applicants per Job</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <XAxis dataKey="job" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="applicants" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No jobs posted yet</p>
          )}
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Application Status Overview</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No applications yet</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <DashboardCard 
          to="/post-job" 
          title="Post a Job" 
          subtitle="Hire your next star" 
          icon="✨" 
          gradient="bg-gradient-to-br from-blue-600 to-cyan-500"
        />
        <DashboardCard 
          to="/my-jobs" 
          title="My Jobs" 
          subtitle="Manage listings" 
          icon="📂" 
          gradient="bg-gradient-to-br from-indigo-600 to-blue-700"
        />
        <DashboardCard 
          to="/company-profile" 
          title="Company Profile" 
          subtitle="Update company info" 
          icon="🏢" 
          gradient="bg-gradient-to-br from-violet-600 to-purple-600"
        />
      </div>
    </div>
  );
}

// --- ADMIN VIEW ---
function AdminDashboardHome({ user }) {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white font-serif">System Admin ⚙️</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Total control over the platform ecosystem.</p>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard to="/admin" title="Analytics" subtitle="Deep insights" icon="📊" gradient="bg-gradient-to-br from-blue-600 to-indigo-600" />
        <DashboardCard to="/admin/users" title="User Control" subtitle="Manage members" icon="🛡️" gradient="bg-gradient-to-br from-emerald-600 to-teal-600" />
        <DashboardCard to="/admin/jobs" title="Job Audit" subtitle="System jobs" icon="🔍" gradient="bg-gradient-to-br from-amber-600 to-orange-600" />
        <DashboardCard to="/admin/interview-questions" title="Interview Q&A" subtitle="Manage questions" icon="🎯" gradient="bg-gradient-to-br from-violet-600 to-purple-600" />
        <DashboardCard to="/admin/applications" title="Reports" subtitle="Global logs" icon="📜" gradient="bg-gradient-to-br from-rose-600 to-pink-600" />
      </div>
    </div>
  );
}