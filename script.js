/* =============================================================
   ANCRIT — Editorial Venture Studio Interactive Script
   Scroll progress bar, reveal animations, mobile drawer, modal
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. Section-Synced Scroll Progress Bar inside Floating Navbar
  const navProgress = document.getElementById('nav-progress');
  const siteHeader = document.getElementById('site-header');
  const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'))
    .map(link => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  const updateProgress = () => {
    if (!navProgress || !siteHeader) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const navbarRect = siteHeader.getBoundingClientRect();
    const navbarWidth = navbarRect.width || 1;
    const hasVisibleLinks = navSectionLinks.some(({ link }) => link.getBoundingClientRect().width > 0);

    // Fallback for mobile view where nav links are hidden
    if (!hasVisibleLinks || navSectionLinks.length === 0) {
      const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      navProgress.style.width = `${percent}%`;
      return;
    }

    // Offset so a section becomes active cleanly when its top nears the navbar
    const anchorOffset = Math.min(window.innerHeight * 0.25, 180);
    const scrollPos = scrollTop + anchorOffset;

    const points = navSectionLinks.map(({ link, target }) => {
      const linkRect = link.getBoundingClientRect();
      return {
        link,
        top: target.getBoundingClientRect().top + scrollTop,
        endX: Math.max(0, linkRect.right - navbarRect.left)
      };
    });

    // Build start -> section1 -> section2 -> ... -> bottom
    let targetWidth = 0;
    let activeLink = null;

    if (scrollPos < points[0].top) {
      // Smoothly approach the first link's right edge while scrolling through the hero
      const ratio = points[0].top > 0 ? Math.max(0, scrollPos / points[0].top) : 0;
      targetWidth = ratio * points[0].endX;
    } else {
      activeLink = points[0].link;
      targetWidth = points[0].endX;

      for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        if (scrollPos >= curr.top && scrollPos < next.top) {
          const span = next.top - curr.top || 1;
          const progress = (scrollPos - curr.top) / span;
          targetWidth = curr.endX + progress * (next.endX - curr.endX);
          activeLink = curr.link;
          break;
        }
        if (scrollPos >= next.top) {
          activeLink = next.link;
          targetWidth = next.endX;
        }
      }

      const last = points[points.length - 1];
      if (scrollPos >= last.top) {
        const endScroll = Math.max(last.top + 1, docHeight + anchorOffset);
        const progress = Math.min(1, Math.max(0, (scrollPos - last.top) / (endScroll - last.top)));
        targetWidth = last.endX + progress * (navbarWidth - last.endX);
        activeLink = last.link;
      }
    }

    const percent = Math.min(100, Math.max(0, (targetWidth / navbarWidth) * 100));
    navProgress.style.width = `${percent}%`;

    navSectionLinks.forEach(({ link }) => {
      link.classList.toggle('active', link === activeLink);
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // 3. Mobile Drawer Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const closeMobileDrawer = () => {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // 4. Staggered Process Step Reveal (IntersectionObserver)
  const processSteps = document.querySelectorAll('.process-step');
  if (processSteps.length > 0) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    processSteps.forEach((step, index) => {
      step.style.transitionDelay = `${index * 0.12}s`;
      observer.observe(step);
    });
  }

  // 5. Conversation / Co-Build Modal Logic
  const pitchModal = document.getElementById('pitch-modal');
  const openModalBtns = [
    document.getElementById('nav-cta-pitch'),
    document.getElementById('mobile-cta-pitch'),
    document.getElementById('cta-pitch-btn'),
    document.getElementById('involved-cobuild-btn'),
    document.getElementById('involved-investor-btn'),
    document.getElementById('footer-btn-contact'),
    document.getElementById('footer-btn-pitch'),
    document.getElementById('footer-btn-investor')
  ];
  const closeModalBtn = document.getElementById('modal-close-btn');
  const successCloseBtn = document.getElementById('success-close-btn');
  const formBody = document.getElementById('modal-form-body');
  const successBody = document.getElementById('modal-success-body');
  const pitchForm = document.getElementById('pitch-form');
  const submitBtn = document.getElementById('form-submit-btn');

  const openModal = () => {
    closeMobileDrawer();
    if (!pitchModal) return;
    pitchModal.classList.add('active');
    pitchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    formBody.style.display = 'block';
    formBody.style.opacity = '1';
    successBody.style.display = 'none';
    successBody.style.opacity = '0';

    setTimeout(() => {
      const firstInput = document.getElementById('founder-name');
      if (firstInput) firstInput.focus();
    }, 100);
  };

  const closeModal = () => {
    if (!pitchModal) return;
    pitchModal.classList.remove('active');
    pitchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (pitchForm) pitchForm.reset();
  };

  openModalBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    }
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (successCloseBtn) successCloseBtn.addEventListener('click', closeModal);

  if (pitchModal) {
    pitchModal.addEventListener('click', (e) => {
      if (e.target === pitchModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (pitchModal && pitchModal.classList.contains('active')) closeModal();
      if (mobileDrawer && mobileDrawer.classList.contains('open')) closeMobileDrawer();
    }
  });

  // 6. Conversation Form Submission (Simulated Delay)
  if (pitchForm) {
    pitchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pitchForm.checkValidity()) {
        pitchForm.reportValidity();
        return;
      }

      const originalHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
        if (typeof lucide !== 'undefined') lucide.createIcons();

        formBody.style.transition = 'opacity 0.3s ease';
        formBody.style.opacity = '0';

        setTimeout(() => {
          formBody.style.display = 'none';
          successBody.style.display = 'flex';
          successBody.style.opacity = '0';
          successBody.style.transition = 'opacity 0.3s ease';
          successBody.offsetHeight;
          successBody.style.opacity = '1';
          pitchForm.reset();
        }, 300);
      }, 1200);
    });
  }

  // 7. Footer Dispatch Subscribe Form
  const dispatchForm = document.getElementById('dispatch-form');
  const dispatchFeedback = document.getElementById('dispatch-feedback');
  if (dispatchForm) {
    dispatchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!dispatchForm.checkValidity()) {
        dispatchForm.reportValidity();
        return;
      }
      if (dispatchFeedback) {
        dispatchFeedback.textContent = 'Subscribed. Occasional notes only—no noise.';
      }
      dispatchForm.reset();
    });
  }
});
