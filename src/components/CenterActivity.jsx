import { useState } from 'react';

export function CenterActivity({ onLoadActivity }) {
  const [activity, setActivity] = useState({ totals: [], error: '', loading: false });
  const [loaded, setLoaded] = useState(false);

  async function handleToggle(event) {
    if (!event.currentTarget.open || activity.loading) return;
    setActivity({ totals: [], error: '', loading: true });
    const result = await onLoadActivity();
    if (!result) return;
    setActivity({ ...result, loading: false });
    setLoaded(true);
  }

  return (
    <details className="center-summary" onToggle={handleToggle}>
      <summary>Ver actividad por centro</summary>
      <p>Reservas registradas en cada centro, incluidas las de fechas anteriores.</p>
      <div data-center-totals role="status">
        {activity.loading && 'Consultando reservas…'}
        {activity.error}
        {activity.totals.map(([name, count]) => (
          <div key={name}><span>{name}</span><strong>{count}</strong></div>
        ))}
        {loaded && !activity.error && !activity.totals.length && 'Sin centros registrados.'}
      </div>
    </details>
  );
}
