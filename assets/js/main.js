(function () {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const menu = $('.menu'), nav = $('#nav');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

  const waBtn = $('.wa button'), waMenu = $('#wa-menu');
  const setWa = open => { waMenu.hidden = !open; waBtn.setAttribute('aria-expanded', open); };
  waBtn.addEventListener('click', () => setWa(waMenu.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setWa(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.wa')) setWa(false); });

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  // Once the December course has ended, stop advertising its dates and fee.
  $$('[data-ends]').forEach(box => {
    if (Date.now() <= Date.parse(box.dataset.ends)) return;
    $('[data-dates]', box).textContent = 'New dates on request';
    $('[data-fee]', box).textContent = 'On request';
    $('[data-register]', box).textContent = 'Request a date';
  });

  // Open the programme linked to from another page.
  const openHash = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; };
  openHash(); addEventListener('hashchange', openHash);

  const search = $('#q');
  if (search) search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    let total = 0;
    $$('.prog').forEach((group, i) => {
      const whole = $('summary', group).textContent.toLowerCase().includes(q);
      let shown = 0;
      $$('li', group).forEach(li => {
        const hit = whole || $('span', li).textContent.toLowerCase().includes(q);
        li.hidden = !hit; if (hit) shown++;
      });
      group.hidden = !shown; group.open = q ? shown > 0 : i === 0; total += shown;
    });
    $('#none').hidden = total > 0;
  });

  const form = $('#enquiry');
  if (form) {
    const params = new URLSearchParams(location.search);
    ['course', 'interest'].forEach(key => {
      const select = form.elements[key], value = params.get(key);
      if (value && [...select.options].some(o => o.value === value)) select.value = value;
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const lines = $$('[data-label]', form).filter(f => f.value.trim()).map(f => `${f.dataset.label}: ${f.value.trim()}`);
      const url = `https://wa.me/${form.elements.to.value}?text=${encodeURIComponent('Website enquiry\n' + lines.join('\n'))}`;
      $('#walink').href = url; $('#done').hidden = false;
      window.open(url, '_blank', 'noopener');
    });
  }
})();
