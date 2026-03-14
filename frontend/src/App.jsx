import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Simulator from './pages/Simulator';
import AIChat from './pages/AIChat';
import ProfileSetup from './pages/ProfileSetup';
import Learning from './pages/Learning';
import GoalPlanner from './pages/GoalPlanner';

function App() {
  const [userId, setUserId] = useState(localStorage.getItem('finwise_user_id'));

  const handleLogin = (id) => {
    localStorage.setItem('finwise_user_id', id);
    setUserId(id);
  };

  const handleLogout = () => {
    localStorage.removeItem('finwise_user_id');
    setUserId(null);
  };

  if (!userId) {
    return <ProfileSetup onComplete={handleLogin} />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar onLogout={handleLogout} />
        <main className="flex-1 overflow-y-auto p-8 border-l border-gray-800/60">
          <Routes>
            <Route path="/"          element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard userId={userId} />} />
            <Route path="/simulator" element={<Simulator userId={userId} />} />
            <Route path="/chat"      element={<AIChat userId={userId} />} />
            <Route path="/learning"  element={<Learning />} />
            <Route path="/goals"     element={<GoalPlanner userId={userId} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
