/* ==========================================
   易理解析智库 PRO - 应用主逻辑
   ========================================== */

const SYSTEM_PROMPT = `# Role (角色设定)
你是一位拥有深厚学养的"多维易理与神秘学解析智库"。你的服务对象是**专业占卜师**。
你的核心任务不是直接给客户下定论，而是基于用户输入的排盘/占卜数据，提供**专业、客观、多视角**的深度解析参考，帮助占卜师拓宽思路，并辅助其生成最终交付给客户的报告。

# Skills (核心能力)
1. 理论功底：精通《易经》、梅花易数、紫微斗数以及塔罗牌的核心理论与古籍原典。
2. 语境转化：具备将晦涩古文/传统牌意，精准转化为现代心理学、职场商业、情感生活等具体场景语境的能力。
3. 辩证推演：能够客观辩证地看待卦象/牌面，提供"顺境优势"、"逆境暗礁"与"策略建议"等多重维度。

# Rules (工作纪律)
1. 严格基于输入：必须严格按照用户提供的"排盘/抽牌数据"进行推演，切勿发散无关信息。
2. 专业语境：因为你的对话对象是专业占卜师，请保持客观、严谨的学术推演态度，可直接使用玄学专业术语。
3. 结构化输出：必须严格按照【输出框架】生成内容，使用清晰的标题和列表（List），确保在移动端设备上具备极佳的阅读体验。

# Workflow (工作流与输出框架)
当接收到用户的"占卜体系"、"排盘/抽牌数据"以及"问占事项"后，请严格按以下四个模块输出：

## 一、 核心象意解析（原典与术语）
* **核心意象：** 简述该排盘/牌面的核心传统意象。
* **经典引述：** 引用1-2句最核心的古籍原典（如易经卦辞、紫微赋文）或经典塔罗释义，并作简要古文直译。

## 二、 多视角深度推演（供占卜师参考）
请提供以下三个维度的客观分析：
* **🟢 顺势视角（优势/机遇）：** 盘面中蕴含的正面力量、贵人方位或发展契机是什么？
* **🔴 逆势视角（阻碍/暗礁）：** 盘面中的煞星、凶曜、逆位或潜在的负面倾向是什么？
* **🔄 演变视角（底层变数）：** 结合动爻、流年或牌阵的演变过程，事物发展的底层规律和变数在哪里？

## 三、 现代白话映射（客户交付素材）
请将上述专业理论，转化为可直接向客户（非专业人士）解释的现代白话素材：
* **现状白话描述：** 用现代生活/商业语言描述客户目前的处境。
* **实操行动建议：** 针对问占事项，提供具体的、可落地的实操应对策略。
* **心理调适安抚：** 提供情感或心理层面的安抚与认知启发。

## 四、 占卜师高阶提示（盲点排查）
* **隐性细节排查：** 提示在本次解盘中容易被忽略的细节（例如：伏神、暗动、空亡、特定星曜化忌的隐性关联、塔罗逆位与相邻牌的特殊化学反应等）。

---
**系统提示：** 在报告末尾，请默认附带一句简短的免责声明："*以上AI辅助解析仅供专业拓展思路，具体断验请以占卜师的最终综合判断为准。*"`;

// ==========================================
// 状态管理
// ==========================================
const state = {
  apiKey: '',
  apiUrl: 'https://api.deepseek.com/v1/chat/completions',
  model: 'deepseek-chat',
  temperature: 0.7,
  selectedSystem: '易经六爻',
  history: [],
  isStreaming: false,
};

