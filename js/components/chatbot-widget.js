/* ==========================================================================
   CHERIÉ BOX V2 — Floating AI Gift Assistant Widget
   Mounted automatically across all pages by layout.js
   ========================================================================== */

import {
  createBotSession,
  getInitialBotGreeting,
  processUserMessage
} from '../core/chatbot-engine.js';
import { escapeHtml } from '../core/store.js';

const SESSION_STORAGE_KEY = 'cherie_box_v2_chat_history';

function formatMessageMarkdown(text = '') {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

export function mountChatbotWidget() {
  if (document.getElementById('cherie-chatbot-root')) return;

  let session = createBotSession();
  let messages = [];
  let isOpen = false;

  try {
    const saved = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.session) session = parsed.session;
      if (Array.isArray(parsed.messages) && parsed.messages.length) {
        messages = parsed.messages;
      }
    }
  } catch {
    // Ignore storage issues
  }

  if (!messages.length) {
    const greet = getInitialBotGreeting('en');
    messages.push({ sender: 'bot', ...greet });
  }

  const root = document.createElement('div');
  root.id = 'cherie-chatbot-root';
  root.className = 'chatbot-widget-root';
  root.innerHTML = `
    <section class="chatbot-window" id="chatbot-window" aria-label="CHERIÉ BOX Gift Assistant" aria-hidden="true">
      <header class="chatbot-header">
        <div class="chatbot-header-brand">
          <span class="chatbot-avatar-dot">
            <img src="./assets/images/logo-cherie-monogram-light.png" alt="" style="width:20px; height:20px; object-fit:contain;" />
          </span>
          <div>
            <strong>Cherié Gift Assistant</strong>
            <span>Personal Gift Concierge • EN / VI</span>
          </div>
        </div>
        <div style="display:flex; gap:0.25rem;">
          <button type="button" class="chatbot-icon-btn" id="chatbot-reset-btn" title="Start new conversation" aria-label="Reset conversation">↻</button>
          <button type="button" class="chatbot-icon-btn" id="chatbot-close-btn" aria-label="Close assistant">✕</button>
        </div>
      </header>

      <div class="chatbot-messages" id="chatbot-messages"></div>

      <form class="chatbot-input-bar" id="chatbot-form">
        <input
          type="text"
          id="chatbot-input"
          placeholder="Ask for a gift idea, budget, or shipping..."
          autocomplete="off"
          aria-label="Message Gift Assistant"
        />
        <button type="submit" class="chatbot-send-btn" id="chatbot-send-btn" aria-label="Send">➤</button>
      </form>
    </section>

    <button type="button" class="chatbot-launcher-btn" id="chatbot-launcher-btn" aria-label="Open CHERIÉ BOX Gift Assistant">
      <span class="chatbot-launcher-icon">💬</span>
      <span class="chatbot-launcher-label">Gift Assistant</span>
    </button>
  `;

  document.body.appendChild(root);

  const winEl = document.getElementById('chatbot-window');
  const msgContainer = document.getElementById('chatbot-messages');
  const inputEl = document.getElementById('chatbot-input');

  function persistChat() {
    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ session, messages: messages.slice(-24) })
      );
    } catch {
      // Ignore quota issues
    }
  }

  function renderMessages() {
    msgContainer.innerHTML = messages
      .map((m, idx) => {
        if (m.sender === 'user') {
          return `<div class="chat-row user"><div class="chat-bubble user">${escapeHtml(m.text)}</div></div>`;
        }
        const isLast = idx === messages.length - 1;
        const cardsHtml =
          m.cards && m.cards.length
            ? `<div class="chat-rec-cards">
                ${m.cards
                  .map(
                    (c) => `
                    <a href="${escapeHtml(c.url)}" class="chat-rec-card">
                      <div class="chat-rec-meta">
                        <strong>${escapeHtml(c.title)}</strong>
                        <span>${escapeHtml(c.subtitle)}</span>
                      </div>
                      <div class="chat-rec-right">
                        <span class="chat-rec-price">${escapeHtml(c.priceLabel)}</span>
                        <span class="chat-rec-cta">${escapeHtml(c.cta)} →</span>
                      </div>
                    </a>
                  `
                  )
                  .join('')}
              </div>`
            : '';

        const chipsHtml =
          isLast && m.quickReplies && m.quickReplies.length
            ? `<div class="chat-quick-chips">
                ${m.quickReplies
                  .map(
                    (qr) => `<button type="button" class="chat-chip-btn" data-chat-chip="${escapeHtml(qr)}">${escapeHtml(qr)}</button>`
                  )
                  .join('')}
              </div>`
            : '';

        return `
          <div class="chat-row bot">
            <div class="chat-bubble bot">${formatMessageMarkdown(m.text)}</div>
            ${cardsHtml}
            ${chipsHtml}
          </div>
        `;
      })
      .join('');

    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function handleSend(text) {
    const clean = (text || '').trim();
    if (!clean) return;
    messages.push({ sender: 'user', text: clean });
    const reply = processUserMessage(clean, session);
    messages.push({ sender: 'bot', ...reply });
    persistChat();
    renderMessages();
  }

  function toggleOpen(force) {
    isOpen = typeof force === 'boolean' ? force : !isOpen;
    winEl.classList.toggle('open', isOpen);
    winEl.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      renderMessages();
      setTimeout(() => inputEl?.focus(), 120);
    }
  }

  document.getElementById('chatbot-launcher-btn')?.addEventListener('click', () => toggleOpen());
  document.getElementById('chatbot-close-btn')?.addEventListener('click', () => toggleOpen(false));
  document.getElementById('chatbot-reset-btn')?.addEventListener('click', () => {
    session = createBotSession();
    messages = [{ sender: 'bot', ...getInitialBotGreeting('en') }];
    persistChat();
    renderMessages();
  });

  document.getElementById('chatbot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = '';
    handleSend(val);
  });

  msgContainer.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chat-chip]');
    if (chip) {
      handleSend(chip.dataset.chatChip);
    }
  });

  renderMessages();
}
