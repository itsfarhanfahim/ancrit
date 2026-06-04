/* -------------------------------------------------------------
   Ancrit Venture Studio - Premium Interactive Script
   High-end scroll observers, mouse-glow tracking, and modal handlers
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. Dynamic Glow Card Effect
  // Tracks mouse positions over cards to set local CSS variables for radial gradient highlighting
  const glowCards = document.querySelectorAll('.glow-card');
  
  glowCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // 3. Staggered Timeline Scroll Animation (Intersection Observer)
  const timelineSteps = document.querySelectorAll('.timeline-step');
  
  if (timelineSteps.length > 0) {
    const observerOptions = {
      root: null, // Viewport
      threshold: 0.1, // Trigger when 10% visible
      rootMargin: '0px 0px -60px 0px' // Adjust trigger zone slightly above bottom edge
    };

    const timelineObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Animate once
        }
      });
    }, observerOptions);

    timelineSteps.forEach((step, index) => {
      // Set incremental animation delay dynamically for clean staggered entrance
      step.style.transitionDelay = `${index * 0.15}s`;
      timelineObserver.observe(step);
    });
  }

  // 4. Modal Contact Form Logic
  const pitchModal = document.getElementById('pitch-modal');
  const openModalBtns = [
    document.getElementById('hero-cta-pitch'),
    document.getElementById('cta-pitch-btn'),
    document.getElementById('footer-btn-pitch')
  ];
  const closeModalBtn = document.getElementById('modal-close-btn');
  const successCloseBtn = document.getElementById('success-close-btn');
  
  const formBody = document.getElementById('modal-form-body');
  const successBody = document.getElementById('modal-success-body');
  const pitchForm = document.getElementById('pitch-form');
  const submitBtn = document.getElementById('form-submit-btn');

  // Open modal handler
  const openModal = () => {
    pitchModal.classList.add('active');
    pitchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent page scrolling
    
    // Reset view to form state in case success state was left active
    formBody.style.display = 'block';
    formBody.style.opacity = '1';
    successBody.style.display = 'none';
    successBody.style.opacity = '0';
    
    // Focus first input after micro-delay for animation finish
    setTimeout(() => {
      const firstInput = document.getElementById('founder-name');
      if (firstInput) firstInput.focus();
    }, 100);
  };

  // Close modal handler
  const closeModal = () => {
    pitchModal.classList.remove('active');
    pitchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore page scrolling
    pitchForm.reset();
  };

  // Attach open listeners
  openModalBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    }
  });

  // Attach close listeners
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }
  if (successCloseBtn) {
    successCloseBtn.addEventListener('click', closeModal);
  }

  // Close when clicking overlay backdrop outside card
  if (pitchModal) {
    pitchModal.addEventListener('click', (e) => {
      if (e.target === pitchModal) {
        closeModal();
      }
    });
  }

  // Close on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pitchModal.classList.contains('active')) {
      closeModal();
    }
  });

  // 5. Contact Form Submission (With Simulated API Delay)
  if (pitchForm) {
    pitchForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Check validation
      if (!pitchForm.checkValidity()) {
        pitchForm.reportValidity();
        return;
      }

      // Enter loading state on CTA button
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i data-lucide="loader-2" class="spin-animation" style="width:16px; height:16px;"></i> Submitting pitch...`;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons(); // Initialize the loader icon
      }

      // Add a CSS animation for spinner spin rotation
      const styleTag = document.createElement('style');
      styleTag.id = 'spinner-animation-style';
      styleTag.innerHTML = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `;
      document.head.appendChild(styleTag);

      // Simulate a network response delay
      setTimeout(() => {
        // Clean up loading state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        const styleEl = document.getElementById('spinner-animation-style');
        if (styleEl) styleEl.remove();

        // Smoothly cross-fade form layout to success message layout
        formBody.style.transition = 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
        formBody.style.opacity = '0';
        
        setTimeout(() => {
          formBody.style.display = 'none';
          
          successBody.style.display = 'flex';
          successBody.style.opacity = '0';
          successBody.style.transition = 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
          
          // Trigger browser layout reflow to register style reset
          successBody.offsetHeight;
          successBody.style.opacity = '1';
          
          // Reset form fields
          pitchForm.reset();
        }, 350);

      }, 1500); // 1.5s delay
    });
  }

  // 6. Smooth Scroll navigation offset adjustment for fixed navbar
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        
        const navbarHeight = document.getElementById('site-header').offsetHeight;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

});