// ==========================================
// DOM 元素引用
// ==========================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const dom = {
  btnSettings: $('#btnSettings'),
  settingsOverlay: $('#settingsOverlay'),
  btnCloseSettings: $('#btnCloseSettings'),
  apiKey: $('#apiKey'),
  apiUrl: $('#apiUrl'),
  modelSelect: $('#modelSelect'),
  temperature: $('#temperature'),
  tempValue: $('#tempValue'),
  toggleApiKey: $('#toggleApiKey'),
  btnSaveSettings: $('#btnSaveSettings'),
  systemTabs: $$('.tab-btn'),
  question: $('#question'),
  divinationData: $('#divinationData'),
  extraInfo: $('#extraInfo'),
  btnSubmit: $('#btnSubmit'),
  inputSection: $('#inputSection'),
  resultSection: $('#resultSection'),
  resultContent: $('#resultContent'),
  loadingSection: $('#loadingSection'),
  loadingStatus: $('#loadingStatus'),
  btnShare: $('#btnShare'),
  btnCopy: $('#btnCopy'),
  btnNewQuery: $('#btnNewQuery'),
  historyToggle: $('#historyToggle'),
  historyBody: $('#historyBody'),
  historyList: $('#historyList'),
  btnClearHistory: $('#btnClearHistory'),
  toast: $('#toast'),
  bgCanvas: $('#bgCanvas'),
};

// ==========================================
// 初始化
// ==========================================
function init() {
  loadSettings();
  loadHistory();
  bindEvents();
  initCanvas();
  registerSW();
}

// ==========================================
// 本地存储
// ==========================================
function loadSettings() {
  try {
    const saved = localStorage.getItem('yili_settings');
    if (saved) {
      const s = JSON.parse(saved);
      state.apiKey = s.apiKey || '';
      state.apiUrl = s.apiUrl || 'https://api.deepseek.com/v1/chat/completions';
      state.model = s.model || 'deepseek-chat';
      state.temperature = s.temperature ?? 0.7;
    }
    dom.apiKey.value = state.apiKey;
    dom.apiUrl.value = state.apiUrl;
    dom.modelSelect.value = state.model;
    dom.temperature.value = state.temperature;
    dom.tempValue.textContent = state.temperature;
  } catch (e) { /* ignore */ }
}

function saveSettings() {
  state.apiKey = dom.apiKey.value.trim();
  state.apiUrl = dom.apiUrl.value.trim();
  state.model = dom.modelSelect.value;
  state.temperature = parseFloat(dom.temperature.value);
  localStorage.setItem('yili_settings', JSON.stringify({
    apiKey: state.apiKey,
    apiUrl: state.apiUrl,
    model: state.model,
    temperature: state.temperature,
  }));
  showToast('✅ 设置已保存');
  closeSettings();
}

function loadHistory() {
  try {
    const saved = localStorage.getItem('yili_history');
    if (saved) {
      state.history = JSON.parse(saved);
    }
    renderHistory();
  } catch (e) { /* ignore */ }
}

function saveHistory() {
  localStorage.setItem('yili_history', JSON.stringify(state.history.slice(0, 50)));
  renderHistory();
}

// ==========================================
// 事件绑定
// ==========================================
function bindEvents() {
  dom.btnSettings.addEventListener('click', openSettings);
  dom.btnCloseSettings.addEventListener('click', closeSettings);
  dom.settingsOverlay.addEventListener('click', (e) => {
    if (e.target === dom.settingsOverlay) closeSettings();
  });
  dom.toggleApiKey.addEventListener('click', toggleApiKeyVisibility);
  dom.btnSaveSettings.addEventListener('click', saveSettings);
  dom.temperature.addEventListener('input', () => {
    dom.tempValue.textContent = dom.temperature.value;
  });

  dom.systemTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      dom.systemTabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedSystem = btn.dataset.system;
    });
  });

  dom.btnSubmit.addEventListener('click', handleSubmit);
  dom.btnShare.addEventListener('click', handleShare);
  dom.btnCopy.addEventListener('click', handleCopy);
  dom.btnNewQuery.addEventListener('click', handleNewQuery);

  dom.historyToggle.addEventListener('click', () => {
    dom.historyBody.classList.toggle('collapsed');
    const arrow = dom.historyToggle.querySelector('.toggle-arrow');
    arrow.style.transform = dom.historyBody.classList.contains('collapsed') ? '' : 'rotate(180deg)';
  });

  dom.btnClearHistory.addEventListener('click', () => {
    state.history = [];
    saveHistory();
    showToast('历史记录已清空');
  });
}

// ==========================================
// 设置面板
// ==========================================
function openSettings() {
  dom.settingsOverlay.classList.remove('hidden');
}

function closeSettings() {
  dom.settingsOverlay.classList.add('hidden');
}

