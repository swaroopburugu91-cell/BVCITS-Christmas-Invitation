(() => {
  const apiBase = (window.BVCITS_API_URL || '').replace(/\/$/, '');
  const loginPanel = document.querySelector('#login-panel');
  const dashboardPanel = document.querySelector('#dashboard-panel');
  const status = document.querySelector('#status');
  const loginForm = document.querySelector('#login-form');
  const settingsForm = document.querySelector('#settings-form');
  const loginButton = document.querySelector('#login-button');
  const saveButton = document.querySelector('#save-button');
  const dateInput = document.querySelector('#event-date');
  const venueInput = document.querySelector('#venue');
  const tokenKey = 'bvcits_admin_session';
  let token = sessionStorage.getItem(tokenKey);

  function setStatus(message, kind) {
    status.textContent = message;
    status.className = kind || '';
  }

  async function api(path, options) {
    if (!apiBase || apiBase.includes('REPLACE_WITH_WORKER_URL')) {
      throw new Error('The secure admin service has not been configured yet.');
    }
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options && options.headers)
      }
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'The request could not be completed.');
    return result;
  }

  function showLogin() {
    token = null;
    sessionStorage.removeItem(tokenKey);
    dashboardPanel.hidden = true;
    loginPanel.hidden = false;
    setStatus('', '');
  }

  async function showDashboard() {
    await api('/api/session', { method: 'GET' });
    const config = await api('/api/config', { method: 'GET' });
    dateInput.value = config.isoDateTime;
    venueInput.value = config.venue;
    loginPanel.hidden = true;
    dashboardPanel.hidden = false;
    setStatus('', '');
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginButton.disabled = true;
    setStatus('Signing in…', '');
    try {
      const result = await api('/api/login', {
        method: 'POST',
        body: JSON.stringify({
          username: loginForm.elements.username.value.trim(),
          password: loginForm.elements.password.value
        })
      });
      token = result.token;
      sessionStorage.setItem(tokenKey, token);
      loginForm.reset();
      await showDashboard();
    } catch (error) {
      setStatus(error.message, 'error');
    } finally {
      loginButton.disabled = false;
    }
  });

  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    setStatus('Saving event details…', '');
    try {
      const result = await api('/api/config', {
        method: 'POST',
        body: JSON.stringify({
          isoDateTime: dateInput.value,
          venue: venueInput.value.trim()
        })
      });
      dateInput.value = result.config.isoDateTime;
      venueInput.value = result.config.venue;
      setStatus('Event details saved and shared with visitors.', 'success');
    } catch (error) {
      if (error.message.includes('sign-in')) showLogin();
      setStatus(error.message, 'error');
    } finally {
      saveButton.disabled = false;
    }
  });

  document.querySelector('#logout-button').addEventListener('click', async () => {
    try {
      if (token) await api('/api/logout', { method: 'POST' });
    } catch (error) {
      setStatus(error.message, 'error');
    } finally {
      showLogin();
    }
  });

  if (!apiBase || apiBase.includes('REPLACE_WITH_WORKER_URL')) {
    setStatus('The secure admin service has not been configured yet.', 'error');
  } else if (token) {
    showDashboard().catch((error) => {
      showLogin();
      setStatus(error.message, 'error');
    });
  }
})();
