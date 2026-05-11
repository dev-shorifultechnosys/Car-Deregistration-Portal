(function(){
  document.documentElement.classList.add('js');

  const body = document.body;
  const page = body ? body.dataset.page : '';

  // Active nav fallback
  document.querySelectorAll('[data-page-link]').forEach(link => {
    if (link.dataset.pageLink === page) link.classList.add('active');
  });

  // Mobile navigation
  const navToggle = document.querySelector('.nav-toggle');
  const navWrap = document.querySelector('.nav-menu-wrap');
  if (navToggle && navWrap) {
    navToggle.addEventListener('click', () => {
      const open = navWrap.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Language switcher
  const langButtons = document.querySelectorAll('.lang-switch');
  const savedLang = localStorage.getItem('kfzLangV5') || 'de';
  function setLang(lang){
    document.documentElement.lang = lang;
    localStorage.setItem('kfzLangV5', lang);
    langButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
    document.querySelectorAll('[data-de][data-en]').forEach(el => {
      const value = el.dataset[lang];
      if (typeof value === 'string') el.textContent = value;
    });
  }
  langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.lang)));
  setLang(savedLang);

  // Scroll reveal animation
  const animated = document.querySelectorAll('[data-animate]');
  if ('IntersectionObserver' in window && animated.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12});
    animated.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
      observer.observe(el);
    });
  } else {
    animated.forEach(el => el.classList.add('is-visible'));
  }


  // Safety fallback: keep content visible even if observer timing is delayed.
  window.setTimeout(() => {
    document.querySelectorAll('[data-animate]').forEach(el => el.classList.add('is-visible'));
  }, 900);

  // FAQ accordion
  document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      if (!item) return;
      const opened = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(openItem => openItem.classList.remove('open'));
      if (!opened) item.classList.add('open');
    });
  });

  // Contact form demo
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = [...contactForm.querySelectorAll('input,textarea')].filter(input => !input.checkValidity());
      contactForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      invalid.forEach(input => input.classList.add('is-invalid'));
      if (invalid.length) return;
      const msg = document.getElementById('contactMessage');
      if (msg) msg.style.display = 'block';
      contactForm.reset();
    });
  }

  // 7-step process form
  const form = document.getElementById('deregistrationForm');
  if (form) {
    let currentStep = 1;
    const steps = [...form.querySelectorAll('.form-step')];
    const progress = document.getElementById('formProgress');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const summaryBox = document.getElementById('summaryBox');
    const stepperItems = [...document.querySelectorAll('.stepper-item')];

    function fieldsForStep(step){
      const panel = form.querySelector(`.form-step[data-step="${step}"]`);
      return panel ? [...panel.querySelectorAll('input, textarea')] : [];
    }

    function validateStep(step){
      const fields = fieldsForStep(step);
      fields.forEach(field => field.classList.remove('is-invalid'));
      const invalid = fields.filter(field => !field.checkValidity());
      invalid.forEach(field => field.classList.add('is-invalid'));
      if (invalid.length) invalid[0].focus();
      return invalid.length === 0;
    }

    function buildSummary(){
      if (!summaryBox) return;
      const data = new FormData(form);
      const rows = [];
      for (const [key, val] of data.entries()) {
        if (key && val && key !== '') rows.push([key, val]);
      }
      summaryBox.innerHTML = rows.map(([key,val]) => `<div class="summary-row"><strong>${escapeHtml(key)}</strong><span>${escapeHtml(val)}</span></div>`).join('') + `<div class="summary-row"><strong>Preis</strong><span>29,95 €</span></div>`;
    }

    function escapeHtml(str){
      return String(str).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
    }

    function showStep(step){
      currentStep = Math.max(1, Math.min(7, step));
      steps.forEach(panel => panel.classList.toggle('active', Number(panel.dataset.step) === currentStep));
      if (progress) progress.style.width = `${(currentStep / 7) * 100}%`;
      if (prevBtn) prevBtn.classList.toggle('hidden', currentStep === 1);
      if (nextBtn) nextBtn.classList.toggle('hidden', currentStep === 7);
      if (submitBtn) submitBtn.classList.toggle('hidden', currentStep !== 7);
      stepperItems.forEach((item, index) => item.classList.toggle('active', index + 1 === currentStep));
      if (currentStep === 7) buildSummary();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => showStep(currentStep - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      showStep(currentStep + 1);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const privacyCheck = document.getElementById('privacyCheck');
      if (privacyCheck && !privacyCheck.checked) {
        privacyCheck.classList.add('is-invalid');
        privacyCheck.focus();
        return;
      }
      const msg = document.getElementById('formMessage');
      if (msg) msg.style.display = 'block';
    });

    showStep(1);
  }
})();