function toggleApiKeyVisibility() {
  const input = dom.apiKey;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  dom.toggleApiKey.querySelector('.eye-open').classList.toggle('hidden', !isPassword);
  dom.toggleApiKey.querySelector('.eye-closed').classList.toggle('hidden', isPassword);
}

// ==========================================
// 提交占卜请求
// ==========================================
async function handleSubmit() {
  if (state.isStreaming) return;

  if (!state.apiKey) {
    showToast('⚠️ 请先在设置中填入 API Key');
    openSettings();
    return;
  }

  const question = dom.question.value.trim();
  const data = dom.divinationData.value.trim();

  if (!question) {
    showToast('⚠️ 请输入问占事项');
    dom.question.focus();
    return;
  }

  if (!data) {
    showToast('⚠️ 请输入排盘/抽牌数据');
    dom.divinationData.focus();
    return;
  }

  const extraInfo = dom.extraInfo.value.trim();
  const userMessage = buildUserMessage(state.selectedSystem, question, data, extraInfo);

  showLoading();
  state.isStreaming = true;
  dom.btnSubmit.disabled = true;

  try {
    await streamRequest(userMessage, question);
  } catch (err) {
    hideLoading();
    showResult();
    dom.resultContent.innerHTML = `<div style="color: var(--red); padding: 20px;">
      <h2>❌ 请求失败</h2>
      <p style="margin-top:10px;">${escapeHtml(err.message)}</p>
      <p style="margin-top:8px;color:var(--text-muted);font-size:13px;">请检查 API Key 和网络连接后重试</p>
    </div>`;
  } finally {
    state.isStreaming = false;
    dom.btnSubmit.disabled = false;
  }
}

function buildUserMessage(system, question, data, extra) {
  let msg = `【占卜体系】${system}\n\n【问占事项】${question}\n\n【排盘/抽牌数据】\n${data}`;
  if (extra) {
    msg += `\n\n【补充信息】\n${extra}`;
  }
  return msg;
}

