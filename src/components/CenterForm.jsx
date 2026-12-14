import { useState } from 'react';
import { Hospital } from 'lucide-react';

export function CenterForm({ onCreateCenter }) {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const center = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
    setSubmitting(true);
    try {
      const error = await onCreateCenter(center);
      if (error === null) return;
      if (error) {
        setMessage(error);
      } else {
        form.reset();
        setMessage('Centro creado y seleccionado para reservar.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <details className="center-summary">
      <summary><Hospital aria-hidden="true" size={16} /> Añadir centro médico</summary>
      <form id="center-form" className="app-form" onSubmit={handleSubmit} aria-busy={submitting}>
        <fieldset disabled={submitting}>
          <label htmlFor="center-name">Nombre del centro
            <input id="center-name" name="name" required pattern=".*\S.*" />
          </label>
          <label htmlFor="center-address">Dirección
            <input id="center-address" name="address" required pattern=".*\S.*" />
          </label>
          <label htmlFor="center-phone">Teléfono (opcional)
            <input id="center-phone" name="phone" type="tel" />
          </label>
          <button className="button button--primary" type="submit">
            {submitting ? 'Guardando…' : 'Guardar centro'}
          </button>
          <p role="status">{message}</p>
        </fieldset>
      </form>
    </details>
  );
}
