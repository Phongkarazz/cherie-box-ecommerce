/* ==========================================================================
   CHERIÉ BOX V2 — Shopee-Style Parabolic Fly-to-Cart Micro-Interaction
   ========================================================================== */

export function triggerFlyToCart(sourceElement, imageUrl = './assets/images/birthday-bliss-box.jpg') {
  if (typeof document === 'undefined') return;
  const cartBtn = document.getElementById('header-cart-btn');
  if (!sourceElement || !cartBtn) return;

  const startRect = sourceElement.getBoundingClientRect();
  const endRect = cartBtn.getBoundingClientRect();

  const flyer = document.createElement('div');
  flyer.className = 'fly-to-cart-orb';
  flyer.style.backgroundImage = `url("${imageUrl}")`;

  const startX = startRect.left + startRect.width / 2 - 26;
  const startY = startRect.top + startRect.height / 2 - 26;
  const endX = endRect.left + endRect.width / 2 - 12;
  const endY = endRect.top + endRect.height / 2 - 12;

  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  document.body.appendChild(flyer);

  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const peakLift = Math.min(-90, deltaY - 75);

  const animation = flyer.animate(
    [
      { transform: 'translate(0px, 0px) scale(1)', opacity: 0.98, offset: 0 },
      { transform: `translate(${deltaX * 0.48}px, ${peakLift}px) scale(0.76)`, opacity: 0.95, offset: 0.46 },
      { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.24)`, opacity: 0.2, offset: 1 }
    ],
    {
      duration: 640,
      easing: 'cubic-bezier(0.22, 0.72, 0.36, 1)',
      fill: 'forwards'
    }
  );

  animation.onfinish = () => {
    flyer.remove();
    cartBtn.classList.remove('cart-bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('cart-bump');
  };
}
