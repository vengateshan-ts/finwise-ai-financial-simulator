import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Zap } from 'lucide-react';

const API = 'http://localhost:8000';

const QUICK_PROMPTS = [
  "How should I budget my salary?",
  "Explain SIP investing for beginners",
  "I want to build an emergency fund",
  "How to save tax under 80C?",
];

// Renders message text with simple markdown: **bold**, • bullet, newlines
function MessageText({ text }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        // bold
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i} className={line.startsWith('•') ? 'flex gap-2' : ''}>
            {parts.map((part, j) =>
              j % 2 === 1 ? <strong key={j} className="font-bold text-white">{part}</strong> : part
            )}
          </p>
        );
      })}
    </div>
  );
}

export default function AIChat({ userId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${API}/get_chat_history/${userId}`);
        if (res.data.history && res.data.history.length > 0) {
          setMessages(res.data.history);
        } else {
          setMessages([{
            role: 'assistant',
            text: "Hi! I'm **Finny** 👋, your personal AI financial advisor.\n\nI'm here to help you budget smarter, invest wiser, and build lasting wealth. What's on your mind today?",
          }]);
        }
      } catch (err) { console.error(err); }
    };
    fetchHistory();
  }, [userId]);

  const sendMessage = async (text) => {
    const msgText = text || input;
    if (!msgText.trim()) return;
    const userMessage = { role: 'user', text: msgText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post(`${API}/chat_with_finny`, { user_id: userId, message: msgText });
      setMessages(prev => [...prev, { role: 'assistant', text: res.data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Sorry, I can't reach the backend right now. Make sure it's running on port 8000!"
      }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-6rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center shadow-lg shadow-accent/20">
            <Bot size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black">Ask Finny</h2>
            <div className="flex items-center gap-1.5 text-xs text-green-400">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              AI Financial Advisor • Online
            </div>
          </div>
        </div>
      </header>

      {/* Quick Prompts */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_PROMPTS.map((prompt) => (
            <button key={prompt} onClick={() => sendMessage(prompt)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-gray-700 hover:border-accent/50 hover:text-accent text-gray-400 text-xs rounded-full transition-all">
              <Zap size={11} /> {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat Window */}
      <div className="flex-1 bg-surface border border-gray-800/60 rounded-2xl overflow-hidden flex flex-col shadow-2xl min-h-0">
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
              <div className={`flex max-w-[82%] items-end gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${
                  msg.role === 'user' ? 'bg-primary' : 'bg-gradient-to-br from-accent to-purple-500'
                }`}>
                  {msg.role === 'user' ? <User size={15} className="text-white" /> : <Bot size={15} className="text-white" />}
                </div>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'bg-secondary text-gray-200 rounded-bl-sm border border-gray-700/50'
                }`}>
                  <MessageText text={msg.text} />
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex items-end gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center">
                  <Bot size={15} className="text-white" />
                </div>
                <div className="px-5 py-4 bg-secondary border border-gray-700/50 rounded-2xl rounded-bl-sm flex gap-1.5">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input box */}
        <div className="p-4 border-t border-gray-800/60 bg-secondary/40">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex items-center gap-3">
            <input
              type="text" value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about budgeting, SIPs, tax savings, or your goals…"
              className="flex-1 bg-surface border border-gray-700 rounded-xl pl-5 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center text-slate-900 hover:opacity-90 disabled:opacity-40 transition-all shadow-lg shadow-accent/20 shrink-0"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
