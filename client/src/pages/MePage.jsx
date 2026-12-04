import { useCallback, useEffect, useState } from 'react';
import { useApi } from '../api/client.js';
import ActivityCard from '../components/ActivityCard.jsx';

export default function MePage() {
  const api = useApi();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.myActivities()
      .then(setData)
      .catch((err) => setError(err.message));
  }, [api]);

  useEffect(load, [load]);

  const replace = (updated) =>
    setData((d) => ({ ...d, activities: d.activities.map((a) => (a.id === updated.id ? updated : a)) }));

  async function handleDelete(activity) {
    if (!window.confirm(`Delete "${activity.title}"? This also removes its kudos.`)) return;
    setError('');
    try {
      await api.deleteActivity(activity.id);
      load(); // refresh the list and the totals
    } catch (err) {
      setError(err.message);
    }
  }

  const count = data?.stats.activity_count ?? 0;

  return (
    <section>
      <div className="page-head">
        <h1>My activities</h1>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {data === null && !error && <p className="loading">Loading...</p>}
      {data && (
        <>
          <div className="card totals">
            <span data-testid="stats-count">{count} {count === 1 ? 'activity' : 'activities'}</span>
            <span data-testid="stats-distance">{Number(data.stats.total_distance_km).toFixed(1)} km total</span>
          </div>
          {data.activities.length === 0 && (
            <p className="empty" data-testid="me-empty">You haven't logged anything yet.</p>
          )}
          <div className="list">
            {data.activities.map((a) => (
              <ActivityCard key={a.id} activity={a} onUpdate={replace} onDelete={handleDelete} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
