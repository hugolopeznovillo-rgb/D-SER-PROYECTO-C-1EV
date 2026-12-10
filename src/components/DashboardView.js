import { escapeHtml } from '../utils/escapeHtml.js';
import { patientProfile } from './PatientProfile.js';
import { formatAppointmentDate, todayAsInputValue } from '../utils/dates.js';

function alertMarkup(message = '', type = 'error') {
  if (!message) return '';
  return `<p class="app-alert app-alert--${type}" role="status">${escapeHtml(message)}</p>`;
}

export function dashboardView(state, message, messageType) {
  const appointments = state.appointments.length
    ? state.appointments.map((appointment) => `
        <li class="appointment-card">
          <div>
            <strong>${escapeHtml(formatAppointmentDate(appointment.date))}</strong>
            <span>${escapeHtml(appointment.center)}</span>
            ${appointment.created_at ? `<small>Reservada el ${escapeHtml(formatAppointmentDate(appointment.created_at))}</small>` : ''}
          </div>
          <button class="button button--quiet" type="button"
            data-cancel-date="${escapeHtml(appointment.date)}"
            data-cancel-center="${escapeHtml(appointment.center)}"><i data-lucide="calendar-x"></i> Cancelar</button>
        </li>
      `).join('')
    : '<li class="empty-state">Todavía no tienes citas reservadas.</li>';

  const centerOptions = state.centers.map((center) => `
    <option value="${escapeHtml(center.name)}">${escapeHtml([center.name, center.address, center.phone].filter(Boolean).join(' · '))}</option>
  `).join('');

  return `
    <section class="dashboard" aria-labelledby="dashboard-title">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">TU ESPACIO PERSONAL</p>
          <h1 id="dashboard-title">Hola${state.profile.name ? `, ${escapeHtml(state.profile.name)}` : `, ${escapeHtml(state.profile.username)}`}</h1>
          <p>Consulta tu agenda o elige un centro para reservar.</p>
        </div>
        <div class="dashboard-actions">
          <span class="api-indicator ${state.apiConnected ? 'is-online' : 'is-offline'}">
            <span aria-hidden="true"></span>${state.apiConnected ? 'API conectada' : 'API sin conexión'}
          </span>
          <button class="button button--quiet" type="button" data-logout><i data-lucide="log-out"></i> Cerrar sesión</button>
        </div>
      </div>
      ${alertMarkup(message, messageType)}
      ${patientProfile(state.profile)}
      <nav class="agenda-nav" aria-label="Secciones de la agenda">
        <a href="#reservar">Reservar cita</a>
        <a href="#mis-citas">Mis citas</a>
        <a href="#centros">Centros médicos</a>
      </nav>
      <div class="dashboard-grid">
        <section id="reservar" class="app-panel" aria-labelledby="booking-title">
          <div class="panel-intro">
            <p class="eyebrow">RESERVA</p>
            <h2 id="booking-title">Pide una cita</h2>
            <p>Selecciona un centro y una hora disponible.</p>
          </div>
          <form id="booking-form" class="app-form">
            <fieldset class="booking-fields" aria-label="Datos de la reserva">
              <label>Centro médico
                <select name="center" required ${state.centers.length ? '' : 'disabled'}>
                  <option value="">Selecciona un centro</option>${centerOptions}
                </select>
              </label>
              <div class="form-grid">
                <label>Fecha<input name="day" type="date" min="${todayAsInputValue()}" required></label>
                <label>Hora
                  <select name="hour" required disabled>
                    <option value="">Elige centro y fecha</option>
                  </select>
                </label>
              </div>
              <p class="form-note" data-hours-status role="status"></p>
              <button class="text-button" type="button" data-retry-hours hidden>Volver a consultar horas</button>
              <button class="button button--primary" type="submit" disabled>Reservar cita</button>
              ${state.centers.length ? '' : '<p class="form-note">La API no ha devuelto centros disponibles.</p>'}
            </fieldset>
          </form>
        </section>
        <section id="mis-citas" class="app-panel appointments-panel" aria-labelledby="appointments-title">
          <div class="panel-intro">
            <p class="eyebrow">AGENDA</p>
            <h2 id="appointments-title">Mis citas</h2>
            <p>${state.appointments.length} ${state.appointments.length === 1 ? 'cita reservada' : 'citas reservadas'}</p>
          </div>
          <ul class="appointment-list">${appointments}</ul>
        </section>
        <section id="centros" class="app-panel centers-panel" aria-labelledby="centers-title">
          <div class="panel-intro"><h2 id="centers-title">Centros médicos</h2></div>
          <details class="center-summary">
            <summary>Ver actividad por centro</summary>
            <p>Reservas registradas en cada centro, incluidas las de fechas anteriores.</p>
            <div data-center-totals role="status"></div>
          </details>
          <details class="center-summary">
            <summary><i data-lucide="hospital"></i> Añadir centro médico</summary>
            <form id="center-form" class="app-form">
              <label>Nombre del centro<input name="name" required pattern=".*\\S.*"></label>
              <label>Dirección<input name="address" required pattern=".*\\S.*"></label>
              <label>Teléfono (opcional)<input name="phone" type="tel"></label>
              <button class="button button--primary" type="submit">Guardar centro</button>
              <p role="status"></p>
            </form>
          </details>
        </section>
      </div>
    </section>
  `;
}
