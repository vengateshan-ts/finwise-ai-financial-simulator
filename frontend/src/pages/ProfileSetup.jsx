import { useState } from 'react';
import axios from 'axios';
import { ArrowRight, Wallet, PiggyBank, UserPlus, TrendingUp, Shield, Target, Sparkles } from 'lucide-react';

const API = 'http://localhost:8000';

const features = [
  { icon: TrendingUp, title: 'AI Financial Mentor', desc: 'Chat with Finny for personalized money advice.' },
  { icon: Shield,    title: 'Health Score Engine',  desc: 'Know exactly how financially fit you are.' },
  { icon: Sparkles, title: 'Life Simulator',        desc: 'Test EMI vs saving before making big decisions.' },
  { icon: Target,   title: 'Goal Planner',          desc: 'Set goals and get a month-by-month savings plan.' },
];

export default function ProfileSetup({ onComplete }) {
  const [formData, setFormData] = useState({
    name: '', age: '', monthly_income: '', monthly_expenses: '', current_savings: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const income = Number(formData.monthly_income);
    const expenses = Number(formData.monthly_expenses);
    if (expenses >= income) {
      setError('Monthly expenses should be less than your income.');
      return;
    }
    setLoading(true);
    const userId = `user_${Date.now()}`;
    const payload = {
      user_id: userId,
      name: formData.name,
      age: Number(formData.age),
      monthly_income: income,
      monthly_expenses: expenses,
      current_savings: Number(formData.current_savings),
    };
    try {
      await axios.post(`${API}/create_user_profile`, payload);
      onComplete(userId);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend. Make sure it\'s running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel – Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-slate-900 via-teal-950/30 to-slate-900 border-r border-gray-800/60 relative overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
            <TrendingUp size={20} className="text-slate-900" />
          </div>
          <div>
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">FinWise</h1>
            <p className="text-xs text-gray-500">AI Financial Life Simulator</p>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <h2 className="text-4xl font-black text-white leading-tight mb-4">
            Your AI-Powered<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Financial Coach</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10 leading-relaxed">
            Built for young Indians stepping into financial independence. Learn, simulate, and grow — all in one place.
          </p>
          <div className="space-y-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0 border border-primary/20">
                  <Icon size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{title}</p>
                  <p className="text-gray-500 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-700 text-xs relative z-10">FinWise • Hackathon Prototype 2026</p>
      </div>

      {/* Right Panel – Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 animate-fade-in">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <TrendingUp size={18} className="text-slate-900" />
            </div>
            <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">FinWise</span>
          </div>

          <h2 className="text-3xl font-black text-white mb-1">Create Your Profile</h2>
          <p className="text-gray-400 text-sm mb-8">Enter your financial details to get started.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <UserPlus size={12} /> Full Name
                </label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange}
                  className="input-field" placeholder="Rahul Sharma" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Age</label>
                <input required type="number" name="age" value={formData.age} onChange={handleChange}
                  className="input-field" placeholder="22" min="15" max="60" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Wallet size={12} /> Monthly Income (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">₹</span>
                <input required type="number" name="monthly_income" value={formData.monthly_income} onChange={handleChange}
                  className="input-field pl-8" placeholder="30,000" min="0" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-rose-400 uppercase tracking-wider mb-1.5">Monthly Expenses (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">₹</span>
                  <input required type="number" name="monthly_expenses" value={formData.monthly_expenses} onChange={handleChange}
                    className="input-field pl-8 border-rose-900/50 focus:ring-rose-500" placeholder="20,000" min="0" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <PiggyBank size={12} /> Current Savings (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">₹</span>
                  <input required type="number" name="current_savings" value={formData.current_savings} onChange={handleChange}
                    className="input-field pl-8 border-teal-900/50 focus:ring-teal-500" placeholder="50,000" min="0" />
                </div>
              </div>
            </div>

            {/* Live preview */}
            {formData.monthly_income && formData.monthly_expenses && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wider">Monthly Savings Capacity</p>
                <p className={`text-2xl font-black ${Number(formData.monthly_income) - Number(formData.monthly_expenses) >= 0 ? 'text-primary' : 'text-rose-400'}`}>
                  ₹{(Number(formData.monthly_income) - Number(formData.monthly_expenses)).toLocaleString()}
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-900/30 border border-red-500/30 text-red-300 text-sm p-3 rounded-xl">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full btn-primary h-13 py-3.5 flex items-center justify-center gap-2 text-base font-black">
              {loading ? (
                <><div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" /> Creating Profile…</>
              ) : (
                <><Sparkles size={18} /> Get Started with FinWise <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
