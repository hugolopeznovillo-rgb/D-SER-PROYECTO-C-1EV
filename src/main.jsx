import { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.scss';
import { api } from './api/client.js';
import { AuthView } from './components/AuthView.jsx';
import { DashboardView } from './components/DashboardView.jsx';

function App() {
  const [mode, setMode] = useState('login');
  const [feedback, setFeedback] = useState({ message: '', type: 'error' });
  const [dashboard, setDashboard] = useState(null);
  const [dashboardMessage, setDashboardMessage] = useState({ message: '', type: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [preferredCenter, setPreferredCenter] = useState('');

  const handleExpiredSession = useCallback((error) => {
    if (error.status !== 401) return false;
    sessionStorage.removeItem('access_token');
    setDashboard(null);
    setMode('login');
    setFeedback({ message: 'La sesión ha caducado. Inicia sesión de nuevo.', type: 'error' });
    return true;
  }, []);

  const loadDashboard = useCallback(async (message = '', type = 'success') => {
    const [profile, centers, appointments] = await Promise.all([
      api.getProfile(),
      api.getCenters(),
      api.getAppointments(),
    ]);
    setDashboard({ profile, centers, appointments, apiConnected: true });
    setDashboardMessage({ message, type });
  }, []);

  const refreshAfterAction = useCallback(async (message) => {
    try {
      await loadDashboard(message, 'error');
    } catch (error) {
      if (handleExpiredSession(error)) return;
      setDashboard((current) => current && { ...current, apiConnected: false });
      setDashboardMessage({
        message: `${message} No se pudieron actualizar los datos: ${error.message}`,
        type: 'error',
      });
    }
  }, [handleExpiredSession, loadDashboard]);

  useEffect(() => {
    if (!sessionStorage.getItem('access_token')) return;
    let active = true;
    setSubmitting(true);
    loadDashboard().catch((error) => {
      if (!active) return;
      sessionStorage.removeItem('access_token');
      setFeedback({
        message: error.status === 401 || error.status === 422
          ? 'Tu sesión ha caducado. Vuelve a iniciar sesión.'
          : 'No pudimos recuperar tu sesión. Comprueba la conexión e inténtalo de nuevo.',
        type: 'error',
      });
    }).finally(() => {
      if (active) setSubmitting(false);
    });
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.username = values.username.trim();
    if (!values.username) {
      setFeedback({ message: 'Introduce tu nombre de usuario.', type: 'error' });
      return;
    }

    setSubmitting(true);
    setFeedback({ message: '', type: 'error' });
    try {
      if (mode === 'register') {
        if (values.date) values.date = values.date.split('-').reverse().join('/');
        await api.register(values);
        setMode('login');
        setFeedback({ message: 'Cuenta creada. Ya puedes iniciar sesión.', type: 'success' });
      } else {
        const result = await api.login({ username: values.username, password: values.password });
        if (!result.access_token) throw new Error('La API no devolvió un token de acceso.');
        sessionStorage.setItem('access_token', result.access_token);
        try {
          await loadDashboard();
        } catch (error) {
          sessionStorage.removeItem('access_token');
          throw error;
        }
      }
    } catch (error) {
      setFeedback({ message: error.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateCenter(center) {
    try {
      await api.createCenter(center);
      setDashboard((current) => current && {
        ...current,
        centers: [...current.centers, center],
      });
      setPreferredCenter(center.name);
      return '';
    } catch (error) {
      if (handleExpiredSession(error)) return null;
      return error.message;
    }
  }

  async function handleBookAppointment(details) {
    try {
      await api.createAppointment(details);
      await loadDashboard('Cita reservada correctamente.', 'success');
    } catch (error) {
      if (!handleExpiredSession(error)) await refreshAfterAction(error.message);
    }
  }

  async function handleCancelAppointment(details) {
    try {
      await api.cancelAppointment(details);
      await loadDashboard('Cita cancelada correctamente.', 'success');
    } catch (error) {
      if (!handleExpiredSession(error)) await refreshAfterAction(error.message);
    }
  }

  async function handleLoadActivity() {
    try {
      const appointments = await api.getAllAppointments();
      const totals = new Map((dashboard?.centers || []).map((center) => [center.name, 0]));
      for (const { center } of appointments) totals.set(center, (totals.get(center) || 0) + 1);
      return { totals: Array.from(totals), error: '' };
    } catch (error) {
      if (handleExpiredSession(error)) return null;
      return { totals: [], error: error.message };
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('access_token');
    setDashboard(null);
    setMode('login');
    setFeedback({ message: '', type: 'error' });
  }

  return dashboard ? (
    <DashboardView
      state={dashboard}
      message={dashboardMessage.message}
      messageType={dashboardMessage.type}
      preferredCenter={preferredCenter}
      onLogout={handleLogout}
      onCreateCenter={handleCreateCenter}
      onBookAppointment={handleBookAppointment}
      onCancelAppointment={handleCancelAppointment}
      onLoadActivity={handleLoadActivity}
      onExpiredSession={handleExpiredSession}
    />
  ) : (
    <AuthView
      mode={mode}
      message={feedback.message}
      messageType={feedback.type}
      submitting={submitting}
      onSubmit={handleAuthSubmit}
      onModeChange={(nextMode) => {
        setMode(nextMode);
        setFeedback({ message: '', type: 'error' });
      }}
    />
  );
}

createRoot(document.querySelector('#app')).render(<App />);
