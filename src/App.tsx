import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useBrain } from './hooks/useBrain';


import MainLayout from './components/layout/MainLayout';
import SplashScreen from './pages/SplashScreen';


import Dashboard from './pages/Dashboard';
import TodayPlan from './pages/TodayPlan';
import AllTasks from './pages/AllTasks';
import EisenhowerMatrix from './pages/EisenhowerMatrix';
import AIAssistant from './pages/AIAssistant';

function App() {
  const { loadTasks } = useBrain();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<SplashScreen />} />

        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/today" element={<TodayPlan />} />

          <Route path="/tasks" element={<AllTasks />} />

          <Route path="/matrix" element={<EisenhowerMatrix />} />

          <Route path="/assistant" element={<AIAssistant />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;