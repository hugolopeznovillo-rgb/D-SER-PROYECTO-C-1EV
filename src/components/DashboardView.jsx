import { useEffect, useState } from 'react';
import { CalendarX, Hospital, LogOut } from 'lucide-react';
import Swal from 'sweetalert2';
import { api } from '../api/client.js';
import { formatAppointmentDate, todayAsInputValue } from '../utils/dates.js';
import { PatientProfile } from './PatientProfile.jsx';

function BookingForm({ centers, preferredCenter, onBookAppointment, onExpiredSession }) {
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

function CenterActivity({ onLoadActivity }) {
  const [activity, setActivity] = useState({ totals: [], error: '', loading: false });
  const [loaded, setLoaded] = useState(false);

  async function handleToggle(event) {
    if (!event.currentTarget.open || loaded || activity.loading) return;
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

function CenterForm({ onCreateCenter }) {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const center = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
    setSubmitting(true);
    try {
      const error = await onCreateCenter(center);
      if (error === null) return;
      if (error) {
        setMessage(error);
      } else {
        form.reset();
        setMessage('Centro creado y seleccionado para reservar.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <details className="center-summary">
      <summary><Hospital aria-hidden="true" size={16} /> Añadir centro médico</summary>
      <form id="center-form" className="app-form" onSubmit={handleSubmit} aria-busy={submitting}>
        <fieldset disabled={submitting}>
          <label htmlFor="center-name">Nombre del centro
            <input id="center-name" name="name" required pattern=".*\\S.*" />
          </label>
          <label htmlFor="center-address">Dirección
            <input id="center-address" name="address" required pattern=".*\\S.*" />
          </label>
          <label htmlFor="center-phone">Teléfono (opcional)
            <input id="center-phone" name="phone" type="tel" />
          </label>
          <button className="button button--primary" type="submit">
            {submitting ? 'Guardando…' : 'Guardar centro'}
          </button>
          <p role="status">{message}</p>
        </fieldset>
      </form>
    </details>
  );
}

export function DashboardView({
  state,
  message,
  messageType,
  preferredCenter,
  onLogout,
  onCreateCenter,
  onBookAppointment,
  onCancelAppointment,
  onLoadActivity,
  onExpiredSession,
}) {
  const [canceling, setCanceling] = useState('');

  async function confirmCancellation(appointment) {
    const confirmation = await Swal.fire({
      titleText: '¿Cancelar esta cita?',
      text: `${formatAppointmentDate(appointment.date)} · ${appointment.center}`,
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      cancelButtonText: 'Conservar cita',
      confirmButtonText: 'Cancelar cita',
      confirmButtonColor: '#963e37',
    });
    if (!confirmation.isConfirmed) return;
    setCanceling(appointment.date);
    try {
      await onCancelAppointment({ date: appointment.date, center: appointment.center });
    } finally {
      setCanceling('');
    }
  }

  return (
    <section className="dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">TU ESPACIO PERSONAL</p>
          <h1 id="dashboard-title">Hola, {state.profile.name || state.profile.username}</h1>
          <p>Consulta tu agenda o elige un centro para reservar.</p>
        </div>
        <div className="dashboard-actions">
          <span className={`api-indicator ${state.apiConnected ? 'is-online' : 'is-offline'}`}>
            <span aria-hidden="true" />{state.apiConnected ? 'API conectada' : 'API sin conexión'}
          </span>
          <button className="button button--quiet" type="button" onClick={onLogout}>
            <LogOut aria-hidden="true" size={16} /> Cerrar sesión
          </button>
        </div>
      </div>
      {message && <p className={`app-alert app-alert--${messageType}`} role="status">{message}</p>}
      <PatientProfile profile={state.profile} />
      <nav className="agenda-nav" aria-label="Secciones de la agenda">
        <a href="#reservar">Reservar cita</a>
        <a href="#mis-citas">Mis citas</a>
        <a href="#centros">Centros médicos</a>
      </nav>
      <div className="dashboard-grid">
        <section id="reservar" className="app-panel" aria-labelledby="booking-title">
          <div className="panel-intro">
            <p className="eyebrow">RESERVA</p>
            <h2 id="booking-title">Pide una cita</h2>
            <p>Selecciona un centro y una hora disponible.</p>
          </div>
          <BookingForm
            centers={state.centers}
            preferredCenter={preferredCenter}
            onBookAppointment={onBookAppointment}
            onExpiredSession={onExpiredSession}
          />
        </section>
        <section id="mis-citas" className="app-panel appointments-panel" aria-labelledby="appointments-title">
          <div className="panel-intro">
            <p className="eyebrow">AGENDA</p>
            <h2 id="appointments-title">Mis citas</h2>
            <p>{state.appointments.length} {state.appointments.length === 1 ? 'cita reservada' : 'citas reservadas'}</p>
          </div>
          <ul className="appointment-list">
            {state.appointments.length ? state.appointments.map((appointment) => (
              <li className="appointment-card" key={`${appointment.date}-${appointment.center}`}>
                <div>
                  <strong>{formatAppointmentDate(appointment.date)}</strong>
                  <span>{appointment.center}</span>
                  {appointment.created_at && (
                    <small>Reservada el {formatAppointmentDate(appointment.created_at)}</small>
                  )}
                </div>
                <button
                  className="button button--quiet"
                  type="button"
                  disabled={canceling === appointment.date}
                  onClick={() => confirmCancellation(appointment)}
                >
                  <CalendarX aria-hidden="true" size={16} />
                  {canceling === appointment.date ? 'Cancelando…' : 'Cancelar'}
                </button>
              </li>
            )) : <li className="empty-state">Todavía no tienes citas reservadas.</li>}
          </ul>
        </section>
        <section id="centros" className="app-panel centers-panel" aria-labelledby="centers-title">
          <div className="panel-intro"><h2 id="centers-title">Centros médicos</h2></div>
          <CenterActivity onLoadActivity={onLoadActivity} />
          <CenterForm onCreateCenter={onCreateCenter} />
        </section>
      </div>
    </section>
  );
}
