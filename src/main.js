import './styles/main.scss';
import { api } from './api/client.js';
import { authView } from './components/AuthView.js';
import { escapeHtml } from './utils/escapeHtml.js';

const app = document.querySelector('#app');
const state = {
  apiConnected: false,
  mode: 'login',
  profile: null,
  centers: [],
  appointments: [],
};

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
  app.innerHTML = authView({ mode: state.mode, message, messageType });
}

function showAuthError(message) {
  const feedback = app.querySelector('#auth-feedback');
  if (!feedback) return;
  feedback.textContent = message;
  feedback.className = 'app-alert app-alert--error';
  feedback.setAttribute('role', 'alert');
  feedback.hidden = false;
  feedback.focus();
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
          <p>Consulta tu agenda o elige un centro para reservar.</p>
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
                <select name="hour" required disabled>
                  <option value="">Elige centro y fecha</option>
                </select>
              </label>
            </div>
            <p class="form-note" data-hours-status role="status"></p>
            <button class="text-button" type="button" data-retry-hours hidden>Volver a consultar horas</button>
            <button class="button button--primary" type="submit" disabled>Reservar cita</button>
            ${state.centers.length ? '' : '<p class="form-note">La API no ha devuelto centros disponibles.</p>'}
          </form>
        </section>
        <section class="app-panel appointments-panel" aria-labelledby="appointments-title">
          <div class="panel-intro">
            <p class="eyebrow">AGENDA</p>
            <h2 id="appointments-title">Mis citas</h2>
            <p>${state.appointments.length} ${state.appointments.length === 1 ? 'cita reservada' : 'citas reservadas'}</p>
          </div>
          <ul class="appointment-list">${appointments}</ul>
          <details class="center-summary">
            <summary>Ver actividad por centro</summary>
            <p>Reservas registradas en cada centro, incluidas las de fechas anteriores.</p>
            <div data-center-totals role="status"></div>
          </details>
          <details class="center-summary">
            <summary>Añadir centro médico</summary>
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

async function updateHours(form) {
  const { center, day, hour } = form.elements;
  const selectedCenter = center.value;
  const selectedDay = day.value;
  const status = form.querySelector('[data-hours-status]');
  const retry = form.querySelector('[data-retry-hours]');
  const submit = form.querySelector('[type=submit]');
  const requestId = form.dataset.hoursRequest = String(Number(form.dataset.hoursRequest || 0) + 1);
  retry.hidden = true;
  hour.disabled = submit.disabled = true;
  hour.replaceChildren(new Option('Elige centro y fecha', ''));
  status.textContent = '';
  if (!selectedCenter || !selectedDay || !day.validity.valid) return;
  status.textContent = 'Consultando horas libres…';
  try {
    const appointments = await api.getAppointmentsByDay(selectedDay.split('-').reverse().join('/'));
    if (form.dataset.hoursRequest !== requestId) return;
    const occupied = new Set(appointments.filter(item => item.center === selectedCenter)
      .map(item => Number(item.date.split(' ')[1].split(':')[0])));
    hour.replaceChildren(new Option('Selecciona una hora', ''));
    for (let h = 8; h <= 17; h++) {
      const value = String(h).padStart(2, '0');
      if (!occupied.has(h) && new Date(`${selectedDay}T${value}:00`) > new Date()) {
        hour.add(new Option(`${value}:00`, value));
      }
    }
    const count = hour.options.length - 1;
    hour.disabled = submit.disabled = !count;
    status.textContent = count ? `Horas disponibles: ${count}.` : 'Sin horas libres. Elige otra fecha o centro.';
  } catch (error) {
    if (form.dataset.hoursRequest !== requestId) return;
    status.textContent = error.message;
    retry.hidden = false;
  }
}

app.addEventListener('change', ({ target }) => {
  if (target.matches('#booking-form [name=center], #booking-form [name=day]')) updateHours(target.form);
});

app.addEventListener('toggle', async ({ target }) => {
  if (!target.matches('.center-summary') || !target.open) return;
  const output = target.querySelector('[data-center-totals]');
  if (!output) return;
  output.textContent = 'Consultando reservas…';
  try {
    const appointments = await api.getAllAppointments();
    const totals = new Map(state.centers.map(center => [center.name, 0]));
    for (const { center } of appointments) totals.set(center, (totals.get(center) || 0) + 1);
    output.innerHTML = Array.from(totals, ([name, count]) =>
      `<div><span>${escapeHtml(name)}</span><strong>${count}</strong></div>`).join('') || 'Sin centros registrados.';
  } catch (error) {
    output.textContent = error.message;
  }
}, true);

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
  form.setAttribute('aria-busy', String(busy));
  const fields = form.querySelector('fieldset');
  if (fields) fields.disabled = busy;
  const modeButton = app.querySelector('[data-mode]');
  if (modeButton) modeButton.disabled = busy;
  const progress = form.querySelector('.auth-progress');
  if (progress) progress.textContent = busy ? 'Un momento, estamos comprobando tus datos…' : '';
  const button = form.querySelector('button[type="submit"]');
  if (button) {
    button.dataset.label ||= button.textContent;
    button.disabled = busy;
    button.textContent = busy ? 'Conectando…' : button.dataset.label;
  }
}

app.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === 'auth-form') {
    if (form.getAttribute('aria-busy') === 'true') return;
    const values = Object.fromEntries(new FormData(form));
    if (!values.username.trim()) {
      showAuthError('Introduce tu nombre de usuario.');
      return;
    }
    values.username = values.username.trim();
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
      if (state.mode === 'login') sessionStorage.removeItem('access_token');
      showAuthError(error.message);
    } finally {
      if (form.isConnected) setFormBusy(form, false);
    }
    return;
  }

  if (form.id === 'center-form') {
    if (form.getAttribute('aria-busy') === 'true') return;
    const center = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    const feedback = form.querySelector('[role=status]');
    setFormBusy(form, true);
    try {
      await api.createCenter(center);
      if (!form.isConnected) return;
      state.centers.push(center);
      const booking = app.querySelector('#booking-form');
      const select = booking.elements.center;
      select.add(new Option(`${center.name} · ${center.address}`, center.name));
      select.disabled = false;
      select.value = center.name;
      booking.querySelector('.form-note:not([data-hours-status])')?.remove();
      updateHours(booking);
      form.reset();
      feedback.textContent = 'Centro creado y seleccionado para reservar.';
    } catch (error) {
      feedback.textContent = error.message;
    } finally {
      setFormBusy(form, false);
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

  if (button.disabled) return;
  if (button.hasAttribute('data-retry-hours')) {
    await updateHours(button.form);
    return;
  }

  if (button.hasAttribute('data-toggle-password')) {
    const input = app.querySelector('#auth-password');
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    button.textContent = reveal ? 'Ocultar' : 'Mostrar';
    button.setAttribute('aria-label', reveal ? 'Ocultar contraseña' : 'Mostrar contraseña');
    button.setAttribute('aria-pressed', String(reveal));
    return;
  }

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
  // El formulario aparece de inmediato, incluso cuando el backend no responde.
  renderAuth();
  if (!sessionStorage.getItem('access_token')) return;

  setFormBusy(app.querySelector('#auth-form'), true);
  try {
    await loadDashboard();
  } catch (error) {
    if (error.status === 401 || error.status === 422) {
      sessionStorage.removeItem('access_token');
      renderAuth('Tu sesión ha caducado. Vuelve a iniciar sesión.');
    } else {
      renderAuth('No pudimos recuperar tu sesión. Comprueba la conexión e inténtalo de nuevo.');
    }
  }
}

start();
