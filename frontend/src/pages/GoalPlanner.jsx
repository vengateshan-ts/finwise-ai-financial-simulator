import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Target, Plus, TrendingUp, Clock, Trash2, CheckCircle } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const API = 'http://localhost:8000';

export default function GoalPlanner({ userId }) {
  const [form, setForm] = useState({ goal_name: '', goal_amount: '', target_months: 12 });
  const [goals, setGoals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await axios.get(`${API}/get_goals/${userId}`);
      setGoals(res.data.goals || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchGoals(); }, [userId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.goal_name || !form.goal_amount || Number(form.goal_amount) <= 0) return;
    setLoading(true);
    try {
      // Get the plan data (month-by-month chart)
      const planRes = await axios.post(`${API}/get_goal_plan`, {
        goal_amount: Number(form.goal_amount),
        target_months: Number(form.target_months),
      });
      setPlan(planRes.data);

      // Save goal to DB
      await axios.post(`${API}/add_goal`, {
        user_id: userId,
        goal_name: form.goal_name,
        goal_amount: Number(form.goal_amount),
        target_months: Number(form.target_months),
      });

      await fetchGoals();
      setForm({ goal_name: '', goal_amount: '', target_months: 12 });
    } catch (err) {
      console.error(err);
      alert('Failed to create goal. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = plan ? {
    labels: plan.chart_labels,
    datasets: [{
      label: 'Projected Savings (₹)',
      data: plan.chart_data,
      borderColor: '#14b8a6',
      backgroundColor: 'rgba(20,184,166,0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: '#14b8a6',
    }],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', maxTicksLimit: 8 } },
      y: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', callback: v => `₹${(v/1000).toFixed(0)}k` } },
    },
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up space-y-8">
      <header>
        <h2 className="text-3xl font-black flex items-center gap-3">
          <Target className="text-primary" /> Goal Planner
        </h2>
        <p className="text-gray-400 mt-1 text-sm">Set financial goals and get an AI-powered monthly savings plan.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="card border-t-4 border-t-primary">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Plus size={18} className="text-primary" /> Create New Goal
          </h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Goal Name</label>
              <input
                type="text" name="goal_name" value={form.goal_name} onChange={handleChange}
                className="input-field" placeholder="e.g., Buy a Laptop, Emergency Fund"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Target Amount (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                <input
                  type="number" name="goal_amount" value={form.goal_amount} onChange={handleChange}
                  className="input-field pl-8" placeholder="60000" min="1" required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Target Timeline: <span className="text-primary">{form.target_months} months</span>
              </label>
              <input
                type="range" name="target_months" min="1" max="60" value={form.target_months}
                onChange={handleChange}
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>1 month</span><span>2.5 years</span><span>5 years</span>
              </div>
            </div>

            {form.goal_amount && Number(form.goal_amount) > 0 && (
              <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
                <p className="text-sm text-gray-300">Estimated monthly savings needed:</p>
                <p className="text-3xl font-black text-primary mt-1">
                  ₹{(Number(form.goal_amount) / Number(form.target_months)).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </p>
                <p className="text-xs text-gray-500 mt-1">per month for {form.target_months} months</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full h-12 text-sm font-bold">
              {loading ? 'Creating Plan…' : '✦ Generate Savings Plan'}
            </button>
          </form>
        </div>

        {/* Chart or placeholder */}
        <div className="card flex flex-col">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-accent" /> Savings Growth Chart
          </h3>
          {chartData ? (
            <>
              <div className="flex gap-4 text-sm mb-4">
                <div className="bg-surface/60 rounded-lg p-3 flex-1 text-center border border-gray-700/50">
                  <p className="text-gray-500 text-xs">Goal</p>
                  <p className="font-bold text-white">₹{Number(plan.total_goal).toLocaleString()}</p>
                </div>
                <div className="bg-surface/60 rounded-lg p-3 flex-1 text-center border border-gray-700/50">
                  <p className="text-gray-500 text-xs">Monthly</p>
                  <p className="font-bold text-primary">₹{plan.monthly_savings_required.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="bg-surface/60 rounded-lg p-3 flex-1 text-center border border-gray-700/50">
                  <p className="text-gray-500 text-xs">Duration</p>
                  <p className="font-bold text-accent">{plan.target_months} mo</p>
                </div>
              </div>
              <div className="flex-1 min-h-[200px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
              <TrendingUp size={48} className="text-gray-700 mb-4" />
              <p className="text-gray-500 font-medium">Your savings chart will appear here</p>
              <p className="text-gray-600 text-sm mt-1">Fill the form and click "Generate Savings Plan"</p>
            </div>
          )}
        </div>
      </div>

      {/* Goals List */}
      <div className="card">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Clock size={18} className="text-indigo-400" /> Your Goals
          <span className="ml-2 px-2 py-0.5 rounded-full bg-indigo-400/10 text-indigo-400 text-xs font-bold border border-indigo-400/20">
            {goals.length}
          </span>
        </h3>
        {goals.length === 0 ? (
          <div className="text-center py-10">
            <Target size={40} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500">No goals yet. Create your first goal above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((goal) => (
              <div key={goal.id} className="bg-secondary/50 border border-gray-700/50 rounded-xl p-5 hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
                    <Target size={18} className="text-primary" />
                  </div>
                  <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                    {goal.target_months} months
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm mb-1">{goal.goal_name}</h4>
                <p className="text-2xl font-black text-primary">₹{Number(goal.goal_amount).toLocaleString()}</p>
                <div className="mt-3 pt-3 border-t border-gray-700/50 flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500">Monthly needed</p>
                    <p className="text-sm font-bold text-accent">₹{Number(goal.monthly_required).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                  </div>
                  <CheckCircle size={16} className="text-gray-700" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
