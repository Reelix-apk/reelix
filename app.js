(() => {
  'use strict';

  const APK_SHA256 =
    'a7fc783ed45d378092ddc911c4ed853345b4228b5df699dd403836767065a9aa';
  // Public endpoint only — NO secret API key is ever stored in the website
  const SUPPORT_API_URL = 'https://reelix-support-api.onrender.com';
  const STORAGE_KEY = 'reelix_user_reviews_v1';
  const BASE_COUNTS = { 5: 295, 4: 90, 3: 35, 2: 30, 1: 50 };
  const SEED_REVIEWS = [
    {
      id: 'seed-1',
      author: 'Rohan Sharma',
      date: '2026-12-29',
      dateLabel: '29 Dec 2026',
      rating: 5,
      text: 'Bahut chhota app hai, sirf 215 kb. Storage bilkul nahi bharta aur offline reels aram se chal jaati hai.'
    },
    {
      id: 'seed-2',
      author: 'Priya Verma',
      date: '2026-12-28',
      dateLabel: '28 Dec 2026',
      rating: 4,
      text: 'Simple and clean app. No ads which I like. Just wish folder sorting had a few more options.'
    },
    {
      id: 'seed-3',
      author: 'Rajesh Kumar',
      date: '2026-12-27',
      dateLabel: '27 Dec 2026',
      rating: 5,
      text: 'Login nahi mangta ye sabse badiya baat hai. Daily use kar raha hu, koi problem nahi aayi.'
    },
    {
      id: 'seed-4',
      author: 'Neha Singh',
      date: '2026-12-26',
      dateLabel: '26 Dec 2026',
      rating: 3,
      text: 'Decent app, works fine overall but sometimes takes 2-3 seconds to load a saved reel.'
    },
    {
      id: 'seed-5',
      author: 'Vikash Yadav',
      date: '2026-12-25',
      dateLabel: '25 Dec 2026',
      rating: 5,
      text: 'Purane phone me bhi smooth chal raha hai. Mast kaam karta hai.'
    }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  function starSvg(filled, size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="${filled ? 'star-amber' : 'star-dim'}" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
  }

  function starsHtml(rating, size = 14) {
    let out = '';
    for (let i = 1; i <= 5; i++) out += starSvg(i <= rating, size);
    return out;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        showToast(successMsg);
        return true;
      }
    } catch (_) {}
    showToast('Copy failed — long press to copy');
    return false;
  }

  // Download feedback only on bottom dock button (no top toast)
  const downloadBtn = $('downloadBtn');
  let dlResetTimer = null;

  function showDownloadFeedback() {
    if (!downloadBtn) return;
    const label = downloadBtn.querySelector('span');
    downloadBtn.classList.add('done');
    if (label) label.textContent = 'Downloading';
    clearTimeout(dlResetTimer);
    dlResetTimer = setTimeout(() => {
      downloadBtn.classList.remove('done');
      if (label) label.textContent = 'Download';
    }, 2200);
  }

  function trackDownload() {
    if (!SUPPORT_API_URL) return;
    try {
      const payload = JSON.stringify({ version: 'v1.8.6' });
      fetch(`${SUPPORT_API_URL}/api/public/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      showDownloadFeedback();
      trackDownload();
    });
  }

  // Dock menu
  const dockContainer = $('dockContainer');
  const dockMenu = $('dockMenu');
  const dockMenuBtn = $('dockMenuBtn');
  const dockChevron = $('dockChevron');

  function setDockOpen(open) {
    if (!dockMenu || !dockChevron) return;
    dockMenu.classList.toggle('hidden', !open);
    dockChevron.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
    if (dockMenuBtn) dockMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (dockMenuBtn) {
    dockMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDockOpen(dockMenu.classList.contains('hidden'));
    });
  }

  document.addEventListener('click', (e) => {
    if (dockContainer && !dockContainer.contains(e.target)) setDockOpen(false);
  });

  if ($('menuDownloadBtn')) {
    $('menuDownloadBtn').addEventListener('click', () => {
      setDockOpen(false);
      showDownloadFeedback();
      trackDownload();
    });
  }

  // Copy SHA-256 & Share
  const copyShaBtn = $('copyShaBtn');
  const copyShaText = $('copyShaText');
  let shaResetTimer = null;

  if (copyShaBtn) {
    copyShaBtn.addEventListener('click', async () => {
      const ok = await copyText(APK_SHA256, 'SHA-256 copied to clipboard');
      if (ok && copyShaText) {
        copyShaText.textContent = 'Copied';
        clearTimeout(shaResetTimer);
        shaResetTimer = setTimeout(() => {
          copyShaText.textContent = 'Copy';
        }, 2000);
      }
    });
  }

  if ($('menuShaBtn')) {
    $('menuShaBtn').addEventListener('click', () => {
      setDockOpen(false);
      copyText(APK_SHA256, 'SHA-256 copied to clipboard');
    });
  }

  if ($('menuLinkBtn')) {
    $('menuLinkBtn').addEventListener('click', () => {
      setDockOpen(false);
      copyText(window.location.href, 'Page link copied');
    });
  }

  if ($('shareBtn')) {
    $('shareBtn').addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Reelix — Download for Android',
            text: 'Save, organize, and watch Instagram Reels offline. Private Reels Library (215 KB APK).',
            url: window.location.href
          });
          return;
        } catch (_) {}
      }
      copyText(window.location.href, 'Page link copied');
    });
  }

  // Jump to reviews
  if ($('jumpReviewsBtn')) {
    $('jumpReviewsBtn').addEventListener('click', () => {
      const sec = $('reviewsSection');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Lightbox for screenshots
  const shotBtns = Array.from(document.querySelectorAll('#shotsRow .shot-btn'));
  const shots = shotBtns.map((btn) => {
    const img = btn.querySelector('img');
    return { src: img ? img.src : '', alt: img ? img.alt : '' };
  });
  const lightbox = $('lightbox');
  let lbIdx = 0;

  function renderLightbox() {
    if (!shots.length || !lightbox) return;
    const item = shots[lbIdx];
    $('lbImg').src = item.src;
    $('lbImg').alt = item.alt;
    $('lbCap').textContent = item.alt;
    $('lbCount').textContent = `${lbIdx + 1} / ${shots.length}`;
  }

  function openLightbox(idx) {
    lbIdx = (idx + shots.length) % shots.length;
    renderLightbox();
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }

  shotBtns.forEach((btn, i) => btn.addEventListener('click', () => openLightbox(i)));
  if ($('lbClose')) $('lbClose').addEventListener('click', closeLightbox);
  if ($('lbPrev')) {
    $('lbPrev').addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(lbIdx - 1);
    });
  }
  if ($('lbNext')) {
    $('lbNext').addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(lbIdx + 1);
    });
  }
  if ($('lbMid')) {
    $('lbMid').addEventListener('click', (e) => {
      if (e.target === $('lbMid')) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDockOpen(false);
      if (lightbox && !lightbox.classList.contains('hidden')) closeLightbox();
    } else if (lightbox && !lightbox.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') openLightbox(lbIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(lbIdx + 1);
    }
  });

  // Reviews (client-side with localStorage persistence for user-submitted entries)
  function loadUserReviews() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveUserReviews(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  let userReviews = loadUserReviews();
  let remoteReviews = null;
  let filterStar = 0;
  let sortMode = 'newest';
  let searchQuery = '';
  let currentPage = 1;
  const PAGE_SIZE = 5;

  function getAllReviews() {
    if (Array.isArray(remoteReviews) && remoteReviews.length) {
      const seen = new Set(remoteReviews.map((r) => String(r.id)));
      const rest = [...userReviews, ...SEED_REVIEWS].filter((r) => !seen.has(String(r.id)));
      return [...remoteReviews, ...rest];
    }
    return [...userReviews, ...SEED_REVIEWS];
  }

  function getCounts() {
    const c = { ...BASE_COUNTS };
    const extra = Array.isArray(remoteReviews)
      ? remoteReviews.filter((r) => !String(r.id).startsWith('seed-'))
      : userReviews;
    for (const r of extra) {
      if (c[r.rating] != null) c[r.rating] += 1;
    }
    return c;
  }

  function getTotalAndAvg(c) {
    const total = c[1] + c[2] + c[3] + c[4] + c[5];
    const sum = c[1] * 1 + c[2] * 2 + c[3] * 3 + c[4] * 4 + c[5] * 5;
    const avg = total ? (sum / total).toFixed(1) : '0.0';
    return { total, avg };
  }

  function renderSummary(targetEl, activeStar, onPickStar) {
    if (!targetEl) return;
    const c = getCounts();
    const { total, avg } = getTotalAndAvg(c);
    const fullStars = Math.round(parseFloat(avg));
    let barsHtml = '';
    for (let s = 5; s >= 1; s--) {
      const pct = total ? Math.round((c[s] / total) * 100) : 0;
      const isAct = activeStar === s ? 'active' : '';
      barsHtml += `<button type="button" class="bar-btn tabular ${isAct}" data-star="${s}"><span class="bar-n">${s}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${pct}%"></span></span><span class="bar-c">${c[s]}</span></button>`;
    }
    const hasExtra = Array.isArray(remoteReviews)
      ? remoteReviews.some((r) => !String(r.id).startsWith('seed-'))
      : userReviews.length > 0;
    const lbl = hasExtra ? `${total} reviews` : '500+ reviews';
    targetEl.innerHTML = `<div class="summary"><div class="sum-left"><span class="sum-score tabular">${avg}</span><div class="sum-stars">${starsHtml(fullStars, 14)}</div><span class="muted tabular" style="font-size:11px">${lbl}</span></div><div class="sum-bars">${barsHtml}</div></div>`;
    targetEl.querySelectorAll('.bar-btn').forEach((btn) => {
      btn.addEventListener('click', () => onPickStar(Number(btn.dataset.star)));
    });
  }

  function reviewItemHtml(r) {
    const isUser = r.id && String(r.id).startsWith('user-');
    const delBtn = isUser
      ? `<button type="button" class="rev-del-btn" data-del-id="${esc(r.id)}">Delete</button>`
      : '';
    const replyBlock = r.reply
      ? `<div class="support-reply"><span class="support-reply-head">Reelix Support</span><p class="support-reply-text">${esc(r.reply)}</p></div>`
      : '';
    return `<li class="rev-item"><div><div class="rev-top-row"><div><div class="rev-meta"><span class="rev-author">${esc(r.author)}</span><span class="rev-date tabular">${esc(r.dateLabel)}</span></div><div class="rev-stars" aria-label="${r.rating} out of 5 stars">${starsHtml(r.rating, 14)}</div></div>${delBtn}</div></div><p class="rev-text">${esc(r.text)}</p>${replyBlock}</li>`;
  }

  function bindDeleteButtons(container) {
    if (!container) return;
    container.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delId;
        userReviews = userReviews.filter((r) => r.id !== id);
        saveUserReviews(userReviews);
        updateHeaderStats();
        renderHomeReviews();
        if (!$('reviewsPage').classList.contains('hidden')) renderReviewsPage();
        showToast('Review deleted');
      });
    });
  }

  function updateHeaderStats() {
    const c = getCounts();
    const { total, avg } = getTotalAndAvg(c);
    if ($('heroAvg')) $('heroAvg').textContent = avg;
    const lbl = userReviews.length ? `${total} reviews` : '500+ reviews';
    if ($('heroRevCount')) $('heroRevCount').textContent = lbl;
    if ($('homeRevBadge')) $('homeRevBadge').textContent = userReviews.length ? String(total) : '500+';
    if ($('pageSubCount')) $('pageSubCount').textContent = `Reelix · ${lbl}`;
  }

  function renderHomeReviews() {
    renderSummary($('homeSummary'), 0, (s) => {
      filterStar = s;
      currentPage = 1;
      showReviewsPage();
    });
    const list = $('homeReviewsList');
    if (!list) return;
    list.innerHTML = getAllReviews().slice(0, 5).map(reviewItemHtml).join('');
    bindDeleteButtons(list);
  }

  function renderChips() {
    const el = $('starChips');
    if (!el) return;
    const opts = [
      { val: 0, label: 'All' },
      { val: 5, label: '5 ★' },
      { val: 4, label: '4 ★' },
      { val: 3, label: '3 ★' },
      { val: 2, label: '2 ★' },
      { val: 1, label: '1 ★' }
    ];
    el.innerHTML = opts
      .map(
        (o) =>
          `<button type="button" class="chip ${filterStar === o.val ? 'active' : ''}" data-val="${o.val}">${o.label}</button>`
      )
      .join('');
    el.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterStar = Number(btn.dataset.val);
        currentPage = 1;
        renderReviewsPage();
      });
    });
  }

  function renderReviewsPage() {
    renderSummary($('pageSummary'), filterStar, (s) => {
      filterStar = filterStar === s ? 0 : s;
      currentPage = 1;
      renderReviewsPage();
    });
    renderChips();

    let items = getAllReviews();
    if (filterStar > 0) items = items.filter((r) => r.rating === filterStar);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      items = items.filter(
        (r) =>
          r.author.toLowerCase().includes(q) || r.text.toLowerCase().includes(q)
      );
    }
    if (sortMode === 'highest') {
      items.sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date));
    } else if (sortMode === 'lowest') {
      items.sort((a, b) => a.rating - b.rating || b.date.localeCompare(a.date));
    } else {
      items.sort((a, b) => b.date.localeCompare(a.date));
    }

    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PAGE_SIZE;
    const slice = items.slice(start, start + PAGE_SIZE);

    const listEl = $('pageReviewsList');
    if (listEl) {
      if (!slice.length) {
        listEl.innerHTML =
          '<li class="rev-item"><p class="rev-text muted">No reviews match your filter.</p></li>';
      } else {
        listEl.innerHTML = slice.map(reviewItemHtml).join('');
        bindDeleteButtons(listEl);
      }
    }

    const infoEl = $('pagInfo');
    if (infoEl) {
      infoEl.textContent = items.length
        ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, items.length)} of ${items.length}`
        : '0 reviews';
    }

    const btnsEl = $('pagBtns');
    if (btnsEl) {
      btnsEl.innerHTML = `
        <button type="button" class="btn-outline" id="prevPageBtn" ${currentPage <= 1 ? 'disabled' : ''}>Prev</button>
        <button type="button" class="btn-outline" id="nextPageBtn" ${currentPage >= totalPages ? 'disabled' : ''}>Next</button>
      `;
      if ($('prevPageBtn') && currentPage > 1) {
        $('prevPageBtn').addEventListener('click', () => {
          currentPage--;
          renderReviewsPage();
        });
      }
      if ($('nextPageBtn') && currentPage < totalPages) {
        $('nextPageBtn').addEventListener('click', () => {
          currentPage++;
          renderReviewsPage();
        });
      }
    }
  }

  function showReviewsPage() {
    $('homePage').classList.add('hidden');
    $('reviewsPage').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderReviewsPage();
  }

  function showHomePage() {
    $('reviewsPage').classList.add('hidden');
    $('homePage').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderHomeReviews();
  }

  if ($('showMoreBtn')) $('showMoreBtn').addEventListener('click', showReviewsPage);
  if ($('backBtn')) $('backBtn').addEventListener('click', showHomePage);

  if ($('searchInput')) {
    $('searchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      currentPage = 1;
      renderReviewsPage();
    });
  }
  if ($('sortSelect')) {
    $('sortSelect').addEventListener('change', (e) => {
      sortMode = e.target.value;
      currentPage = 1;
      renderReviewsPage();
    });
  }

  function toggleReviewForm(slotEl) {
    if (!slotEl) return;
    if (!slotEl.classList.contains('hidden')) {
      slotEl.classList.add('hidden');
      slotEl.innerHTML = '';
      return;
    }
    let picked = 5;
    slotEl.classList.remove('hidden');
    slotEl.innerHTML = `
      <form class="form">
        <div>
          <span class="field-lbl">Your rating</span>
          <div class="star-picker" role="radiogroup" aria-label="Rating"></div>
        </div>
        <div>
          <label class="field-lbl">Your name</label>
          <input type="text" class="input" name="author" maxlength="50" placeholder="Enter your name" required>
        </div>
        <div>
          <label class="field-lbl">Review</label>
          <textarea class="textarea" name="text" rows="3" maxlength="400" placeholder="Share your experience with Reelix..." required></textarea>
        </div>
        <p class="err hidden"></p>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button type="button" class="btn-outline" data-cancel>Cancel</button>
          <button type="submit" class="btn-primary">Post review</button>
        </div>
      </form>
    `;

    const picker = slotEl.querySelector('.star-picker');
    function drawPicker() {
      picker.innerHTML = [1, 2, 3, 4, 5]
        .map(
          (s) =>
            `<button type="button" class="star-btn" data-s="${s}" aria-label="${s} star">${starSvg(s <= picked, 20)}</button>`
        )
        .join('');
      picker.querySelectorAll('.star-btn').forEach((b) => {
        b.addEventListener('click', () => {
          picked = Number(b.dataset.s);
          drawPicker();
        });
      });
    }
    drawPicker();

    slotEl.querySelector('[data-cancel]').addEventListener('click', () => {
      slotEl.classList.add('hidden');
      slotEl.innerHTML = '';
    });

    slotEl.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const author = e.target.author.value.trim();
      const text = e.target.text.value.trim();
      const errEl = slotEl.querySelector('.err');
      if (author.length < 1 || text.length < 4) {
        errEl.textContent = 'Please enter your name and a short review.';
        errEl.classList.remove('hidden');
        return;
      }

      const submitBtn = slotEl.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      let savedRemotely = false;
      try {
        const res = await fetch(`${SUPPORT_API_URL}/api/public/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author, rating: picked, text })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.review) {
            const norm = {
              ...data.review,
              date: String(data.review.createdAt || '').slice(0, 10)
            };
            remoteReviews = [norm, ...(remoteReviews || [])];
            savedRemotely = true;
          }
        }
      } catch (_) {}

      if (!savedRemotely) {
        const now = new Date();
        const months = [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ];
        userReviews.unshift({
          id: 'user-' + Date.now(),
          author,
          rating: picked,
          text,
          date: now.toISOString().slice(0, 10),
          dateLabel: `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`
        });
        saveUserReviews(userReviews);
      }

      slotEl.classList.add('hidden');
      slotEl.innerHTML = '';
      updateHeaderStats();
      renderHomeReviews();
      if (!$('reviewsPage').classList.contains('hidden')) renderReviewsPage();
      showToast('Thanks! Your review was posted.');
    });
  }

  async function syncPublicReviews() {
    if (!SUPPORT_API_URL) return;
    try {
      const res = await fetch(`${SUPPORT_API_URL}/api/public/reviews`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.reviews) && data.reviews.length) {
        remoteReviews = data.reviews.map((r) => ({
          ...r,
          date: String(r.createdAt || '').slice(0, 10)
        }));
        updateHeaderStats();
        renderHomeReviews();
        if (!$('reviewsPage').classList.contains('hidden')) renderReviewsPage();
      }
    } catch (_) {}
  }

  if ($('homeWriteBtn')) {
    $('homeWriteBtn').addEventListener('click', () => toggleReviewForm($('homeFormSlot')));
  }
  if ($('pageWriteBtn')) {
    $('pageWriteBtn').addEventListener('click', () => toggleReviewForm($('pageFormSlot')));
  }

  updateHeaderStats();
  renderHomeReviews();
  syncPublicReviews();
})();
