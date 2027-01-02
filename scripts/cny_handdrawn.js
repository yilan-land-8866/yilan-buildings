// 手繪水彩新年裝飾；僅由 generate_html.js 在 SEASONAL_THEME = 'cny' 時使用。
const fs = require('fs');
const path = require('path');

const dims = {
  dragon:[560,313], ingot:[420,259], lantern:[135,220], firecrackers:[147,200],
  plum:[234,240], 'couplet-home':[138,400],
  'couplet-wealth':[139,400], 'couplet-top':[400,156], spring:[198,200]
};
function src(name) {
  const p = './assets/cny/' + name + '.webp';
  if (!fs.existsSync(path.join(__dirname, '..', p))) throw new Error('Missing CNY asset: ' + p);
  return p;
}
function img(name, cls = '') {
  const [w,h] = dims[name];
  return '<img class="hd-art hd-' + name + (cls ? ' ' + cls : '') + '" src="' + src(name) +
    '" width="' + w + '" height="' + h + '" alt="" aria-hidden="true" draggable="false" decoding="async">';
}

const title = img('spring', 'cny-plum-title');
const parade = '<span class="cny-parade hd-parade" aria-hidden="true">' +
  img('dragon','hd-mini-dragon') + img('ingot','hd-mini-ingot') + '</span>';

const hero = '<div class="hd-hero no-print" aria-hidden="true">' +
  '<div class="hd-hero-side hd-hero-left">' +
    img('couplet-home','hd-couplet') +
    img('lantern','hd-lantern') +
    img('dragon','hd-dragon') +
  '</div>' +
  '<div class="hd-hero-center">' + img('ingot','hd-ingot') + '</div>' +
  '<div class="hd-hero-side hd-hero-right">' +
    '<div class="hd-right-group">' +
      img('couplet-top','hd-horizontal') +
      '<div class="hd-right-bottom">' + img('plum') + img('spring') + img('firecrackers') + '</div>' +
    '</div>' +
    img('lantern','hd-lantern hd-lantern-alt') +
    img('couplet-wealth','hd-couplet') +
  '</div>' +
'</div>';

function fimg(name,x,y,w,h) {
  return '<image href="' + src(name) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
    '" preserveAspectRatio="xMidYMid meet"/>';
}
const footer = '<div class="cny-footer-scene hd-footer" aria-hidden="true">' +
'<svg class="scene" viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
'<defs><filter id="hdFooterInk" x="-5%" y="-20%" width="110%" height="140%">' +
'<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/>' +
'<feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/>' +
'</filter></defs>' +
'<g filter="url(#hdFooterInk)" fill="none" stroke-linecap="round">' +
'<path d="M18 137 Q160 132 310 137 T622 134" stroke="#B77745" stroke-width="3" opacity=".38"/>' +
'<path d="M65 142 Q220 139 365 142 M420 141 Q510 138 575 140" stroke="#C8922A" stroke-width="1.5" opacity=".45"/>' +
'<path d="M238 35 C232 25 246 17 255 24 C260 10 281 10 285 23 C298 20 306 31 297 36 C285 41 273 36 265 37" stroke="#C8922A" stroke-width="2.2" opacity=".65"/>' +
'<path d="M440 27 C438 18 450 13 457 20 C465 8 482 12 483 23 C495 23 498 32 487 34" stroke="#C8922A" stroke-width="2" opacity=".55"/>' +
'</g>' +
fimg('plum',4,46,112,90) +
fimg('lantern',111,30,51,104) +
fimg('dragon',158,35,184,101) +
fimg('ingot',337,50,141,87) +
fimg('spring',477,45,88,89) +
fimg('firecrackers',565,34,66,100) +
'</svg></div>';

