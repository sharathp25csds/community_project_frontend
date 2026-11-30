'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const statusBars = document.querySelectorAll('.scanner-status-bar[data-health-model]');
  if (!statusBars.length) return;

  const updateStatus = async (statusBar) => {
    const statusText = statusBar.querySelector('.scanner-status-text');
    statusBar.dataset.state = 'loading';
    statusText.textContent = 'Checking service status...';

    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_HEALTH}`);
      if (!response.ok) throw new Error(`Health check failed with HTTP ${response.status}`);

      const payload = await response.json();
      const data = payload.data || payload;
      const model = data.models && data.models[statusBar.dataset.healthModel];

      if (model && model.operational === true) {
        statusBar.dataset.state = 'ready';
        statusText.textContent = statusBar.dataset.readyLabel;
      } else {
        statusBar.dataset.state = 'unavailable';
        statusText.textContent = statusBar.dataset.unavailableLabel;
      }
    } catch {
      statusBar.dataset.state = 'unavailable';
      statusText.textContent = statusBar.dataset.unavailableLabel;
    }
  };

  statusBars.forEach((statusBar) => {
    updateStatus(statusBar);
    window.setInterval(() => updateStatus(statusBar), 30000);
  });
});
