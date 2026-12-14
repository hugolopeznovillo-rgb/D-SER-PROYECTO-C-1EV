import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { todayAsInputValue } from '../utils/dates.js';

export function BookingForm({ centers, preferredCenter, onBookAppointment, onExpiredSession }) {
  const [center, setCenter] = useState('');
  const [day, setDay] = useState('');
  const [hour, setHour] = useState('');
  const [hours, setHours] = useState([]);
  const [hoursStatus, setHoursStatus] = useState('');
  const [retry, setRetry] = useState(0);
  const [loadingHours, setLoadingHours] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (preferredCenter) setCenter(preferredCenter);
  }, [preferredCenter]);

  useEffect(() => {
    let active = true;
    setHour('');
    setHours([]);
    setHoursStatus('');
    if (!center || !day) {
      setLoadingHours(false);
      return () => {
        active = false;
      };
    }

    setLoadingHours(true);
    setHoursStatus('Consultando horas libres…');
    api.getAppointmentsByDay(day.split('-').reverse().join('/'))
      .then((appointments) => {
        if (!active) return;
        const occupied = new Set(appointments
          .filter((appointment) => appointment.center === center)
          .map((appointment) => Number(appointment.date.split(' ')[1].split(':')[0])));
        const available = [];
        for (let value = 8; value <= 17; value += 1) {
          const option = String(value).padStart(2, '0');
          if (!occupied.has(value) && new Date(`${day}T${option}:00`) > new Date()) {
            available.push(option);
          }
        }
        setHours(available);
        setHoursStatus(available.length
          ? `Horas disponibles: ${available.length}.`
          : 'Sin horas libres. Elige otra fecha o centro.');
      })
      .catch((error) => {
        if (!active) return;
        if (onExpiredSession(error)) return;
        setHoursStatus(error.message);
      })
      .finally(() => {
        if (active) setLoadingHours(false);
      });

    return () => {
      active = false;
    };
  }, [center, day, retry, onExpiredSession]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting || !center || !day || !hour) return;
    const [year, month, date] = day.split('-');
    const selected = new Date(`${day}T${hour}:00`);
    if (selected <= new Date()) {
      setHoursStatus('Elige una fecha y hora futuras.');
      return;
    }
    setSubmitting(true);
    try {
      await onBookAppointment({
        center,
        date: `${date}/${month}/${year} ${hour}:00:00`,
      });
      setRetry((value) => value + 1); // Vuelve a consultar las horas libres tras reservar.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form id="booking-form" className="app-form" onSubmit={handleSubmit} aria-busy={submitting}>
      <fieldset className="booking-fields" aria-label="Datos de la reserva" disabled={submitting}>
        <label htmlFor="booking-center">Centro médico
          <select
            id="booking-center"
            name="center"
            value={center}
            onChange={(event) => setCenter(event.target.value)}
            required
            disabled={!centers.length}
          >
            <option value="">Selecciona un centro</option>
            {centers.map((item) => (
              <option key={item.name} value={item.name}>
                {[item.name, item.address, item.phone].filter(Boolean).join(' · ')}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label htmlFor="booking-day">Fecha
            <input
              id="booking-day"
              name="day"
              type="date"
              min={todayAsInputValue()}
              value={day}
              onChange={(event) => setDay(event.target.value)}
              required
            />
          </label>
          <label htmlFor="booking-hour">Hora
            <select
              id="booking-hour"
              name="hour"
              value={hour}
              onChange={(event) => setHour(event.target.value)}
              required
              disabled={loadingHours || !hours.length}
            >
              <option value="">{loadingHours ? 'Consultando horas…' : 'Elige centro y fecha'}</option>
              {hours.map((value) => <option key={value} value={value}>{value}:00</option>)}
            </select>
          </label>
        </div>
        <p className="form-note" data-hours-status role="status">{hoursStatus}</p>
        {hoursStatus && !loadingHours && !hours.length && center && day && (
          <button className="text-button" type="button" onClick={() => setRetry((value) => value + 1)}>
            Volver a consultar horas
          </button>
        )}
        <button className="button button--primary" type="submit" disabled={submitting || loadingHours || !hour}>
          {submitting ? 'Reservando…' : 'Reservar cita'}
        </button>
        {!centers.length && <p className="form-note">La API no ha devuelto centros disponibles.</p>}
      </fieldset>
    </form>
  );
}
