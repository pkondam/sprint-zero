import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api/client.js';
import ActivityCard from '../components/ActivityCard.jsx';

export default function FeedPage() {
  const api = useApi();
  const [activities, setActivities] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listActivities()
      .then((data) => setActivities(data.activities))
      .catch((err) => setError(err.message));
  }, [api]);

  const replace = (updated) =>
    setActivities((list) => list.map((a) => (a.id === updated.id ? updated : a)));

  return (
    <section>
      <div className="page-head">
        <h1>Feed</h1>
        <Link to="/activities/new" className="btn primary" data-testid="log-activity-button">Log activity</Link>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {activities === null && !error && <p className="loading">Loading...</p>}
      {activities && activities.length === 0 && (
        <p className="empty" data-testid="feed-empty">No activities yet. Log the first one!</p>
      )}
      <div className="list">
        {activities?.map((a) => <ActivityCard key={a.id} activity={a} onUpdate={replace} />)}
      </div>
    </section>
  );
}
