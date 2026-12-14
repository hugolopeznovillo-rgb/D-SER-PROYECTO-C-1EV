import { useState } from 'react';
import { CalendarX, LogOut, MapPin, Phone } from 'lucide-react';
import Swal from 'sweetalert2';
import { formatAppointmentDate, getDateParts } from '../utils/dates.js';
import { BookingForm } from './BookingForm.jsx';
import { CenterActivity } from './CenterActivity.jsx';
import { CenterForm } from './CenterForm.jsx';
import { NextAppointment } from './NextAppointment.jsx';
import { PatientProfile } from './PatientProfile.jsx';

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
      confirmButtonColor: '#b3372b',
    });
    if (!confirmation.isConfirmed) return;
    setCanceling(`${appointment.date}-${appointment.center}`);
    try {
      await onCancelAppointment({ date: appointment.date, center: appointment.center });
    } finally {
      setCanceling('');
    }
  }

  return (
    <section className="dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <h1 id="dashboard-title">Hola, {state.profile.name || state.profile.username}</h1>
        <NextAppointment appointments={state.appointments} />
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
      <nav className="agenda-nav" aria-label="Secciones de la agenda">
        <a href="#reservar">Reservar cita</a>
        <a href="#mis-citas">Mis citas</a>
        <a href="#centros">Centros médicos</a>
      </nav>
      <div className="dashboard-grid">
        <section id="reservar" className="app-panel" aria-labelledby="booking-title">
          <div className="panel-intro">
            <h2 id="booking-title">Pide una cita</h2>
            <p>Elige centro, día y hora.</p>
          </div>
          <BookingForm
            centers={state.centers}
            appointments={state.appointments}
            preferredCenter={preferredCenter}
            onBookAppointment={onBookAppointment}
            onExpiredSession={onExpiredSession}
          />
        </section>
        <section id="mis-citas" className="app-panel appointments-panel" aria-labelledby="appointments-title">
          <div className="panel-intro">
            <h2 id="appointments-title">Mis citas</h2>
            <p>{state.appointments.length} {state.appointments.length === 1 ? 'cita reservada' : 'citas reservadas'}</p>
          </div>
          <ul className="appointment-list">
            {state.appointments.length ? state.appointments.map((appointment) => (
              <li className="appointment-card" key={`${appointment.date}-${appointment.center}`}>
                <div className="date-tile" aria-hidden="true">
                  <strong>{getDateParts(appointment.date).day}</strong>
                  <span>{getDateParts(appointment.date).month}</span>
                </div>
                <div className="appointment-info">
                  <strong>{formatAppointmentDate(appointment.date)}</strong>
                  <span>{appointment.center}</span>
                  {appointment.created_at && (
                    <small>Reservada el {formatAppointmentDate(appointment.created_at)}</small>
                  )}
                </div>
                <button
                  className="button button--quiet"
                  type="button"
                  disabled={canceling === `${appointment.date}-${appointment.center}`}
                  onClick={() => confirmCancellation(appointment)}
                >
                  <CalendarX aria-hidden="true" size={16} />
                  {canceling === `${appointment.date}-${appointment.center}` ? 'Cancelando…' : 'Cancelar'}
                </button>
              </li>
            )) : <li className="empty-state">Todavía no tienes citas reservadas.</li>}
          </ul>
        </section>
        <div className="side-column">
          <section id="centros" className="app-panel centers-panel" aria-labelledby="centers-title">
            <div className="panel-intro"><h2 id="centers-title">Centros médicos</h2></div>
            <ul className="center-list">
              {state.centers.map((center) => (
                <li key={center.name}>
                  <strong>{center.name}</strong>
                  <span><MapPin aria-hidden="true" size={15} /> {center.address}</span>
                  {center.phone && <span><Phone aria-hidden="true" size={15} /> {center.phone}</span>}
                </li>
              ))}
            </ul>
            <CenterActivity onLoadActivity={onLoadActivity} />
            <CenterForm onCreateCenter={onCreateCenter} />
          </section>
          <PatientProfile profile={state.profile} />
        </div>
      </div>
    </section>
  );
}
