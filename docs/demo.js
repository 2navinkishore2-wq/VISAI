const glyph=document.querySelector('#glyph'), combo=document.querySelector('#combo');
const buttons=document.querySelectorAll('.options button');
buttons.forEach(b=>b.addEventListener('click',()=>{
  buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  glyph.textContent=b.textContent;
  combo.replaceChildren();
  b.dataset.keys.split(' ').forEach((key,i)=>{
    if(i)combo.append(key==='P' && i===2 || i===1 && b.dataset.keys.startsWith('Shift') ? ' + ' : ' → ');
    const k=document.createElement('kbd');k.textContent=key;combo.append(k);
  });
}));

// Hydrate active stable release links from docs/releases.json
fetch('releases.json', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : null)
  .then(data => {
    if (!data || !data.stable) return;
    const s = data.stable;
    const setHref = (id, url) => { const el = document.querySelector(id); if (el && url && !el.hasAttribute('disabled')) el.href = url; };
    const sv = document.querySelector('#cardStableVer');
    const hm = document.querySelector('#stableMeta');
    if (sv) sv.textContent = `Version: ${s.tag} – ${s.title} (${s.published_at || ''})`;
    if (hm) hm.textContent = `${s.tag} Stable  ·  Windows x64  ·  Free & Lightweight  ·  No Keyman Required`;
    setHref('#stableCta', s.setup_url);
    setHref('#portableCta', s.exe_url);
    setHref('#cardStableBtn', s.setup_url);
    setHref('#cardExeBtn', s.exe_url);
    setHref('#cardChecksumBtn', s.checksum_url);
    setHref('#cardNotesBtn', s.release_url);
  })
  .catch(() => { /* Graceful fallback to static HTML values */ });
