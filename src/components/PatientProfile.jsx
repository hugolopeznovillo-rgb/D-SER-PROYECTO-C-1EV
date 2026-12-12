const fields = [
  ['Usuario', (profile) => profile.username],
  ['Nombre y apellidos', (profile) => [profile.name, profile.lastname].filter(Boolean).join(' ')],
  ['Fecha de nacimiento', (profile) => profile.date],
  ['Correo electrónico', (profile) => profile.email],
  ['Teléfono', (profile) => profile.phone],
];

export function PatientProfile({ profile }) {
  return (
    <details className="patient-profile">
      <summary>Mi perfil</summary>
      <dl>
        {fields.map(([label, getValue]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{getValue(profile) || 'Sin indicar'}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
