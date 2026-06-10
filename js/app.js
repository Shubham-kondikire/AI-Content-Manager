// =============================================
//   ContentAI - AI-Powered Content Manager
//   Author: Shubham Shivaji Kondikire
//   Intern ID: CITS1700
//   Project: Internship Project 4
// =============================================

// ---- STATE ----
let savedContent = JSON.parse(localStorage.getItem('contentai_saved')) || [];
let totalGenerated = parseInt(localStorage.getItem('contentai_total')) || 0;
let currentContent = '';
let currentType = '';

// ---- TEMPLATES ----
const templates = [
  {
    icon: '📝',
    name: 'Blog Post',
    type: 'blog',
    desc: 'Write engaging blog posts on any topic with proper structure and SEO optimization.',
    prompt: 'Write a detailed blog post about the benefits of digital marketing for small businesses',
    tone: 'Informative',
    length: 'long'
  },
  {
    icon: '📱',
    name: 'Social Media Post',
    type: 'social',
    desc: 'Create viral social media content for Instagram, Twitter, LinkedIn and more.',
    prompt: 'Create an engaging Instagram post about a new product launch for a fitness brand',
    tone: 'Casual',
    length: 'short'
  },
  {
    icon: '📧',
    name: 'Email Newsletter',
    type: 'email',
    desc: 'Write professional email campaigns that drive opens and conversions.',
    prompt: 'Write a welcome email for new subscribers of a coding tutorial newsletter',
    tone: 'Friendly',
    length: 'medium'
  },
  {
    icon: '📢',
    name: 'Ad Copy',
    type: 'ad',
    desc: 'Craft compelling advertisement copy that converts visitors into customers.',
    prompt: 'Write persuasive ad copy for a new mobile app that helps people track their expenses',
    tone: 'Persuasive',
    length: 'short'
  },
  {
    icon: '🛍️',
    name: 'Product Description',
    type: 'product',
    desc: 'Write compelling product descriptions that highlight features and benefits.',
    prompt: 'Write a product description for wireless noise-cancelling headphones for students',
    tone: 'Professional',
    length: 'medium'
  },
  {
    icon: '🔍',
    name: 'SEO Meta Description',
    type: 'seo',
    desc: 'Create optimized meta descriptions to improve search engine rankings.',
    prompt: 'Write an SEO meta description for a web development agency homepage',
    tone: 'Professional',
    length: 'short'
  }
];

// ---- PROMPT HINTS ----
const promptHints = {
  blog:    '💡 Tip: Include your topic, target audience, and key points to cover.',
  social:  '💡 Tip: Mention the platform (Instagram/Twitter/LinkedIn) and your brand/product.',
  email:   '💡 Tip: Specify the email purpose, recipient type, and call-to-action.',
  ad:      '💡 Tip: Include product name, key benefit, and target audience.',
  product: '💡 Tip: Mention product name, key features, and target buyer.',
  seo:     '💡 Tip: Include page topic, main keyword, and page purpose.'
};

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  updateDashboard();
  renderRecentContent();
  renderTemplates();
  updatePromptHint();
});

// ---- NAVIGATION ----
function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      const sec = this.getAttribute('data-section');
      if (!sec) return;
      showSection(sec);
    });
  });
}

function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.getAttribute('data-section') === name);
  });
  const titles = {
    dashboard: ['Dashboard', 'AI-powered content at your fingertips'],
    generate:  ['Generate Content', 'Create amazing content with AI'],
    saved:     ['Saved Content', 'Your content library'],
    templates: ['Templates', 'Ready-to-use content templates']
  };
  document.getElementById('page-title').textContent = titles[name][0];
  document.getElementById('page-sub').textContent   = titles[name][1];
  if (name === 'dashboard') { updateDashboard(); renderRecentContent(); }
  if (name === 'saved')     renderSavedContent();
  if (name === 'templates') renderTemplates();
}

