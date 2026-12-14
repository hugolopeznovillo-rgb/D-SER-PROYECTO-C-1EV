import { getDateParts, isFutureAppointment } from '../utils/dates.js';

// La API devuelve las citas ordenadas por fecha: la primera futura es la próxima.
export function NextAppointment({ appointments }) {
  const next = appointments.find((appointment) => isFutureAppointment(appointment.date));

  if (!next) {
    return (
      <div className="next-appointment">
        <p>No tienes citas próximas. <a href="#reservar">Reserva la primera</a></p>
      </div>
    );
  }

  const { day, month, weekday, time } = getDateParts(next.date);
  return (
    <div className="next-appointment">
      <div className="date-tile"><strong>{day}</strong><span>{month}</span></div>
      <div>
        <p>Tu próxima cita</p>
        <strong className="next-time">{weekday}, {time}</strong>
        <p>{next.center}</p>
      </div>
    </div>
  );
}
