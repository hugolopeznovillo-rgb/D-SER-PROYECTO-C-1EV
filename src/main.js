import './styles/main.scss';
import { api } from './api/client.js';
import { createIcons, LogOut, Hospital, CalendarX } from 'lucide';
import Swal from 'sweetalert2';
import { dashboardView } from './components/DashboardView.js';
import { updateHours } from './components/bookingHours.js';
import { formatAppointmentDate } from './utils/dates.js';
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

function renderAuth(message = '', messageType = 'error') {
  app.innerHTML = authView({ mode: state.mode, message, messageType });
}

function handleExpiredSession(error) {
  if (error.status !== 401) return false;
  sessionStorage.removeItem('access_token');
  state.mode = 'login';
  state.profile = null;
  renderAuth('La sesión ha caducado. Inicia sesión de nuevo.');
  return true;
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
  app.innerHTML = dashboardView(state, message, messageType);
  createIcons({ icons: { LogOut, Hospital, CalendarX }, attrs: { 'aria-hidden': 'true', width: 16, height: 16 } });
}

app.addEventListener('change', ({ target }) => {
  if (target.matches('#booking-form [name=center], #booking-form [name=day]')) updateHours(target.form, handleExpiredSession);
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
    if (!handleExpiredSession(error)) output.textContent = error.message;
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
    if (handleExpiredSession(error)) return;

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
        if (values.date) values.date = values.date.split('-').reverse().join('/');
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
      select.add(new Option([center.name, center.address, center.phone].filter(Boolean).join(' · '), center.name));
      select.disabled = false;
      select.value = center.name;
      booking.querySelector('.form-note:not([data-hours-status])')?.remove();
      updateHours(booking, handleExpiredSession);
      form.reset();
      feedback.textContent = 'Centro creado y seleccionado para reservar.';
    } catch (error) {
      if (!handleExpiredSession(error)) feedback.textContent = error.message;
    } finally {
      setFormBusy(form, false);
    }
    return;
  }

  if (form.id === 'booking-form') {
    if (form.getAttribute('aria-busy') === 'true') return;
    const values = Object.fromEntries(new FormData(form));
    const [year, month, day] = values.day.split('-');
    const date = `${day}/${month}/${year} ${values.hour}:00:00`;
    const selected = new Date(`${values.day}T${values.hour}:00`);
    if (selected <= new Date()) {
      renderDashboard('Elige una fecha y hora futuras.', 'error');
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.dataset.label = submitButton.textContent;
    setFormBusy(form, true);
    try {
      await api.createAppointment({ center: values.center, date });
      await loadDashboard('Cita reservada correctamente.', 'success');
    } catch (error) {
      if (!handleExpiredSession(error)) {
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
    await updateHours(button.form, handleExpiredSession);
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
    const confirmation = await Swal.fire({
      titleText: '¿Cancelar esta cita?',
      text: `${formatAppointmentDate(date)} · ${center}`,
      icon: 'warning',
      showCancelButton: true,
      focusCancel: true,
      cancelButtonText: 'Conservar cita',
      confirmButtonText: 'Cancelar cita',
      confirmButtonColor: '#963e37',
    });
    if (!confirmation.isConfirmed || !button.isConnected) return;
    button.disabled = true;
    try {
      await api.cancelAppointment({ date, center });
      await loadDashboard('Cita cancelada correctamente.', 'success');
    } catch (error) {
      if (!handleExpiredSession(error)) {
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
