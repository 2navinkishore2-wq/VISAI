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

// Automatically hydrate Stable & Beta release cards from docs/releases.json
fetch('releases.json', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : null)
  .then(data => {
    if (!data) return;
    if (data.stable) {
      const s = data.stable;
      const sv = document.querySelector('#cardStableVer');
      const sb = document.querySelector('#cardStableBtn');
      const hs = document.querySelector('#stableCta');
      const hm = document.querySelector('#stableMeta');
      if (sv) sv.textContent = `Version: ${s.tag} – ${s.title} (${s.published_at || ''})`;
      if (sb && s.setup_url) sb.href = s.setup_url;
      if (hs && s.setup_url) hs.href = s.setup_url;
      if (hm) hm.textContent = `Recommended  ·  Windows x64  ·  ${s.tag}  ·  ${s.size_mb || '?'} MB`;
    }
    if (data.beta) {
      const b = data.beta;
      const bv = document.querySelector('#cardBetaVer');
      const bb = document.querySelector('#cardBetaBtn');
      if (bv) bv.textContent = `Version: ${b.tag} – ${b.title} (${b.published_at || ''})`;
      if (bb && b.release_url) bb.href = b.release_url;
    }
  })
  .catch(() => { /* Graceful fallback to static HTML values */ });
