import { useState } from 'react';
import { todayAsInputValue } from '../utils/dates.js';

export function AuthView({ mode, message, messageType, submitting, onSubmit, onModeChange }) {
  const isRegister = mode === 'register';
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <section className="auth-layout" aria-labelledby="auth-title">
      <aside className="auth-story" aria-labelledby="story-title">
        <p className="auth-kicker">D-SER · SERVICIOS AL PACIENTE</p>
        <h2 id="story-title">Portal de citas médicas</h2>
        <p>Consulta las horas disponibles por centro, reserva una visita y revisa tus citas desde tu cuenta.</p>
        <div className="auth-art" aria-hidden="true">
          <div className="auth-orbit" />
          <div className="auth-calendar">
            <span>AGENDA MÉDICA</span>
            <strong>Consultas</strong>
            <div>Reserva · Consulta · Cancelación</div>
          </div>
          <span className="auth-art-badge">Centros médicos</span>
        </div>
        <p className="auth-story-note">Acceso con cuenta de paciente.</p>
      </aside>
      <div className="auth-panel app-panel">
        <div className="auth-heading">
          <p className="eyebrow">TU ESPACIO PERSONAL</p>
          <h1 id="auth-title">{isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
          <p>{isRegister
            ? 'Crea tu cuenta para organizar tus próximas citas.'
            : 'Introduce tu usuario y contraseña para acceder a tu agenda.'}</p>
        </div>
        <div
          id="auth-feedback"
          tabIndex="-1"
          role={messageType === 'error' ? 'alert' : 'status'}
          hidden={!message}
          className={`app-alert app-alert--${messageType}`}
        >
          {message}
        </div>
        <form id="auth-form" className="app-form" onSubmit={onSubmit} aria-busy={submitting}>
          <fieldset className="auth-fields" disabled={submitting}>
            {isRegister && (
              <>
                <div className="form-grid">
                  <label htmlFor="auth-name">Nombre
                    <input id="auth-name" name="name" autoComplete="given-name" maxLength="80" />
                  </label>
                  <label htmlFor="auth-lastname">Apellidos
                    <input id="auth-lastname" name="lastname" autoComplete="family-name" maxLength="100" />
                  </label>
                </div>
                <label htmlFor="auth-email">Correo electrónico
                  <input id="auth-email" name="email" type="email" autoComplete="email" placeholder="nombre@ejemplo.com" />
                </label>
                <label htmlFor="auth-phone">Teléfono
                  <input id="auth-phone" name="phone" type="tel" autoComplete="tel" />
                </label>
                <label htmlFor="auth-birth">Fecha de nacimiento (opcional)
                  <input id="auth-birth" name="date" type="date" max={todayAsInputValue()} autoComplete="bday" />
                </label>
              </>
            )}
            <label htmlFor="auth-username">Usuario
              <input
                id="auth-username"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                placeholder="Tu nombre de usuario"
                required
                maxLength="80"
              />
            </label>
            <div className="password-field">
              <label htmlFor="auth-password">Contraseña</label>
              <div className="password-control">
                <input
                  id="auth-password"
                  name="password"
                  type={passwordVisible ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder="Tu contraseña"
                  required
                  minLength="1"
                />
                <button
                  className="password-toggle"
                  type="button"
                  aria-controls="auth-password"
                  aria-pressed={passwordVisible}
                  aria-label={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                >
                  {passwordVisible ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>
            <button className="button button--primary auth-submit" type="submit">
              {submitting ? 'Conectando…' : isRegister ? 'Crear mi cuenta' : 'Entrar en mi cuenta'}
              {' '}<span aria-hidden="true">→</span>
            </button>
          </fieldset>
          <p className="auth-progress" role="status" aria-live="polite">
            {submitting ? 'Un momento, estamos comprobando tus datos…' : ''}
          </p>
        </form>
        <p className="auth-switch">
          {isRegister ? '¿Ya tienes una cuenta?' : '¿Es tu primera visita?'}
          {' '}
          <button
            className="text-button"
            type="button"
            disabled={submitting}
            onClick={() => onModeChange(isRegister ? 'login' : 'register')}
          >
            {isRegister ? 'Inicia sesión' : 'Crea una cuenta'}
          </button>
        </p>
        <p className="auth-footnote">Cierra la sesión al terminar si utilizas un equipo compartido.</p>
      </div>
    </section>
  );
}
