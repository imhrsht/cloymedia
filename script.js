const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// FAQ accordion
document.querySelectorAll('.faq-item').forEach((item) => {
  const question = item.querySelector('.faq-question');
  const answer = item.querySelector('.faq-answer');

  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach((openItem) => {
      if (openItem !== item) {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-answer').style.maxHeight = '';
      }
    });

    item.classList.toggle('open', !isOpen);
    answer.style.maxHeight = isOpen ? '' : `${answer.scrollHeight}px`;
  });
});

// Re-measure open answers on resize (font wrapping changes scrollHeight).
window.addEventListener('resize', () => {
  document.querySelectorAll('.faq-item.open .faq-answer').forEach((answer) => {
    answer.style.maxHeight = `${answer.scrollHeight}px`;
  });
});

// Scroll reveal with per-group stagger
const revealTargets = document.querySelectorAll(
  '.section-title, .section-sub, .compare-card, .engine-card, .fit-card, .content-row, .proof-card, .cta-box'
);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('visible');
      observer.unobserve(el);
      // Drop the reveal classes once the transition ends so card hover
      // transitions defined on the element itself take back over.
      const delay = parseFloat(el.style.transitionDelay || '0') * 1000;
      setTimeout(() => {
        el.classList.remove('reveal', 'visible');
        el.style.transitionDelay = '';
      }, 650 + delay);
    });
  },
  { threshold: 0.15 }
);

revealTargets.forEach((el) => {
  el.classList.add('reveal');
  const revealSiblings = [...el.parentElement.children].filter((c) =>
    c.classList.contains('reveal')
  );
  const index = revealSiblings.indexOf(el);
  if (index > 0) el.style.transitionDelay = `${index * 0.09}s`;
  observer.observe(el);
});

// Animated stat counters
function animateCount(el) {
  const target = parseInt(el.textContent, 10);
  if (Number.isNaN(target) || reducedMotion) return;
  const duration = 1300;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.6 }
);

document.querySelectorAll('.stat-num').forEach((el) => counterObserver.observe(el));

// Cursor spotlight on cards
document
  .querySelectorAll('.engine-card, .compare-card, .fit-card, .proof-card, .cta-box')
  .forEach((card) => {
    card.classList.add('spot');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

// Scroll progress bar + header condense
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
document.body.prepend(progressBar);

const header = document.querySelector('.site-header');
let scrollScheduled = false;

function onScroll() {
  scrollScheduled = false;
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  progressBar.style.width = max > 0 ? `${(doc.scrollTop / max) * 100}%` : '0';
  header.classList.toggle('scrolled', doc.scrollTop > 10);
}

window.addEventListener('scroll', () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(onScroll);
  }
});
onScroll();

// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const mobileNav = document.querySelector('.mobile-nav');

if (navToggle && mobileNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}
