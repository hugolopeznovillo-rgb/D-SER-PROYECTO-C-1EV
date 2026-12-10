const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/+$/, '');

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = sessionStorage.getItem('access_token');

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error('El servidor está tardando demasiado. Inténtalo de nuevo en unos segundos.');
    }
    if (error instanceof TypeError) {
      throw new Error('No pudimos conectar con el servidor. Comprueba la conexión e inténtalo de nuevo.');
    }
    throw error;
  }

  const responseText = await response.text();
  let data;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message = data && typeof data === 'object'
      ? data.error || data.msg
      : data;
    const error = new Error(message || `La API respondió con HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  if (responseText && typeof data === 'string') {
    throw new Error('La API devolvió una respuesta que no es JSON válido.');
  }

  return data;
}

export const api = {
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  register: (details) => request('/register', { method: 'POST', body: details }),
  getProfile: () => request('/profile'),
  getCenters: () => request('/centers'),
  createCenter: (center) => request('/centers', { method: 'POST', body: center }),
  getAppointments: () => request('/date/getByUser'),
  getAppointmentsByDay: (day) => request('/date/getByDay', { method: 'POST', body: { day } }),
  getAllAppointments: () => request('/dates'),
  createAppointment: (details) => request('/date/create', { method: 'POST', body: details }),
  cancelAppointment: (details) => request('/date/delete', { method: 'POST', body: details }),
};
