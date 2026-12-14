import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getCalendarDays, getMonth, todayAsInputValue } from '../utils/dates.js';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

// value y markedDays usan el formato YYYY-MM-DD, que se puede comparar como texto.
export function Calendar({ value, onChange, markedDays }) {
  const today = todayAsInputValue();
  const [month, setMonth] = useState(() => getMonth(value || today));

  return (
    <div className="calendar" role="group" aria-label="Fecha de la cita">
      <div className="calendar-header">
        <button
          type="button"
          aria-label="Mes anterior"
          disabled={!month.isAfter(getMonth(today))}
          onClick={() => setMonth(month.subtract(1, 'month'))}
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <strong aria-live="polite">{month.format('MMMM YYYY')}</strong>
        <button type="button" aria-label="Mes siguiente" onClick={() => setMonth(month.add(1, 'month'))}>
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((weekday) => <span key={weekday} aria-hidden="true">{weekday}</span>)}
        {getCalendarDays(month).map((date) => {
          const day = date.format('YYYY-MM-DD');
          const marked = markedDays.includes(day);
          const classes = [
            'calendar-day',
            !date.isSame(month, 'month') && 'is-outside',
            day === today && 'is-today',
            marked && 'is-marked',
          ].filter(Boolean).join(' ');
          return (
            <button
              key={day}
              type="button"
              className={classes}
              data-day={day}
              aria-label={date.format('D [de] MMMM [de] YYYY') + (marked ? ', tienes cita' : '')}
              aria-pressed={day === value}
              disabled={day < today}
              onClick={() => onChange(day)}
            >
              {date.date()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
