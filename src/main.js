import './styles/main.scss';
import { api } from './api/client.js';

const app = document.querySelector('#app');
const state = {
  apiConnected: false,
  mode: 'login',
  profile: null,
  centers: [],
  appointments: [],
};

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function todayAsInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatAppointmentDate(date) {
  const [day, month, year, hour] = date.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):/)?.slice(1) || [];
  return day ? `${day}/${month}/${year} · ${hour}:00` : date;
}

function alertMarkup(message = '', type = 'error') {
  if (!message) return '';
  return `<p class="app-alert app-alert--${type}" role="status">${escapeHtml(message)}</p>`;
}

function renderAuth(message = '', messageType = 'error') {
  const isRegister = state.mode === 'register';
  app.innerHTML = `
    <section class="app-panel auth-panel" aria-labelledby="auth-title">
      <div class="panel-intro">
        <p class="eyebrow">CUIDA DE TU TIEMPO</p>
        <h1 id="auth-title">${isRegister ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</h1>
        <p>${isRegister ? 'Regístrate para empezar a gestionar tus citas.' : 'Inicia sesión para consultar y reservar tus citas.'}</p>
      </div>
      <div class="api-indicator ${state.apiConnected ? 'is-online' : 'is-offline'}" role="status">
        <span aria-hidden="true"></span>
        ${state.apiConnected ? 'API conectada' : 'API sin conexión'}
      </div>
      ${alertMarkup(message, messageType)}
      <form id="auth-form" class="app-form">
        ${isRegister ? `
          <div class="form-grid">
            <label>Nombre<input name="name" autocomplete="given-name" maxlength="80"></label>
            <label>Apellidos<input name="lastname" autocomplete="family-name" maxlength="100"></label>
          </div>
          <label>Correo electrónico<input name="email" type="email" autocomplete="email"></label>
          <label>Teléfono<input name="phone" type="tel" autocomplete="tel"></label>
        ` : ''}
        <label>Usuario<input name="username" autocomplete="username" required maxlength="80"></label>
        <label>Contraseña<input name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" required minlength="1"></label>
        <button class="button button--primary" type="submit">${isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</button>
      </form>
      <p class="auth-switch">
        ${isRegister ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}
        <button class="text-button" type="button" data-mode="${isRegister ? 'login' : 'register'}">${isRegister ? 'Inicia sesión' : 'Regístrate'}</button>
      </p>
      ${!isRegister ? '<p class="demo-hint">Prueba la API con el usuario de demostración <strong>admin</strong> y contraseña <strong>admin123</strong>.</p>' : ''}
    </section>
  `;
}

function renderDashboard(message = '', messageType = 'success') {
  const appointments = state.appointments.length
    ? state.appointments.map((appointment) => `
        <li class="appointment-card">
          <div>
            <strong>${escapeHtml(formatAppointmentDate(appointment.date))}</strong>
            <span>${escapeHtml(appointment.center)}</span>
          </div>
          <button class="button button--quiet" type="button"
            data-cancel-date="${escapeHtml(appointment.date)}"
            data-cancel-center="${escapeHtml(appointment.center)}">Cancelar</button>
        </li>
      `).join('')
    : '<li class="empty-state">Todavía no tienes citas reservadas.</li>';

  const centerOptions = state.centers.map((center) => `
    <option value="${escapeHtml(center.name)}">${escapeHtml(center.name)}${center.address ? ` · ${escapeHtml(center.address)}` : ''}</option>
  `).join('');

  app.innerHTML = `
    <section class="dashboard" aria-labelledby="dashboard-title">
      <div class="dashboard-heading">
        <div>
          <p class="eyebrow">TU ESPACIO PERSONAL</p>
          <h1 id="dashboard-title">Hola${state.profile.name ? `, ${escapeHtml(state.profile.name)}` : `, ${escapeHtml(state.profile.username)}`}</h1>
          <p>Sesión iniciada como <strong>${escapeHtml(state.profile.username)}</strong></p>
        </div>
        <div class="dashboard-actions">
          <span class="api-indicator ${state.apiConnected ? 'is-online' : 'is-offline'}">
            <span aria-hidden="true"></span>${state.apiConnected ? 'API conectada' : 'API sin conexión'}
          </span>
          <button class="button button--quiet" type="button" data-logout>Cerrar sesión</button>
        </div>
      </div>
      ${alertMarkup(message, messageType)}
      <div class="dashboard-grid">
        <section class="app-panel" aria-labelledby="booking-title">
          <div class="panel-intro">
            <p class="eyebrow">RESERVA</p>
            <h2 id="booking-title">Pide una cita</h2>
            <p>Selecciona un centro y una hora disponible.</p>
          </div>
          <form id="booking-form" class="app-form">
            <label>Centro médico
              <select name="center" required ${state.centers.length ? '' : 'disabled'}>
                <option value="">Selecciona un centro</option>${centerOptions}
              </select>
            </label>
            <div class="form-grid">
              <label>Fecha<input name="day" type="date" min="${todayAsInputValue()}" required></label>
              <label>Hora
                <select name="hour" required>
                  <option value="">Selecciona una hora</option>
                  ${Array.from({ length: 10 }, (_, index) => {
                    const hour = String(index + 8).padStart(2, '0');
                    return `<option value="${hour}">${hour}:00</option>`;
                  }).join('')}
                </select>
              </label>
            </div>
            <button class="button button--primary" type="submit" ${state.centers.length ? '' : 'disabled'}>Reservar cita</button>
            ${state.centers.length ? '' : '<p class="form-note">La API no ha devuelto centros disponibles.</p>'}
          </form>
        </section>
        <section class="app-panel appointments-panel" aria-labelledby="appointments-title">
          <div class="panel-intro">
            <p class="eyebrow">AGENDA</p>
            <h2 id="appointments-title">Tus próximas citas</h2>
            <p>${state.appointments.length} ${state.appointments.length === 1 ? 'cita reservada' : 'citas reservadas'}</p>
          </div>
          <ul class="appointment-list">${appointments}</ul>
        </section>
      </div>
    </section>
  `;
}

