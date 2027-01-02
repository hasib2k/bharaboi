// কোডের লিংক: join.html#m-কোড (ম্যানেজার) বা #t-কোড (ভাড়াটিয়া)। কোডটি এই পাতার বাইরে কোথাও পাঠানো হয় না, শুধু অ্যাপে বা Play Store-এ।
const m = /^#([mt])-([A-Z0-9]{12})$/.exec(location.hash), $ = (id) => document.getElementById(id);
if (m) {
  const boss = m[1] === 'm', id = `${m[1]}-${m[2]}`, go = $('go');
  document.body.className = m[1];
  $('title').textContent = boss ? 'বাড়ি দেখার দায়িত্ব পেয়েছেন' : 'আপনার ভাড়ার খাতা তৈরি';
  $('text').textContent = boss ? 'ভাড়াবই অ্যাপে খুলে দায়িত্বটি গ্রহণ করুন।' : 'ভাড়া, বিল আর রসিদ নিজের ফোনে দেখতে ভাড়াবই অ্যাপে খুলুন।';
  $('code').textContent = m[2].match(/.{4}/g).join(' ');
  $('key').textContent = `কোডটি নিজে না এলে অ্যাপে "${boss ? 'ম্যানেজার' : 'ভাড়াটিয়া'}" চাবিতে চাপ দিয়ে লিখুন।`;
  $('body').hidden = false;
  const store = `https://play.google.com/store/apps/details?id=com.bharaboi.app&referrer=${encodeURIComponent(`code=${id}`)}`;
  const android = /Android/i.test(navigator.userAgent);
  go.href = android ? `intent://join/${id}#Intent;scheme=bharaboi;package=com.bharaboi.app;S.browser_fallback_url=${encodeURIComponent(store)};end` : store;
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(m[2]);
      $('copy').textContent = 'কপি হয়েছে';
    } catch {
      $('copy').textContent = 'কোডটি চেপে ধরে কপি করুন';
    }
  };
  // অনেক ব্রাউজার চাপ ছাড়াও অ্যাপ খুলতে দেয়। না দিলে বাটনটি আছে
  if (android) setTimeout(() => { location.href = go.href; }, 350);
}
