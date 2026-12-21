window.H13Render=(()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const color=(s,fallback='none')=>typeof s==='string'&&(/^[a-zA-Z]{1,24}$/.test(s)||/^#[0-9a-fA-F]{3,8}$/.test(s))?s:fallback;
  const num=(v,d=0)=>Number.isFinite(Number(v))?Math.max(-10000,Math.min(10000,Number(v))):d;
  function canvas(n){
    const width=Math.max(1,num(n.options.width,440)),height=Math.max(1,num(n.options.height,300));
    const shapes=(n.items||[]).map(s=>{const c=s.coords.map(x=>num(x)),o=s.options,fill=color(o.fill),stroke=color(o.outline),weight=num(o.width,1);
      if(s.kind==='oval')return `<ellipse cx="${(c[0]+c[2])/2}" cy="${(c[1]+c[3])/2}" rx="${Math.abs(c[2]-c[0])/2}" ry="${Math.abs(c[3]-c[1])/2}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
      if(s.kind==='rectangle')return `<rect x="${Math.min(c[0],c[2])}" y="${Math.min(c[1],c[3])}" width="${Math.abs(c[2]-c[0])}" height="${Math.abs(c[3]-c[1])}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
      if(s.kind==='line')return `<polyline points="${c.join(' ')}" fill="none" stroke="${fill}" stroke-width="${weight}" stroke-linecap="round"/>`;
      if(s.kind==='polygon')return `<polygon points="${c.join(' ')}" fill="${fill}" stroke="${stroke}"/>`;
      if(s.kind==='text')return `<text x="${c[0]}" y="${c[1]}" fill="${fill}" font-family="Arial,sans-serif" font-size="${Math.max(9,num(o.font?.[1],12))}" text-anchor="middle" dominant-baseline="middle">${esc(o.text)}</text>`;
      return '';
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="g-tk-canvas" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Python Canvas ile çizilen odak bahçesi">${shapes}</svg>`;
  }
  function widget(n){
    const o=n.options||{},kind=n.kind,children=n.children||[];
    const fg=color(o.fg,'#203c32'),bg=color(o.bg,'transparent');
    const fontSize=Math.min(48,Math.max(14,num(o.font?.[1],14))),bold=String(o.font?.[2]||'').includes('bold')?800:500;
    const style=`color:${fg};background:${bg};font-size:${fontSize}px;font-weight:${bold};`;
    if(kind==='Canvas')return canvas(n);
    if(kind==='Label')return `<div class="g-tk-label" style="${style}">${esc(o.text)}</div>`;
    if(kind==='Button')return `<button type="button" class="g-tk-button" style="color:${fg};background:${bg};" data-widget="${esc(n.id)}" ${o.state==='disabled'?'disabled':''}>${esc(o.text||'Düğme')}</button>`;
    if(kind==='Entry')return `<input class="g-tk-entry" data-entry="${esc(n.id)}" value="${esc(n.value)}" maxlength="100" aria-label="Bitki adı" autocomplete="off">`;
    const isGrid=children.some(c=>c.layout?.manager==='grid'),isRow=children.some(c=>c.layout?.side==='left'||c.layout?.side==='right');
    return `<div class="${kind==='Tk'?'g-tk-root':'g-tk-frame'} ${isGrid?'is-grid':isRow?'is-row':''}" style="background:${bg};${isGrid?'grid-template-columns:repeat(3,minmax(0,1fr));':''}">${children.map(widget).join('')}</div>`;
  }
  function findCanvas(n){if(!n)return null;if(n.kind==='Canvas')return n;for(const c of n.children||[]){const r=findCanvas(c);if(r)return r;}return null;}
  return {esc,widget,canvas,findCanvas};
})();
