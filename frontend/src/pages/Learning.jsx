import { useState } from 'react';
import { BookOpen, CheckCircle, PlayCircle, ChevronRight, Star } from 'lucide-react';

const modules = [
  {
    id: 1,
    title: "Budgeting Basics 101",
    emoji: "💰",
    category: "Budgeting",
    duration: "5 mins",
    content: `The 50/30/20 rule is a simple, powerful budgeting framework that divides your take-home income into three buckets:

• 50% for Needs — rent, groceries, electricity, transport, EMIs
• 30% for Wants — dining out, streaming, gadgets, shopping
• 20% for Savings & Investments — emergency fund, SIPs, PPF

Why it works: It removes decision fatigue by giving your money a job the moment it arrives. For example, if you earn ₹30,000, plan to save ₹6,000 automatically on payday, spend ₹15,000 on needs, and keep ₹9,000 for discretionary spending.

Pro tip: Automate your savings on the 1st of each month so you "pay yourself first" before lifestyle inflation kicks in.`,
    quiz: [
      { q: "In the 50/30/20 rule, what percentage should go to savings?", options: ["10%", "20%", "30%", "50%"], answer: 1 },
      { q: "Which is an example of a 'Need' in the 50/30/20 rule?", options: ["Netflix", "Dining out", "Rent", "New shoes"], answer: 2 },
      { q: "What does 'Pay yourself first' mean?", options: ["Buy what you want first", "Save before spending", "Earn more each month", "Avoid all debts"], answer: 1 },
    ],
  },
  {
    id: 2,
    title: "Understanding SIPs",
    emoji: "📈",
    category: "Investing",
    duration: "8 mins",
    content: `A Systematic Investment Plan (SIP) lets you invest a fixed amount in a mutual fund every month automatically — like an EMI for your wealth.

Key benefits:
• Rupee Cost Averaging — you buy more units when markets are low, fewer when high, averaging out your cost
• Compound Growth — your returns generate their own returns over time
• Discipline — removes the temptation to time the market

Example: ₹2,000/month at 12% annual return for 20 years → ₹19.8 Lakhs from just ₹4.8 Lakhs invested!

Where to start:
1. Choose an index fund (e.g., Nifty 50 Index Fund)
2. Pick a trusted AMC (Mirae, UTI, HDFC, Nippon)
3. Start via Groww, Zerodha Coin, or Paytm Money
4. Set up auto-debit on your bank account

Rule of thumb: Invest at least 10–15% of your income in SIPs from your very first salary.`,
    quiz: [
      { q: "What does SIP stand for?", options: ["Simple Interest Plan", "Systematic Investment Plan", "Savings Index Plan", "Stock Income Portfolio"], answer: 1 },
      { q: "What is Rupee Cost Averaging?", options: ["Buying at highest price", "Averaging cost over time by investing regularly", "Paying EMIs every month", "Keeping money in savings accounts"], answer: 1 },
      { q: "Which platform is used to start a SIP in India?", options: ["Zerodha Coin", "WhatsApp Pay", "Google Pay only", "ATM"], answer: 0 },
    ],
  },
  {
    id: 3,
    title: "Tax Basics for Young Earners",
    emoji: "🧾",
    category: "Tax",
    duration: "10 mins",
    content: `Understanding income tax helps you legally save money and invest smarter.

Indian Tax Slabs (Old Regime, FY 2024-25):
• Up to ₹2.5L: No tax
• ₹2.5L–5L: 5%
• ₹5L–10L: 20%
• Above ₹10L: 30%

Key deductions under the Old Regime:
• Section 80C (up to ₹1.5L) — ELSS funds, PPF, NSC, EPF, LIC premium, home loan principal
• Section 80D — Health insurance premiums (up to ₹25,000)
• Standard Deduction — ₹50,000 for all salaried employees

New vs Old Regime:
The New Regime offers lower tax rates but removes most deductions. It's best if you don't have many investments. The Old Regime is better if you maximise 80C and 80D.

Quick win: Invest ₹1.5L in ELSS per year (80C) — you get market returns AND save up to ₹46,800 in taxes!`,
    quiz: [
      { q: "What is the maximum deduction under Section 80C?", options: ["₹50,000", "₹1,00,000", "₹1,50,000", "₹2,00,000"], answer: 2 },
      { q: "What is the standard deduction for salaried employees?", options: ["₹25,000", "₹40,000", "₹50,000", "₹1,00,000"], answer: 2 },
      { q: "ELSS qualifies for deduction under which section?", options: ["80D", "80C", "87A", "10(14)"], answer: 1 },
    ],
  },
  {
    id: 4,
    title: "The Emergency Fund",
    emoji: "🛡️",
    category: "Savings",
    duration: "4 mins",
    content: `An emergency fund is your financial safety net — money set aside for unexpected shocks like job loss, medical emergencies, or urgent repairs.

How much do you need?
Target: 3 to 6 months of your total mandatory expenses (rent + bills + food + EMIs).
Example: If your expenses are ₹20,000/month, aim for ₹60,000–₹1,20,000 in your emergency fund.

Where to keep it?
• High-yield savings account (SB account with 6–7% p.a.)
• Liquid mutual funds (e.g., Parag Parikh Liquid Fund) — better returns, withdrawable in 1 day
• Avoid locking it in FDs with penalties or equity funds

How to build it:
1. Start with ₹1,000–₹5,000/month dedicated to just this
2. Keep it separate from your regular account so you don't accidentally spend it
3. Once built, don't touch it unless it's a real emergency

Without an emergency fund, a single bad event can derail months of financial progress. Build it before you invest!`,
    quiz: [
      { q: "How many months of expenses should your emergency fund cover?", options: ["1 month", "3-6 months", "12 months", "2 months"], answer: 1 },
      { q: "Which is the best place to keep an emergency fund?", options: ["Stock market", "Fixed Deposit locked for 5 years", "Liquid mutual fund or high-yield savings", "Physical cash at home"], answer: 2 },
      { q: "When should you start building your emergency fund?", options: ["After buying a house", "Before investing elsewhere", "When you get a promotion", "At age 40"], answer: 1 },
    ],
  },
];

