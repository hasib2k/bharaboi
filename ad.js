// টু-লেটের একটি বিজ্ঞাপন, Firestore থেকে সরাসরি। লেখা অন্যের, তাই সব textContent দিয়ে বসে।
(() => {
  const q = new URLSearchParams(location.search), id = q.get('id') || '', en = q.get('l') === 'en';
  const host = 'https://firestore.googleapis.com/v1/projects/bharaboi/databases/(default)/documents/ads/';
  const $ = (s) => document.getElementById(s), tr = (b, e) => (en ? e : b);
  const bn = (s) => (en ? String(s) : String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])), tk = (n) => bn(n.toLocaleString('en-IN'));
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const int = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));
  // নম্বর শুধু অ্যাপে। কেউ লেখার ভেতরে দিয়ে থাকলেও এখানে দেখায় না
  const cut = (v, n) => String(v ?? '').slice(0, n).replace(/[+০-৯\d][০-৯\d\s().-]{7,}[০-৯\d]/g, '…');

  // জায়গার নাম: অ্যাপের তালিকাই, নিয়মও lib/data/places.dart-এর মতো
  const slug = (s) => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const places = (text) => {
    const all = new Map(), path = [];
    for (const l of text.split('\n')) {
      if (!l) continue;
      const deep = l.match(/^\.*/)[0].length, w = l.slice(deep).split('|'), up = path[deep - 1], p = { code: (up ? up.code + '/' : '') + slug(w[1]), name: en ? w[1] : w[0], up, level: deep };
      path.length = deep; path.push(p); all.set(p.code, p);
    }
    return all;
  };
  const full = (p) => {
    if (p.level === 0) return tr(p.name + ' বিভাগ', p.name + ' division');
    if (p.level === 1) return tr(p.name + ' জেলা', p.name + ' district');
    const out = [p.name];
    for (let u = p.up; u && u.level > 0; u = u.up) if (!out.some((s) => s.includes(u.name))) out.push(u.name);
    return out.join(', ');
  };
  window.__placeName = (text, code) => { const p = places(text).get(code); return p ? full(p) : ''; };

  const KIND = { home: ['বাসা', 'Home'], room: ['রুম', 'Room'], sublet: ['সাবলেট', 'Sublet'], seat: ['মেসের সিট', 'Mess seat'], shop: ['দোকান', 'Shop'], office: ['অফিস', 'Office'], store: ['গুদাম', 'Warehouse'], garage: ['গ্যারেজ', 'Garage'], other: ['অন্য কিছু', 'Something else'] };
  const WHO = { family: ['পরিবার', 'Family'], bachelor: ['ব্যাচেলর', 'Bachelor'], any: ['যে কেউ', 'Anyone'] }, SEX = { male: ['শুধু ছেলে', 'Men only'], female: ['শুধু মেয়ে', 'Women only'] };
  const PERK = { lift: ['লিফট', 'Lift'], gas: ['গ্যাসের লাইন', 'Gas line'], generator: ['জেনারেটর', 'Generator'], parking: ['পার্কিং', 'Parking'], guard: ['দারোয়ান', 'Guard'], cctv: ['সিসিটিভি', 'CCTV'], roof: ['ছাদে যাওয়া যায়', 'Roof access'], wifi: ['ওয়াইফাই', 'Wi-Fi'], pets: ['পোষা প্রাণী রাখা যায়', 'Pets allowed'] };
  const own = (o, k) => (Object.hasOwn(o, k) ? tr(...o[k]) : ''), MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

  const say = (b, e) => { $('wait').textContent = tr(b, e); $('wait').hidden = false; $('ad').hidden = true; };
  const gone = () => say('বিজ্ঞাপনটি আর নেই। ঘরটি ভাড়া হয়ে গেছে, বা বিজ্ঞাপন নামানো হয়েছে।', 'This ad is gone. The place was rented, or the ad was taken down.');
  if (en) {
    document.documentElement.lang = 'en'; $('brand').textContent = 'BharaBoi'; $('wait').textContent = 'Loading…'; document.title = 'To let, BharaBoi';
    $('more').textContent = 'Find more to-lets by area, rent and features in the BharaBoi app. No sign-in needed.';
  }

  const show = (x, where, photo, count) => {
    const box = $('ad'), pics = el('div', null, 'pics'), title = [int(x.b, 20) && tr(`${bn(int(x.b, 20))} বেড`, `${x.b} bed${x.b > 1 ? 's' : ''}`), int(x.h, 20) && tr(`${bn(int(x.h, 20))} বাথ`, `${x.h} bath${x.h > 1 ? 's' : ''}`), int(x.y, 20) && tr(`${bn(int(x.y, 20))} বারান্দা`, `${x.y} balcon${x.y > 1 ? 'ies' : 'y'}`), int(x.z, 1e6) && tr(`${tk(int(x.z, 1e6))} বর্গফুট`, `${tk(int(x.z, 1e6))} sq ft`)].filter(Boolean);
    const kind = x.k === 'other' && x.o ? cut(x.o, 40) : own(KIND, x.k) || own(KIND, 'other'), rent = int(x.r, 999999999), charge = int(x.c, 999999999);
    const put = (i, src) => { const im = el('img'); im.src = src; im.alt = tr(`ঘরের ছবি ${bn(i + 1)}`, `Photo ${i + 1}`); return im; };
    const first = put(0, photo); pics.append(first); box.replaceChildren(pics);
    const h = el('h1', tr('', 'Tk ') + tk(rent) + ' '); h.append(el('small', tr('টাকা, মাসে', 'a month'))); box.append(h, el('p', [kind, ...title].join(', '), 't'), el('p', where, 'w'));
    const dl = el('dl', null, 'box'), line = (a, b) => { if (!b) return; const d = el('div'); d.append(el('dt', a), el('dd', b)); dl.append(d); };
    const [Y, M, D] = String(x.d).split('-').map(Number), now = new Date(Date.now() + 216e5).toISOString().slice(0, 10), lived = ['home', 'room', 'sublet', 'seat'].includes(x.k), f = Math.round(Number(x.f)) || 0;
    if (x.v === 'leave' || x.v === 'mate') line(tr('দিয়েছেন', 'Posted by'), x.v === 'mate' ? tr('ভাড়াটিয়া, সঙ্গে থাকার কাউকে খুঁজছেন', 'A tenant looking for someone to share with') : tr('বর্তমান ভাড়াটিয়া, বাসা ছাড়ছেন', 'The current tenant, moving out'));
    const by = own({ kin: ['মালিকের পরিবার', "The owner's family"], care: ['কেয়ারটেকার', 'The caretaker'], agent: ['মাধ্যম', 'An agent'] }, x.v);
    if (by) line(tr('দিয়েছেন', 'Posted by'), by);
    if (x.v === 'agent') line(tr('মাধ্যমের ফি', 'Agent fee'), int(x.q, 999999999) ? tr(`${tk(int(x.q, 999999999))} টাকা`, `Tk ${tk(int(x.q, 999999999))}`) : tr('নেবেন না বলেছেন', 'None, they say'));
    line(tr('খালি', 'Available'), String(x.d) <= now ? tr('এখনই', 'Now') : tr(`${bn(D)} ${MON[M - 1]} ${bn(Y)} থেকে`, `From ${x.d}`));
    if (lived) line(tr('যাঁদের জন্য', 'For'), [own(WHO, x.w), own(SEX, x.x)].filter(Boolean).join(', '));
    line(tr('তলা', 'Floor'), f <= 0 ? tr('নিচতলা', 'Ground floor') : tr(`${bn(f)} তলা`, `Floor ${f}`));
    line(tr('পানি, গ্যাস, সার্ভিস', 'Water, gas, service'), charge ? tr(`${tk(charge)} টাকা`, `Tk ${tk(charge)}`) : (x.j === true ? tr('আলাদা কিছু নেই', 'Nothing extra') : tr('জেনে নিন', 'Ask')));
    const m = int(x.m, 24); line(tr('অগ্রিম', 'Advance'), m ? tr(`${bn(m)} মাসের ভাড়া`, `${m} month${m > 1 ? 's' : ''} of rent`) : tr('লাগবে না', 'None'));
    line(tr('সুবিধা', 'Features'), [x.u === true && tr('আসবাবসহ', 'Furnished'), ...(Array.isArray(x.e) ? x.e.map((k) => own(PERK, k)) : [])].filter(Boolean).join(', '));
    box.append(dl);
    if (x.a) box.append(el('p', cut(x.a, 300), 'about'));
    const store = 'https://play.google.com/store/apps/details?id=com.bharaboi.app', go = el('a', tr('নম্বর নিতে অ্যাপে খুলুন', 'Open in the app for the number'), 'b go');
    const logo = new Image(34, 34); logo.src = 'icon.png'; logo.alt = ''; go.prepend(logo);
    go.href = /Android/i.test(navigator.userAgent) ? `intent://ad/${id}#Intent;scheme=bharaboi;package=com.bharaboi.app;S.browser_fallback_url=${encodeURIComponent(store)};end` : store;
    box.append(go, el('p', tr('ফোন নম্বর আর WhatsApp ভাড়াবই অ্যাপে পাবেন, লগইন লাগে না। অ্যাপ না থাকলে নামিয়ে এই লিংকে আবার চাপুন।', 'The phone number and WhatsApp are in the BharaBoi app, no sign-in needed. If you do not have it, install it and tap this link again.'), 'n'));
    $('wait').hidden = true; box.hidden = false; document.title = `${tk(rent)} ${tr('টাকা', 'Tk')}, ${where}`;
    for (let i = 0; i < count; i++) get(id + '/pics/' + i).then((p) => { const b = p?.fields?.b?.stringValue; if (!/^[A-Za-z0-9+/=]+$/.test(b || '')) return; const src = 'data:image/jpeg;base64,' + b; if (i === 0) first.src = src; else { const im = put(i, src); im.dataset.i = i; pics.insertBefore(im, [...pics.children].find((c) => Number(c.dataset.i || 0) > i) || null); } }).catch(() => {});
  };
  const get = async (path) => { const r = await fetch(host + path); if (r.status === 404) return null; if (!r.ok) throw Error(r.status); return r.json(); };

  if (!/^\d{10}-[a-z0-9]{12}$/.test(id) || 9999999999 - Number(id.slice(0, 10)) + 30 * 86400 < Date.now() / 1000) return gone();
  Promise.all([get(id + '?mask.fieldPaths=d&mask.fieldPaths=t&mask.fieldPaths=n'), fetch('places.txt').then((r) => r.text())]).then(([d, text]) => {
    if (!d) return gone();
    const f = d.fields, x = JSON.parse(f.d.stringValue), name = window.__placeName(text, String(x.p));
    if (!name || !/^\d{4}-\d\d-\d\d$/.test(String(x.d))) return gone();
    const t = f.t?.stringValue || '';
    show(x, (x.s ? cut(x.s, 60) + ', ' : '') + name, /^[A-Za-z0-9+/=]+$/.test(t) ? 'data:image/jpeg;base64,' + t : 'icon.png', int(f.n?.integerValue, 5));
  }).catch(() => say('এখন দেখানো যাচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'Cannot show it now. Check the internet and try again.'));
})();
