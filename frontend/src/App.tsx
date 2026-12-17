import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Today } from './features/today/Today';
import { Calendar } from './features/calendar/Calendar';
import { Goals } from './features/goals/Goals';
import { GoalDetail } from './features/goals/GoalDetail';
import { GoalForm } from './features/goals/GoalForm';
import { ActivityForm } from './features/goals/ActivityForm';
import { TimerScreen } from './features/timer/TimerScreen';
import { Progress } from './features/progress/Progress';
import { Settings } from './features/settings/Settings';
import { useAppStore } from './state/useAppStore';

export default function App() {
  const ready = useAppStore((state) => state.ready);
  const init = useAppStore((state) => state.init);

  useEffect(() => {
    void init();
  }, [init]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-[17px] text-muted">
        Cargando…
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Today />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/goals/new" element={<GoalForm />} />
          <Route path="/goals/:id" element={<GoalDetail />} />
          <Route path="/goals/:id/edit" element={<GoalForm />} />
          <Route path="/goals/:goalId/activities/new" element={<ActivityForm />} />
          <Route path="/activities/:id/edit" element={<ActivityForm />} />
          <Route path="/timer" element={<TimerScreen />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
