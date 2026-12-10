import { escapeHtml } from '../utils/escapeHtml.js';

export function patientProfile(profile) {
  const fields = [
    ['Usuario', profile.username],
    ['Nombre y apellidos', [profile.name, profile.lastname].filter(Boolean).join(' ')],
    ['Fecha de nacimiento', profile.date],
    ['Correo electrónico', profile.email],
    ['Teléfono', profile.phone],
  ];

  return `<details class="patient-profile">
    <summary>Mi perfil</summary>
    <dl>${fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value || 'Sin indicar')}</dd></div>`).join('')}</dl>
  </details>`;
}
