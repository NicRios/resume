// Reuse the native case dialog, demos and history. Only the Lab changes the hierarchy.
(() => {
  const panel = document.getElementById('nrCase');
  const get = selector => panel.querySelector(selector);
  const close = get('[data-gallery-exit]');
  const next = get('[data-gallery-next]');
  const live = get('#original');
  const study = get('#caseStudy');
  const story = get('.story');
  const details = get('#mechanism');
  const links = document.createElement('div');
  const explain = document.createElement('button');
  close.textContent = 'Close';
  next.textContent = 'Next project';
  study.textContent = 'Case study';
  explain.textContent = 'How it works';
  explain.type = 'button';
  explain.setAttribute('aria-controls', details.id);
  explain.onclick = () => {
    details.open = true;
    details.querySelector('summary').focus({preventScroll:true});
    details.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  links.className = 'sheetLinks';
  links.append(live, study, explain, next);
  get('#caseTitle').setAttribute('aria-live','polite');
  get('#caseTitle').after(links);
  get('.facts').prepend(get('.role'));
  story.after(get('.poster'));
  window.addEventListener('nrProject', () => {
    panel.classList.remove('leaving');
    // Use two actions like the Lab. Gostly also has a longer case study.
    if (!live.hidden) {
      live.textContent = 'Visit live';
      get('.facts').append(study);
    } else links.insertBefore(study, explain);
    explain.hidden = !live.hidden || !study.hidden;
    story.getAnimations().forEach(animation => animation.cancel());
  });
  // Let the sheet leave before the shared close handler unmounts the active demo.
  function dismiss() {
    if (panel.classList.contains('leaving')) return;
    panel.classList.add('leaving');
    const exit = panel.getAnimations().filter(a => a.transitionProperty === 'transform');
    Promise.allSettled(exit.map(a => a.finished)).then(() => {
      if (panel.classList.contains('leaving')) panel.close();
    });
  }
  close.onclick = dismiss;
  panel.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  panel.addEventListener('close', () => panel.classList.remove('leaving'));
  function outside(event) {
    const r = panel.getBoundingClientRect();
    return event.target === panel && (event.clientX < r.left || event.clientY < r.top);
  }
  let backdrop = false;
  panel.addEventListener('pointerdown', event => { backdrop = outside(event); });
  panel.addEventListener('click', event => {
    if (backdrop && outside(event)) dismiss();
    backdrop = false;
  });
})();
