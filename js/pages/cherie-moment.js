/* ==========================================================================
   CHERIÉ BOX V2 — Cherié Moment Controller (Wireframe Views 6 & 7)
   - View 6: Scrollable #Hashtag sidebar + 2-column Moment feed + Upload modal
   - View 7 (TAB VIEW POST): Split detail card, Like/Save counters, Previous/Next
             navigation, and Comment + Nested Reply thread.
   ========================================================================== */

import {
  getState,
  createMomentPost,
  deleteMomentPost,
  isUserDeletableMoment,
  toggleMomentLike,
  toggleMomentSave,
  addMomentComment,
  toggleCommentLike,
  addCommentReply,
  escapeHtml
} from '../core/store.js';
import { initLayout, showToast } from '../components/layout.js';

initLayout('moment');

const params = new URLSearchParams(window.location.search);
let activeHashtag = params.get('filter') === 'saved' ? '__SAVED__' : 'All';
let activePostId = params.get('post') || null;
let uploadedPhotoDataUrl = '';
let openReplyCommentId = null;
let pendingDeletePostId = null;

function ensureDeleteConfirmModal() {
  let modal = document.getElementById('delete-moment-confirm-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'delete-moment-confirm-modal';
  modal.className = 'modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'delete-moment-modal-title');
  modal.innerHTML = `
    <div class="modal-card" style="max-width:410px;">
      <button type="button" class="modal-close-btn" id="close-delete-moment-modal" aria-label="Close">✕</button>
      <h2 class="modal-title" id="delete-moment-modal-title" style="font-size:1.55rem;">Delete this moment?</h2>
      <p class="modal-subtitle" style="margin-bottom:1.25rem; font-size:var(--text-sm);">
        Are you sure you want to remove this moment from Cherié Moment? This action cannot be undone.
      </p>
      <div style="display:flex; justify-content:flex-end; gap:0.6rem;">
        <button type="button" class="btn btn-secondary btn-sm" id="cancel-delete-moment-btn">Cancel</button>
        <button type="button" class="btn btn-primary btn-sm" id="confirm-delete-moment-btn">Delete Moment</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => {
    pendingDeletePostId = null;
    modal.classList.remove('open');
  };
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  modal.querySelector('#close-delete-moment-modal')?.addEventListener('click', closeModal);
  modal.querySelector('#cancel-delete-moment-btn')?.addEventListener('click', closeModal);
  modal.querySelector('#confirm-delete-moment-btn')?.addEventListener('click', () => {
    if (!pendingDeletePostId) return;
    try {
      const removedId = pendingDeletePostId;
      deleteMomentPost(removedId);
      if (activePostId === removedId) activePostId = null;
      closeModal();
      showToast('Your moment has been deleted.');
      renderMomentPage();
    } catch (err) {
      closeModal();
      showToast(err.message);
    }
  });
  return modal;
}

function requestDeleteMoment(postId) {
  pendingDeletePostId = postId;
  const modal = ensureDeleteConfirmModal();
  modal.classList.add('open');
}

function getFilteredMoments(state) {
  if (activeHashtag === '__SAVED__') {
    return state.moments.filter((m) => m.savedByMe);
  }
  if (activeHashtag === 'All') return state.moments;
  return state.moments.filter((m) => m.hashtag.toLowerCase() === activeHashtag.toLowerCase());
}

function renderMomentPage() {
  const state = getState();
  const mount = document.getElementById('cherie-moment-mount');
  const tagSelect = document.getElementById('moment-hashtag-select');

  if (tagSelect) {
    tagSelect.innerHTML = state.hashtags
      .map((t) => `<option value="${escapeHtml(t)}">#${escapeHtml(t)}</option>`)
      .join('');
  }

  if (!mount) return;

  if (activePostId) {
    const post = state.moments.find((m) => m.id === activePostId);
    if (post) {
      renderPostDetailView(mount, state, post);
      return;
    }
    activePostId = null;
  }

  renderFeedGridView(mount, state);
}

