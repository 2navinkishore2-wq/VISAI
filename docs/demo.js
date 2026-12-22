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
