/**
 * CityRenderer.js - Procedural city block renderer
 * Uses seeded randomness so each cell always renders identically.
 */

const BASE = 64;

const MC = {
  road:    '#B8BFC7',
  line:    'rgba(255,255,255,0.45)',
  stripe:  'rgba(255,255,255,0.8)',
  block:   '#E6EAF0',
  grass:   '#9DC99A',
  shadow:  'rgba(0,0,0,0.14)',
  border:  'rgba(0,0,0,0.06)',
};

// Simple seeded LCG pseudo-random
function makeRng(gx, gy) {
  let s = (((gx * 73856093) ^ (gy * 19349663)) >>> 0) || 1;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 | 0;
    return (s >>> 0) / 0x100000000;
  };
}

function bldg(ctx, x, y, w, h, color) {
  if (w < 2 || h < 2) return;
  ctx.fillStyle = MC.shadow;
  ctx.fillRect(x + 1.5, y + 1.5, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(x, y, w, Math.min(2, h));
  ctx.strokeStyle = MC.border;
  ctx.lineWidth = 0.5;
  ctx.strokeRect(x, y, w, h);
}

function roads(ctx, sx, sy, cs) {
  const k = cs / BASE;
  const rw = 3 * k, cw = 5 * k;
  ctx.fillStyle = MC.road;
  ctx.fillRect(sx, sy, cs, cs);

  // Center dashed lines
  ctx.fillStyle = MC.line;
  const hw = cs / 2;
  for (let i = rw; i < cs - rw; i += 6 * k) {
    ctx.fillRect(sx + i, sy + hw - 0.5, 3 * k, 1);
    ctx.fillRect(sx + hw - 0.5, sy + i, 1, 3 * k);
  }

  // Crosswalks
  const st = (x, y, w, h, v) => {
    ctx.fillStyle = MC.stripe;
    if (v) { for (let i = 0; i < w; i += 2 * k) ctx.fillRect(x + i, y, 1 * k, h); }
    else   { for (let i = 0; i < h; i += 2 * k) ctx.fillRect(x, y + i, w, 1 * k); }
  };
  st(sx + rw,        sy,           cw, rw, false);
  st(sx + cs-rw-cw,  sy,           cw, rw, false);
  st(sx + rw,        sy + cs - rw, cw, rw, false);
  st(sx + cs-rw-cw,  sy + cs - rw, cw, rw, false);
  st(sx,        sy + rw,        rw, cw, true);
  st(sx,        sy + cs-rw-cw,  rw, cw, true);
  st(sx + cs-rw, sy + rw,        rw, cw, true);
  st(sx + cs-rw, sy + cs-rw-cw,  rw, cw, true);
}

const ZONE_COLORS = {
  residential: '#F4A261',
  park:        '#2A9D8F',
  commerce:    '#264653',
  industry:    '#6C757D',
};

/**
 * Draw a single 1×1 city cell procedurally.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} sx - screen X
 * @param {number} sy - screen Y
 * @param {string} type - zone type
 * @param {number} gx - grid X (for seed)
 * @param {number} gy - grid Y (for seed)
 * @param {number} cellSize - pixel size of cell
 */
export function drawCell(ctx, sx, sy, type, gx, gy, cellSize = BASE) {
  const cs = cellSize;
  const k  = cs / BASE;
  const rng = makeRng(gx, gy);
  const color = ZONE_COLORS[type] || '#E9ECEF';

  roads(ctx, sx, sy, cs);

  const pad = 4 * k;
  const bx = sx + pad, by = sy + pad, bs = cs - pad * 2;
  const m  = 2 * k;
  const mx = bx + m,   my = by + m,   ms = bs - m * 2;

  ctx.fillStyle = type === 'park' ? MC.grass : MC.block;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx, by, bs, bs, 3 * k);
  else ctx.rect(bx, by, bs, bs);
  ctx.fill();

  if (type === 'residential') {
    const c1w=(10+rng()*8)*k, c1h=(10+rng()*8)*k;
    const c2w=(10+rng()*8)*k, c2h=(10+rng()*8)*k;
    const c3w=(10+rng()*8)*k, c3h=(10+rng()*8)*k;
    const c4w=(10+rng()*8)*k, c4h=(10+rng()*8)*k;
    const p = (rx,ry,rw,rh) => {
      const fw=Math.max(2,Math.min(rw,ms-rx)), fh=Math.max(2,Math.min(rh,ms-ry));
      if(fw>2&&fh>2) bldg(ctx,mx+rx,my+ry,fw,fh,color);
    };
    p(0, 0, c1w, c1h);
    p(ms-c2w, 0, c2w, c2h);
    p(0, ms-c3h, c3w, c3h);
    p(ms-c4w, ms-c4h, c4w, c4h);
    const th=(7+rng()*8)*k; p(c1w, 0, ms-c1w-c2w, th);
    const bh=(7+rng()*8)*k; p(c3w, ms-bh, ms-c3w-c4w, bh);
    const lw=(7+rng()*8)*k; p(0, c1h, lw, ms-c1h-c3h);
    const rw2=(7+rng()*8)*k; p(ms-rw2, c2h, rw2, ms-c2h-c4h);
    const ni=Math.floor(rng()*3);
    for(let i=0;i<ni;i++){
      const iw=(5+rng()*5)*k, ih=(5+rng()*5)*k;
      const ix=ms*0.28+rng()*ms*0.32, iy=ms*0.28+rng()*ms*0.32;
      bldg(ctx,mx+ix,my+iy,iw,ih,color);
    }
    ctx.fillStyle='rgba(173,216,255,0.4)';
    for(let i=0;i<5;i++) ctx.fillRect(mx+rng()*(ms-4),my+rng()*(ms-4),2*k,2*k);

  } else if (type === 'commerce') {
    const isV = rng()>0.5;
    const w = (isV?ms*0.72:ms*0.95), h = (isV?ms*0.95:ms*0.72);
    const ox=(ms-w)/2, oy=(ms-h)/2;
    bldg(ctx,mx+ox,my+oy,w,h,color);
    ctx.fillStyle='rgba(100,180,255,0.11)';
    ctx.fillRect(mx+ox+3*k,my+oy+3*k,w-6*k,h-6*k);
    ctx.strokeStyle='rgba(120,200,255,0.28)'; ctx.lineWidth=0.8;
    const cols=Math.floor((w-6*k)/(6*k)), rows=Math.floor((h-6*k)/(6*k));
    for(let c=0;c<=cols;c++){
      ctx.beginPath(); ctx.moveTo(mx+ox+3*k+c*6*k,my+oy+3*k); ctx.lineTo(mx+ox+3*k+c*6*k,my+oy+h-3*k); ctx.stroke();
    }
    for(let r=0;r<=rows;r++){
      ctx.beginPath(); ctx.moveTo(mx+ox+3*k,my+oy+3*k+r*6*k); ctx.lineTo(mx+ox+w-3*k,my+oy+3*k+r*6*k); ctx.stroke();
    }
    ctx.fillStyle='#adb5bd';
    for(let i=0;i<Math.floor(rng()*3)+1;i++) ctx.fillRect(mx+ox+rng()*(w-8*k),my+oy+2*k,rng()*4*k+2*k,1.5*k);

  } else if (type === 'industry') {
    const w=ms*(0.78+rng()*0.17), h=ms*(0.78+rng()*0.17);
    bldg(ctx,mx,my,w,h,color);
    ctx.strokeStyle='rgba(0,0,0,0.09)'; ctx.lineWidth=k*0.8;
    for(let i=3*k;i<w-3*k;i+=4*k){
      ctx.beginPath(); ctx.moveTo(mx+i,my+2); ctx.lineTo(mx+i,my+h-2); ctx.stroke();
    }
    const nc=1+Math.floor(rng()*4);
    const cr=(2.5+rng()*1.5)*k, sp=cr*2+2*k;
    const isH=rng()>0.5;
    const csx=mx+cr+rng()*Math.max(cr,w-nc*sp-3*k);
    const csy=my+cr+rng()*Math.max(cr,h-cr*2-3*k);
    for(let i=0;i<nc;i++){
      const cx=csx+(isH?i*sp:0), cy=csy+(isH?0:i*sp);
      if(cx>mx+w-cr||cy>my+h-cr) continue;
      ctx.beginPath(); ctx.arc(cx+1,cy+1,cr,0,Math.PI*2); ctx.fillStyle=MC.shadow; ctx.fill();
      ctx.beginPath(); ctx.arc(cx,cy,cr,0,Math.PI*2); ctx.fillStyle='#8a9bb0'; ctx.fill();
      ctx.strokeStyle=MC.border; ctx.lineWidth=0.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx,cy,cr*0.55,0,Math.PI*2); ctx.fillStyle='#3d4856'; ctx.fill();
    }

  } else if (type === 'park') {
    ctx.strokeStyle='rgba(210,190,140,0.6)'; ctx.lineWidth=2.5*k; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(bx,by+bs/2); ctx.quadraticCurveTo(bx+bs/2,by+bs/2,bx+bs/2,by+bs); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx+bs/2,by); ctx.quadraticCurveTo(bx+bs/2,by+bs/2,bx+bs,by+bs/2); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx+bs/2,by+bs/2,4*k,0,Math.PI*2); ctx.fillStyle='#64b5f6'; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=k; ctx.stroke();
    const nt=7+Math.floor(rng()*8);
    for(let i=0;i<nt;i++){
      const tr=(3+rng()*4)*k, tx=bx+tr+rng()*(bs-tr*2), ty=by+tr+rng()*(bs-tr*2);
      if(Math.abs(tx-(bx+bs/2))<6*k&&Math.abs(ty-(by+bs/2))<6*k) continue;
      ctx.beginPath(); ctx.arc(tx+k,ty+2*k,tr,0,Math.PI*2); ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.fill();
      ctx.beginPath(); ctx.arc(tx,ty,tr,0,Math.PI*2);
      ctx.fillStyle=`rgb(${30+Math.floor(rng()*50)},${140+Math.floor(rng()*60)},${30+Math.floor(rng()*50)})`; ctx.fill();
    }
  }
}
