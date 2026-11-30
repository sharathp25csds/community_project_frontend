/**
 * FraudGuard AI - Scam Category Classification Controller (Model 4)
 * Connects to Pretrained DeBERTa-v3 Zero-Shot Model via Express / FastAPI
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  ScamCategoryController.init();
});

const ScamCategoryController = {
  init() {
    this.cacheElements();
    this.bindEvents();
    this.checkModelHealth();
  },

  cacheElements() {
    this.textInput = document.getElementById('category-text-input');
    this.charCount = document.getElementById('category-char-count');
    this.btnAnalyze = document.getElementById('btn-analyze-category');
    this.btnClear = document.getElementById('btn-clear-category');
    this.modelStatus = document.getElementById('category-model-status');
    this.modelDot = document.getElementById('category-model-indicator-dot');

    this.resultsEmpty = document.getElementById('category-results-empty');
    this.resultsLoading = document.getElementById('category-loading');
    this.resultsActive = document.getElementById('category-results');

    this.topResult = document.getElementById('category-top-result');
    this.topScore = document.getElementById('category-top-score');
    this.explanation = document.getElementById('category-explanation');
    this.allScoresContainer = document.getElementById('category-all-scores');
    this.guidanceList = document.getElementById('category-guidance');
    this.presetButtons = document.querySelectorAll('.preset-pill');
  },

  bindEvents() {
    this.textInput.addEventListener('input', () => {
      const len = this.textInput.value.length;
      this.charCount.textContent = `${len} / 2500 chars`;
    });

    this.btnAnalyze.addEventListener('click', () => this.handleAnalyze());

    if (this.btnClear) {
      this.btnClear.addEventListener('click', () => {
        this.textInput.value = '';
        this.charCount.textContent = '0 / 2500 chars';
        this.showState('empty');
      });
    }

    this.presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-text');
        this.textInput.value = text;
        this.charCount.textContent = `${text.length} / 2500 chars`;
        this.handleAnalyze();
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
        const catModel = models.model_4_scam_category || {};
        if (catModel.loaded) {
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

  async handleAnalyze() {
    const rawText = (this.textInput.value || '').trim();
    if (!rawText) {
      Toast.warning('Missing Text', 'Please enter text to analyze.');
      return;
    }

    if (rawText.length < 5) {
      Toast.warning('Text Too Short', 'Please enter at least 5 characters for meaningful category analysis.');
      return;
    }

    this.showState('loading');

    let result = null;
    let endpointUrl = `${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_CATEGORY_PREDICT}`;

    try {
      const res = await fetch(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawText })
      }).catch(() => null);

      if (res && res.ok) {
        const json = await res.json();
        result = json.data ? json.data : json;
      } else if (res && res.status === 503) {
        const errJson = await res.json();
        Toast.error('Model Unavailable', errJson.error ? errJson.error.message : 'The required category model is unavailable.');
        this.showState('empty');
        return;
      }
    } catch (err) {
      console.error('[Category Classifier] Network error:', err);
    }

    if (!result || result.status === 'model_unavailable') {
      Toast.error('Model Offline', 'The required pretrained model is unavailable. Ensure the FastAPI ML server is running on port 8000.');
      this.showState('empty');
      return;
    }

    this.renderResult(result);
  },

  renderResult(res) {
    this.topResult.textContent = res.top_category || res.topCategory || res.label || 'Uncertain';
    const scoreVal = typeof res.top_score === 'number'
      ? res.top_score
      : (typeof res.topScore === 'number'
        ? res.topScore
        : (typeof res.confidence === 'number' ? res.confidence : null));
    this.topScore.textContent = typeof scoreVal === 'number' ? scoreVal.toFixed(4) : 'N/A';
    this.explanation.textContent = res.explanation || 'Zero-shot classification completed.';

    // Render all scores distribution bars
    const scores = res.all_scores || res.allScores || [];
    if (scores.length > 0) {
      this.allScoresContainer.innerHTML = scores.map(item => {
        const pct = Math.round(item.score * 100);
        const isTop = item.category === (res.top_category || res.label);
        const barColor = isTop ? 'var(--primary)' : 'rgba(255, 255, 255, 0.2)';
        const textColor = isTop ? 'var(--text-main)' : 'var(--text-muted)';
        const fontWeight = isTop ? '700' : '500';

        return `
          <div style="display:flex; flex-direction:column; gap:3px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:${textColor}; font-weight:${fontWeight};">
              <span>${item.category}</span>
              <span style="font-family:var(--font-mono);">${item.score.toFixed(4)} (${pct}%)</span>
            </div>
            <div style="width:100%; height:6px; background:rgba(255,255,255,0.06); border-radius:3px; overflow:hidden;">
              <div style="width:${pct}%; height:100%; background:${barColor}; border-radius:3px; transition:width 0.4s ease;"></div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      this.allScoresContainer.innerHTML = '<div style="color:var(--text-dim); font-size:0.8rem;">No secondary scores available.</div>';
    }

    // Safety Guidance
    const guidance = res.safety_guidance || [];
    if (guidance.length > 0) {
      this.guidanceList.innerHTML = guidance.map(g => `
        <li style="margin-bottom:4px;">${g}</li>
      `).join('');
    } else {
      this.guidanceList.innerHTML = '<li>Do not send funds or disclose private credentials in response to unsolicited demands.</li>';
    }

    this.showState('active');
  }
};
