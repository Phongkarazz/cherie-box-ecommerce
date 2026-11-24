/* ==========================================================================
   CHERIÉ BOX — Blog (Tin tức & Sự kiện) Controller
   ========================================================================== */

import { BLOG_POSTS } from '../data/seed-data.js';
import { initSharedLayout } from '../components/layout.js';
import { escapeHtml } from '../components/product-card.js';

initSharedLayout('blog');

const params = new URLSearchParams(window.location.search);
let currentType = params.get('type') || 'all';

function renderBlogList() {
  const heading = document.getElementById('blog-page-heading');
  const mount = document.getElementById('blog-posts-mount');

  document.querySelectorAll('[data-blog-filter]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.blogFilter === currentType);
  });

  if (currentType === 'news') heading.textContent = 'Chuyên Mục: Tin Tức Quà Tặng';
  else if (currentType === 'events') heading.textContent = 'Chuyên Mục: Sự Kiện & Workshop';
  else heading.textContent = 'Chuyên Mục Tin Tức & Sự Kiện';

  const list =
    currentType === 'all' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.type === currentType);

  mount.innerHTML = list
    .map(
      (post) => `
      <article class="product-card">
        <div class="product-card-media" style="aspect-ratio:16/10;">
          <div class="product-card-badges">
            <span class="badge ${post.type === 'events' ? 'badge-bestseller' : 'badge-new'}">${escapeHtml(post.typeLabel)}</span>
          </div>
          <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy" />
        </div>
        <div class="product-card-body">
          <div class="product-card-cat">${escapeHtml(post.date)}</div>
          <h2 class="product-card-title" style="font-size:1.3rem;">${escapeHtml(post.title)}</h2>
          <p style="font-size:var(--text-xs); color:var(--text-secondary); margin-bottom:1rem;">${escapeHtml(post.excerpt)}</p>
          <div class="product-card-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-read-post="${escapeHtml(post.id)}">Đọc chi tiết →</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  mount.querySelectorAll('[data-read-post]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const post = BLOG_POSTS.find((p) => p.id === btn.dataset.readPost);
      if (!post) return;
      const modal = document.getElementById('blog-reader-modal');
      document.getElementById('blog-reader-content').innerHTML = `
        <span class="badge badge-new" style="margin-bottom:0.5rem;">${escapeHtml(post.typeLabel)} • ${escapeHtml(post.date)}</span>
        <h2 class="modal-title">${escapeHtml(post.title)}</h2>
        <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" style="border-radius:var(--radius-md); aspect-ratio:16/9; object-fit:cover; width:100%; margin-block:1rem;" />
        ${post.content.map((para) => `<p style="font-size:var(--text-sm); color:var(--text-primary); margin-bottom:0.85rem;">${escapeHtml(para)}</p>`).join('')}
      `;
      modal?.classList.add('open');
    });
  });
}

document.querySelectorAll('[data-blog-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentType = btn.dataset.blogFilter;
    const nextUrl = currentType === 'all' ? './blog.html' : `./blog.html?type=${encodeURIComponent(currentType)}`;
    window.history.replaceState({}, '', nextUrl);
    renderBlogList();
  });
});

renderBlogList();
