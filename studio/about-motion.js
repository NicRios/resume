(() => {
  const section = document.querySelector('#about');
  const pin = section.querySelector('.aboutPin');
  const title = pin.querySelector('h2');
  const note = pin.querySelector('.paperNote');
  const objects = pin.querySelector('.collection');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Keep the original line breaks, spacing and accessible heading.
  let wordCount = 0;
  title.setAttribute('aria-label', [...title.childNodes].map(n => n.textContent).join(' ').trim());
  for (const node of [...title.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    node.replaceWith(...node.textContent.split(/(\s+)/).map(text => {
      if (!text.trim()) return text;
      const word = document.createElement('span');
      word.textContent = text;
      word.style.setProperty('--word', wordCount++);
      return word;
    }));
  }

  const clamp = x => Math.max(0, Math.min(x, 1));
  const remaining = x => (1 - clamp(x)) ** (5 / 3);
  let last;
  function pose(scroll) {
    if (reduced.matches) {
      pin.removeAttribute('data-flying');
      last = undefined;
      return;
    }
    const height = pin.offsetHeight;
    if (!height) return;
    const t = Math.max(-.75, Math.min(.8, (scroll - section.offsetTop) / height));
    if (t === last) return;
    last = t;
    // Start when the heading's top reaches 63% of the viewport, finish as it pins.
    const fillTravel = .13 + title.offsetHeight / (2 * height);
    title.style.setProperty('--lit', (wordCount + 1) * clamp(1 + t / fillTravel));
    note.style.setProperty('--fold', remaining(t / .75));
    objects.style.setProperty('--flight', remaining((t - .15) / .65));
    pin.toggleAttribute('data-flying', t < .75);
  }
  window.addEventListener('nrFrame', event => pose(event.detail.scroll));

  // Tabbing directly to the paper should land on the legible, resting pose.
  const more = note.querySelector('#moreAbout');
  more.addEventListener('focus', () => {
    if (reduced.matches || !more.matches(':focus-visible') || last >= .8) return;
    const page = document.querySelector('#page');
    page.scrollTop = section.offsetTop + .85 * pin.offsetHeight;
    pose(page.scrollTop);
  });
})();
