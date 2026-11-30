/**
 * FraudGuard AI - Scam Report Text Classifier Controller
 * Model 8: Standalone Text Classification using Pretrained DeBERTa-v3
 * 
 * Features:
 * - Real model inference via backend endpoint
 * - Input validation & sample presets
 * - Displays category, confidence match score, explanation, and safety guidance
 * - Zero database storage / no community reporting
 */

document.addEventListener('DOMContentLoaded', () => {
  Navbar.render('navbar-mount');
  if (typeof Footer !== 'undefined') Footer.render('footer-mount');

  const textInput = document.getElementById('report-text-input');
  const charCount = document.getElementById('report-char-count');
  const classifyBtn = document.getElementById('btn-classify-report');
  const clearBtn = document.getElementById('btn-clear-report');
  const presets = document.querySelectorAll('.preset-pill');

  const placeholder = document.getElementById('report-result-placeholder');
  const loadingBox = document.getElementById('report-loading-box');
  const resultPanel = document.getElementById('report-result-panel');
  const categoryName = document.getElementById('report-category-name');
  const scoreBadge = document.getElementById('report-score-badge');
  const explanationText = document.getElementById('report-explanation-text');
  const guidanceList = document.getElementById('report-guidance-list');
  const modelStatus = document.getElementById('report-text-model-status');
  const modelDot = document.getElementById('report-text-model-dot');

  async function refreshModelStatus() {
    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_HEALTH}`);
      if (!res.ok) throw new Error('Health check failed');
      const payload = await res.json();
      const data = payload.data || payload;
      const ready = data.models && data.models.model_8_report_text &&
        data.models.model_8_report_text.operational === true;
      modelStatus.textContent = ready
        ? 'DeBERTa-v3 NLI engine ready'
        : 'Service Offline or Unavailable';
      modelStatus.closest('.scanner-status-bar').dataset.state = ready ? 'ready' : 'unavailable';
      modelStatus.style.color = ready ? 'var(--success)' : '#DC2626';
      modelDot.style.background = ready ? 'var(--success)' : '#DC2626';
    } catch {
      modelStatus.textContent = 'ML service unavailable';
      modelStatus.closest('.scanner-status-bar').dataset.state = 'unavailable';
      modelStatus.style.color = '#DC2626';
      modelDot.style.background = '#DC2626';
    }
  }
  refreshModelStatus();
  setInterval(refreshModelStatus, 30000);

  // Character counter
  textInput.addEventListener('input', () => {
    charCount.textContent = `${textInput.value.length} / 2500 chars`;
  });

  // Presets
  presets.forEach(p => {
    p.addEventListener('click', () => {
      textInput.value = p.getAttribute('data-text') || '';
      charCount.textContent = `${textInput.value.length} / 2500 chars`;
      Toast.info('Sample Loaded', 'Incident description preset loaded.');
    });
  });

  // Clear
  clearBtn.addEventListener('click', () => {
    textInput.value = '';
    charCount.textContent = '0 / 2500 chars';
    placeholder.style.display = 'block';
    loadingBox.style.display = 'none';
    resultPanel.style.display = 'none';
    Toast.info('Cleared', 'Input field reset.');
  });

  // Submit Classification
  classifyBtn.addEventListener('click', async () => {
    const text = textInput.value.trim();
    if (!text) {
      Toast.warning('Input Required', 'Please enter an incident description to classify.');
      textInput.focus();
      return;
    }

    if (text.length < 10) {
      Toast.warning('Content Too Short', 'Please enter at least 10 characters for meaningful classification.');
      return;
    }

    placeholder.style.display = 'none';
    loadingBox.style.display = 'block';
    resultPanel.style.display = 'none';
    classifyBtn.disabled = true;

    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}${CONFIG.ENDPOINTS.ML_CATEGORY_PREDICT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!res || !res.ok) {
        throw new Error(`Service returned HTTP ${res ? res.status : 'error'}`);
      }

      const rawData = await res.json();
      const data = rawData.data || rawData;

      loadingBox.style.display = 'none';
      resultPanel.style.display = 'block';
      classifyBtn.disabled = false;

      if (data.status === 'model_unavailable') {
        categoryName.textContent = 'Unable to Determine';
        scoreBadge.textContent = 'Score: N/A';
        scoreBadge.className = 'badge badge-warning';
        explanationText.textContent = data.message || 'The shared classification model is unavailable.';
        guidanceList.innerHTML = '<li>• Try again after the ML service is available.</li>';
        return;
      }

      const topCategory = typeof data.top_category === 'string' ? data.top_category :
        (typeof data.topCategory === 'string' ? data.topCategory :
          (typeof data.label === 'string' ? data.label : 'Uncertain'));
      categoryName.textContent = topCategory;
      if (typeof data.top_score === 'number') {
        const score = Math.round(data.top_score * 100);
        scoreBadge.textContent = `Match: ${score}%`;
        scoreBadge.className = score >= 70 ? 'badge badge-danger' : 'badge badge-warning';
      } else {
        scoreBadge.textContent = 'Match: N/A';
        scoreBadge.className = 'badge badge-warning';
      }

      explanationText.textContent = data.explanation ||
        `The DeBERTa classifier returned '${topCategory}' as the strongest semantic category match.`;

      const guidance = data.safety_guidance || [];
      guidanceList.innerHTML = guidance.length > 0
        ? guidance.map(g => `<li style="display:flex; gap:6px;"><span style="color:var(--primary);">•</span> ${g}</li>`).join('')
        : '<li>• Verify sender identity through official channels before sharing credentials or sending funds.</li>';

      Toast.success('Classification Complete', `Identified as: ${data.top_category}`);
    } catch (err) {
      loadingBox.style.display = 'none';
      placeholder.style.display = 'block';
      classifyBtn.disabled = false;
      Toast.error('Classification Error', err.message || 'Failed to connect to classification service.');
    }
  });
});
