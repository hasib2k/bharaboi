(() => {
  const $ = (q) => document.querySelector(q), root = document.documentElement;

  // থিম
  const theme = $('.theme'), mark = () => theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  mark();
  theme.onclick = () => {
    const dark = root.dataset.theme !== 'dark';
    dark ? (root.dataset.theme = 'dark') : delete root.dataset.theme;
    try { localStorage.theme = dark ? 'dark' : 'light'; } catch (e) {}
    mark();
  };

  // নমুনা বিল: ভাড়া + ইউনিট × দর + চার্জ, অ্যাপের মতোই
  const PREV = 1180, RATE = 10, RENT = 15000, CHARGE = 1500;
  const bn = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  const tk = (n) => bn(n.toLocaleString('en-IN'));
  const read = (s) => Number(s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''));
  const now = $('#now'), err = $('#err'), pay = $('#pay'), paper = $('.paper');
  const paid = (on) => {
    paper.classList.toggle('paid', on);
    $('#kind').textContent = on ? 'রসিদ নং ১১৪' : 'মাসের বিল';
    $('#left').textContent = on ? '০' : $('#total').textContent;
    pay.textContent = on ? 'আবার দেখুন' : 'জমা নিন';
  };
  const show = () => {
    const v = read(now.value), bad = v < PREV;
    now.value = now.value && bn(v);
    now.setAttribute('aria-invalid', bad);
    err.textContent = bad ? 'আগের রিডিং ১,১৮০, তার চেয়ে কম হতে পারে না' : '';
    pay.disabled = bad;
    if (bad) return paid(false);
    const units = v - PREV;
    $('#unit').textContent = `${tk(units)} ইউনিট × ${tk(RATE)} টাকা`;
    $('#power').textContent = tk(units * RATE);
    $('#total').textContent = tk(RENT + units * RATE + CHARGE);
    paid(false);
  };
  now.oninput = show;
  $('.desk').onsubmit = (e) => e.preventDefault();
  for (const b of document.querySelectorAll('.step button')) {
    b.onclick = () => {
      now.value = bn(Math.min(99999, Math.max(PREV, read(now.value) + Number(b.dataset.by))));
      show();
    };
  }
  pay.onclick = () => paid(!paper.classList.contains('paid'));
  show();

  // অ্যাপের পর্দা
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const pick = (i, focus) => tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', i === j);
    t.tabIndex = i === j ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', i === j);
    if (focus && i === j) t.focus();
  });
  tabs.forEach((t, i) => {
    t.onclick = () => pick(i);
    t.onkeydown = (e) => {
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      pick((to + tabs.length) % tabs.length, true);
    };
  });
})();
