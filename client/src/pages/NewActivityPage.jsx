import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../api/client.js';
import { todayLocal } from '../components/format.js';

const MISSING = 'Please fill in a title, distance, and duration.';
const toInt = (v) => (v === '' ? 0 : Number(v));

export default function NewActivityPage() {
  const api = useApi();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    sport: 'run', title: '', distance_km: '', hours: '', minutes: '', seconds: '', activity_date: todayLocal(),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    const title = form.title.trim();
    const distance = Number(form.distance_km);
    const h = toInt(form.hours), m = toInt(form.minutes), s = toInt(form.seconds);
    const duration = h * 3600 + m * 60 + s;
    const validNumbers = [h, m, s].every((n) => Number.isInteger(n) && n >= 0);

    if (!title || title.length > 100 || !(distance > 0) || !validNumbers || !(duration > 0) || !form.activity_date) {
      setError(MISSING);
      return;
    }

    setError('');
    setSaving(true);
    try {
      await api.createActivity({
        sport: form.sport,
        title,
        distance_km: distance,
        duration_seconds: duration,
        activity_date: form.activity_date,
      });
      navigate('/feed');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="page-head"><h1>Log activity</h1></div>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="sport">Sport</label>
        <select id="sport" name="sport" data-testid="sport-select" value={form.sport} onChange={set('sport')}>
          <option value="run">Run</option>
          <option value="ride">Ride</option>
        </select>

        <label htmlFor="title">Title</label>
        <input id="title" name="title" type="text" maxLength={100} data-testid="title-input"
          value={form.title} onChange={set('title')} />

        <label htmlFor="distance_km">Distance (km)</label>
        <input id="distance_km" name="distance_km" type="number" min="0" step="0.01" data-testid="distance-input"
          value={form.distance_km} onChange={set('distance_km')} />

        <div className="duration">
          <div>
            <label htmlFor="hours">Hours</label>
            <input id="hours" name="hours" type="number" min="0" step="1" data-testid="hours-input"
              value={form.hours} onChange={set('hours')} />
          </div>
          <div>
            <label htmlFor="minutes">Minutes</label>
            <input id="minutes" name="minutes" type="number" min="0" step="1" data-testid="minutes-input"
              value={form.minutes} onChange={set('minutes')} />
          </div>
          <div>
            <label htmlFor="seconds">Seconds</label>
            <input id="seconds" name="seconds" type="number" min="0" step="1" data-testid="seconds-input"
              value={form.seconds} onChange={set('seconds')} />
          </div>
        </div>

        <label htmlFor="activity_date">Date</label>
        <input id="activity_date" name="activity_date" type="date" data-testid="date-input"
          value={form.activity_date} onChange={set('activity_date')} />

        {error && <p className="error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="btn primary" data-testid="save-activity" disabled={saving}>
            Save activity
          </button>
          <button type="button" className="btn" data-testid="cancel-activity" onClick={() => navigate('/feed')}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
