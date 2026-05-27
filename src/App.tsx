import { useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import AICoach from './pages/AICoach';
import DailyTasks from './pages/DailyTasks';
import Dashboard from './pages/Dashboard';
import Mistakes from './pages/Mistakes';
import Notes from './pages/Notes';
import Review from './pages/Review';
import Roadmap from './pages/Roadmap';
import Settings from './pages/Settings';
import Simulation from './pages/Simulation';
import type { AppData, PageKey } from './types';
import { loadData, saveData } from './utils/storage';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [page, setPage] = useState<PageKey>('dashboard');

  useEffect(() => {
    saveData(data);
  }, [data]);

  const pageNode = useMemo(() => {
    switch (page) {
      case 'dashboard':
        return <Dashboard data={data} onNavigate={setPage} />;
      case 'roadmap':
        return <Roadmap data={data} setData={setData} onNavigate={setPage} />;
      case 'dailyTasks':
        return <DailyTasks data={data} setData={setData} />;
      case 'aiCoach':
        return <AICoach data={data} />;
      case 'mistakes':
        return <Mistakes data={data} setData={setData} />;
      case 'review':
        return <Review data={data} setData={setData} />;
      case 'simulation':
        return <Simulation data={data} setData={setData} />;
      case 'notes':
        return <Notes data={data} setData={setData} />;
      case 'settings':
        return <Settings data={data} setData={setData} />;
      default:
        return <Dashboard data={data} onNavigate={setPage} />;
    }
  }, [data, page]);

  return (
    <Layout currentPage={page} onNavigate={setPage} data={data}>
      {pageNode}
    </Layout>
  );
}