// ---- SAVE DATA ----
function saveData() {
  localStorage.setItem('contentai_saved', JSON.stringify(savedContent));
  localStorage.setItem('contentai_total', totalGenerated);
}

// ---- UPDATE PROMPT HINT ----
function updatePromptHint() {
  const type = document.getElementById('g-type').value;
  const hint = document.getElementById('prompt-hint');
  hint.textContent = promptHints[type] || '';
  hint.classList.toggle('show', !!promptHints[type]);
}

// ---- QUICK GENERATE ----
function quickGenerate(type) {
  showSection('generate');
  document.getElementById('g-type').value = type;
  updatePromptHint();
  const t = templates.find(t => t.type === type);
  if (t) {
    document.getElementById('g-topic').value  = t.prompt;
    document.getElementById('g-tone').value   = t.tone;
    document.getElementById('g-length').value = t.length;
  }
  showToast('Template loaded! Click Generate ✨', 'info');
}

// ---- GENERATE CONTENT (Claude AI) ----
async function generateContent() {
  const type     = document.getElementById('g-type').value;
  const topic    = document.getElementById('g-topic').value.trim();
  const tone     = document.getElementById('g-tone').value;
  const length   = document.getElementById('g-length').value;
  const keywords = document.getElementById('g-keywords').value.trim();

  if (!topic) {
    showToast('Please enter a topic or prompt!', 'error');
    return;
  }

  // Set loading state
  const btn     = document.getElementById('gen-btn');
  const btnText = document.getElementById('gen-btn-text');
  btn.disabled  = true;
  btn.classList.add('loading');
  btnText.textContent = '🤖 Generating...';

  // Show loading in output
  const outputArea = document.getElementById('output-area');
  outputArea.innerHTML = `
    <div class="output-placeholder">
      <div style="font-size:36px;animation:spin 1s linear infinite;">⚙️</div>
      <p>AI is generating your content...</p>
      <p class="small-text">This may take a few seconds</p>
    </div>
    <style>@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }</style>
  `;

  // Build prompt for Claude API
  const lengthMap = {
    short:  'Keep it concise, around 100-150 words.',
    medium: 'Write around 250-350 words.',
    long:   'Write a detailed piece, around 450-600 words.'
  };

  const typeMap = {
    blog:    'blog post with an engaging title, introduction, main body with subheadings, and conclusion',
    social:  'social media post with emojis, hashtags, and engaging call-to-action',
    email:   'email with subject line, greeting, body paragraphs, and sign-off',
    ad:      'advertisement copy with headline, key benefits, and strong call-to-action',
    product: 'product description with title, features, benefits, and compelling closing',
    seo:     'SEO meta description under 160 characters that includes the main keyword'
  };

  const prompt = `Write a ${typeMap[type] || 'content piece'} about: "${topic}".
Tone: ${tone}.
${lengthMap[length]}
${keywords ? `Include these keywords naturally: ${keywords}.` : ''}
Make it high quality, engaging, and ready to use.`;

  try {
    // Call Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    if (!text) throw new Error('No content received');

    // Save generated content
    currentContent = text;
    currentType    = type;
    totalGenerated++;
    saveData();

    // Display with typing effect
    displayWithTyping(text);
    updateDashboard();

  } catch (err) {
    // Fallback: show sample content if API fails
    const fallback = getFallbackContent(type, topic, tone);
    currentContent = fallback;
    currentType    = type;
    totalGenerated++;
    saveData();
    displayWithTyping(fallback);
    updateDashboard();
  } finally {
    btn.disabled = false;
    btn.classList.remove('loading');
    btnText.textContent = '✨ Generate with AI';
  }
}

