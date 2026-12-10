import { escapeHtml } from '../utils/escapeHtml.js';
import { todayAsInputValue } from '../utils/dates.js';

export function authView({ mode, message = '', messageType = 'error' }) {
  const isRegister = mode === 'register';

  return `
    <section class="auth-layout" aria-labelledby="auth-title">
      <aside class="auth-story" aria-labelledby="story-title">
        <p class="auth-kicker">D-SER · SERVICIOS AL PACIENTE</p>
        <h2 id="story-title">Portal de citas médicas</h2>
        <p>Consulta las horas disponibles por centro, reserva una visita y revisa tus citas desde tu cuenta.</p>
        <div class="auth-art" aria-hidden="true">
          <div class="auth-orbit"></div>
          <div class="auth-calendar"><span>AGENDA MÉDICA</span><strong>Consultas</strong><div>Reserva · Consulta · Cancelación</div></div>
          <span class="auth-art-badge">Centros médicos</span>
        </div>
        <p class="auth-story-note">Acceso con cuenta de paciente.</p>
      </aside>
      <div class="auth-panel app-panel">
        <div class="auth-heading">
          <p class="eyebrow">TU ESPACIO PERSONAL</p>
          <h1 id="auth-title">${isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
          <p>${isRegister ? 'Crea tu cuenta para organizar tus próximas citas.' : 'Introduce tu usuario y contraseña para acceder a tu agenda.'}</p>
        </div>
        <div id="auth-feedback" tabindex="-1" role="${messageType === 'error' ? 'alert' : 'status'}" ${message ? '' : 'hidden'} class="app-alert app-alert--${messageType}">${escapeHtml(message)}</div>
        <form id="auth-form" class="app-form">
          <fieldset class="auth-fields">
            ${isRegister ? `
              <div class="form-grid">
                <label for="auth-name">Nombre<input id="auth-name" name="name" autocomplete="given-name" maxlength="80"></label>
                <label for="auth-lastname">Apellidos<input id="auth-lastname" name="lastname" autocomplete="family-name" maxlength="100"></label>
              </div>
              <label for="auth-email">Correo electrónico<input id="auth-email" name="email" type="email" autocomplete="email" placeholder="nombre@ejemplo.com"></label>
              <label for="auth-phone">Teléfono<input id="auth-phone" name="phone" type="tel" autocomplete="tel"></label>
              <label for="auth-birth">Fecha de nacimiento (opcional)<input id="auth-birth" name="date" type="date" max="${todayAsInputValue()}" autocomplete="bday"></label>
            ` : ''}
            <label for="auth-username">Usuario<input id="auth-username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Tu nombre de usuario" required maxlength="80"></label>
            <div class="password-field">
              <label for="auth-password">Contraseña</label>
              <div class="password-control">
                <input id="auth-password" name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" placeholder="Tu contraseña" required minlength="1">
                <button class="password-toggle" type="button" data-toggle-password aria-controls="auth-password" aria-pressed="false" aria-label="Mostrar contraseña">Mostrar</button>
              </div>
            </div>
            <button class="button button--primary auth-submit" type="submit">${isRegister ? 'Crear mi cuenta' : 'Entrar en mi cuenta'} <span aria-hidden="true">→</span></button>
          </fieldset>
          <p class="auth-progress" role="status" aria-live="polite"></p>
        </form>
        <p class="auth-switch">${isRegister ? '¿Ya tienes una cuenta?' : '¿Es tu primera visita?'}
          <button class="text-button" type="button" data-mode="${isRegister ? 'login' : 'register'}">${isRegister ? 'Inicia sesión' : 'Crea una cuenta'}</button>
        </p>
        <p class="auth-footnote">Cierra la sesión al terminar si utilizas un equipo compartido.</p>
      </div>
    </section>
  `;
}