export default function Learning() {
  const [activeId, setActiveId] = useState(1);
  const [completed, setCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fw_completed') || '[]'); } catch { return []; }
  });
  const [quizState, setQuizState] = useState({}); // { moduleId: { answers: [], submitted: bool } }

  const activeModule = modules.find(m => m.id === activeId);
  const quiz = quizState[activeId] || { answers: Array(activeModule.quiz.length).fill(null), submitted: false };

  const setQuiz = (val) => setQuizState(prev => ({ ...prev, [activeId]: val }));

  const handleAnswer = (qi, ai) => {
    if (quiz.submitted) return;
    const answers = [...quiz.answers];
    answers[qi] = ai;
    setQuiz({ ...quiz, answers });
  };

  const submitQuiz = () => {
    const score = quiz.answers.filter((a, i) => a === activeModule.quiz[i].answer).length;
    setQuiz({ ...quiz, submitted: true, score });
    if (score === activeModule.quiz.length && !completed.includes(activeId)) {
      const next = [...completed, activeId];
      setCompleted(next);
      localStorage.setItem('fw_completed', JSON.stringify(next));
    }
  };

  const retryQuiz = () => setQuiz({ answers: Array(activeModule.quiz.length).fill(null), submitted: false });

  const isComplete = completed.includes(activeId);
  const allComplete = modules.every(m => completed.includes(m.id));

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      <header className="mb-8">
        <h2 className="text-3xl font-black flex items-center gap-3">
          <BookOpen className="text-primary" /> Learning Modules
        </h2>
        <p className="text-gray-400 mt-1 text-sm">
          Master financial concepts through interactive lessons and quizzes.
          <span className="ml-3 text-primary font-semibold">{completed.length}/{modules.length} completed</span>
        </p>
        {/* Overall progress */}
        <div className="progress-bar-bg mt-3 max-w-xs">
          <div className="progress-bar-fill bg-gradient-to-r from-primary to-accent" style={{ width: `${(completed.length / modules.length) * 100}%` }} />
        </div>
      </header>

      {allComplete && (
        <div className="card mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30 flex items-center gap-4">
          <Star size={28} className="text-yellow-400 shrink-0" />
          <div>
            <p className="font-bold text-white">🎉 Congratulations! You've completed all learning modules!</p>
            <p className="text-sm text-gray-400">Your knowledge score will reflect in your Financial Health Score.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Module List */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1 mb-3">Course Contents</h3>
          {modules.map((mod) => (
            <button
              key={mod.id}
              onClick={() => setActiveId(mod.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                activeId === mod.id
                  ? 'border-primary/40 bg-primary/10 shadow-lg shadow-primary/5'
                  : 'border-gray-700/50 bg-surface/50 hover:border-gray-600 hover:bg-surface'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{mod.emoji}</span>
                  <div>
                    <p className={`text-sm font-semibold leading-snug ${activeId === mod.id ? 'text-white' : 'text-gray-300'}`}>
                      {mod.title}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <PlayCircle size={10} /> {mod.duration} · {mod.category}
                    </p>
                  </div>
                </div>
                {completed.includes(mod.id)
                  ? <CheckCircle size={16} className="text-primary shrink-0 mt-0.5" />
                  : <ChevronRight size={14} className="text-gray-600 shrink-0 mt-0.5" />
                }
              </div>
            </button>
          ))}
        </div>

        {/* Content + Quiz */}
        <div className="lg:col-span-2 space-y-5">
          {/* Module Content */}
          <div className="card relative overflow-hidden min-h-[300px]">
            <div className="absolute top-4 right-4 text-6xl opacity-5 pointer-events-none select-none">{activeModule.emoji}</div>
            <div className="flex items-center gap-2 mb-4">
              <span className="badge bg-primary/15 text-primary border border-primary/20 text-xs">
                Module {activeModule.id}
              </span>
              {isComplete && (
                <span className="badge bg-green-500/15 text-green-400 border border-green-500/20 text-xs flex items-center gap-1">
                  <CheckCircle size={10} /> Completed
                </span>
              )}
            </div>
            <h2 className="text-2xl font-black mb-1">{activeModule.emoji} {activeModule.title}</h2>
            <p className="text-xs text-gray-500 mb-5 flex items-center gap-1"><PlayCircle size={12} /> {activeModule.duration}</p>
            <div className="text-gray-200 leading-relaxed text-sm whitespace-pre-line">{activeModule.content}</div>
          </div>

          {/* Quiz */}
          <div className="card border-t-4 border-t-accent">
            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              🎯 Quick Quiz
              {quiz.submitted && (
                <span className={`text-sm font-bold ml-2 ${quiz.score === activeModule.quiz.length ? 'text-green-400' : 'text-yellow-400'}`}>
                  {quiz.score}/{activeModule.quiz.length} correct
                </span>
              )}
            </h3>
            <p className="text-sm text-gray-500 mb-5">Test your understanding before moving on.</p>
            <div className="space-y-6">
              {activeModule.quiz.map((q, qi) => (
                <div key={qi}>
                  <p className="text-sm font-semibold text-gray-200 mb-3">{qi + 1}. {q.q}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, ai) => {
                      const selected = quiz.answers[qi] === ai;
                      const correct = ai === q.answer;
                      let cls = 'border border-gray-700 bg-secondary/60 text-gray-300 hover:border-gray-500';
                      if (quiz.submitted) {
                        if (correct) cls = 'border-green-500 bg-green-500/15 text-green-300 font-semibold';
                        else if (selected && !correct) cls = 'border-red-500 bg-red-500/15 text-red-300';
                        else cls = 'border-gray-700 bg-secondary/40 text-gray-500';
                      } else if (selected) {
                        cls = 'border-accent bg-accent/15 text-accent font-semibold';
                      }
                      return (
                        <button key={ai} onClick={() => handleAnswer(qi, ai)}
                          className={`text-left px-4 py-2.5 rounded-xl text-sm transition-all ${cls} ${quiz.submitted ? 'cursor-default' : 'cursor-pointer'}`}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              {!quiz.submitted ? (
                <button
                  onClick={submitQuiz}
                  disabled={quiz.answers.some(a => a === null)}
                  className="btn-primary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Submit Answers
                </button>
              ) : (
                <>
                  <button onClick={retryQuiz} className="btn-secondary text-sm">Retry Quiz</button>
                  {quiz.score === activeModule.quiz.length && !isComplete && (
                    <div className="flex items-center gap-2 text-green-400 text-sm font-bold">
                      <CheckCircle size={16} /> Module marked as complete!
                    </div>
                  )}
                  {isComplete && (
                    <div className="flex items-center gap-2 text-primary text-sm font-bold">
                      <CheckCircle size={16} /> ₹ Module Completed!
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