// ---- DISPLAY WITH TYPING EFFECT ----
function displayWithTyping(text) {
  const outputArea = document.getElementById('output-area');
  outputArea.innerHTML = '<div class="output-text typing-cursor" id="typed-text"></div>';
  const el = document.getElementById('typed-text');

  let i = 0;
  const speed = text.length > 500 ? 8 : 15;

  function type() {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      outputArea.scrollTop = outputArea.scrollHeight;
      setTimeout(type, speed);
    } else {
      el.classList.remove('typing-cursor');
      // Show actions & word count
      document.getElementById('output-actions').style.display = 'flex';
      const words = text.trim().split(/\s+/).length;
      const wc = document.getElementById('word-count');
      wc.textContent = `📊 ${words} words · ${text.length} characters`;
      wc.style.display = 'block';
    }
  }
  type();
}

// ---- FALLBACK CONTENT (when API unavailable) ----
function getFallbackContent(type, topic, tone) {
  const typeLabels = {
    blog: 'Blog Post', social: 'Social Media Post',
    email: 'Email', ad: 'Ad Copy',
    product: 'Product Description', seo: 'SEO Meta Description'
  };

  const samples = {
    blog: `# ${topic}\n\nIn today's fast-paced world, understanding ${topic} has never been more important. Whether you're a beginner or an expert, this guide will walk you through everything you need to know.\n\n## Why ${topic} Matters\n\nThe importance of ${topic} cannot be overstated. It impacts how we work, think, and interact with the world around us.\n\n## Key Benefits\n\n1. **Improved Efficiency** — Leveraging ${topic} helps streamline processes and save valuable time.\n2. **Better Results** — Those who understand ${topic} consistently achieve superior outcomes.\n3. **Competitive Advantage** — Stay ahead of the curve by mastering this essential skill.\n\n## Getting Started\n\nBeginning your journey with ${topic} is easier than you might think. Start with the basics, build a strong foundation, and gradually expand your knowledge.\n\n## Conclusion\n\n${topic} is a game-changer. By implementing the strategies outlined in this post, you'll be well on your way to achieving your goals. Start today and see the difference!\n\n*Found this helpful? Share it with your network!*`,

    social: `🚀 Exciting news about ${topic}!\n\nHave you been keeping up with the latest in ${topic}? Here's what you need to know 👇\n\n✅ It's changing the game\n✅ Everyone's talking about it\n✅ You don't want to miss out!\n\nDrop a 💬 in the comments — what's YOUR take on ${topic}?\n\n#${topic.replace(/\s+/g,'')} #Trending #MustKnow #Innovation #Growth`,

    email: `Subject: Everything You Need to Know About ${topic}\n\nHi there,\n\nI hope this email finds you well! Today, I wanted to share something exciting about ${topic} that I think you'll find incredibly valuable.\n\nWe've been working hard to bring you the best insights on ${topic}, and I'm thrilled to finally share them with you.\n\nHere's what you can expect:\n• In-depth analysis and insights\n• Practical tips you can apply immediately  \n• Exclusive resources available only to our subscribers\n\nThis is just the beginning of an exciting journey, and I'm glad you're here with us.\n\nIf you have any questions or thoughts about ${topic}, feel free to reply to this email — I read every response!\n\nWarm regards,\nThe Team\n\nP.S. Don't forget to check out our latest resources on ${topic}!`,

    ad: `⚡ INTRODUCING: The Ultimate Solution for ${topic}\n\n❌ Tired of struggling with the same old problems?\n✅ ${topic} changes EVERYTHING.\n\n🎯 What you get:\n→ Instant results from day one\n→ Proven strategies that actually work\n→ 24/7 support when you need it most\n\n💥 Limited Time Offer — Don't miss out!\n\n👉 Get started TODAY and transform your experience with ${topic}.\n\n[CLAIM YOUR OFFER NOW →]`,

    product: `${topic}\n\nExperience the difference with ${topic} — designed for those who demand the best.\n\n**Key Features:**\n• Premium quality materials built to last\n• Intuitive design for effortless use\n• Versatile functionality for every situation\n• Backed by our satisfaction guarantee\n\n**Why Choose ${topic}?**\nOur customers consistently report higher satisfaction, better results, and greater value compared to alternatives. ${topic} isn't just a product — it's an investment in quality.\n\n**Perfect For:** Professionals, enthusiasts, and anyone who refuses to compromise on quality.\n\n⭐⭐⭐⭐⭐ Join thousands of satisfied customers!\n\nOrder now and experience the ${topic} difference.`,

    seo: `Discover everything about ${topic}. Get expert insights, practical tips, and comprehensive guides to help you master ${topic} and achieve better results. Learn more today!`
  };

  return samples[type] || `Here is your generated content about "${topic}" in a ${tone} tone.\n\nThis content has been crafted to meet your specific requirements and deliver maximum impact for your audience.`;
}

