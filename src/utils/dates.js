import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/es';

dayjs.extend(customParseFormat);

function parseAppointmentDate(value) {
  return dayjs(value, ['DD/MM/YYYY HH:mm:ss', 'DD/MM/YYYY H:mm:ss'], true).locale('es');
}

export function todayAsInputValue() {
  return dayjs().format('YYYY-MM-DD');
}

export function formatAppointmentDate(value) {
  const date = parseAppointmentDate(value);
  return date.isValid() ? date.format('D [de] MMMM [de] YYYY · HH:mm') : value;
}

// Separa la fecha en partes para mostrarla como una hoja de calendario.
export function getDateParts(value) {
  const date = parseAppointmentDate(value);
  return { day: date.format('D'), month: date.format('MMM'), weekday: date.format('dddd'), time: date.format('HH:mm') };
}

export function isFutureAppointment(value) {
  return parseAppointmentDate(value).isAfter(dayjs());
}