const css = '<style id="cnyHanddrawnCss">' + [
"body.cny .hd-art { display:block; object-fit:contain; max-width:none; flex-shrink:0; pointer-events:none; user-select:none; }",
"body.cny .hd-hero, body.cny .hd-hero *, body.cny .hd-footer, body.cny .hd-footer *, body.cny .hd-parade, body.cny .hd-parade *, body.cny .hd-art { pointer-events:none !important; }",
"body.cny h1 .hd-art.cny-plum-title { display:inline-block; width:1.15em; height:1.15em; flex-shrink:0; margin-right:.28em; vertical-align:middle; }",
"body.cny > header::after { background-color:#A52A20; background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='9' viewBox='0 0 160 9'%3E%3Cpath d='M0 3 Q38 1 80 3 T160 2 M0 6 Q45 7 95 5 T160 6' fill='none' stroke='%23E8C36A' stroke-width='.8' opacity='.65'/%3E%3C/svg%3E\"); background-size:160px 9px; }",
"body.cny main > .hd-hero { position:relative; display:flex; align-items:center; justify-content:center; gap:clamp(4px,1.4vw,22px); height:174px; margin:0 0 20px; padding:8px 22px; overflow:hidden; box-sizing:border-box; border:1px solid #E9D3AC; border-radius:18px; background:radial-gradient(ellipse at 50% 58%, rgba(244,197,96,.30), rgba(244,197,96,0) 35%),radial-gradient(ellipse at 8% 90%, rgba(190,65,40,.09), transparent 40%),radial-gradient(ellipse at 92% 10%, rgba(190,65,40,.10), transparent 40%),#FFF9EB; }",
".hd-hero-side { display:flex; align-items:center; justify-content:center; gap:clamp(12px,2.4vw,36px); }",
"body.cny .hd-hero .hd-couplet { width:auto; height:154px; filter:drop-shadow(1px 2px 1px rgba(100,40,20,.18)); }",
"body.cny .hd-hero .hd-lantern { width:auto; height:112px; align-self:flex-start; transform-origin:50% 0; animation:hdSway 5s ease-in-out infinite; }",
"body.cny .hd-hero .hd-lantern-alt { animation-delay:-2.3s; }",
"body.cny .hd-hero .hd-dragon { width:auto; height:143px; animation:hdFloat 4.5s ease-in-out infinite; }",
".hd-hero-center { display:flex; align-items:center; justify-content:center; }",
"body.cny .hd-hero .hd-ingot { width:auto; height:153px; filter:drop-shadow(0 5px 4px rgba(117,73,18,.20)); }",
".hd-right-group { display:flex; flex-direction:column; align-items:center; gap:3px; }",
"body.cny .hd-hero .hd-horizontal { width:auto; height:65px; transform:rotate(-1deg); }",
".hd-right-bottom { display:flex; align-items:center; justify-content:center; gap:8px; }",
"body.cny .hd-right-bottom .hd-plum { width:auto; height:82px; }",
"body.cny .hd-right-bottom .hd-spring { width:auto; height:84px; transform:rotate(4deg); }",
"body.cny .hd-right-bottom .hd-firecrackers { width:auto; height:82px; transform:rotate(-6deg); }",
"body.cny .hd-parade { display:none; align-items:center; gap:3px; }",
"body.cny .hd-footer { margin:-2px auto 10px; width:640px; max-width:100%; }",
"body.cny .hd-footer svg.scene { display:block; width:100%; max-width:640px; height:auto; }",
"@keyframes hdSway { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg)} }",
"@keyframes hdFloat { 0%,100%{transform:translateY(1px) rotate(-1deg)} 50%{transform:translateY(-3px) rotate(1deg)} }",
"@media(max-width:1200px) { .hd-hero-side { gap:14px; } body.cny .hd-hero .hd-lantern { height:94px; } body.cny .hd-hero .hd-dragon { height:122px; } body.cny .hd-hero .hd-ingot { height:134px; } body.cny .hd-hero .hd-couplet { height:140px; } }",
"@media(max-width:1000px) { body.cny .hd-hero .hd-lantern { display:none; } body.cny .hd-right-bottom .hd-firecrackers { display:none; } }",
"@media(max-width:760px) { body.cny .hd-hero .hd-couplet, body.cny .hd-hero .hd-horizontal { display:none; } }",
"@media(max-width:639px) { body.cny main > .hd-hero { display:none; } body.cny .hd-parade { display:inline-flex; } body.cny .hd-parade .hd-mini-dragon { width:68px; height:38px; animation:hdFloat 4.5s ease-in-out infinite; } body.cny .hd-parade .hd-mini-ingot { width:46px; height:32px; } }",
"@media(max-width:374px) { body.cny .hd-parade .hd-mini-dragon { width:59px; height:34px; } body.cny .hd-parade .hd-mini-ingot { width:42px; height:30px; } }",
"@media(prefers-reduced-motion:reduce) { body.cny .hd-art, body.cny .hd-hero *, body.cny .hd-footer *, body.cny .hd-parade * { animation:none !important; transition:none !important; } }",
"@media print { body.cny .hd-hero, body.cny .hd-art, body.cny .hd-footer { display:none !important; } }",
"body.cny .hd-hero-side, body.cny .hd-hero-center, body.cny .hd-right-group, body.cny .hd-right-bottom { min-width:0; flex-shrink:1; }",
"body.cny .hd-hero .hd-art { flex-shrink:1; min-width:0; max-width:100%; }",
"@media(min-width:640px) and (max-width:899px){ body.cny main > .hd-hero {height:140px;padding:8px 12px;gap:8px;} .hd-hero-side{gap:10px;} body.cny .hd-hero .hd-couplet{height:122px;} body.cny .hd-hero .hd-dragon{height:100px;} body.cny .hd-hero .hd-ingot{height:122px;} body.cny .hd-hero .hd-horizontal{height:49px;} body.cny .hd-right-bottom .hd-art{height:64px;} body.cny .hd-right-bottom .hd-firecrackers{display:none;} }",
"@media(min-width:640px) and (max-width:760px){ body.cny .hd-hero .hd-horizontal{display:block;} .hd-hero-side{gap:18px;} }",
"@media(max-width:639px){",
"body.cny .hd-mrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;column-gap:6px;row-gap:3px;}",
"body.cny .hd-mrow > .hd-mwrap, body.cny .hd-mwrap > .hd-minner{display:contents;}",
"body.cny .hd-minner > h1{grid-area:1/1/2/3;align-self:center;}",
"body.cny .hd-minner > .hd-parade{grid-area:1/3/2/5;justify-self:end;justify-content:flex-end;}",
"body.cny .hd-minner > button{grid-area:2/1/3/3;justify-self:start;}",
"body.cny .hd-mrow > .visit-counter{grid-area:2/3/3/4;margin:0;flex-direction:row;gap:5px;align-items:center;}",
"body.cny .hd-mrow > button{grid-area:2/4/3/5;margin:0;padding:4px;}",
"body.cny .hd-parade .hd-mini-dragon{width:57px;height:33px;}",
"body.cny .hd-parade .hd-mini-ingot{width:40px;height:29px;}",
"}",
"@media(max-width:374px){body.cny .hd-parade .hd-mini-dragon{width:49px;height:30px;}body.cny .hd-parade .hd-mini-ingot{width:36px;height:27px;}body.cny .hd-mrow{column-gap:4px;}}",
].join('\n') + '</style>';

module.exports = { title, parade, hero, footer, css };