// ---- COPY CONTENT ----
function copyContent() {
  if (!currentContent) return;
  navigator.clipboard.writeText(currentContent).then(() => {
    showToast('📋 Content copied to clipboard!', 'success');
  }).catch(() => {
    // Fallback for older browsers
    const el = document.createElement('textarea');
    el.value = currentContent;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast('📋 Content copied!', 'success');
  });
}

// ---- SAVE CONTENT ----
function saveContent() {
  if (!currentContent) return;

  const typeLabels = {
    blog:'Blog Post', social:'Social Media', email:'Email',
    ad:'Ad Copy', product:'Product Desc', seo:'SEO Meta'
  };

  const item = {
    id: Date.now(),
    type: currentType,
    typeLabel: typeLabels[currentType] || currentType,
    content: currentContent,
    topic: document.getElementById('g-topic').value.trim(),
    tone: document.getElementById('g-tone').value,
    date: new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
    words: currentContent.trim().split(/\s+/).length
  };

  savedContent.unshift(item);
  saveData();
  updateDashboard();
  showToast('💾 Content saved to library!', 'success');
}

// ---- RENDER RECENT CONTENT ----
function renderRecentContent() {
  const container = document.getElementById('recent-content');
  const recent    = savedContent.slice(0, 4);

  if (recent.length === 0) {
    container.innerHTML = `<div class="content-empty">No content generated yet.<br>Click "Generate Content" to get started! ✨</div>`;
    return;
  }

  container.innerHTML = recent.map(item => `
    <div class="content-item">
      <div class="content-item-header">
        <span class="content-type-badge">${item.typeLabel}</span>
        <span class="content-date">${item.date} · ${item.words} words</span>
      </div>
      <div class="content-preview">${item.content}</div>
    </div>
  `).join('');
}

// ---- RENDER SAVED CONTENT ----
function renderSavedContent(filtered = null) {
  const container = document.getElementById('saved-list');
  const data      = filtered !== null ? filtered : savedContent;

  if (data.length === 0) {
    container.innerHTML = `<div class="content-empty">No saved content yet.<br>Generate and save content to see it here! 💾</div>`;
    return;
  }

  container.innerHTML = data.map(item => `
    <div class="saved-item">
      <div class="saved-item-header">
        <div class="saved-item-title">${item.topic || 'Generated Content'}</div>
        <div class="saved-item-actions">
          <button class="btn-small" onclick="copyItem(${item.id})">📋 Copy</button>
          <button class="btn-small btn-regen" onclick="useItem(${item.id})">✏️ Edit</button>
          <button class="btn-small" style="color:var(--red);" onclick="deleteItem(${item.id})">🗑️</button>
        </div>
      </div>
      <div class="saved-item-body">${item.content}</div>
      <div class="saved-item-footer">
        <span class="content-type-badge">${item.typeLabel}</span>
        <span style="font-size:11px;color:var(--muted);">🎭 ${item.tone}</span>
        <span style="font-size:11px;color:var(--muted);">📅 ${item.date}</span>
        <span style="font-size:11px;color:var(--muted);">📊 ${item.words} words</span>
      </div>
    </div>
  `).join('');
}

