// REAL INSTAGRAM POSTS CONFIGURATION (no fake or AI placeholders):
// Option 1 (Automatic live sync): paste a free Behold.so JSON feed URL (https://behold.so/) connected to @novera3d.in,
// or your own Instagram Graph API endpoint returning JSON posts.
const IG_FEED_URL = '';

// Option 2 (Direct official Instagram embeds, zero signup needed):
// Paste real post or Reel URLs from @novera3d.in below.
// Example: const IG_POST_URLS = ['https://www.instagram.com/reel/AbCdEfGhIjK/'];
const IG_POST_URLS = [];

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const header = document.querySelector('.header');
const scrollProgress = document.querySelector('.scroll-progress');

function closeNavigation() {
  if (!navigation || !menuToggle) return;
  navigation.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}

if (menuToggle && navigation) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    navigation.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeNavigation();
      menuToggle.focus();
    }
  });
}

const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Scroll progress bar & header shadow state
let ticking = false;
function updateScrollUI() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (scrollProgress) scrollProgress.style.transform = `scaleX(${Math.min(1, scrollTop / maxScroll)})`;
  if (header) header.classList.toggle('is-scrolled', scrollTop > 24);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollUI);
    ticking = true;
  }
}, { passive: true });
updateScrollUI();

// Scroll-reveal choreography
const revealItems = document.querySelectorAll('[data-reveal]');
if (revealItems.length) {
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(el => revealObserver.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('is-revealed'));
  }
}

// Layer-by-layer bird formation signature reveal
const formationArt = document.querySelector('.formation-art');
if (formationArt) {
  if ('IntersectionObserver' in window) {
    const formationObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        formationArt.classList.add('is-visible');
        formationObserver.disconnect();
      }
    }, { threshold: 0.2 });
    formationObserver.observe(formationArt);
  } else {
    formationArt.classList.add('is-visible');
  }
}

// Subtle pointer tilt on hero visual (desktop fine pointers only)
const heroVisual = document.querySelector('.brand-visual');
if (heroVisual && window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  heroVisual.addEventListener('pointermove', event => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroVisual.style.transform = `perspective(1000px) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`;
  });
  heroVisual.addEventListener('pointerleave', () => {
    heroVisual.style.transform = '';
  });
}

// Live @novera3d.in Instagram loader (supports automatic JSON feed OR direct official Instagram post/reel embeds)
function toInstagramEmbedUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (!/(^|\.)instagram\.com$/i.test(url.hostname)) return '';
    const match = url.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match) return '';
    return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed/captioned/`;
  } catch (_) {
    return '';
  }
}

async function loadInstagramFeed() {
  const grid = document.querySelector('#instagram-feed');
  const note = document.querySelector('#ig-caption-note');
  if (!grid) return;

  // Option 1: automatic JSON feed (Behold.so or Instagram Graph API worker)
  if (IG_FEED_URL) {
    try {
      const response = await fetch(IG_FEED_URL);
      if (response.ok) {
        const data = await response.json();
        const posts = (Array.isArray(data) ? data : data.posts || []).slice(0, 8);
        if (posts.length) {
          grid.classList.remove('is-embeds');
          grid.innerHTML = '';
          posts.forEach((post, index) => {
            const imageUrl = post.mediaType === 'VIDEO'
              ? (post.thumbnailUrl || post.sizes?.large?.mediaUrl || post.mediaUrl)
              : (post.sizes?.large?.mediaUrl || post.mediaUrl || post.thumbnailUrl);
            if (!imageUrl) return;

            const tile = document.createElement('a');
            tile.className = 'ig-tile is-revealed';
            tile.href = post.permalink || 'https://www.instagram.com/novera3d.in/';
            tile.target = '_blank';
            tile.rel = 'noopener noreferrer';
            tile.style.setProperty('--delay', `${index * 60}ms`);

            const img = document.createElement('img');
            img.src = imageUrl;
            img.alt = (post.caption || 'Novera Instagram post').slice(0, 140);
            img.loading = 'lazy';
            tile.appendChild(img);

            if (post.mediaType === 'VIDEO') {
              const badge = document.createElement('span');
              badge.className = 'ig-badge';
              badge.setAttribute('aria-label', 'Reel');
              badge.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
              tile.appendChild(badge);
            }

            const overlay = document.createElement('div');
            overlay.className = 'ig-overlay';
            const caption = document.createElement('p');
            caption.textContent = post.caption || 'View this post on Instagram.';
            const cta = document.createElement('span');
            cta.textContent = 'View on @novera3d.in ↗';
            overlay.append(caption, cta);
            tile.appendChild(overlay);

            grid.appendChild(tile);
          });
          if (note) note.textContent = 'Showing live posts directly from @novera3d.in on Instagram.';
          return;
        }
      }
    } catch (_) {
      // Fall through to official embeds or clean empty state.
    }
  }

  // Option 2: direct official Instagram post / Reel embeds
  const embedUrls = IG_POST_URLS.map(toInstagramEmbedUrl).filter(Boolean);
  if (embedUrls.length) {
    grid.classList.add('is-embeds');
    grid.innerHTML = '';
    embedUrls.forEach(embedUrl => {
      const iframe = document.createElement('iframe');
      iframe.className = 'ig-embed-frame';
      iframe.src = embedUrl;
      iframe.title = 'Instagram post from @novera3d.in';
      iframe.loading = 'lazy';
      iframe.allowFullscreen = true;
      iframe.setAttribute('allowtransparency', 'true');
      grid.appendChild(iframe);
    });
    if (note) note.textContent = 'Showing embedded posts directly from @novera3d.in on Instagram.';
  }
}
loadInstagramFeed();
