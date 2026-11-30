/**
 * FraudGuard AI - Phishing URL Detection Controller (Model 3)
 * Connects to Pretrained BERT Phishing Model via Express / FastAPI
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  UrlScannerController.init();
});

const UrlScannerController = {
  init() {
    this.cacheElements();
    this.bindEvents();
    this.checkModelHealth();
  },

  cacheElements() {
    this.urlInput = document.getElementById('url-input');
    this.btnScan = document.getElementById('btn-scan-url');
    this.btnClear = document.getElementById('btn-clear-url');
    this.modelStatus = document.getElementById('url-model-status');
    this.modelDot = document.getElementById('url-model-indicator-dot');

    this.resultsEmpty = document.getElementById('url-results-empty');
    this.resultsLoading = document.getElementById('url-loading');
    this.resultsActive = document.getElementById('url-results');

    this.resultBanner = document.getElementById('url-result-banner');
    this.resultLabel = document.getElementById('url-result-label');
    this.resultScore = document.getElementById('url-result-score');
    this.submittedDisplay = document.getElementById('url-submitted-display');
    this.indicatorsList = document.getElementById('url-result-indicators');
    this.recommendationsList = document.getElementById('url-result-recommendations');
    this.presetButtons = document.querySelectorAll('.preset-pill');
  },

  bindEvents() {
    this.btnScan.addEventListener('click', () => this.handleScan());
    this.urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleScan();
    });

    if (this.btnClear) {
      this.btnClear.addEventListener('click', () => {
        this.urlInput.value = '';
        this.showState('empty');
      });
    }

    this.presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.urlInput.value = btn.getAttribute('data-url');
        this.handleScan();
      });
    });
  },

  showState(state) {
    this.resultsEmpty.style.display = state === 'empty' ? 'flex' : 'none';
    this.resultsLoading.style.display = state === 'loading' ? 'flex' : 'none';
    this.resultsActive.style.display = state === 'active' ? 'block' : 'none';
  },

  async checkModelHealth() {
    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_HEALTH}`).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        const models = data.data ? data.data.models : (data.models || {});
        const urlModel = models.model_3_url_phishing || {};
        if (urlModel.loaded || urlModel.operational) {
          this.modelStatus.closest('.scanner-status-bar').dataset.state = 'ready';
          this.modelStatus.textContent = 'Connected · model loaded';
          this.modelStatus.style.color = 'var(--success)';
          this.modelDot.style.background = 'var(--success)';
          return;
        }
      }
    } catch {
      // Offline
    }

    this.modelStatus.closest('.scanner-status-bar').dataset.state = 'unavailable';
    this.modelStatus.textContent = 'ML service unavailable';
    this.modelStatus.style.color = '#DC2626';
    this.modelDot.style.background = '#DC2626';
  },

  async handleScan() {
    const rawUrl = (this.urlInput.value || '').trim();
    if (!rawUrl) {
      Toast.warning('Missing URL', 'Please enter a URL to scan.');
      return;
    }

    if (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')) {
      Toast.warning('Invalid URL Scheme', 'Please include http:// or https:// in the URL.');
      return;
    }

    this.showState('loading');

    let result = null;
    let endpointUrl = `${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_URL_PREDICT}`;

    try {
      const res = await fetch(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: rawUrl })
      }).catch(() => null);

      if (res && res.ok) {
        const json = await res.json();
        result = json.data ? json.data : json;
      } else if (res && res.status === 503) {
        const errJson = await res.json();
        Toast.error('Model Unavailable', errJson.error ? errJson.error.message : 'The required pretrained URL model is unavailable.');
        this.showState('empty');
        return;
      }
    } catch (err) {
      console.error('[URL Scanner] Network error:', err);
    }

    if (!result || result.status === 'model_unavailable') {
      Toast.error('Model Offline', 'The required pretrained model is unavailable. Ensure the FastAPI ML server is running on port 8000.');
      this.showState('empty');
      return;
    }

    this.renderResult(rawUrl, result);
  },

  renderResult(submittedUrl, res) {
    const isPhishing = res.prediction === 'phishing';
    
    // Banner styling
    this.resultBanner.className = isPhishing 
      ? 'result-banner result-banner-phishing'
      : 'result-banner result-banner-safe';
    
    if (res.prediction === 'unable_to_determine') {
      this.resultLabel.textContent = 'UNABLE TO DETERMINE';
    } else {
      this.resultLabel.textContent = isPhishing ? 'POTENTIAL PHISHING DETECTED' : 'NO STRONG PHISHING INDICATORS';
    }
    this.resultLabel.style.color = isPhishing ? 'var(--danger)' : 'var(--success)';
    
    this.resultScore.textContent = typeof res.score === 'number' ? res.score.toFixed(4) : 'N/A';
    this.submittedDisplay.textContent = `Target: ${submittedUrl}`;

    // Indicators
    if (res.indicators && res.indicators.length > 0) {
      this.indicatorsList.innerHTML = res.indicators.map(ind => `
        <li style="display:flex; align-items:flex-start; gap:8px; margin-bottom:6px;">
          <span style="color:var(--warning); font-weight:700;">⚠</span>
          <span>${ind}</span>
        </li>
      `).join('');
    } else {
      this.indicatorsList.innerHTML = `<li style="color:var(--text-dim);">No overt high-risk structural anomalies detected in URL syntax.</li>`;
    }

    // Recommendations
    if (res.safety_recommendations && res.safety_recommendations.length > 0) {
      this.recommendationsList.innerHTML = res.safety_recommendations.map(rec => `
        <li style="margin-bottom:4px;">${rec}</li>
      `).join('');
    } else {
      this.recommendationsList.innerHTML = `<li>Always confirm URL spelling and domain authenticity.</li>`;
    }

    this.showState('active');
  }
};
