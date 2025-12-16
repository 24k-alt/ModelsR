// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
navToggle && navToggle.addEventListener('click', ()=>{
  const isOpen = nav.classList.toggle('open');
  // Animated open/close handled by CSS (avoid toggling display directly)
  navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});

// Close mobile nav when a navigation link is clicked (improves mobile UX)
document.querySelectorAll('.nav a').forEach(link=>{
  link.addEventListener('click', ()=>{
    if(window.innerWidth <= 600 && nav.classList.contains('open')){
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
});

// Lightbox for gallery
const gridItems = document.querySelectorAll('.grid-item');
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbClose = document.getElementById('lbClose');
if(gridItems){
  gridItems.forEach(img=>{
    img.addEventListener('click', ()=>{
      lbImg.src = img.src;
      lightbox.style.display = 'grid';
      lightbox.setAttribute('aria-hidden','false');
    });
  });
}
lbClose && lbClose.addEventListener('click', ()=>{lightbox.style.display='none';lightbox.setAttribute('aria-hidden','true')});
lightbox && lightbox.addEventListener('click', (e)=>{ if(e.target===lightbox) { lightbox.style.display='none'; lightbox.setAttribute('aria-hidden','true') } });

// Contact form: opens email client using mailto (no external service)
const form = document.getElementById('contactForm');
if(form){
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if(!name || !email || !message){
      alert('Please fill all fields');
      return;
    }

    const to = 'youremail@example.com'; // replace with your email in the file
    const subject = encodeURIComponent('Portfolio contact from ' + name);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

    // open default mail client
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

// Smooth-scroll fallback for in-page anchors (works alongside CSS scroll-behavior)
(function(){
  document.addEventListener('click', function(e){
    const anchor = e.target.closest && e.target.closest('a[href^="#"]');
    if(!anchor) return;
    const href = anchor.getAttribute('href');
    if(!href || href === '#') return;
    const target = document.querySelector(href);
    if(target){
      e.preventDefault();
      try{
        target.scrollIntoView({behavior:'smooth', block:'start'});
        history.pushState(null, '', href);
      }catch(err){
        // Fallback: set hash (instant)
        window.location.hash = href;
      }
    }
  });
})();

/* Scrollytelling (enhanced): progress indicator, image animation, click/keyboard interactions */
(function scrollytellingInit(){
  const scrollys = document.querySelectorAll('.scrolly');
  if(!scrollys || scrollys.length === 0) return;

  scrollys.forEach(container=>{
    const steps = Array.from(container.querySelectorAll('.step'));
    const img = container.querySelector('.scrolly-img');
    const headline = container.querySelector('.scrolly-headline');
    const progressFill = container.querySelector('.scrolly-progress-fill');
    if(!steps || steps.length === 0) return;

    // Preload images referenced in data-img
    steps.forEach((s,i)=>{
      s.setAttribute('data-step-index', i);
      s.setAttribute('role', 'button');
      s.setAttribute('tabindex', '0');
      const src = s.dataset.img; if(src){ const p=new Image(); p.src=src; }

      // Click & keyboard activation
      s.addEventListener('click', ()=> s.scrollIntoView({behavior:'smooth', block:'center'}));
      s.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.click(); } });
    });

    // Activation helper
    const activate = (el)=>{
      steps.forEach(s=>s.classList.remove('is-active'));
      el.classList.add('is-active');
      const idx = steps.indexOf(el);

      // update headline
      const newTitle = el.dataset.title;
      if(headline && newTitle) headline.textContent = newTitle;

      // update progress (fill from bottom)
      if(progressFill){
        const percent = (idx / Math.max(1, steps.length - 1)) * 100;
        progressFill.style.height = percent + '%';
      }

      // update image with smooth swap and zoom
      const newImg = el.dataset.img;
      if(img && newImg){
        img.classList.remove('is-active');
        img.classList.add('img-dim');
        setTimeout(()=>{
          if(img.src !== newImg) img.src = newImg;
          img.style.opacity = '1';
          img.classList.remove('img-dim');
          img.classList.add('is-active');
        }, 260);
      }
    };

    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){ activate(entry.target); }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -60% 0px',
      threshold: 0.25
    });

    steps.forEach(step=>observer.observe(step));

    // Initialize first step
    activate(steps[0]);

    // Keyboard navigation when container focused
    container.setAttribute('tabindex', '0');
    container.addEventListener('keydown', (e)=>{
      const activeIndex = steps.findIndex(s=>s.classList.contains('is-active'));
      if(['ArrowDown','ArrowRight'].includes(e.key)){
        e.preventDefault(); const next = steps[Math.min(steps.length-1, activeIndex+1)]; next && next.scrollIntoView({behavior:'smooth', block:'center'});
      }
      if(['ArrowUp','ArrowLeft'].includes(e.key)){
        e.preventDefault(); const prev = steps[Math.max(0, activeIndex-1)]; prev && prev.scrollIntoView({behavior:'smooth', block:'center'});
      }
    });

    // Click media to advance to next step
    if(img){
      img.style.cursor = 'pointer';
      img.addEventListener('click', ()=>{
        const activeIndex = steps.findIndex(s=>s.classList.contains('is-active'));
        const next = steps[Math.min(steps.length-1, activeIndex+1)];
        next && next.scrollIntoView({behavior:'smooth', block:'center'});
      });
    }
  });
})();