/* Wireframe View 6: Scrollable #Hashtag Sidebar + 2-Column Feed */
function renderFeedGridView(mount, state) {
  const filtered = getFilteredMoments(state);

  mount.innerHTML = `
    <div class="moment-feed-layout">
      <!-- Left: Scrollable #Hashtag Box -->
      <aside class="hashtag-scroll-card" aria-label="Filter by Hashtag">
        <h2 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.65rem;">#Hashtag</h2>
        <div class="hashtag-scroll-list" id="hashtag-scroll-list">
          <button type="button" class="hashtag-filter-btn ${activeHashtag === 'All' ? 'active' : ''}" data-tag="All">
            All Moments (${state.moments.length})
          </button>
          <button type="button" class="hashtag-filter-btn ${activeHashtag === '__SAVED__' ? 'active' : ''}" data-tag="__SAVED__">
            🔖 Saved Moments
          </button>
          ${state.hashtags
            .map(
              (tag) => `
              <button type="button" class="hashtag-filter-btn ${activeHashtag === tag ? 'active' : ''}" data-tag="${escapeHtml(tag)}">
                #${escapeHtml(tag)}
              </button>
            `
            )
            .join('')}
        </div>
      </aside>

      <!-- Right: 2-Column Moment Cards -->
      <div>
        ${
          !filtered.length
            ? `<div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:2.5rem; text-align:center;">
                <p style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:0.4rem;">No moments in this filter yet</p>
                <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:1rem;">Be the first to upload a story under this hashtag!</p>
                <button type="button" class="btn btn-primary btn-sm" id="empty-upload-btn">+ Share Your Moment</button>
              </div>`
            : `<div class="moments-cards-grid">
                ${filtered
                  .map(
                    (post) => {
                      const canDelete = isUserDeletableMoment(post);
                      return `
                    <article class="moment-card">
                      <div class="moment-card-photo">
                        <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy" />
                      </div>
                      <div style="display:flex; justify-content:space-between; align-items:center; font-size:var(--text-xs); color:var(--text-secondary);">
                        <span>${escapeHtml(post.feeling)}</span>
                        <span style="color:var(--brand-primary); font-weight:700;">#${escapeHtml(post.hashtag)}</span>
                      </div>
                      <p style="font-size:var(--text-sm); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                        ${escapeHtml(post.story)}
                      </p>
                      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:0.5rem; border-top:1px solid var(--bg-sand);">
                        <div style="display:flex; gap:0.65rem; font-size:var(--text-xs); font-weight:700;">
                          <button type="button" data-card-like="${escapeHtml(post.id)}" style="color:${post.likedByMe ? 'var(--brand-primary)' : 'var(--text-secondary)'};">
                            ${post.likedByMe ? '♥' : '♡'} ${post.likes}
                          </button>
                          <button type="button" data-card-save="${escapeHtml(post.id)}" style="color:${post.savedByMe ? 'var(--brand-gold)' : 'var(--text-secondary)'};">
                            🔖 ${post.saves}
                          </button>
                        </div>
                        <div class="moment-card-actions">
                          ${
                            canDelete
                              ? `<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-post="${escapeHtml(post.id)}" title="Delete this moment" aria-label="Delete moment">Delete</button>`
                              : ''
                          }
                          <button type="button" class="btn btn-primary btn-sm" data-open-post="${escapeHtml(post.id)}">View</button>
                        </div>
                      </div>
                    </article>
                  `;
                    }
                  )
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;

  mount.querySelectorAll('[data-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeHashtag = btn.dataset.tag;
      renderMomentPage();
    });
  });

  mount.querySelectorAll('[data-card-like]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleMomentLike(btn.dataset.cardLike);
      renderMomentPage();
    });
  });

  mount.querySelectorAll('[data-card-save]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleMomentSave(btn.dataset.cardSave);
      renderMomentPage();
    });
  });

  mount.querySelectorAll('[data-open-post]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePostId = btn.dataset.openPost;
      renderMomentPage();
      window.scrollTo({ top: 240, behavior: 'smooth' });
    });
  });

  mount.querySelectorAll('[data-delete-post]').forEach((btn) => {
    btn.addEventListener('click', () => {
      requestDeleteMoment(btn.dataset.deletePost);
    });
  });

  document.getElementById('empty-upload-btn')?.addEventListener('click', openUploadModal);
}

