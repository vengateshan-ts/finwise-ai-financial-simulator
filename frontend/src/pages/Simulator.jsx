import { useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { Compass, TrendingUp, CreditCard, PiggyBank } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const API = 'http://localhost:8000';

function EMISimulator({ userId }) {
  const [goalAmount, setGoalAmount] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async (e) => {
    e.preventDefault();
    const amount = Number(goalAmount);
    if (!amount || amount <= 0) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/run_financial_simulation`, { user_id: userId, goal_amount: amount });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert('Error running simulation. Is the backend running?');
    } finally { setLoading(false); }
  };

  const getBarData = (option) => ({
    labels: option.chart_labels,
    datasets: [{
      label: option.title === 'Save Monthly' ? 'Cumulative Savings (₹)' : 'Remaining Debt (₹)',
      data: option.chart_data,
      backgroundColor: option.title === 'Save Monthly' ? 'rgba(20,184,166,0.55)' : 'rgba(244,63,94,0.55)',
      borderColor: option.title === 'Save Monthly' ? '#14b8a6' : '#f43f5e',
      borderWidth: 1.5,
      borderRadius: 4,
    }],
  });
  const barOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', maxTicksLimit: 8 } },
      y: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', callback: v => `₹${(v/1000).toFixed(0)}k` } },
    },
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-primary">
        <form onSubmit={runSimulation} className="flex flex-col md:flex-row items-end gap-4">
          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              What is the cost of your purchase? (e.g., Laptop ₹60,000)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₹</span>
              <input
                type="number" value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                placeholder="60000" className="input-field pl-8 h-12 text-lg" min="100" required
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary h-12 px-10 text-sm font-bold whitespace-nowrap">
            {loading ? 'Simulating…' : '▶ Run Simulation'}
          </button>
        </form>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Option A */}
          <div className="card border border-teal-500/30 space-y-4">
            <div>
              <span className="badge bg-teal-500/15 text-teal-400 border border-teal-500/20">Option A</span>
              <h3 className="text-2xl font-black mt-2 text-white flex items-center gap-2">
                <PiggyBank size={22} className="text-teal-400" /> {result.option_a.title}
              </h3>
              <p className="text-gray-300 mt-1">{result.option_a.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface/60 p-3 rounded-xl border border-gray-700/50">
                <p className="text-xs text-gray-500">Time Required</p>
                <p className="text-lg font-black text-white">{result.option_a.time_required_months} <span className="text-sm font-normal text-gray-400">months</span></p>
              </div>
              <div className="bg-surface/60 p-3 rounded-xl border border-gray-700/50">
                <p className="text-xs text-gray-500">Interest Paid</p>
                <p className="text-lg font-black text-green-400">₹0</p>
              </div>
            </div>
            <div className="bg-teal-900/20 p-3 rounded-xl border border-teal-500/20">
              <p className="text-sm text-teal-300">{result.option_a.impact}</p>
            </div>
            <div className="h-44"><Bar data={getBarData(result.option_a)} options={barOptions} /></div>
          </div>

          {/* Option B */}
          <div className="card border border-rose-500/30 space-y-4">
            <div>
              <span className="badge bg-rose-500/15 text-rose-400 border border-rose-500/20">Option B</span>
              <h3 className="text-2xl font-black mt-2 text-white flex items-center gap-2">
                <CreditCard size={22} className="text-rose-400" /> {result.option_b.title}
              </h3>
              <p className="text-gray-300 mt-1">{result.option_b.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface/60 p-3 rounded-xl border border-gray-700/50">
                <p className="text-xs text-gray-500">Time Required</p>
                <p className="text-lg font-black text-white">{result.option_b.time_required_months} <span className="text-sm font-normal text-gray-400">months</span></p>
              </div>
              <div className="bg-surface/60 p-3 rounded-xl border border-gray-700/50">
                <p className="text-xs text-gray-500">Extra Interest Cost</p>
                <p className="text-lg font-black text-rose-400">₹{Number(result.option_b.interest_paid).toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-rose-900/20 p-3 rounded-xl border border-rose-500/20">
              <p className="text-sm text-rose-300">{result.option_b.impact}</p>
            </div>
            <div className="h-44"><Bar data={getBarData(result.option_b)} options={barOptions} /></div>
          </div>
        </div>
      )}
    </div>
  );
}

function SIPCalculator() {
  const [form, setForm] = useState({ monthly_amount: 1000, annual_return_rate: 12, duration_months: 60 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/simulate_sip`, {
        monthly_amount: Number(form.monthly_amount),
        annual_return_rate: Number(form.annual_return_rate),
        duration_months: Number(form.duration_months),
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert('SIP calculation failed. Is the backend running?');
    } finally { setLoading(false); }
  };

  const chartData = result ? {
    labels: result.chart_labels,
    datasets: [
      {
        label: 'Total Invested (₹)',
        data: result.invested_series,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.08)',
        fill: true, tension: 0.4, pointRadius: 0,
      },
      {
        label: 'Portfolio Value (₹)',
        data: result.value_series,
        borderColor: '#14b8a6',
        backgroundColor: 'rgba(20,184,166,0.08)',
        fill: true, tension: 0.4, pointRadius: 0,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top', labels: { color: '#9ca3af', boxWidth: 12, padding: 20 } } },
    scales: {
      x: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', maxTicksLimit: 10 } },
      y: { grid: { color: '#1f2937' }, ticks: { color: '#6b7280', callback: v => `₹${(v/1000).toFixed(0)}k` } },
    },
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-accent">
        <h3 className="font-bold text-lg mb-5 text-accent">Configure Your SIP</h3>
        <form onSubmit={calculate} className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">Monthly Investment (₹)</label>
            <input type="number" value={form.monthly_amount}
              onChange={e => setForm({...form, monthly_amount: e.target.value})}
              className="input-field" min="100" placeholder="1000" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Expected Annual Return: <span className="text-accent">{form.annual_return_rate}%</span>
            </label>
            <input type="range" min="4" max="24" step="0.5" value={form.annual_return_rate}
              onChange={e => setForm({...form, annual_return_rate: e.target.value})}
              className="w-full accent-accent mt-2" />
            <div className="flex justify-between text-xs text-gray-600 mt-1"><span>4%</span><span>24%</span></div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Duration: <span className="text-accent">{form.duration_months} months</span>
            </label>
            <input type="range" min="12" max="360" step="12" value={form.duration_months}
              onChange={e => setForm({...form, duration_months: e.target.value})}
              className="w-full accent-accent mt-2" />
            <div className="flex justify-between text-xs text-gray-600 mt-1"><span>1 yr</span><span>30 yrs</span></div>
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading} className="btn-primary h-11 px-10 text-sm font-bold">
              {loading ? 'Calculating…' : '▶ Calculate SIP Returns'}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center border-t-4 border-t-indigo-400">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Total Invested</p>
              <p className="text-2xl font-black text-indigo-400 mt-1">₹{result.total_invested.toLocaleString()}</p>
            </div>
            <div className="card text-center border-t-4 border-t-primary">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Maturity Value</p>
              <p className="text-2xl font-black text-primary mt-1">₹{result.maturity_value.toLocaleString()}</p>
            </div>
            <div className="card text-center border-t-4 border-t-green-400">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Returns Earned</p>
              <p className="text-2xl font-black text-green-400 mt-1">₹{result.returns_earned.toLocaleString()}</p>
            </div>
          </div>
          <div className="card">
            <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Growth Projection</h4>
            <div className="h-60"><Line data={chartData} options={chartOptions} /></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Simulator({ userId }) {
  const [tab, setTab] = useState('emi');

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up space-y-6">
      <header>
        <h2 className="text-3xl font-black flex items-center gap-3">
          <Compass className="text-primary" /> Financial Simulator
        </h2>
        <p className="text-gray-400 mt-1 text-sm">Test financial decisions before you make them.</p>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 bg-surface rounded-xl p-1 w-fit border border-gray-700/50">
        <button
          onClick={() => setTab('emi')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
            tab === 'emi' ? 'bg-primary text-slate-900 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <CreditCard size={15} /> EMI vs Save
        </button>
        <button
          onClick={() => setTab('sip')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
            tab === 'sip' ? 'bg-accent text-slate-900 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp size={15} /> SIP Calculator
        </button>
      </div>

      {tab === 'emi' ? <EMISimulator userId={userId} /> : <SIPCalculator />}
    </div>
  );
}
