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
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`No se pudo conectar con la API (${API_BASE_URL}). Comprueba que Docker está levantado.`);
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
  checkConnection: () => request('/apispec_1.json'),
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  register: (details) => request('/register', { method: 'POST', body: details }),
  getProfile: () => request('/profile'),
  getCenters: () => request('/centers'),
  getAppointments: () => request('/date/getByUser'),
  createAppointment: (details) => request('/date/create', { method: 'POST', body: details }),
  cancelAppointment: (details) => request('/date/delete', { method: 'POST', body: details }),
};
