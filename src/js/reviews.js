import { supabase } from './db.js';
import { setFormStatus } from './form-status.js';
import {
  isTurnstileConfigured,
  requestTurnstileToken,
  resetTurnstile
} from './ui/turnstile.js';

async function submitReview(payload, token, company) {
  setFormStatus('REVIEW', 'VERIFYING', 'pending');
  const response = await fetch('/api/review', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ ...payload, token, company }),
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.ok !== true) {
    throw new Error(result.error || 'Submission failed.');
  }
}

/***** 1. вывод списка *****/
async function loadReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(20);

  const list = document.getElementById('reviews-list');
  if (!list) return;                 // секция не открыта
  if (error) { list.textContent = 'Reviews unavailable. Please try again later.'; return; }
  list.innerHTML = '';

  data.forEach(r => {
    const rating = Math.max(0, Math.min(5, Math.trunc(Number(r.rating)) || 0));
    list.insertAdjacentHTML(
      'beforeend',
      `<li class="review-item">
        <div class="review-header">
          <b>${escapeHtml(r.name)}</b>
          <span class="review-rating" role="img" aria-label="${rating} out of 5 stars">${'★'.repeat(rating)}</span>
        </div>
        <p>${escapeHtml(r.comment)}</p>
       </li>`
    );
  });
}

/***** 2. сохранение *****/
async function sendReview(form) {
  const fd = new FormData(form);
  const submitButton = form.querySelector('[type="submit"]');

  if (String(fd.get('company') || '').trim()) {
    form.reset();
    setFormStatus('REVIEW', 'RECEIVED', 'success');
    return;
  }

  const payload = {
    name:    fd.get('name').trim(),
    comment: fd.get('comment').trim(),
    rating:  +fd.get('rating') || 0
  };

  if (!payload.name || !payload.comment || payload.rating < 1) {
    setFormStatus('REVIEW', 'CHECK FIELDS', 'error');
    return;
  }

  submitButton?.setAttribute('disabled', 'true');
  setFormStatus('REVIEW', 'SENDING', 'pending');

  try {
    const token = await requestTurnstileToken('review');
    setFormStatus('REVIEW', 'SENDING', 'pending');
    await submitReview(payload, token, fd.get('company'));

    form.reset();
    setFormStatus('REVIEW', 'PENDING APPROVAL', 'success', { compact: true, resetAfter: 5000 });
    loadReviews();
  } catch (error) {
    console.error('Review submit error:', error);
    setFormStatus('REVIEW', 'NOT SENT — TRY AGAIN', 'error');
  } finally {
    if (isTurnstileConfigured()) {
      resetTurnstile('review');
    }
    submitButton?.removeAttribute('disabled');
  }
}

/***** 3. вешаем события *****/
document.addEventListener('DOMContentLoaded', () => {
  /* форма */
  const form = document.getElementById('review-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault(); sendReview(e.target);
  });

  /* первый вывод */
  loadReviews();
});

/* простейший XSS-escape */
function escapeHtml(str){
  return str.replace(/[&<>"']/g,ch=>(
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
