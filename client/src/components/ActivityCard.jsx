import { useRef, useState } from 'react';
import { useApi } from '../api/client.js';
import {
  formatDate, formatDistance, formatDuration, formatKudos, formatPace, formatSpeed, formatSport,
} from './format.js';

// One activity in the feed or on /me. Kudos updates the card in place from the API response.
export default function ActivityCard({ activity, onUpdate, onDelete }) {
  const api = useApi();
  const [kudosPending, setKudosPending] = useState(false);
  const inFlight = useRef(false); // guards against double clicks before React re-renders
  const [error, setError] = useState('');

  async function toggleKudos() {
    if (inFlight.current) return;
    inFlight.current = true;
    setKudosPending(true);
    setError('');
    try {
      const res = activity.kudoed_by_me
        ? await api.removeKudos(activity.id)
        : await api.giveKudos(activity.id);
      onUpdate({ ...activity, kudos_count: res.kudos_count, kudoed_by_me: res.kudoed_by_me });
    } catch (err) {
      setError(err.message);
    } finally {
      inFlight.current = false;
      setKudosPending(false);
    }
  }

  const isRun = activity.sport === 'run';

  return (
    <article className="card activity" data-testid="activity-card">
      <div className="activity-top">
        <span className="athlete" data-testid="activity-athlete">{activity.athlete.name}</span>
        <span className="muted">
          <span className={`sport ${activity.sport}`} data-testid="activity-sport">{formatSport(activity.sport)}</span>
          {' · '}
          <span data-testid="activity-date">{formatDate(activity.activity_date)}</span>
        </span>
      </div>
      <h3 className="activity-title" data-testid="activity-title">{activity.title}</h3>
      <dl className="stats">
        <div><dt>Distance</dt><dd data-testid="activity-distance">{formatDistance(activity.distance_km)}</dd></div>
        <div><dt>Time</dt><dd data-testid="activity-duration">{formatDuration(activity.duration_seconds)}</dd></div>
        {isRun ? (
          <div><dt>Pace</dt><dd data-testid="activity-pace">{formatPace(activity.pace_seconds_per_km)}</dd></div>
        ) : (
          <div><dt>Speed</dt><dd data-testid="activity-speed">{formatSpeed(activity.speed_kmh)}</dd></div>
        )}
      </dl>
      <div className="activity-actions">
        <span className="kudos-count" data-testid="kudos-count">{formatKudos(activity.kudos_count)}</span>
        {!activity.is_mine && (
          <button
            type="button"
            className={`btn ${activity.kudoed_by_me ? 'kudos-given' : 'primary'}`}
            data-testid="kudos-button"
            aria-pressed={activity.kudoed_by_me}
            disabled={kudosPending}
            onClick={toggleKudos}
          >
            {activity.kudoed_by_me ? 'Kudos given' : 'Give kudos'}
          </button>
        )}
        {onDelete && activity.is_mine && (
          <button type="button" className="btn danger" data-testid="delete-activity" onClick={() => onDelete(activity)}>
            Delete
          </button>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </article>
  );
}