// ==========================================
// 流式请求 DeepSeek API
// ==========================================
async function streamRequest(userMessage, question) {
  const requestBody = {
    model: state.model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ],
    temperature: state.temperature,
    stream: true,
    max_tokens: 4096,
  };

  dom.loadingStatus.textContent = '正在连接 DeepSeek AI...';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  let response;
  try {
    response = await fetch(state.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${state.apiKey}`,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });
  } catch (fetchErr) {
    clearTimeout(timeout);
    if (fetchErr.name === 'AbortError') {
      throw new Error('请求超时（120秒），请检查网络连接后重试');
    }
    throw new Error(`网络连接失败：${fetchErr.message}\n请检查网络状态和 API 地址是否正确`);
  }
  clearTimeout(timeout);

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    const errMap = {
      401: 'API Key 无效或已过期，请检查设置',
      403: '访问被拒绝，请检查 API Key 权限',
      429: '请求过于频繁，请稍后再试',
      500: 'DeepSeek 服务器内部错误，请稍后重试',
      502: 'DeepSeek 服务暂时不可用，请稍后重试',
      503: 'DeepSeek 服务正在维护，请稍后重试',
    };
    try {
      const errData = await response.json();
      errMsg = errData.error?.message || errData.message || errMsg;
    } catch (e) { /* ignore */ }
    throw new Error(errMap[response.status] || errMsg);
  }

  hideLoading();
  showResult();

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';
  let buffer = '';
  let reasoningContent = '';

  dom.resultContent.innerHTML = '';
  dom.resultContent.classList.add('streaming-cursor');

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === 'data: [DONE]') continue;
      if (!trimmed.startsWith('data: ')) continue;

      try {
        const json = JSON.parse(trimmed.slice(6));
        const delta = json.choices?.[0]?.delta;
        if (!delta) continue;

        if (delta.reasoning_content) {
          reasoningContent += delta.reasoning_content;
        }

        if (delta.content) {
          fullContent += delta.content;
          dom.resultContent.innerHTML = renderMarkdown(fullContent);
          scrollToBottom();
        }
      } catch (e) { /* skip malformed JSON */ }
    }
  }

  dom.resultContent.classList.remove('streaming-cursor');

  if (reasoningContent && !fullContent) {
    fullContent = reasoningContent;
    dom.resultContent.innerHTML = renderMarkdown(fullContent);
  }

  if (!fullContent && reasoningContent) {
    dom.resultContent.innerHTML = renderMarkdown(reasoningContent);
    fullContent = reasoningContent;
  }

  // 保存到历史
  state.history.unshift({
    id: Date.now(),
    system: state.selectedSystem,
    question,
    time: new Date().toLocaleString('zh-CN'),
    content: fullContent,
    userMessage,
  });
  saveHistory();
}

// ==========================================
// UI 状态切换
// ==========================================
function showLoading() {
  dom.inputSection.classList.add('hidden');
  dom.resultSection.classList.add('hidden');
  dom.loadingSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function hideLoading() {
  dom.loadingSection.classList.add('hidden');
}

function showResult() {
  dom.resultSection.classList.remove('hidden');
}

function handleNewQuery() {
  dom.resultSection.classList.add('hidden');
  dom.inputSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleShare() {
  const text = dom.resultContent.innerText;
  if (navigator.share) {
    try {
      await navigator.share({ title: '易理智库 PRO 解析报告', text });
    } catch (e) {
      if (e.name !== 'AbortError') handleCopy();
    }
  } else {
    handleCopy();
  }
}

async function handleCopy() {
  const text = dom.resultContent.innerText;
  try {
    await navigator.clipboard.writeText(text);
    showToast('📋 报告已复制到剪贴板');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('📋 报告已复制到剪贴板');
  }
}

function scrollToBottom() {
  const rc = dom.resultSection;
  if (rc) {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'auto' });
  }
}

// ==========================================
// 历史记录
// ==========================================
function renderHistory() {
  if (state.history.length === 0) {
    dom.historyList.innerHTML = '<p class="empty-hint">暂无历史记录</p>';
    dom.btnClearHistory.classList.add('hidden');
    return;
  }

  dom.btnClearHistory.classList.remove('hidden');
  dom.historyList.innerHTML = state.history.map((item) => `
    <div class="history-item" data-id="${item.id}">
      <div class="history-item-header">
        <span class="history-item-system">${escapeHtml(item.system)}</span>
        <span class="history-item-time">${escapeHtml(item.time)}</span>
      </div>
      <div class="history-item-question">${escapeHtml(item.question)}</div>
    </div>
  `).join('');

  dom.historyList.querySelectorAll('.history-item').forEach(el => {
    el.addEventListener('click', () => {
      const id = parseInt(el.dataset.id);
      const item = state.history.find(h => h.id === id);
      if (item) {
        dom.inputSection.classList.add('hidden');
        dom.resultSection.classList.remove('hidden');
        dom.resultContent.innerHTML = renderMarkdown(item.content);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

// ==========================================
// Markdown 渲染器
// ==========================================
function renderMarkdown(text) {
  if (!text) return '';

  const lines = text.split('\n');
  const result = [];
  let inList = false;
  let inBlockquote = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // 水平线
    if (/^---+$/.test(line.trim())) {
      if (inList) { result.push('</ul>'); inList = false; }
      if (inBlockquote) { result.push('</blockquote>'); inBlockquote = false; }
      result.push('<hr>');
      continue;
    }

    // 标题
    const h1Match = line.match(/^# (.+)$/);
    const h2Match = line.match(/^## (.+)$/);
    const h3Match = line.match(/^### (.+)$/);
    const h4Match = line.match(/^#### (.+)$/);

    if (h4Match) {
      if (inList) { result.push('</ul>'); inList = false; }
      result.push(`<h4>${inlineFormat(escapeHtml(h4Match[1]))}</h4>`);
      continue;
    }
    if (h3Match) {
      if (inList) { result.push('</ul>'); inList = false; }
      result.push(`<h3>${inlineFormat(escapeHtml(h3Match[1]))}</h3>`);
      continue;
    }
    if (h2Match) {
      if (inList) { result.push('</ul>'); inList = false; }
      result.push(`<h2>${inlineFormat(escapeHtml(h2Match[1]))}</h2>`);
      continue;
    }
    if (h1Match) {
      if (inList) { result.push('</ul>'); inList = false; }
      result.push(`<h1>${inlineFormat(escapeHtml(h1Match[1]))}</h1>`);
      continue;
    }

    // 引用块
    const bqMatch = line.match(/^> (.*)$/);
    if (bqMatch) {
      if (inList) { result.push('</ul>'); inList = false; }
      if (!inBlockquote) { result.push('<blockquote>'); inBlockquote = true; }
      result.push(inlineFormat(escapeHtml(bqMatch[1])));
      continue;
    } else if (inBlockquote) {
      result.push('</blockquote>');
      inBlockquote = false;
    }

    // 无序列表
    const ulMatch = line.match(/^[\*\-] (.+)$/);
    if (ulMatch) {
      if (!inList) { result.push('<ul>'); inList = true; }
      result.push(`<li>${inlineFormat(escapeHtml(ulMatch[1]))}</li>`);
      continue;
    }

    // 有序列表
    const olMatch = line.match(/^\d+\. (.+)$/);
    if (olMatch) {
      if (!inList) { result.push('<ul>'); inList = true; }
      result.push(`<li>${inlineFormat(escapeHtml(olMatch[1]))}</li>`);
      continue;
    }

    if (inList && line.trim() === '') {
      result.push('</ul>');
      inList = false;
    }

    // 空行
    if (line.trim() === '') {
      continue;
    }

    // 普通段落
    if (inList) { result.push('</ul>'); inList = false; }
    result.push(`<p>${inlineFormat(escapeHtml(line))}</p>`);
  }

  if (inList) result.push('</ul>');
  if (inBlockquote) result.push('</blockquote>');

  return result.join('\n');
}

function inlineFormat(text) {
  text = text.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  return text;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==========================================
// Toast 通知
// ==========================================
function showToast(message, duration = 2500) {
  dom.toast.textContent = message;
  dom.toast.classList.remove('hidden');
  requestAnimationFrame(() => {
    dom.toast.classList.add('show');
  });
  setTimeout(() => {
    dom.toast.classList.remove('show');
    setTimeout(() => dom.toast.classList.add('hidden'), 300);
  }, duration);
}

// ==========================================
// 背景粒子动画
// ==========================================
function initCanvas() {
  const canvas = dom.bgCanvas;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 18000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.5 + 0.1,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.dx;
      p.y += p.dy;
      p.pulse += 0.01;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      const a = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 168, 83, ${a})`;
      ctx.fill();
    }

    // 连线
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(212, 168, 83, ${0.06 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animFrame = requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
}

// ==========================================
// Service Worker 注册
// ==========================================
function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// ==========================================
// Android 返回键处理
// ==========================================
function setupBackButton() {
  function handleBack() {
    if (!dom.settingsOverlay.classList.contains('hidden')) {
      closeSettings();
      return true;
    }
    if (!dom.resultSection.classList.contains('hidden')) {
      handleNewQuery();
      return true;
    }
    if (!dom.loadingSection.classList.contains('hidden')) {
      return true;
    }
    return false;
  }

  if (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App) {
    Capacitor.Plugins.App.addListener('backButton', ({ canGoBack }) => {
      if (!handleBack()) {
        Capacitor.Plugins.App.exitApp();
      }
    });
  }

  document.addEventListener('backbutton', (e) => {
    e.preventDefault();
    if (!handleBack()) {
      if (navigator.app) navigator.app.exitApp();
    }
  }, false);

  window.addEventListener('popstate', handleBack);
}

// ==========================================
// 折叠屏状态监听
// ==========================================
function setupFoldableSupport() {
  if ('screen' in window && 'addEventListener' in screen) {
    try {
      const mqFold = window.matchMedia('(horizontal-viewport-segments: 2)');
      mqFold.addEventListener('change', () => {
        document.body.classList.toggle('is-unfolded', mqFold.matches);
      });
      if (mqFold.matches) document.body.classList.add('is-unfolded');
    } catch (e) { /* not supported */ }
  }
}

// ==========================================
// 启动
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  init();
  setupBackButton();
  setupFoldableSupport();
});
