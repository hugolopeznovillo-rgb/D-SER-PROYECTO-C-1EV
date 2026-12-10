import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/es';

dayjs.extend(customParseFormat);

export function todayAsInputValue() {
  return dayjs().format('YYYY-MM-DD');
}

export function formatAppointmentDate(value) {
  const date = dayjs(value, ['DD/MM/YYYY HH:mm:ss', 'DD/MM/YYYY H:mm:ss'], true);
  return date.isValid() ? date.locale('es').format('D [de] MMMM [de] YYYY · HH:mm') : value;
}