/* Wireframe View 7: TAB VIEW POST (Split Card + Previous/Next + Comments & Replies) */
function renderPostDetailView(mount, state, post) {
  const all = state.moments;
  const idx = all.findIndex((m) => m.id === post.id);
  const prevPost = all[(idx - 1 + all.length) % all.length];
  const nextPost = all[(idx + 1) % all.length];
  const canDelete = isUserDeletableMoment(post);

  mount.innerHTML = `
    <div style="max-width:900px; margin:0 auto;">
      <button type="button" class="text-link-btn" id="back-to-feed-btn" style="margin-bottom:0.85rem;">
        ← Back to all Cherié Moments
      </button>

      <article style="background:var(--bg-surface); border:1px solid var(--border-strong); border-radius:var(--radius-lg); padding:1.5rem; box-shadow:var(--shadow-sm);">
        <div class="moment-post-split">
          <div class="moment-card-photo">
            <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" />
          </div>

          <div style="display:flex; flex-direction:column;">
            <h2 style="font-family:var(--font-display); font-size:1.85rem; line-height:1.2;">${escapeHtml(post.title)}</h2>
            <span style="font-size:var(--text-xs); color:var(--text-secondary); margin-block:0.25rem 0.85rem;">
              Shared by <strong>${escapeHtml(post.author)}</strong> • ${escapeHtml(post.createdAt)}
            </span>

            <p style="font-size:var(--text-sm); font-weight:600; color:var(--brand-primary); margin-bottom:0.5rem;">
              ${escapeHtml(post.feeling)}
            </p>
            <p style="font-size:var(--text-sm); color:var(--text-primary); line-height:1.65; margin-bottom:1.2rem;">
              ${escapeHtml(post.story)}
            </p>

            <div style="margin-bottom:1.25rem;">
              <span class="pill-chip active">#${escapeHtml(post.hashtag)}</span>
            </div>

            <div style="margin-top:auto; display:flex; justify-content:flex-end; flex-wrap:wrap; gap:0.6rem;">
              ${
                canDelete
                  ? `<button type="button" class="btn btn-danger-ghost btn-sm" id="detail-delete-btn">Delete Moment</button>`
                  : ''
              }
              <button type="button" class="btn ${post.likedByMe ? 'btn-primary' : 'btn-secondary'} btn-sm" id="detail-like-btn">
                ${post.likedByMe ? '♥' : '♡'} ${post.likes}
              </button>
              <button type="button" class="btn ${post.savedByMe ? 'btn-primary' : 'btn-secondary'} btn-sm" id="detail-save-btn">
                🔖 ${post.saves}
              </button>
            </div>
          </div>
        </div>

        <!-- Previous / Next Post Navigation -->
        <div style="display:flex; justify-content:space-between; padding-block:1rem; border-bottom:1px solid var(--border-subtle);">
          <button type="button" class="btn btn-secondary btn-sm" id="post-prev-btn">← Previous</button>
          <button type="button" class="btn btn-secondary btn-sm" id="post-next-btn">Next →</button>
        </div>

        <!-- Comment & Nested Reply Section -->
        <div style="padding-top:1.25rem;">
          <h3 style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.9rem;">
            Comment (${post.comments.length})
          </h3>

          <div id="post-comments-list" style="margin-bottom:1.15rem;">
            ${
              !post.comments.length
                ? `<p style="font-size:var(--text-xs); color:var(--text-muted); margin-bottom:0.75rem;">No comments yet—share the first kind thought below!</p>`
                : post.comments
                    .map(
                      (c) => `
                      <div class="comment-item-box">
                        <div style="display:flex; justify-content:space-between; font-size:var(--text-xs); margin-bottom:0.25rem;">
                          <strong>${escapeHtml(c.author)}</strong>
                        </div>
                        <p style="font-size:var(--text-sm); margin-bottom:0.45rem;">${escapeHtml(c.text)}</p>
                        <div style="display:flex; gap:0.9rem; font-size:11.5px; font-weight:700; color:var(--text-secondary);">
                          <button type="button" data-cmt-like="${escapeHtml(c.id)}" style="color:${c.likedByMe ? 'var(--brand-primary)' : 'inherit'};">
                            ${c.likedByMe ? '♥' : '♡'} ${c.likes}
                          </button>
                          <button type="button" data-cmt-reply-toggle="${escapeHtml(c.id)}">
                            💬 Reply (${c.replies.length})
                          </button>
                        </div>

                        ${
                          c.replies.length
                            ? `<div class="reply-thread">
                                ${c.replies
                                  .map(
                                    (r) => `<div style="font-size:var(--text-xs);"><strong>${escapeHtml(r.author)}:</strong> ${escapeHtml(r.text)}</div>`
                                  )
                                  .join('')}
                              </div>`
                            : ''
                        }

                        ${
                          openReplyCommentId === c.id
                            ? `<form class="reply-inline-form" data-reply-form="${escapeHtml(c.id)}" style="display:flex; gap:0.5rem; margin-top:0.6rem;">
                                <input type="text" class="form-control" style="padding:0.4rem 0.7rem; font-size:var(--text-xs);" placeholder="Write a reply..." required />
                                <button type="submit" class="btn btn-primary btn-sm">Reply</button>
                              </form>`
                            : ''
                        }
                      </div>
                    `
                    )
                    .join('')
            }
          </div>

          <!-- New Comment Composer -->
          <form id="form-new-comment" style="display:flex; gap:0.65rem; align-items:center;">
            <span style="width:34px; height:34px; border-radius:50%; background:var(--bg-sand); display:grid; place-items:center; flex-shrink:0;">👤</span>
            <input type="text" id="new-comment-input" class="form-control" placeholder="Share your thought..." required />
            <button type="submit" class="btn btn-primary btn-sm">Post</button>
          </form>
        </div>
      </article>
    </div>
  `;

  document.getElementById('back-to-feed-btn')?.addEventListener('click', () => {
    activePostId = null;
    renderMomentPage();
  });

  document.getElementById('detail-delete-btn')?.addEventListener('click', () => {
    requestDeleteMoment(post.id);
  });
  document.getElementById('detail-like-btn')?.addEventListener('click', () => {
    toggleMomentLike(post.id);
    renderMomentPage();
  });
  document.getElementById('detail-save-btn')?.addEventListener('click', () => {
    toggleMomentSave(post.id);
    renderMomentPage();
  });

  document.getElementById('post-prev-btn')?.addEventListener('click', () => {
    activePostId = prevPost.id;
    renderMomentPage();
  });
  document.getElementById('post-next-btn')?.addEventListener('click', () => {
    activePostId = nextPost.id;
    renderMomentPage();
  });

  mount.querySelectorAll('[data-cmt-like]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleCommentLike(post.id, btn.dataset.cmtLike);
      renderMomentPage();
    });
  });

  mount.querySelectorAll('[data-cmt-reply-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cid = btn.dataset.cmtReplyToggle;
      openReplyCommentId = openReplyCommentId === cid ? null : cid;
      renderMomentPage();
    });
  });

  mount.querySelectorAll('[data-reply-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cid = form.dataset.replyForm;
      const input = form.querySelector('input');
      try {
        addCommentReply(post.id, cid, input.value);
        openReplyCommentId = null;
        renderMomentPage();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  document.getElementById('form-new-comment')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      addMomentComment(post.id, document.getElementById('new-comment-input').value);
      renderMomentPage();
    } catch (err) {
      showToast(err.message);
    }
  });
}

