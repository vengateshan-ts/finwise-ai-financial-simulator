import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, PointElement, LineElement, Title, Filler
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { DollarSign, TrendingUp, AlertCircle, Target, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, Filler);

const API = 'http://localhost:8000';

function ScoreRing({ score }) {
  const circumference = 2 * Math.PI * 80;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#14b8a6' : score >= 40 ? '#eab308' : '#ef4444';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Work';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 192 192">
          <circle cx="96" cy="96" r="80" fill="none" stroke="#1f2937" strokeWidth="14" />
          <circle
            cx="96" cy="96" r="80" fill="none"
            stroke={color} strokeWidth="14"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.5s ease-out, stroke 0.5s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-black" style={{ color }}>{score}</span>
          <span className="text-xs text-gray-400 font-medium mt-1">/ 100</span>
        </div>
      </div>
      <span className="mt-3 font-semibold text-sm px-4 py-1 rounded-full border"
        style={{ color, borderColor: color, background: `${color}15` }}>
        {label}
      </span>
    </div>
  );
}

export default function Dashboard({ userId }) {
  const [profile, setProfile] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, scoreRes, goalsRes] = await Promise.all([
          axios.get(`${API}/get_user_profile/${userId}`),
          axios.get(`${API}/get_financial_score/${userId}`),
          axios.get(`${API}/get_goals/${userId}`),
        ]);
        setProfile(profileRes.data);
        setScoreData(scoreRes.data);
        setGoals(goalsRes.data.goals || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 animate-pulse">Loading your dashboard…</p>
      </div>
    </div>
  );
  if (!profile) return <div className="text-red-400 p-8">Could not load profile. Ensure the backend is running.</div>;

  const savingsAmount = profile.monthly_income - profile.monthly_expenses;

  const doughnutData = {
    labels: ['Expenses', 'Savings'],
    datasets: [{
      data: [
        Math.max(0, profile.monthly_expenses),
        Math.max(0, savingsAmount),
      ],
      backgroundColor: ['#f43f5e', '#14b8a6'],
      borderColor: ['#1e293b'],
      borderWidth: 3,
    }],
  };

  // 12-month savings projection
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() + i);
    return d.toLocaleString('default', { month: 'short' });
  });
  const savingsProjection = months.map((_, i) => Math.round(profile.current_savings + savingsAmount * (i + 1)));

  const lineData = {
    labels: months,
    datasets: [{
      label: 'Projected Savings (₹)',
      data: savingsProjection,
      borderColor: '#14b8a6',
      backgroundColor: 'rgba(20,184,166,0.08)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#14b8a6',
    }],
  };
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280' } },
      y: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', callback: v => `₹${(v/1000).toFixed(0)}k` } },
    },
  };

  const doughnutOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1', padding: 16, boxWidth: 12 } } },
    cutout: '72%',
  };

  const statCards = [
    { label: 'Monthly Income', value: `₹${profile.monthly_income.toLocaleString()}`, icon: DollarSign,  color: 'accent',   border: 'border-t-accent' },
    { label: 'Total Savings',  value: `₹${profile.current_savings.toLocaleString()}`, icon: TrendingUp,  color: 'primary', border: 'border-t-primary' },
    { label: 'Monthly Expenses', value: `₹${profile.monthly_expenses.toLocaleString()}`, icon: AlertCircle, color: 'rose-500', border: 'border-t-rose-500' },
    { label: 'Active Goals',   value: goals.length,                                    icon: Target,      color: 'indigo-400', border: 'border-t-indigo-400' },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up max-w-7xl mx-auto">
      {/* Header */}
      <header>
        <h2 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Welcome back, {profile.name}! 👋
        </h2>
        <p className="text-gray-400 mt-1 text-sm">Here's a snapshot of your financial health.</p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, border }, i) => (
          <div key={label} className={`card border-t-4 ${border} hover:-translate-y-1 transition-transform duration-200 animate-fade-in-up`}
            style={{ animationDelay: `${i * 80}ms` }}>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-black mt-1 text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score */}
        <div className="card flex flex-col items-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 w-full mb-6">Financial Health Score</h3>
          <ScoreRing score={scoreData?.score ?? 0} />
        </div>

        {/* Doughnut */}
        <div className="card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">Income Breakdown</h3>
          <div className="h-52 flex justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* AI Insights */}
        <div className="card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
            <Sparkles size={14} className="text-purple-400" /> AI Insights
          </h3>
          <ul className="space-y-3">
            {(scoreData?.suggestions?.length > 0)
              ? scoreData.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-300 bg-white/3 p-3 rounded-xl border border-gray-700/50">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                    {s}
                  </li>
                ))
              : <li className="text-sm text-gray-500 italic">You're doing great – no major issues detected!</li>
            }
          </ul>
        </div>
      </div>

      {/* Savings Projection */}
      <div className="card">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-4">12-Month Savings Projection</h3>
        <div className="h-52">
          <Line data={lineData} options={lineOptions} />
        </div>
      </div>

      {/* Goals Summary */}
      {goals.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Target size={14} className="text-indigo-400" /> Goal Progress
            </h3>
            <Link to="/goals" className="text-xs text-primary hover:text-teal-300 flex items-center gap-1 transition-colors">
              Manage Goals <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-4">
            {goals.slice(0, 3).map((goal) => {
              const pct = Math.min(100, Math.round((profile.current_savings / goal.goal_amount) * 100));
              return (
                <div key={goal.id}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-gray-200">{goal.goal_name}</span>
                    <span className="text-gray-400">₹{goal.monthly_required.toLocaleString('en-IN', { maximumFractionDigits: 0 })}/mo needed</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>₹{profile.current_savings.toLocaleString()} saved</span>
                    <span>{pct}% of ₹{goal.goal_amount.toLocaleString()} goal</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {goals.length === 0 && (
        <div className="card border-dashed border-indigo-500/30 flex flex-col items-center py-10 text-center">
          <Target size={40} className="text-indigo-400/40 mb-3" />
          <p className="text-gray-400 font-medium">No goals set yet</p>
          <p className="text-gray-600 text-sm mb-4">Set financial goals to track your progress here.</p>
          <Link to="/goals" className="btn-primary text-sm px-6 py-2">
            Create Your First Goal
          </Link>
        </div>
      )}
    </div>
  );
}
