import { Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { leadsApi } from '../utils/api';

export default function Layout() {
  const [staleCount, setStaleCount] = useState(0);

  useEffect(() => {
    leadsApi.getStats().then(res => {
      setStaleCount(res.data.stats.staleCount || 0);
    }).catch(() => {});

    const interval = setInterval(() => {
      leadsApi.getStats().then(res => {
        setStaleCount(res.data.stats.staleCount || 0);
      }).catch(() => {});
    }, 60000); // refresh every minute

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar staleCount={staleCount} />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