// ---- FILTER SAVED ----
function filterSaved() {
  const query = document.getElementById('search-saved').value.toLowerCase();
  const filtered = savedContent.filter(item =>
    item.content.toLowerCase().includes(query) ||
    (item.topic || '').toLowerCase().includes(query) ||
    item.typeLabel.toLowerCase().includes(query)
  );
  renderSavedContent(filtered);
}

function copyItem(id) {
  const item = savedContent.find(s => s.id === id);
  if (!item) return;
  navigator.clipboard.writeText(item.content).then(() => {
    showToast('📋 Copied to clipboard!', 'success');
  });
}

function useItem(id) {
  const item = savedContent.find(s => s.id === id);
  if (!item) return;
  showSection('generate');
  document.getElementById('g-type').value  = item.type;
  document.getElementById('g-topic').value = item.topic || '';
  document.getElementById('g-tone').value  = item.tone || 'Professional';
  currentContent = item.content;
  document.getElementById('output-area').innerHTML = `<div class="output-text">${item.content}</div>`;
  document.getElementById('output-actions').style.display = 'flex';
  showToast('Content loaded for editing!', 'info');
}

function deleteItem(id) {
  savedContent = savedContent.filter(s => s.id !== id);
  saveData();
  renderSavedContent();
  updateDashboard();
  showToast('Deleted.', 'info');
}

function clearAllSaved() {
  if (!confirm('Clear all saved content?')) return;
  savedContent = [];
  saveData();
  renderSavedContent();
  updateDashboard();
  showToast('All content cleared.', 'info');
}

// ---- RENDER TEMPLATES ----
function renderTemplates() {
  const container = document.getElementById('templates-grid');
  container.innerHTML = templates.map((t, i) => `
    <div class="template-card">
      <div class="template-icon">${t.icon}</div>
      <div class="template-name">${t.name}</div>
      <div class="template-desc">${t.desc}</div>
      <button class="template-use" onclick="useTemplate(${i})">Use Template →</button>
    </div>
  `).join('');
}

function useTemplate(index) {
  const t = templates[index];
  showSection('generate');
  document.getElementById('g-type').value    = t.type;
  document.getElementById('g-topic').value   = t.prompt;
  document.getElementById('g-tone').value    = t.tone;
  document.getElementById('g-length').value  = t.length;
  updatePromptHint();
  showToast(`${t.name} template loaded! ✨`, 'info');
}

// ---- DASHBOARD ----
function updateDashboard() {
  document.getElementById('d-total').textContent = totalGenerated;
  document.getElementById('d-saved').textContent = savedContent.length;

  // Content breakdown
  const types = ['blog','social','email','ad','product','seo'];
  const labels = { blog:'Blog Post', social:'Social Media', email:'Email', ad:'Ad Copy', product:'Product Desc', seo:'SEO Meta' };
  const counts = {};
  types.forEach(t => { counts[t] = savedContent.filter(s => s.type === t).length; });
  const max = Math.max(...Object.values(counts), 1);

  const breakdownEl = document.getElementById('content-breakdown');
  const nonZero = types.filter(t => counts[t] > 0);

  if (nonZero.length === 0) {
    breakdownEl.innerHTML = `<p style="color:var(--muted);font-size:13px;">Generate content to see breakdown</p>`;
  } else {
    breakdownEl.innerHTML = nonZero.map(t => `
      <div class="breakdown-item">
        <span class="breakdown-label">${labels[t]}</span>
        <div class="breakdown-bar-wrap">
          <div class="breakdown-bar" style="width:${(counts[t]/max)*100}%"></div>
        </div>
        <span class="breakdown-count">${counts[t]}</span>
      </div>
    `).join('');
  }

  // Most popular
  const popular = nonZero.sort((a,b) => counts[b] - counts[a])[0];
  if (popular) document.getElementById('d-popular').textContent = labels[popular];
}

// ---- TOAST ----
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => { t.className = 'toast'; }, 3000);
}