function openUploadModal() {
  uploadedPhotoDataUrl = '';
  document.getElementById('upload-moment-modal')?.classList.add('open');
}

document.getElementById('open-upload-moment-btn')?.addEventListener('click', openUploadModal);
document.getElementById('quick-moment-trigger-input')?.addEventListener('click', openUploadModal);

document.getElementById('moment-photo-file')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    uploadedPhotoDataUrl = String(reader.result);
  };
  reader.readAsDataURL(file);
});

document.getElementById('form-create-moment')?.addEventListener('submit', (e) => {
  e.preventDefault();
  try {
    const newPost = createMomentPost({
      title: document.getElementById('moment-title-input').value,
      feeling: document.getElementById('moment-feeling-input').value,
      hashtag: document.getElementById('moment-hashtag-select').value,
      story: document.getElementById('moment-story-input').value,
      image: uploadedPhotoDataUrl || './assets/images/moment-unboxing-joy.jpg'
    });
    e.target.reset();
    document.getElementById('upload-moment-modal')?.classList.remove('open');
    activeHashtag = 'All';
    activePostId = newPost.id;
    showToast(`Published your moment under #${newPost.hashtag}!`);
    renderMomentPage();
  } catch (err) {
    showToast(err.message);
  }
});

renderMomentPage();