async function loadDashboard(message = '', messageType = 'success') {
  const [profile, centers, appointments] = await Promise.all([
    api.getProfile(),
    api.getCenters(),
    api.getAppointments(),
  ]);
  state.profile = profile;
  state.centers = centers;
  state.appointments = appointments;
  state.apiConnected = true;
  renderDashboard(message, messageType);
}

async function refreshAfterAction(message) {
  try {
    await loadDashboard(message, 'error');
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem('access_token');
      renderAuth('La sesión ha caducado. Inicia sesión de nuevo.');
      return;
    }

    state.apiConnected = false;
    renderDashboard(`${message} No se pudieron actualizar los datos: ${error.message}`, 'error');
  }
}

function setFormBusy(form, busy) {
  const button = form.querySelector('button[type="submit"]');
  if (button) {
    button.disabled = busy;
    button.textContent = busy ? 'Conectando…' : button.dataset.label;
  }
}

app.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === 'auth-form') {
    const values = Object.fromEntries(new FormData(form));
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.dataset.label = submitButton.textContent;
    setFormBusy(form, true);

    try {
      if (state.mode === 'register') {
        await api.register(values);
        state.mode = 'login';
        renderAuth('Cuenta creada. Ya puedes iniciar sesión.', 'success');
      } else {
        const result = await api.login({ username: values.username, password: values.password });
        if (!result.access_token) throw new Error('La API no devolvió un token de acceso.');
        sessionStorage.setItem('access_token', result.access_token);
        await loadDashboard();
      }
    } catch (error) {
      renderAuth(error.message);
    }
    return;
  }

  if (form.id === 'booking-form') {
    const values = Object.fromEntries(new FormData(form));
    const [year, month, day] = values.day.split('-');
    const date = `${day}/${month}/${year} ${values.hour}:00:00`;
    const selected = new Date(`${values.day}T${values.hour}:00`);
    if (selected <= new Date()) {
      renderDashboard('Elige una fecha y hora futuras.');
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.dataset.label = submitButton.textContent;
    setFormBusy(form, true);
    try {
      await api.createAppointment({ center: values.center, date });
      await loadDashboard('Cita reservada correctamente.', 'success');
    } catch (error) {
      if (error.status === 401) {
        sessionStorage.removeItem('access_token');
        renderAuth('La sesión ha caducado. Inicia sesión de nuevo.');
      } else {
        await refreshAfterAction(error.message);
      }
    }
  }
});

app.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.mode) {
    state.mode = button.dataset.mode;
    renderAuth();
  } else if (button.hasAttribute('data-logout')) {
    sessionStorage.removeItem('access_token');
    state.profile = null;
    state.mode = 'login';
    renderAuth();
  } else if (button.dataset.cancelDate) {
    const date = button.dataset.cancelDate;
    const center = button.dataset.cancelCenter;
    if (!window.confirm(`¿Quieres cancelar la cita del ${formatAppointmentDate(date)} en ${center}?`)) return;
    button.disabled = true;
    try {
      await api.cancelAppointment({ date, center });
      await loadDashboard('Cita cancelada correctamente.', 'success');
    } catch (error) {
      if (error.status === 401) {
        sessionStorage.removeItem('access_token');
        renderAuth('La sesión ha caducado. Inicia sesión de nuevo.');
      } else {
        await refreshAfterAction(error.message);
      }
    }
  }
});

async function start() {
  try {
    await api.checkConnection();
    state.apiConnected = true;
  } catch (error) {
    state.apiConnected = false;
    renderAuth(error.message);
    return;
  }

  const token = sessionStorage.getItem('access_token');
  if (!token) {
    renderAuth();
    return;
  }

  try {
    await loadDashboard();
  } catch (error) {
    sessionStorage.removeItem('access_token');
    renderAuth(error.message);
  }
}

start();
