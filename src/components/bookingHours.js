import { api } from '../api/client.js';

export async function updateHours(form, handleExpiredSession) {
  if (form.getAttribute('aria-busy') === 'true') return;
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
  status.textContent = 'Consultando horas libresâ€¦';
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
    if (handleExpiredSession(error)) return;
    status.textContent = error.message;
    retry.hidden = false;
  }
}
