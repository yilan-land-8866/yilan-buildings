const fs = require('fs');
const { responsiveCss, responsiveJs } = require('./responsive_tables');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const jsonPath = path.join(rootDir, 'data.json');
const buildersDbPath = path.join(rootDir, 'builders_database.json');
const htmlPath = path.join(rootDir, '宜蘭建案檢索系統.html');
const indexPath = path.join(rootDir, 'index.html');


// ============================================================
// 🎄 聖誕節主題開關：true＝開啟（紅綠金配色、飄雪、標題裝飾、聖誕快樂）
//    節日過後改成 false 再重新產生頁面即可完全關閉（不會留下任何聖誕元素）
// ============================================================
// 季節主題總開關：'none'＝原樣、'christmas'＝聖誕、'cny'＝中國風新年
//    要換主題或關閉，只改這一行再重新產生頁面即可（排程更新也會沿用這個設定）
const SEASONAL_THEME = 'cny'; // 'none' | 'christmas' | 'cny'
const CHRISTMAS_THEME = SEASONAL_THEME === 'christmas';
const CNY_THEME = SEASONAL_THEME === 'cny';

const XMAS_CSS = `
    <style id="xmasThemeCss">
        body.xmas {
            --wabi-bg: #FBF7F0;
            --x-red: #B3202C;
            --x-red-dark: #8E1620;
            --x-green: #1E6B3A;
            --x-green-dark: #134A28;
            --x-gold: #C9A13B;
            background-color: #FBF7F0;
            background-image:
                radial-gradient(circle at 12% 18%, rgba(179, 32, 44, 0.05) 0, transparent 40%),
                radial-gradient(circle at 88% 8%, rgba(30, 107, 58, 0.06) 0, transparent 38%),
                radial-gradient(circle at 70% 90%, rgba(201, 161, 59, 0.06) 0, transparent 40%);
            background-attachment: fixed;
        }
        /* 頁首：上方紅色細邊＋下方糖果條紋 */
        body.xmas > header { border-top: 3px solid var(--x-red); position: sticky; }
        body.xmas > header::after {
            content: ""; position: absolute; left: 0; right: 0; bottom: -4px; height: 4px; pointer-events: none;
            background: repeating-linear-gradient(135deg, var(--x-red) 0 10px, #FFFFFF 10px 20px, var(--x-green) 20px 30px, #FFFFFF 30px 40px);
            opacity: 0.85;
        }
        body.xmas h1 { color: var(--x-red-dark) !important; }
        /* 深色主按鈕／分頁／彈窗標頭 → 聖誕綠 */
        body.xmas [class~="bg-[#1C1B18]"] { background-color: var(--x-green) !important; }
        body.xmas [class~="hover:bg-[#38342D]"]:hover { background-color: var(--x-green-dark) !important; }
        body.xmas [class~="text-[#E5C392]"] { color: #F3D27A !important; }
        body.xmas #detailModal [class~="bg-[#1C1B18]"] { background: linear-gradient(120deg, var(--x-green-dark), var(--x-green)) !important; border-bottom: 3px solid var(--x-gold); }
        /* 咖啡色重點字 → 聖誕紅；綠色字 → 聖誕綠；金色字 → 金 */
        body.xmas [class~="text-[#7A5338]"] { color: var(--x-red) !important; }
        body.xmas [class~="text-[#4A2F1C]"] { color: var(--x-red-dark) !important; }
        body.xmas [class~="text-[#4A5D44]"], body.xmas [class~="text-[#2C4A24]"] { color: var(--x-green) !important; }
        body.xmas [class~="text-[#8C6D2B]"] { color: #A57E1B !important; }
        body.xmas [class~="bg-[#4A5D44]"] { background-color: var(--x-green) !important; }
        body.xmas [class~="bg-[#7A5338]"] { background-color: var(--x-red) !important; }
        body.xmas [class~="bg-[#F7EFE8]"] { background-color: #FCEDEE !important; }
        body.xmas [class~="border-[#DECDBE]"] { border-color: #EFC4C8 !important; }
        body.xmas [class~="bg-[#F2ECE1]"] { background-color: #F3EEE2 !important; }
        /* 排序鈕、鄉鎮鈕、表頭排序中 */
        body.xmas .sort-toggle-btn.active, body.xmas .town-btn.active { background-color: var(--x-red) !important; border-color: var(--x-red) !important; box-shadow: 0 3px 10px rgba(179, 32, 44, 0.25) !important; }
        body.xmas .sort-toggle-btn.active .sort-arrow, body.xmas .sort-toggle-btn.active .sort-icon { color: #FFE9A8 !important; }
        body.xmas .sortable-th.active-sort { background-color: #F6E3C8 !important; }
        /* KPI 卡片上緣：紅／綠／金交錯 */
        body.xmas #kpiMetricsSection > div { border-top: 3px solid var(--x-gold) !important; }
        body.xmas #kpiMetricsSection > div:nth-child(1) { border-top-color: var(--x-red) !important; }
        body.xmas #kpiMetricsSection > div:nth-child(2) { border-top-color: var(--x-green) !important; }
        /* 標題聖誕帽、聖誕快樂徽章、彩球吊飾 */
        .xmas-title-wrap { position: relative; display: inline-flex; align-items: center; min-width: 0; }
        .xmas-hat { position: absolute; left: -0.55em; top: -0.62em; width: 1.05em; height: 1.05em; transform: rotate(-22deg); pointer-events: none; }
        .xmas-greet { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.05rem 0.5rem; border-radius: 9999px; font-size: 0.72rem; font-weight: 700; color: #FFFFFF;
            background: linear-gradient(90deg, var(--x-red), var(--x-green)); border: 1px solid var(--x-gold); white-space: nowrap; letter-spacing: 0.05em; }
        .xmas-ornaments { position: absolute; left: 0; right: 0; top: 100%; height: 22px; pointer-events: none; overflow: hidden; z-index: 1; }
        .xmas-ornaments span { position: absolute; top: 3px; width: 2px; background: rgba(201, 161, 59, 0.7); }
        .xmas-ornaments span::after { content: ""; position: absolute; left: -4px; bottom: -9px; width: 10px; height: 10px; border-radius: 50%; box-shadow: inset -2px -2px 0 rgba(0,0,0,0.15); background: var(--c, #B3202C); }
        #xmasSnow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 45; }
        @media (max-width: 640px) { .xmas-ornaments { display: none; } .xmas-hat { left: -0.45em; top: -0.55em; } }
        @media (prefers-reduced-motion: reduce) { #xmasSnow { display: none !important; } }
        @media print { #xmasSnow, .xmas-ornaments, .xmas-greet, .xmas-hat { display: none !important; } }
    </style>`;

const XMAS_HAT_SVG = '<svg class="xmas-hat" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 46 C18 22 34 8 52 12 C46 18 44 30 46 44 Z" fill="#C8202F"/><path d="M52 12 C58 14 60 22 56 26" fill="none" stroke="#C8202F" stroke-width="6" stroke-linecap="round"/><circle cx="56" cy="28" r="6" fill="#FFFFFF"/><rect x="6" y="42" width="44" height="12" rx="6" fill="#FFFFFF" stroke="#E7E1D6" stroke-width="1.5"/></svg>';

const XMAS_ORNAMENTS = '<div class="xmas-ornaments" aria-hidden="true">'
    + [[6, 10, '#B3202C'], [14, 16, '#C9A13B'], [23, 8, '#1E6B3A'], [37, 14, '#B3202C'], [52, 9, '#C9A13B'], [66, 15, '#1E6B3A'], [79, 8, '#B3202C'], [91, 13, '#C9A13B']]
        .map(o => '<span style="left:' + o[0] + '%;height:' + o[1] + 'px;--c:' + o[2] + '"></span>').join('')
    + '</div>';

// 輕量飄雪：canvas、不攔截點擊、尊重「減少動態效果」、分頁隱藏時暫停
const XMAS_JS = `
    <canvas id="xmasSnow" aria-hidden="true"></canvas>
    <script>
    (function () {
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            var c = document.getElementById('xmasSnow'); if (!c || !c.getContext) return;
            var ctx = c.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [], running = true;
            function size() { W = window.innerWidth; H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
            function make(top) { return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1 + Math.random() * 2.2, s: 0.3 + Math.random() * 0.8, d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.45 }; }
            size();
            var n = W < 640 ? 22 : 45;
            for (var i = 0; i < n; i++) flakes.push(make(false));
            window.addEventListener('resize', size);
            document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) requestAnimationFrame(tick); });
            function tick() {
                if (!running) return;
                ctx.clearRect(0, 0, W, H);
                for (var i = 0; i < flakes.length; i++) {
                    var f = flakes[i];
                    f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
                    if (f.y > H + 5) flakes[i] = f = make(true);
                    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
                    ctx.fillStyle = 'rgba(255,255,255,' + f.o + ')'; ctx.shadowColor = 'rgba(150,170,190,0.6)'; ctx.shadowBlur = 2; ctx.fill();
                }
                requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        } catch (e) { /* 裝飾效果，失敗不影響頁面 */ }
    })();
    </script>`;


// 聖誕裝飾插圖（inline SVG，不外連圖片；全部受 CHRISTMAS_THEME 控制）
const XMAS_SVG_DEFS = `<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>
<linearGradient id="xg-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C58852"/><stop offset="1" stop-color="#94582F"/></linearGradient>
<linearGradient id="xg-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5434D"/><stop offset="1" stop-color="#A51C26"/></linearGradient>
<linearGradient id="xg-tree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43A86B"/><stop offset="1" stop-color="#17573A"/></linearGradient>
<symbol id="xg-deer" viewBox="0 -8 76 54">
 <g stroke="#6B3E1F" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M50 30 Q56 35 63 37"/><path d="M46 31 Q48 38 52 44"/><path d="M24 30 Q18 35 10 36"/><path d="M28 31 Q26 38 22 44"/></g>
 <path d="M19 22 q-6 -2 -4 -7 q5 1 6 5z" fill="#F5E6D0"/>
 <ellipse cx="36" cy="25" rx="19" ry="9.5" fill="url(#xg-fur)"/>
 <ellipse cx="37" cy="29.5" rx="12" ry="4" fill="#EED6B4"/>
 <path d="M47 21 Q52 13 55 8 L63 12 Q57 19 54 28 Z" fill="#A86A3D"/>
 <g stroke="#7A4A24" stroke-width="2" stroke-linecap="round" fill="none"><path d="M56 5 Q53 -1 48 -3 M53 0 L49 1.5 M50.5 -2 L49.5 -6"/><path d="M60 4 Q61 -2 66 -5 M62 -1 L66 0 M64 -3.5 L64.5 -7.5"/></g>
 <ellipse cx="54.5" cy="6.5" rx="3.6" ry="1.8" transform="rotate(-25 54.5 6.5)" fill="#8E5530"/>
 <ellipse cx="60" cy="10" rx="7.5" ry="6" fill="#B07443"/>
 <ellipse cx="66.5" cy="12.3" rx="4.6" ry="3.6" fill="#D9A97B"/>
 <circle cx="70.6" cy="11.4" r="2.7" style="fill:var(--nose,#3B2416)"/>
 <circle cx="59.5" cy="8.4" r="1.35" fill="#2B1A10"/><circle cx="59.9" cy="8" r=".45" fill="#fff"/>
 <circle cx="62.3" cy="12.2" r="1.6" fill="#F2A1A1" opacity=".75"/>
 <path d="M48.5 20.5 Q52 24.5 56.5 23" stroke="#C8202F" stroke-width="3.2" fill="none" stroke-linecap="round"/>
 <circle cx="52.5" cy="24.8" r="2.1" fill="#F2C94C" stroke="#B8860B" stroke-width=".6"/>
</symbol>
<symbol id="xg-sleigh" viewBox="-6 -14 112 80">
 <path d="M14 30 Q8 14 20 8 Q24 4 28 8 Q38 14 34 30 Z" fill="#9C6B43"/>
 <rect x="16" y="1" width="9" height="8" rx="1.2" fill="#2F8F5B"/><rect x="19.8" y="1" width="1.6" height="8" fill="#F2C94C"/>
 <rect x="25" y="3" width="7" height="7" rx="1.2" fill="#3D7FD1"/><rect x="27.7" y="3" width="1.4" height="7" fill="#fff"/>
 <path d="M20 9 Q25 12 30 9" stroke="#6E4A2C" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 <ellipse cx="54" cy="26" rx="15" ry="13" fill="#D62B35"/><path d="M57 14 L57 38" stroke="#fff" stroke-width="3"/>
 <path d="M64 22 Q72 16 74 7" stroke="#D62B35" stroke-width="5.5" stroke-linecap="round" fill="none"/>
 <circle cx="73.8" cy="8.6" r="2.9" fill="#fff"/><circle cx="74.4" cy="4.6" r="3.4" fill="#1E6B3A"/>
 <circle cx="55" cy="6" r="8" fill="#F6CFB0"/>
 <path d="M46.5 6 Q45 20 55 22 Q65 20 63.5 6 Q60 11 55 10 Q50 11 46.5 6 Z" fill="#fff"/>
 <path d="M51 10.6 Q55 8 59 10.6 Q55 12.6 51 10.6Z" fill="#F3F3F3" stroke="#DADADA" stroke-width=".4"/>
 <circle cx="55" cy="8.3" r="1.6" fill="#EE9E84"/>
 <path d="M51.2 5.2 q1.2 -1.2 2.4 0 M56.4 5.2 q1.2 -1.2 2.4 0" stroke="#3B2416" stroke-width="1.1" fill="none" stroke-linecap="round"/>
 <circle cx="50.3" cy="8" r="1.5" fill="#F29C9C" opacity=".8"/><circle cx="59.7" cy="8" r="1.5" fill="#F29C9C" opacity=".8"/>
 <path d="M46.5 1.5 Q49 -10 60 -8 Q63.5 -4 64 1.5 Z" fill="#D62B35"/>
 <path d="M50 -6.5 Q42 -10 38.5 -4" stroke="#D62B35" stroke-width="4.5" fill="none" stroke-linecap="round"/>
 <circle cx="37.8" cy="-3.2" r="3" fill="#fff"/>
 <rect x="45" y="-0.5" width="20.5" height="4.6" rx="2.3" fill="#fff"/>
 <path d="M8 30 Q4 50 24 52 L82 52 Q94 52 98 38 L100 27 Q90 34 74 33 L20 31 Q16 19 9 20 Z" fill="url(#xg-red)" stroke="#8E1620" stroke-width=".8"/>
 <path d="M13 42 Q50 47 95 39" stroke="#F2C94C" stroke-width="1.6" fill="none"/>
 <path d="M56 43.5 l1.2 2.4 2.6 .3 -1.9 1.8 .5 2.6 -2.4 -1.3 -2.4 1.3 .5 -2.6 -1.9 -1.8 2.6 -.3z" fill="#F2C94C"/>
 <path d="M9 20 Q2 18 3 12 Q4 7 9 8" stroke="#B3202C" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M2 60 L90 60 Q104 60 102 48 Q101 43 96 44" stroke="#D4A437" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M28 52 L26 60 M74 52 L76 60" stroke="#D4A437" stroke-width="2.4" stroke-linecap="round"/>
</symbol>
</defs></svg>`;

// 雪橇＋兩隻麋鹿（領頭紅鼻子）
const XMAS_SLEIGH_SVG = `<svg viewBox="-40 -16 330 82" aria-hidden="true" focusable="false">
 <g class="xg-trail"><circle cx="-6" cy="44" r="2.2" fill="#F2C94C" opacity=".9"/><circle cx="-16" cy="38" r="1.6" fill="#fff" opacity=".9"/><circle cx="-24" cy="46" r="1.4" fill="#F2C94C" opacity=".6"/><circle cx="-33" cy="40" r="1.1" fill="#fff" opacity=".5"/><path d="M-12 50 l1 2.2 2.3 .3 -1.7 1.5 .4 2.3 -2 -1.1 -2 1.1 .4 -2.3 -1.7 -1.5 2.3 -.3z" fill="#F2C94C" opacity=".8"/></g>
 <path d="M98 31 Q132 35 164 29 M170 27 Q204 26 238 23" stroke="#C9A13B" stroke-width="1.3" fill="none"/>
 <use href="#xg-sleigh" x="-6" y="-14" width="112" height="80"/>
 <g class="xg-bob xg-bob2"><use href="#xg-deer" x="112" y="-4" width="76" height="54"/></g>
 <g class="xg-bob"><use href="#xg-deer" x="186" y="-10" width="76" height="54" style="--nose:#E0313A"/><circle cx="256.6" cy="-0.6" r="4.5" fill="#FF5A63" opacity=".25"/></g>
</svg>`;

const XMAS_TREE_SVG = `<svg class="xg-tree" viewBox="0 0 60 84" aria-hidden="true" focusable="false">
 <ellipse cx="30" cy="80" rx="24" ry="3" fill="#000" opacity=".08"/>
 <rect x="26" y="64" width="8" height="12" rx="1.5" fill="#8B5A2B"/>
 <g stroke-linejoin="round" stroke-width="2.4" stroke="#1E6B3A"><path d="M30 34 L54 63 Q30 69 6 63 Z" fill="url(#xg-tree)"/><path d="M30 22 L48 47 Q30 52 12 47 Z" fill="url(#xg-tree)"/><path d="M30 10 L42 31 Q30 35 18 31 Z" fill="url(#xg-tree)"/></g>
 <g stroke="#F2C94C" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M18 30 Q30 36 41 28"/><path d="M13 45 Q31 52 46 42"/><path d="M8 61 Q30 68 52 58"/></g>
 <g class="xg-lights"><circle cx="24" cy="25" r="2" fill="#FF4D5E"/><circle cx="35" cy="27" r="2" fill="#5BC0FF"/><circle cx="20" cy="41" r="2.1" fill="#FFD34D"/><circle cx="30" cy="44" r="2.1" fill="#FF8AD8"/><circle cx="40" cy="40" r="2.1" fill="#FF4D5E"/><circle cx="15" cy="57" r="2.2" fill="#5BC0FF"/><circle cx="26" cy="60" r="2.2" fill="#FF4D5E"/><circle cx="37" cy="59" r="2.2" fill="#FFD34D"/><circle cx="46" cy="55" r="2.2" fill="#FF8AD8"/><circle cx="30" cy="18" r="1.8" fill="#FFD34D"/></g>
 <path class="xg-star" d="M30 1 L32.6 6.6 L38.6 7.2 L34 11 L35.4 17 L30 13.9 L24.6 17 L26 11 L21.4 7.2 L27.4 6.6 Z" fill="#FFD34D" stroke="#E0A800" stroke-width=".8" stroke-linejoin="round"/>
 <rect x="7" y="69" width="13" height="10" rx="1.5" fill="#D62B35"/><rect x="12.6" y="69" width="2" height="10" fill="#F2C94C"/><path d="M13.6 69 q-4 -4 -5 0 M13.6 69 q4 -4 5 0" stroke="#F2C94C" stroke-width="1.3" fill="none"/>
 <rect x="40" y="71" width="12" height="8" rx="1.5" fill="#2F7FD0"/><rect x="45.1" y="71" width="1.8" height="8" fill="#fff"/><path d="M46 71 q-3.5 -3.5 -4.5 0 M46 71 q3.5 -3.5 4.5 0" stroke="#fff" stroke-width="1.2" fill="none"/>
</svg>`;

const XMAS_PEEK_DEER = `<span class="xg-peek xg-peek-deer" aria-hidden="true"><svg viewBox="0 0 56 44" focusable="false">
 <g stroke="#7A4A24" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M21 15 Q15 7 13 1 M16.8 8.6 L10.5 7.5 M14.2 4 L17.8 1.5"/><path d="M35 15 Q41 7 43 1 M39.2 8.6 L45.5 7.5 M41.8 4 L38.2 1.5"/></g>
 <ellipse cx="15.5" cy="20.5" rx="5.2" ry="2.7" transform="rotate(-22 15.5 20.5)" fill="#A86A3D"/><ellipse cx="40.5" cy="20.5" rx="5.2" ry="2.7" transform="rotate(22 40.5 20.5)" fill="#A86A3D"/>
 <ellipse cx="28" cy="25" rx="11" ry="10.5" fill="url(#xg-fur)"/>
 <ellipse cx="28" cy="31" rx="7.2" ry="5" fill="#E2BC90"/>
 <circle cx="28" cy="28.4" r="3.3" fill="#E0313A"/><circle cx="26.9" cy="27.4" r="1" fill="#fff" opacity=".75"/>
 <circle cx="23.4" cy="22.4" r="1.75" fill="#2B1A10"/><circle cx="32.6" cy="22.4" r="1.75" fill="#2B1A10"/><circle cx="23.9" cy="21.8" r=".55" fill="#fff"/><circle cx="33.1" cy="21.8" r=".55" fill="#fff"/>
 <circle cx="20.5" cy="27.5" r="1.8" fill="#F2A1A1" opacity=".7"/><circle cx="35.5" cy="27.5" r="1.8" fill="#F2A1A1" opacity=".7"/>
 <path d="M25.5 33.2 q2.5 2 5 0" stroke="#7A4A24" stroke-width="1" fill="none" stroke-linecap="round"/>
 <ellipse cx="14" cy="39" rx="4.6" ry="3.1" fill="#6B3E1F"/><ellipse cx="42" cy="39" rx="4.6" ry="3.1" fill="#6B3E1F"/>
</svg></span>`;

const XMAS_PEEK_SANTA = `<span class="xg-peek xg-peek-santa" aria-hidden="true"><svg viewBox="0 0 56 46" focusable="false">
 <path d="M15 17 Q20 2 34 3 Q44 5 44 17 Z" fill="#D62B35"/>
 <path d="M38 5 Q48 4 50 12" stroke="#D62B35" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50.5" cy="13.8" r="3.4" fill="#fff"/>
 <circle cx="29" cy="24" r="10" fill="#F6CFB0"/>
 <rect x="13" y="14.5" width="32" height="6" rx="3" fill="#fff"/>
 <path d="M18.5 24 Q17 40 29 42 Q41 40 39.5 24 Q35 30 29 29 Q23 30 18.5 24 Z" fill="#fff"/>
 <path d="M23.5 29.2 Q29 25.6 34.5 29.2 Q29 31.6 23.5 29.2Z" fill="#F4F4F4" stroke="#DCDCDC" stroke-width=".5"/>
 <circle cx="29" cy="26.3" r="2" fill="#EE9E84"/>
 <path d="M23.5 23.2 q1.6 -1.6 3.2 0 M31.3 23.2 q1.6 -1.6 3.2 0" stroke="#3B2416" stroke-width="1.3" fill="none" stroke-linecap="round"/>
 <circle cx="21.8" cy="26.5" r="1.8" fill="#F29C9C" opacity=".8"/><circle cx="36.2" cy="26.5" r="1.8" fill="#F29C9C" opacity=".8"/>
 <ellipse cx="11" cy="40" rx="5.2" ry="4.2" fill="#1E6B3A"/><ellipse cx="47" cy="40" rx="5.2" ry="4.2" fill="#1E6B3A"/>
</svg></span>`;

const XMAS_SKY = `<div class="xg-sky" aria-hidden="true"><div class="xg-fly">${XMAS_SLEIGH_SVG}</div></div>`;
const XMAS_FOOTER_SCENE = `<div class="xg-footer-scene" aria-hidden="true">${XMAS_TREE_SVG}<span class="xg-parked">${XMAS_SLEIGH_SVG}</span>${XMAS_TREE_SVG}</div>`;

const XMAS_CSS2 = `
    <style id="xmasThemeCss2">
        .xg-sky { position: relative; height: 58px; margin: 2px 0 2px; overflow: hidden; pointer-events: none; }
        .xg-fly { position: absolute; left: 0; top: 0; width: 190px; opacity: .95; transform: translateX(-280px); animation: xgFly 26s linear 3s infinite; will-change: transform; }
        .xg-fly svg, .xg-parked svg { display: block; width: 100%; height: auto; }
        @keyframes xgFly {
            0% { transform: translate(-260px, 9px); }
            9% { transform: translate(calc(25vw - 120px), 2px); }
            18% { transform: translate(calc(55vw - 120px), 6px); }
            34% { transform: translate(calc(100vw + 40px), 0px); }
            100% { transform: translate(calc(100vw + 40px), 0px); }
        }
        .xg-bob { animation: xgBob 0.9s ease-in-out infinite alternate; }
        .xg-bob2 { animation-delay: -0.45s; }
        @keyframes xgBob { from { transform: translateY(-1.5px); } to { transform: translateY(1.5px); } }
        .xg-trail { animation: xgTrail 1.2s ease-in-out infinite alternate; }
        @keyframes xgTrail { from { opacity: .35; } to { opacity: 1; } }
        .xg-tree { display: block; overflow: visible; }
        .xg-lights circle { animation: xgTw 1.4s ease-in-out infinite alternate; }
        .xg-lights circle:nth-child(3n+1) { animation-delay: -0.5s; }
        .xg-lights circle:nth-child(3n+2) { animation-delay: -1s; animation-duration: 1.8s; }
        .xg-lights circle:nth-child(4n) { animation-duration: 1.1s; }
        @keyframes xgTw { from { opacity: .3; } to { opacity: 1; } }
        .xg-star { transform-origin: 30px 9px; animation: xgStar 2.4s ease-in-out infinite alternate; }
        @keyframes xgStar { from { transform: scale(.92); filter: brightness(1); } to { transform: scale(1.08); filter: brightness(1.15); } }
        .xg-header-tree { display: inline-block; width: 38px; height: 54px; margin: -10px 0 -10px 2px; flex-shrink: 0; pointer-events: none; }
        .xg-header-tree .xg-tree { width: 100%; height: 100%; }
        .xg-peek { position: absolute; pointer-events: none; z-index: 2; width: 52px; top: -31px; filter: drop-shadow(0 2px 2px rgba(0,0,0,.08)); }
        .xg-peek svg { display: block; width: 100%; height: auto; }
        .xg-peek-deer { left: 44%; }
        .xg-peek-santa { left: 40%; width: 54px; top: -33px; }
        body.xmas #kpiMetricsSection > div { position: relative; }
        .xg-footer-scene { display: flex; justify-content: center; align-items: flex-end; gap: 14px; margin: -4px auto 10px; pointer-events: none; }
        .xg-footer-scene .xg-tree { width: 40px; height: 56px; }
        .xg-parked { display: block; width: 230px; }
        @media (max-width: 640px) {
            .xg-sky { height: 44px; margin: -6px 0 0; }
            .xg-fly { width: 140px; animation-duration: 22s; }
            .xg-header-tree { width: 22px; height: 31px; margin: -6px 0 -6px 0; }
            .xg-peek { display: none; }
            .xg-footer-scene .xg-tree:last-child { display: none; }
            .xg-footer-scene .xg-tree { width: 30px; height: 42px; }
            .xg-parked { width: 170px; }
        }
        @media (prefers-reduced-motion: reduce) {
            .xg-sky { display: none !important; }
            .xg-bob, .xg-trail, .xg-lights circle, .xg-star { animation: none !important; }
            .xg-lights circle { opacity: 1; }
        }
        @media print { .xg-sky, .xg-peek, .xg-footer-scene, .xg-header-tree { display: none !important; } }
    </style>`;

// ============================================================
// 🏮 中國風新年主題（inline SVG + CSS，不外連圖片；受上方 SEASONAL_THEME 控制）
// ============================================================
const CNY_CSS = `
    <style id="cnyThemeCss">
        body.cny {
            --c-red: #B91C1C;
            --c-red-dark: #991B1B;
            --c-red-deep: #7F1D1D;
            --c-gold: #C8922A;
            --c-gold-light: #E8C36A;
            --wabi-bg: #FDFAF3;
            background-color: #FDFAF3;
            background-image:
                radial-gradient(circle at 10% 12%, rgba(185, 28, 28, 0.045) 0, transparent 38%),
                radial-gradient(circle at 90% 6%, rgba(200, 146, 42, 0.07) 0, transparent 36%),
                radial-gradient(circle at 75% 92%, rgba(185, 28, 28, 0.035) 0, transparent 40%);
            background-attachment: fixed;
            color: #1F1B16;
        }
        /* 頁首：上方金紅描邊＋下方回紋金邊紅底 */
        body.cny > header { border-top: 4px solid var(--c-red-dark); box-shadow: inset 0 6px 0 -4px var(--c-gold), 0 1px 2px rgba(0,0,0,.04); position: sticky; }
        body.cny > header::after {
            content: ""; position: absolute; left: 0; right: 0; bottom: -9px; height: 9px; pointer-events: none; z-index: 1;
            background-color: var(--c-red-dark);
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='9' viewBox='0 0 18 9'%3E%3Cpath d='M2 7.5V1.5h14v4.5H6V4h6' fill='none' stroke='%23E8C36A' stroke-width='1.1'/%3E%3C/svg%3E");
            background-repeat: repeat-x; background-size: 18px 9px;
            border-bottom: 1.5px solid var(--c-gold);
        }
        body.cny h1 { color: var(--c-red-dark) !important; }
        /* 深色主按鈕／分頁／彈窗標頭 → 朱紅 */
        body.cny [class~="bg-[#1C1B18]"] { background-color: var(--c-red-dark) !important; }
        body.cny [class~="hover:bg-[#38342D]"]:hover { background-color: var(--c-red-deep) !important; }
        body.cny [class~="text-[#E5C392]"] { color: #F6D98A !important; }
        body.cny #detailModal [class~="bg-[#1C1B18]"] { background: linear-gradient(120deg, var(--c-red-deep), var(--c-red)) !important; border-bottom: 3px solid var(--c-gold); }
        body.cny #detailModal > div { border-color: var(--c-gold) !important; }
        /* 重點字：咖啡 → 朱紅；綠 → 古金褐，保持可讀 */
        body.cny [class~="text-[#7A5338]"] { color: var(--c-red) !important; }
        body.cny [class~="text-[#4A2F1C]"] { color: var(--c-red-dark) !important; }
        body.cny [class~="text-[#4A5D44]"], body.cny [class~="text-[#2C4A24]"], body.cny [class~="text-[#3E523A]"] { color: #8A5A12 !important; }
        body.cny [class~="text-[#8C6D2B]"] { color: #A8741A !important; }
        body.cny [class~="bg-[#4A5D44]"] { background-color: var(--c-red) !important; }
        body.cny [class~="bg-[#7A5338]"] { background-color: var(--c-red) !important; }
        body.cny [class~="bg-[#F7EFE8]"] { background-color: #FBEAEA !important; }
        body.cny [class~="border-[#DECDBE]"] { border-color: #EBC9A6 !important; }
        body.cny [class~="bg-[#F2ECE1]"] { background-color: #F8EFDD !important; }
        body.cny [class~="bg-[#EEF4EC]"] { background-color: #FDF3DC !important; }
        body.cny [class~="border-[#C5D9C0]"] { border-color: #E6C98A !important; }
        /* 排序鈕、鄉鎮鈕、表頭排序中 */
        body.cny .sort-toggle-btn.active, body.cny .town-btn.active { background-color: var(--c-red) !important; border-color: var(--c-gold) !important; box-shadow: 0 3px 10px rgba(185, 28, 28, 0.25) !important; }
        body.cny .sort-toggle-btn.active .sort-arrow, body.cny .sort-toggle-btn.active .sort-icon { color: #FFE9A8 !important; }
        body.cny .sortable-th.active-sort { background-color: #F6E3BC !important; }

        /* 標題旁：梅花＋恭賀新喜徽章 */
        .cny-title-wrap { position: relative; display: inline-flex; align-items: center; min-width: 0; }
        .cny-plum-title { width: 1.05em; height: 1.05em; margin-right: 0.3em; flex-shrink: 0; pointer-events: none; filter: drop-shadow(0 1px 1px rgba(127,29,29,.15)); }
        .cny-greet { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.05rem 0.6rem 0.05rem 0.45rem; border-radius: 9999px; font-size: 0.74rem; font-weight: 700; color: #FFEFC2;
            background: linear-gradient(90deg, var(--c-red-deep), var(--c-red)); border: 1px solid var(--c-gold-light); white-space: nowrap; letter-spacing: 0.12em; box-shadow: 0 1px 3px rgba(127,29,29,.25); }
        .cny-greet svg { width: 0.85rem; height: 1.1rem; }

        /* 頁首下方垂掛的燈籠（掛在回紋邊下方，不擋按鈕） */
        .cny-lanterns { position: absolute; left: 0; right: 0; top: 100%; height: 0; pointer-events: none; z-index: 2; }
        .cny-lantern { position: absolute; top: 7px; transform-origin: 50% 0; animation: cnySway 5.5s ease-in-out infinite; filter: drop-shadow(0 3px 3px rgba(127,29,29,.18)); }
        .cny-lantern svg { display: block; width: 100%; height: auto; }
        .cny-lantern.l1 { left: 1.0%; width: 34px; }
        .cny-lantern.l2 { left: 4.4%; width: 25px; animation-duration: 6.5s; animation-delay: -2s; }
        .cny-lantern.r1 { right: 1.0%; width: 34px; animation-duration: 6s; animation-delay: -1s; }
        .cny-lantern.r2 { right: 4.4%; width: 25px; animation-duration: 5s; animation-delay: -3s; }
        @keyframes cnySway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }

        /* 飄落梅花與金光 */
        #cnyPetals { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 25; }

        /* KPI 卡片：紅金上緣＋角落小裝飾（僅桌機） */
        body.cny #kpiMetricsSection > div { position: relative; border-top: 3px solid var(--c-gold) !important; }
        body.cny #kpiMetricsSection > div:nth-child(odd) { border-top-color: var(--c-red) !important; }
        .cny-accent { position: absolute; left: 50%; top: 3px; transform: translateX(-50%); width: 34px; height: 21px; pointer-events: none; opacity: .9; }
        .cny-accent svg { display: block; width: 100%; height: 100%; }
        .cny-accent-lantern { width: 15px; height: 28px; top: 2px; }

        /* 頁尾新年場景 */
        body.cny > footer { border-top: 3px solid var(--c-red-dark); background-image: linear-gradient(180deg, #FFF8EA 0%, #FFFFFF 100%); position: relative; }
        body.cny > footer::before { content: ""; position: absolute; left: 0; right: 0; top: 3px; height: 2px; background: var(--c-gold); }
        .cny-footer-scene { display: flex; flex-direction: column; align-items: center; margin: -4px auto 8px; pointer-events: none; }
        .cny-footer-scene svg.scene { display: block; width: 520px; max-width: 92vw; height: auto; }
        .cny-footer-wish { margin-top: 2px; font-weight: 800; font-size: 15px; letter-spacing: 0.3em; color: var(--c-red-dark); }
        .cny-footer-wish span { color: var(--c-gold); padding: 0 0.2em; }

        @media (max-width: 640px) {
            .cny-lanterns { display: none; }
            .cny-plum-title { width: 0.95em; height: 0.95em; margin-right: 0.2em; }
            .cny-accent { display: none; }
            .cny-footer-scene svg.scene { width: 340px; }
            .cny-footer-wish { font-size: 13px; }
        }
        @media (min-width: 641px) and (max-width: 1100px) { .cny-lantern.l2, .cny-lantern.r2 { display: none; } }
        @media (prefers-reduced-motion: reduce) { #cnyPetals { display: none !important; } .cny-lantern { animation: none !important; } }
        @media print {
            #cnyPetals, .cny-lanterns, .cny-accent, .cny-footer-scene, .cny-greet, .cny-plum-title { display: none !important; }
            body.cny > header::after, body.cny > footer::before { display: none !important; }
        }

        /* 鞭炮、舞獅、標題旁小鞭炮 */
        .cny-lantern.cny-cracker { width: 24px; }
        .cny-lantern.cny-cracker svg, .cny-title-crackers { display: block; height: auto; }
        .cny-title-crackers { display: none; width: 13px; pointer-events: none; margin-left: 1px; flex-shrink: 0; }
        .cny-lion-peek { position: absolute; right: 64px; top: -24px; width: 46px; pointer-events: none; z-index: 2; filter: drop-shadow(0 2px 2px rgba(127,29,29,.15)); }
        .cny-lion-peek svg { display: block; width: 100%; height: auto; }
        @media (max-width: 640px) {
            .cny-title-crackers { display: block; }
            .cny-lion-peek { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .cny-lantern.cny-cracker { animation: none !important; } }
        @media print { .cny-lion-peek, .cny-title-crackers { display: none !important; } }

        /* 標題附近的舞龍舞獅（頁首內，不影響下方閱讀區） */
        .cny-parade { display: inline-flex; align-items: center; gap: 2px; pointer-events: none; flex-shrink: 0; }
        .cny-parade svg { display: block; height: auto; }
        .cny-parade-lion { width: 40px; }
        .cny-parade-dragon { width: 104px; }
        .cny-parade-cracker { width: 15px; transform: rotate(8deg); }
        .cny-parade-lion svg, .cny-parade-dragon svg, .cny-parade-cracker svg { width: 100%; }
        .cny-parade-lion { animation: cnyBob 2.6s ease-in-out infinite; }
        .cny-parade-dragon { animation: cnyBob 3.2s ease-in-out infinite; animation-delay: -1.2s; }
        @keyframes cnyBob { 0%, 100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-2px) rotate(2deg); } }
        @media (max-width: 640px) {
            .cny-parade { gap: 1px; margin-left: 0; }
            .cny-parade-lion { width: 24px; }
            .cny-parade-dragon { width: 58px; }
            .cny-parade-cracker { display: none; }
        }
        @media (max-width: 374px) {
            .cny-parade-lion { width: 20px; }
            .cny-parade-dragon { width: 44px; }
        }
        @media (max-width: 359px) { .cny-parade-dragon { display: none; } }
        @media (prefers-reduced-motion: reduce) { .cny-parade-lion, .cny-parade-dragon { animation: none !important; } }
        @media print { .cny-parade, .cny-watermark { display: none !important; } }

        /* 第 1、3 張數據卡：右下角淡色新年浮水印＋一行補充說明 */
        .cny-watermark { position: absolute; right: 8px; bottom: 6px; width: 58px; height: 58px; opacity: 0.16; pointer-events: none; z-index: 0; }
        .cny-watermark svg { display: block; width: 100%; height: 100%; }
        body.cny #kpiMetricsSection > div > div:not(.kpi-icon):not(.cny-watermark):not(.cny-accent) { position: relative; z-index: 1; }
        .kpi-subline { font-size: 11px; font-weight: 600; color: #8A7A62; margin-top: 1px; white-space: nowrap; }
        @media (max-width: 639px) {
            .cny-watermark { width: 46px; height: 46px; right: 6px; bottom: 5px; opacity: 0.17; }
            #kpiMetricsSection h3 { font-size: 1.6rem; }
            #kpiMetricsSection > div.kpi-sparse { align-items: center; }
            #kpiMetricsSection > div.kpi-sparse h3 { font-size: 1.8rem; }
            .kpi-subline { font-size: 0.7rem; line-height: 1.4; }
        }
    </style>`;

// 燈籠
const cnyLanternSvg = (id) => `<svg viewBox="0 0 40 92" aria-hidden="true" focusable="false">
  <defs><radialGradient id="IDID" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#F0524A"/><stop offset="0.6" stop-color="#D1242A"/><stop offset="1" stop-color="#9B1419"/></radialGradient></defs>
  <line x1="20" y1="0" x2="20" y2="12" stroke="#8A5A12" stroke-width="1.4"/>
  <rect x="12" y="11" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
  <ellipse cx="20" cy="36" rx="17" ry="20" fill="url(#IDID)" stroke="#E8C36A" stroke-width="1"/>
  <g stroke="#F2CF7A" stroke-width=".9" fill="none" opacity=".85"><path d="M13 17.5 Q10 36 13 54.5"/><path d="M20 16 V56"/><path d="M27 17.5 Q30 36 27 54.5"/></g>
  <rect x="12" y="55" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
  <line x1="20" y1="59.5" x2="20" y2="66" stroke="#C8922A" stroke-width="1.2"/>
  <circle cx="20" cy="67.5" r="2.4" fill="#E8C36A" stroke="#A8741A" stroke-width=".5"/>
  <path d="M17.2 70 h5.6 l1.4 17 h-8.4 z" fill="#D9A93E"/>
  <g stroke="#A8741A" stroke-width=".5"><path d="M18.4 71 v15.5"/><path d="M20 71 v16"/><path d="M21.6 71 v15.5"/></g>
</svg>`.replace(/IDID/g, id);

const CNY_PLUM_SVG = `<svg class="cny-plum-title" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
  <g fill="#D6336C" stroke="#A61E4D" stroke-width=".6">
    <circle cx="20" cy="9.5" r="7"/><circle cx="30" cy="17" r="7"/><circle cx="26" cy="29" r="7"/><circle cx="14" cy="29" r="7"/><circle cx="10" cy="17" r="7"/>
  </g>
  <g fill="#F7A8C4" opacity=".55"><circle cx="20" cy="8" r="2.6"/><circle cx="30.5" cy="16" r="2.6"/><circle cx="9.5" cy="16" r="2.6"/></g>
  <circle cx="20" cy="20" r="4" fill="#F6D98A"/>
  <g fill="#A8741A"><circle cx="20" cy="17.6" r=".8"/><circle cx="22.3" cy="21" r=".8"/><circle cx="17.7" cy="21" r=".8"/></g>
</svg>`;

const CNY_BADGE_LANTERN = `<svg viewBox="0 0 20 26" aria-hidden="true" focusable="false"><line x1="10" y1="0" x2="10" y2="4" stroke="#F6D98A" stroke-width="1.2"/><rect x="6" y="3.5" width="8" height="2" rx=".6" fill="#F6D98A"/><ellipse cx="10" cy="12.5" rx="8" ry="7" fill="#F0524A" stroke="#F6D98A" stroke-width=".8"/><rect x="6" y="19" width="8" height="2" rx=".6" fill="#F6D98A"/><path d="M8.5 21.5 h3 l.6 4.5 h-4.2z" fill="#F6D98A"/></svg>`;

const CNY_CRACKERS_SVG = `<svg class="" viewBox="0 0 40 120" aria-hidden="true" focusable="false"><line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
  <circle cx="20" cy="15" r="3" fill="#E8C36A" stroke="#A8741A" stroke-width=".6"/>
  <path d="M20 18 V112" stroke="#8A5A12" stroke-width="1.2"/>
  <g stroke="#7F1D1D" stroke-width=".7">
    <rect x="9" y="20" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 28)"/>
    <rect x="23" y="26" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 34)"/>
    <rect x="9" y="38" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 46)"/>
    <rect x="23" y="44" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 52)"/>
    <rect x="9" y="56" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 64)"/>
    <rect x="23" y="62" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 70)"/>
    <rect x="9" y="74" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 82)"/>
    <rect x="23" y="80" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 88)"/>
  </g>
  <g fill="#F6D98A">
    <rect x="9" y="26" width="8" height="2.4" transform="rotate(-18 13 28)"/>
    <rect x="23" y="32" width="8" height="2.4" transform="rotate(18 27 34)"/>
    <rect x="9" y="44" width="8" height="2.4" transform="rotate(-18 13 46)"/>
    <rect x="23" y="50" width="8" height="2.4" transform="rotate(18 27 52)"/>
    <rect x="9" y="62" width="8" height="2.4" transform="rotate(-18 13 64)"/>
    <rect x="23" y="68" width="8" height="2.4" transform="rotate(18 27 70)"/>
    <rect x="9" y="80" width="8" height="2.4" transform="rotate(-18 13 82)"/>
    <rect x="23" y="86" width="8" height="2.4" transform="rotate(18 27 88)"/>
  </g>
  <path d="M18 110 h4 l1 8 h-6z" fill="#D9A93E"/>
  <g fill="#F2B632"><path d="M6 100 l1.5 3 3 .4-2.2 2 .6 3-2.9-1.6-2.9 1.6.6-3-2.2-2 3-.4z" transform="scale(.7) translate(2 40)"/></g>
  <circle cx="33" cy="104" r="1.6" fill="#F2B632"/><circle cx="7" cy="98" r="1.3" fill="#F6D98A"/><circle cx="30" cy="14" r="1.4" fill="#F2B632"/></svg>`;
const CNY_LION_SVG = `<svg class="" viewBox="0 0 120 110" aria-hidden="true" focusable="false"><!-- mane -->
  <g fill="#D7262E" stroke="#9B1419" stroke-width="1.2">
    <circle cx="60" cy="58" r="46"/>
  </g>
  <g fill="#F2B632">
    <circle cx="18" cy="40" r="9"/><circle cx="24" cy="22" r="9"/><circle cx="42" cy="12" r="9"/><circle cx="60" cy="9" r="9"/><circle cx="78" cy="12" r="9"/><circle cx="96" cy="22" r="9"/><circle cx="102" cy="40" r="9"/>
    <circle cx="14" cy="62" r="9"/><circle cx="106" cy="62" r="9"/><circle cx="22" cy="84" r="9"/><circle cx="98" cy="84" r="9"/>
  </g>
  <g fill="#F7D36A" opacity=".9"><circle cx="42" cy="12" r="4"/><circle cx="78" cy="12" r="4"/><circle cx="24" cy="22" r="4"/><circle cx="96" cy="22" r="4"/></g>
  <!-- ears -->
  <ellipse cx="30" cy="36" rx="10" ry="8" transform="rotate(-30 30 36)" fill="#F4C04A" stroke="#B7791F" stroke-width="1.2"/>
  <ellipse cx="90" cy="36" rx="10" ry="8" transform="rotate(30 90 36)" fill="#F4C04A" stroke="#B7791F" stroke-width="1.2"/>
  <ellipse cx="30" cy="36" rx="5" ry="4" transform="rotate(-30 30 36)" fill="#E8556B"/>
  <ellipse cx="90" cy="36" rx="5" ry="4" transform="rotate(30 90 36)" fill="#E8556B"/>
  <!-- face -->
  <path d="M60 24 C84 24 96 40 95 60 C94 80 80 94 60 94 C40 94 26 80 25 60 C24 40 36 24 60 24Z" fill="#F6C453" stroke="#B7791F" stroke-width="1.4"/>
  <!-- forehead ornament -->
  <path d="M60 26 L66 36 L60 44 L54 36Z" fill="#D7262E" stroke="#9B1419" stroke-width=".8"/>
  <circle cx="60" cy="36" r="2" fill="#FFF1B8"/>
  <!-- brows -->
  <path d="M34 46 Q44 38 54 45" stroke="#2E7D4F" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M66 45 Q76 38 86 46" stroke="#2E7D4F" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- eyes -->
  <circle cx="44" cy="56" r="10" fill="#FFFFFF" stroke="#7A4A12" stroke-width="1.2"/>
  <circle cx="76" cy="56" r="10" fill="#FFFFFF" stroke="#7A4A12" stroke-width="1.2"/>
  <circle cx="45.5" cy="57" r="5.5" fill="#1F1B16"/>
  <circle cx="74.5" cy="57" r="5.5" fill="#1F1B16"/>
  <circle cx="47.5" cy="55" r="2" fill="#FFFFFF"/>
  <circle cx="76.5" cy="55" r="2" fill="#FFFFFF"/>
  <!-- nose -->
  <path d="M54 68 Q60 64 66 68 Q64 74 60 74 Q56 74 54 68Z" fill="#D7262E" stroke="#9B1419" stroke-width=".8"/>
  <!-- mouth -->
  <path d="M42 78 Q60 92 78 78 Q60 84 42 78Z" fill="#B3121B" stroke="#7F1D1D" stroke-width="1"/>
  <path d="M50 82 Q60 90 70 82 Q60 85 50 82Z" fill="#F28B82"/>
  <rect x="52" y="79" width="4" height="4" rx="1" fill="#fff"/><rect x="64" y="79" width="4" height="4" rx="1" fill="#fff"/>
  <!-- cheeks -->
  <circle cx="35" cy="70" r="4.5" fill="#F28B82" opacity=".7"/>
  <circle cx="85" cy="70" r="4.5" fill="#F28B82" opacity=".7"/>
  <!-- chin fur -->
  <path d="M40 94 Q60 106 80 94 Q70 100 60 100 Q50 100 40 94Z" fill="#FFFFFF" stroke="#D6CBB8" stroke-width=".8"/></svg>`;
const CNY_LION_PEEK = `<span class="cny-lion-peek" aria-hidden="true">` + CNY_LION_SVG + `</span>`;
const CNY_TITLE_CRACKERS = `<svg class="cny-title-crackers" viewBox="0 0 40 120" aria-hidden="true" focusable="false"><line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
  <circle cx="20" cy="15" r="3" fill="#E8C36A" stroke="#A8741A" stroke-width=".6"/>
  <path d="M20 18 V112" stroke="#8A5A12" stroke-width="1.2"/>
  <g stroke="#7F1D1D" stroke-width=".7">
    <rect x="9" y="20" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 28)"/>
    <rect x="23" y="26" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 34)"/>
    <rect x="9" y="38" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 46)"/>
    <rect x="23" y="44" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 52)"/>
    <rect x="9" y="56" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 64)"/>
    <rect x="23" y="62" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 70)"/>
    <rect x="9" y="74" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 82)"/>
    <rect x="23" y="80" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 88)"/>
  </g>
  <g fill="#F6D98A">
    <rect x="9" y="26" width="8" height="2.4" transform="rotate(-18 13 28)"/>
    <rect x="23" y="32" width="8" height="2.4" transform="rotate(18 27 34)"/>
    <rect x="9" y="44" width="8" height="2.4" transform="rotate(-18 13 46)"/>
    <rect x="23" y="50" width="8" height="2.4" transform="rotate(18 27 52)"/>
    <rect x="9" y="62" width="8" height="2.4" transform="rotate(-18 13 64)"/>
    <rect x="23" y="68" width="8" height="2.4" transform="rotate(18 27 70)"/>
    <rect x="9" y="80" width="8" height="2.4" transform="rotate(-18 13 82)"/>
    <rect x="23" y="86" width="8" height="2.4" transform="rotate(18 27 88)"/>
  </g>
  <path d="M18 110 h4 l1 8 h-6z" fill="#D9A93E"/>
  <g fill="#F2B632"><path d="M6 100 l1.5 3 3 .4-2.2 2 .6 3-2.9-1.6-2.9 1.6.6-3-2.2-2 3-.4z" transform="scale(.7) translate(2 40)"/></g>
  <circle cx="33" cy="104" r="1.6" fill="#F2B632"/><circle cx="7" cy="98" r="1.3" fill="#F6D98A"/><circle cx="30" cy="14" r="1.4" fill="#F2B632"/></svg>`;
const CNY_FOOTER_SCENE_V2 = `<div class="cny-footer-scene" aria-hidden="true">
<svg class="scene" viewBox="0 0 640 130" focusable="false">
  <defs><radialGradient id="cnyFLg" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#F0524A"/><stop offset="0.6" stop-color="#D1242A"/><stop offset="1" stop-color="#9B1419"/></radialGradient></defs>
  <!-- 祥雲 -->
  <g fill="#FBE3B0" stroke="#C8922A" stroke-width="1.4" stroke-linejoin="round" opacity=".95">
    <path d="M236 22 C230 22 229 15 235 13 C234 6 242 3 247 7 C250 -1 262 -2 266 5 C273 1 281 5 279 12 C287 12 289 20 282 22 Z"/>
    <path d="M372 20 C367 20 366 14 371 12 C370 6 377 3 381 7 C384 0 394 -1 397 5 C403 2 410 5 408 11 C415 11 417 18 411 20 Z"/>
  </g>
  <!-- 左：鞭炮 -->
  <g transform="translate(8 4) scale(0.95)"><line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
  <circle cx="20" cy="15" r="3" fill="#E8C36A" stroke="#A8741A" stroke-width=".6"/>
  <path d="M20 18 V112" stroke="#8A5A12" stroke-width="1.2"/>
  <g stroke="#7F1D1D" stroke-width=".7">
    <rect x="9" y="20" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 28)"/>
    <rect x="23" y="26" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 34)"/>
    <rect x="9" y="38" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 46)"/>
    <rect x="23" y="44" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 52)"/>
    <rect x="9" y="56" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 64)"/>
    <rect x="23" y="62" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 70)"/>
    <rect x="9" y="74" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 82)"/>
    <rect x="23" y="80" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 88)"/>
  </g>
  <g fill="#F6D98A">
    <rect x="9" y="26" width="8" height="2.4" transform="rotate(-18 13 28)"/>
    <rect x="23" y="32" width="8" height="2.4" transform="rotate(18 27 34)"/>
    <rect x="9" y="44" width="8" height="2.4" transform="rotate(-18 13 46)"/>
    <rect x="23" y="50" width="8" height="2.4" transform="rotate(18 27 52)"/>
    <rect x="9" y="62" width="8" height="2.4" transform="rotate(-18 13 64)"/>
    <rect x="23" y="68" width="8" height="2.4" transform="rotate(18 27 70)"/>
    <rect x="9" y="80" width="8" height="2.4" transform="rotate(-18 13 82)"/>
    <rect x="23" y="86" width="8" height="2.4" transform="rotate(18 27 88)"/>
  </g>
  <path d="M18 110 h4 l1 8 h-6z" fill="#D9A93E"/>
  <g fill="#F2B632"><path d="M6 100 l1.5 3 3 .4-2.2 2 .6 3-2.9-1.6-2.9 1.6.6-3-2.2-2 3-.4z" transform="scale(.7) translate(2 40)"/></g>
  <circle cx="33" cy="104" r="1.6" fill="#F2B632"/><circle cx="7" cy="98" r="1.3" fill="#F6D98A"/><circle cx="30" cy="14" r="1.4" fill="#F2B632"/></g>
  <!-- 舞獅 -->
  <g transform="translate(52 22) scale(0.92)"><!-- mane -->
  <g fill="#D7262E" stroke="#9B1419" stroke-width="1.2">
    <circle cx="60" cy="58" r="46"/>
  </g>
  <g fill="#F2B632">
    <circle cx="18" cy="40" r="9"/><circle cx="24" cy="22" r="9"/><circle cx="42" cy="12" r="9"/><circle cx="60" cy="9" r="9"/><circle cx="78" cy="12" r="9"/><circle cx="96" cy="22" r="9"/><circle cx="102" cy="40" r="9"/>
    <circle cx="14" cy="62" r="9"/><circle cx="106" cy="62" r="9"/><circle cx="22" cy="84" r="9"/><circle cx="98" cy="84" r="9"/>
  </g>
  <g fill="#F7D36A" opacity=".9"><circle cx="42" cy="12" r="4"/><circle cx="78" cy="12" r="4"/><circle cx="24" cy="22" r="4"/><circle cx="96" cy="22" r="4"/></g>
  <!-- ears -->
  <ellipse cx="30" cy="36" rx="10" ry="8" transform="rotate(-30 30 36)" fill="#F4C04A" stroke="#B7791F" stroke-width="1.2"/>
  <ellipse cx="90" cy="36" rx="10" ry="8" transform="rotate(30 90 36)" fill="#F4C04A" stroke="#B7791F" stroke-width="1.2"/>
  <ellipse cx="30" cy="36" rx="5" ry="4" transform="rotate(-30 30 36)" fill="#E8556B"/>
  <ellipse cx="90" cy="36" rx="5" ry="4" transform="rotate(30 90 36)" fill="#E8556B"/>
  <!-- face -->
  <path d="M60 24 C84 24 96 40 95 60 C94 80 80 94 60 94 C40 94 26 80 25 60 C24 40 36 24 60 24Z" fill="#F6C453" stroke="#B7791F" stroke-width="1.4"/>
  <!-- forehead ornament -->
  <path d="M60 26 L66 36 L60 44 L54 36Z" fill="#D7262E" stroke="#9B1419" stroke-width=".8"/>
  <circle cx="60" cy="36" r="2" fill="#FFF1B8"/>
  <!-- brows -->
  <path d="M34 46 Q44 38 54 45" stroke="#2E7D4F" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M66 45 Q76 38 86 46" stroke="#2E7D4F" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- eyes -->
  <circle cx="44" cy="56" r="10" fill="#FFFFFF" stroke="#7A4A12" stroke-width="1.2"/>
  <circle cx="76" cy="56" r="10" fill="#FFFFFF" stroke="#7A4A12" stroke-width="1.2"/>
  <circle cx="45.5" cy="57" r="5.5" fill="#1F1B16"/>
  <circle cx="74.5" cy="57" r="5.5" fill="#1F1B16"/>
  <circle cx="47.5" cy="55" r="2" fill="#FFFFFF"/>
  <circle cx="76.5" cy="55" r="2" fill="#FFFFFF"/>
  <!-- nose -->
  <path d="M54 68 Q60 64 66 68 Q64 74 60 74 Q56 74 54 68Z" fill="#D7262E" stroke="#9B1419" stroke-width=".8"/>
  <!-- mouth -->
  <path d="M42 78 Q60 92 78 78 Q60 84 42 78Z" fill="#B3121B" stroke="#7F1D1D" stroke-width="1"/>
  <path d="M50 82 Q60 90 70 82 Q60 85 50 82Z" fill="#F28B82"/>
  <rect x="52" y="79" width="4" height="4" rx="1" fill="#fff"/><rect x="64" y="79" width="4" height="4" rx="1" fill="#fff"/>
  <!-- cheeks -->
  <circle cx="35" cy="70" r="4.5" fill="#F28B82" opacity=".7"/>
  <circle cx="85" cy="70" r="4.5" fill="#F28B82" opacity=".7"/>
  <!-- chin fur -->
  <path d="M40 94 Q60 106 80 94 Q70 100 60 100 Q50 100 40 94Z" fill="#FFFFFF" stroke="#D6CBB8" stroke-width=".8"/></g>
  <!-- 燈籠（左） -->
  <g transform="translate(176 0)">
    <line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
    <rect x="12" y="13" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <ellipse cx="20" cy="38" rx="18" ry="20" fill="url(#cnyFLg)" stroke="#E8C36A" stroke-width="1"/>
    <g stroke="#F2CF7A" stroke-width=".9" fill="none" opacity=".85"><path d="M12 20 Q9 38 12 56"/><path d="M28 20 Q31 38 28 56"/></g>
    <text x="20" y="44" text-anchor="middle" font-size="15" font-weight="700" fill="#F8DD8C" font-family="serif">春</text>
    <rect x="12" y="57" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <line x1="20" y1="61.5" x2="20" y2="68" stroke="#C8922A" stroke-width="1.2"/>
    <circle cx="20" cy="69.5" r="2.3" fill="#E8C36A"/>
    <path d="M17.2 72 h5.6 l1.3 16 h-8.2 z" fill="#D9A93E"/>
  </g>
  <!-- 舞龍 -->
  <g transform="translate(222 22) scale(0.72)"><!-- body -->
  <path d="M262 62 C240 30 210 30 190 58 C172 84 140 86 122 60 C106 36 76 36 58 60" fill="none" stroke="#B7791F" stroke-width="22" stroke-linecap="round"/>
  <path d="M262 62 C240 30 210 30 190 58 C172 84 140 86 122 60 C106 36 76 36 58 60" fill="none" stroke="#F2B632" stroke-width="18" stroke-linecap="round"/>
  <path d="M262 66 C240 36 212 36 192 62 C174 86 142 88 124 64 C108 42 78 42 60 64" fill="none" stroke="#D7262E" stroke-width="6" stroke-linecap="round" opacity=".85"/>
  <!-- dorsal fins -->
  <g fill="#D7262E" stroke="#9B1419" stroke-width=".8">
    <path d="M236 40 l6 -12 l5 11z"/><path d="M214 36 l4 -13 l6 12z"/><path d="M150 76 l-2 13 l-7 -11z"/><path d="M128 66 l-6 12 l-5 -13z"/><path d="M84 42 l3 -12 l6 11z"/>
  </g>
  <!-- tail -->
  <path d="M60 60 C44 70 34 60 30 48 C40 52 46 50 50 44 C46 58 56 62 64 56Z" fill="#D7262E" stroke="#9B1419" stroke-width="1"/>
  <!-- head -->
  <g transform="translate(262 58)">
    <path d="M-4 -16 C-8 -30 -2 -34 4 -26" stroke="#F6D98A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M8 -18 C8 -32 16 -34 18 -24" stroke="#F6D98A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M-14 -6 C-6 -20 18 -20 26 -6 C32 4 30 16 20 20 L-6 18 C-16 14 -18 2 -14 -6Z" fill="#E23A3A" stroke="#9B1419" stroke-width="1.2"/>
    <path d="M14 4 C26 2 36 6 36 12 C30 14 26 18 18 18 C12 18 10 10 14 4Z" fill="#F2B632" stroke="#B7791F" stroke-width="1"/>
    <circle cx="31" cy="9" r="1.3" fill="#7F1D1D"/>
    <path d="M16 16 Q24 24 34 18" stroke="#7F1D1D" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M22 19 q2 8 6 10" stroke="#D7262E" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="-2" r="6" fill="#fff" stroke="#7A4A12" stroke-width="1"/>
    <circle cx="9.5" cy="-1.5" r="3.2" fill="#1F1B16"/><circle cx="10.6" cy="-2.8" r="1.1" fill="#fff"/>
    <path d="M0 -9 Q8 -14 15 -9" stroke="#2E7D4F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M-12 0 C-22 -4 -26 4 -20 8" stroke="#F6D98A" stroke-width="2" fill="none"/>
    <path d="M-10 12 C-20 16 -22 8 -16 6" stroke="#F6D98A" stroke-width="2" fill="none"/>
  </g>
  <!-- pearl -->
  <circle cx="296" cy="40" r="0" fill="#fff"/></g>
  <!-- 燈籠（右） -->
  <g transform="translate(444 0)">
    <line x1="20" y1="0" x2="20" y2="10" stroke="#8A5A12" stroke-width="1.4"/>
    <rect x="13" y="9" width="14" height="4" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <ellipse cx="20" cy="31" rx="16" ry="18" fill="url(#cnyFLg)" stroke="#E8C36A" stroke-width="1"/>
    <g stroke="#F2CF7A" stroke-width=".9" fill="none" opacity=".85"><path d="M13 16 Q10 31 13 46"/><path d="M27 16 Q30 31 27 46"/></g>
    <text x="20" y="36" text-anchor="middle" font-size="13" font-weight="700" fill="#F8DD8C" font-family="serif">福</text>
    <rect x="13" y="48" width="14" height="4" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <line x1="20" y1="52" x2="20" y2="58" stroke="#C8922A" stroke-width="1.2"/>
    <circle cx="20" cy="59.5" r="2.1" fill="#E8C36A"/>
    <path d="M17.5 62 h5 l1.2 14 h-7.4 z" fill="#D9A93E"/>
  </g>
  <!-- 金元寶 -->
  <g transform="translate(486 84)">
    <path d="M4 17 C4 8 14 6 18 12 C22 4 34 4 38 12 C42 6 52 8 52 17 C52 26 42 30 28 30 C14 30 4 26 4 17 Z" fill="#E0B04A" stroke="#A8741A" stroke-width="1.3"/>
    <ellipse cx="28" cy="13" rx="11" ry="6.5" fill="#F3CF74" stroke="#A8741A" stroke-width="1.1"/>
    <path d="M9 20 q19 7 38 0" fill="none" stroke="#F8E3A1" stroke-width="1.4"/>
  </g>
  <!-- 右：鞭炮 -->
  <g transform="translate(592 4) scale(0.95)"><line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
  <circle cx="20" cy="15" r="3" fill="#E8C36A" stroke="#A8741A" stroke-width=".6"/>
  <path d="M20 18 V112" stroke="#8A5A12" stroke-width="1.2"/>
  <g stroke="#7F1D1D" stroke-width=".7">
    <rect x="9" y="20" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 28)"/>
    <rect x="23" y="26" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 34)"/>
    <rect x="9" y="38" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 46)"/>
    <rect x="23" y="44" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 52)"/>
    <rect x="9" y="56" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(-18 13 64)"/>
    <rect x="23" y="62" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(18 27 70)"/>
    <rect x="9" y="74" width="8" height="16" rx="2" fill="#E23A3A" transform="rotate(-18 13 82)"/>
    <rect x="23" y="80" width="8" height="16" rx="2" fill="#D7262E" transform="rotate(18 27 88)"/>
  </g>
  <g fill="#F6D98A">
    <rect x="9" y="26" width="8" height="2.4" transform="rotate(-18 13 28)"/>
    <rect x="23" y="32" width="8" height="2.4" transform="rotate(18 27 34)"/>
    <rect x="9" y="44" width="8" height="2.4" transform="rotate(-18 13 46)"/>
    <rect x="23" y="50" width="8" height="2.4" transform="rotate(18 27 52)"/>
    <rect x="9" y="62" width="8" height="2.4" transform="rotate(-18 13 64)"/>
    <rect x="23" y="68" width="8" height="2.4" transform="rotate(18 27 70)"/>
    <rect x="9" y="80" width="8" height="2.4" transform="rotate(-18 13 82)"/>
    <rect x="23" y="86" width="8" height="2.4" transform="rotate(18 27 88)"/>
  </g>
  <path d="M18 110 h4 l1 8 h-6z" fill="#D9A93E"/>
  <g fill="#F2B632"><path d="M6 100 l1.5 3 3 .4-2.2 2 .6 3-2.9-1.6-2.9 1.6.6-3-2.2-2 3-.4z" transform="scale(.7) translate(2 40)"/></g>
  <circle cx="33" cy="104" r="1.6" fill="#F2B632"/><circle cx="7" cy="98" r="1.3" fill="#F6D98A"/><circle cx="30" cy="14" r="1.4" fill="#F2B632"/></g>
  <g fill="#F4A6C1"><circle cx="160" cy="112" r="2.6"/><circle cx="470" cy="118" r="2.4"/></g>
  <line x1="20" y1="124" x2="620" y2="124" stroke="#E8C36A" stroke-width="1" opacity=".7"/>
</svg>
</div>`;

const CNY_HEADER_LANTERNS = `<div class="cny-lanterns" aria-hidden="true">
  <span class="cny-lantern l1">LANTERN1</span><span class="cny-lantern l2 cny-cracker">${CNY_CRACKERS_SVG}</span>
  <span class="cny-lantern r2 cny-cracker">${CNY_CRACKERS_SVG}</span><span class="cny-lantern r1">LANTERN4</span>
</div>`.replace('LANTERN1', cnyLanternSvg('cnyLG1')).replace('LANTERN2', cnyLanternSvg('cnyLG2')).replace('LANTERN3', cnyLanternSvg('cnyLG3')).replace('LANTERN4', cnyLanternSvg('cnyLG4'));

// KPI 卡片角落裝飾：祥雲、燈籠、金元寶、梅花
const CNY_CLOUD = `<svg viewBox="0 0 48 30" aria-hidden="true" focusable="false"><path d="M6 24 C2 24 1 19 5 17 C4 12 10 9 14 12 C16 6 25 5 28 10 C33 7 39 10 38 15 C44 15 46 21 41 24 Z" fill="#FBE3B0" stroke="#C8922A" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 19 q3 -4 7 -1 M26 15 q4 -3 7 1" fill="none" stroke="#C8922A" stroke-width="1.1" stroke-linecap="round"/></svg>`;
const CNY_INGOT = `<svg viewBox="0 0 48 30" aria-hidden="true" focusable="false"><path d="M4 17 C4 10 12 8 16 13 C19 6 29 6 32 13 C36 8 44 10 44 17 C44 24 36 27 24 27 C12 27 4 24 4 17 Z" fill="#E0B04A" stroke="#A8741A" stroke-width="1.2"/><ellipse cx="24" cy="14" rx="9" ry="5.5" fill="#F3CF74" stroke="#A8741A" stroke-width="1"/><path d="M8 19 q16 6 32 0" fill="none" stroke="#F8E3A1" stroke-width="1.2"/></svg>`;
const CNY_PLUM_SMALL = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M2 36 Q14 26 22 20" stroke="#6B3E1F" stroke-width="1.6" fill="none"/><g fill="#D6336C"><circle cx="24" cy="8" r="5"/><circle cx="31" cy="13" r="5"/><circle cx="28" cy="21" r="5"/><circle cx="20" cy="21" r="5"/><circle cx="17" cy="13" r="5"/></g><circle cx="24" cy="15" r="2.6" fill="#F6D98A"/><g fill="#E86A96"><circle cx="12" cy="27" r="3.4"/><circle cx="16" cy="29" r="3.4"/><circle cx="14" cy="33" r="3.4"/><circle cx="10" cy="32" r="3.4"/></g></svg>`;
const CNY_ACCENTS = [
    '<span class="cny-accent" aria-hidden="true">' + CNY_CLOUD + '</span>',
    '<span class="cny-accent cny-accent-lantern" aria-hidden="true">' + cnyLanternSvg('cnyLG5') + '</span>',
    '<span class="cny-accent" aria-hidden="true">' + CNY_INGOT + '</span>',
    '<span class="cny-accent" style="width:28px;height:28px;top:1px" aria-hidden="true">' + CNY_PLUM_SMALL + '</span>',
];

// 頁尾場景：梅花枝、燈籠、祥雲、金元寶
const CNY_FOOTER_SCENE = `<div class="cny-footer-scene" aria-hidden="true">
<svg class="scene" viewBox="0 0 520 120" focusable="false">
  <defs><radialGradient id="cnyFLg" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="#F0524A"/><stop offset="0.6" stop-color="#D1242A"/><stop offset="1" stop-color="#9B1419"/></radialGradient></defs>
  <!-- 祥雲 -->
  <g fill="#FBE3B0" stroke="#C8922A" stroke-width="1.4" stroke-linejoin="round" opacity=".95">
    <path d="M150 40 C144 40 143 33 149 31 C148 24 156 21 161 25 C164 17 176 16 180 23 C187 19 195 23 193 30 C201 30 203 38 196 40 Z"/>
    <path d="M330 34 C325 34 324 28 329 26 C328 20 335 17 339 21 C342 14 352 13 355 19 C361 16 368 19 366 25 C373 25 375 32 369 34 Z"/>
  </g>
  <g fill="none" stroke="#C8922A" stroke-width="1.1" stroke-linecap="round"><path d="M160 34 q4 -4 8 -1 M180 28 q4 -3 7 1"/><path d="M338 28 q3 -3 7 -1"/></g>
  <!-- 左：梅花枝 -->
  <g>
    <path d="M10 112 C40 100 60 86 92 70 C112 60 128 44 150 30" stroke="#5E3418" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M62 86 C70 72 66 58 74 46" stroke="#5E3418" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M104 64 C118 66 128 76 142 78" stroke="#5E3418" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g fill="#D6336C" stroke="#A61E4D" stroke-width=".6">
      <g transform="translate(150 30)"><circle cx="0" cy="-7" r="5.2"/><circle cx="6.6" cy="-2" r="5.2"/><circle cx="4" cy="6" r="5.2"/><circle cx="-4" cy="6" r="5.2"/><circle cx="-6.6" cy="-2" r="5.2"/></g>
      <g transform="translate(74 44) scale(.85)"><circle cx="0" cy="-7" r="5.2"/><circle cx="6.6" cy="-2" r="5.2"/><circle cx="4" cy="6" r="5.2"/><circle cx="-4" cy="6" r="5.2"/><circle cx="-6.6" cy="-2" r="5.2"/></g>
      <g transform="translate(142 80) scale(.9)"><circle cx="0" cy="-7" r="5.2"/><circle cx="6.6" cy="-2" r="5.2"/><circle cx="4" cy="6" r="5.2"/><circle cx="-4" cy="6" r="5.2"/><circle cx="-6.6" cy="-2" r="5.2"/></g>
      <g transform="translate(112 60) scale(.7)"><circle cx="0" cy="-7" r="5.2"/><circle cx="6.6" cy="-2" r="5.2"/><circle cx="4" cy="6" r="5.2"/><circle cx="-4" cy="6" r="5.2"/><circle cx="-6.6" cy="-2" r="5.2"/></g>
    </g>
    <g fill="#F6D98A"><circle cx="150" cy="30" r="2.4"/><circle cx="74" cy="44" r="2"/><circle cx="142" cy="80" r="2.1"/><circle cx="112" cy="60" r="1.7"/></g>
    <g fill="#F4A6C1"><circle cx="50" cy="104" r="3"/><circle cx="170" cy="100" r="2.6"/><circle cx="128" cy="108" r="2.4"/></g>
  </g>
  <!-- 中：一對燈籠 -->
  <g transform="translate(222 0)">
    <line x1="20" y1="0" x2="20" y2="14" stroke="#8A5A12" stroke-width="1.4"/>
    <rect x="12" y="13" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <ellipse cx="20" cy="38" rx="18" ry="20" fill="url(#cnyFLg)" stroke="#E8C36A" stroke-width="1"/>
    <g stroke="#F2CF7A" stroke-width=".9" fill="none" opacity=".85"><path d="M12 20 Q9 38 12 56"/><path d="M28 20 Q31 38 28 56"/></g>
    <text x="20" y="44" text-anchor="middle" font-size="15" font-weight="700" fill="#F8DD8C" font-family="serif">春</text>
    <rect x="12" y="57" width="16" height="4.5" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <line x1="20" y1="61.5" x2="20" y2="68" stroke="#C8922A" stroke-width="1.2"/>
    <circle cx="20" cy="69.5" r="2.3" fill="#E8C36A"/>
    <path d="M17.2 72 h5.6 l1.3 16 h-8.2 z" fill="#D9A93E"/>
  </g>
  <g transform="translate(262 0)">
    <line x1="20" y1="0" x2="20" y2="8" stroke="#8A5A12" stroke-width="1.4"/>
    <rect x="13" y="7" width="14" height="4" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <ellipse cx="20" cy="29" rx="15" ry="17" fill="url(#cnyFLg)" stroke="#E8C36A" stroke-width="1"/>
    <g stroke="#F2CF7A" stroke-width=".9" fill="none" opacity=".85"><path d="M13 14 Q10 29 13 44"/><path d="M27 14 Q30 29 27 44"/></g>
    <text x="20" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#F8DD8C" font-family="serif">福</text>
    <rect x="13" y="45" width="14" height="4" rx="1.2" fill="#D9A93E" stroke="#A8741A" stroke-width=".6"/>
    <line x1="20" y1="49" x2="20" y2="55" stroke="#C8922A" stroke-width="1.2"/>
    <circle cx="20" cy="56.5" r="2.1" fill="#E8C36A"/>
    <path d="M17.5 59 h5 l1.2 14 h-7.4 z" fill="#D9A93E"/>
  </g>
  <!-- 右：金元寶與梅花、祥雲 -->
  <g transform="translate(380 70)">
    <path d="M4 17 C4 8 14 6 18 12 C22 4 34 4 38 12 C42 6 52 8 52 17 C52 26 42 30 28 30 C14 30 4 26 4 17 Z" fill="#E0B04A" stroke="#A8741A" stroke-width="1.3"/>
    <ellipse cx="28" cy="13" rx="11" ry="6.5" fill="#F3CF74" stroke="#A8741A" stroke-width="1.1"/>
    <path d="M9 20 q19 7 38 0" fill="none" stroke="#F8E3A1" stroke-width="1.4"/>
  </g>
  <g transform="translate(452 62) scale(.8)" fill="#D6336C" stroke="#A61E4D" stroke-width=".6"><circle cx="0" cy="-7" r="5.2"/><circle cx="6.6" cy="-2" r="5.2"/><circle cx="4" cy="6" r="5.2"/><circle cx="-4" cy="6" r="5.2"/><circle cx="-6.6" cy="-2" r="5.2"/><circle cx="0" cy="0" r="2.6" fill="#F6D98A" stroke="none"/></g>
  <g transform="translate(440 92)" fill="#FBE3B0" stroke="#C8922A" stroke-width="1.3" stroke-linejoin="round"><path d="M6 22 C2 22 1 17 5 15 C4 10 10 7 14 10 C16 4 25 3 28 8 C33 5 39 8 38 13 C44 13 46 19 41 22 Z"/></g>
  <line x1="20" y1="114" x2="500" y2="114" stroke="#E8C36A" stroke-width="1" opacity=".7"/>
</svg>
</div>`;

// 輕量飄落梅花＋金色光點：canvas、不攔截點擊、分頁隱藏時暫停、尊重「減少動態效果」、手機數量較少
const CNY_JS = `
    <canvas id="cnyPetals" aria-hidden="true"></canvas>
    <script>
    (function () {
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            var c = document.getElementById('cnyPetals'); if (!c || !c.getContext) return;
            var ctx = c.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), items = [], running = true, raf = 0;
            function size() { W = window.innerWidth; H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
            function make(top) {
                var gold = Math.random() < 0.28;
                return { gold: gold, x: Math.random() * W, y: top ? -12 : Math.random() * H, r: gold ? 1.2 + Math.random() * 1.6 : 3 + Math.random() * 3.2,
                    s: 0.35 + Math.random() * 0.7, d: Math.random() * Math.PI * 2, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.03,
                    o: gold ? 0.45 + Math.random() * 0.4 : 0.45 + Math.random() * 0.35, hue: Math.random() < 0.5 ? '#E86A96' : '#D6336C' };
            }
            size();
            var n = W < 640 ? 12 : 30;
            for (var i = 0; i < n; i++) items.push(make(false));
            window.addEventListener('resize', size);
            document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } });
            function petal(p) {
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.o;
                ctx.fillStyle = p.hue; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.62, p.r, 0, 0, 6.2832); ctx.fill();
                ctx.fillStyle = 'rgba(255,220,230,0.55)'; ctx.beginPath(); ctx.ellipse(0, -p.r * 0.35, p.r * 0.22, p.r * 0.35, 0, 0, 6.2832); ctx.fill();
                ctx.restore();
            }
            function glint(p) {
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.o * (0.6 + 0.4 * Math.sin(p.d * 3));
                ctx.fillStyle = '#D9A93E'; ctx.beginPath();
                var r = p.r * 1.8, k = r * 0.28;
                ctx.moveTo(0, -r); ctx.lineTo(k, -k); ctx.lineTo(r, 0); ctx.lineTo(k, k); ctx.lineTo(0, r); ctx.lineTo(-k, k); ctx.lineTo(-r, 0); ctx.lineTo(-k, -k); ctx.closePath(); ctx.fill();
                ctx.restore();
            }
            function tick() {
                if (!running) return;
                ctx.clearRect(0, 0, W, H);
                for (var i = 0; i < items.length; i++) {
                    var p = items[i];
                    p.y += p.s; p.d += 0.012; p.rot += p.vr; p.x += Math.sin(p.d) * (p.gold ? 0.25 : 0.6);
                    if (p.y > H + 12) items[i] = p = make(true);
                    if (p.gold) glint(p); else petal(p);
                }
                raf = requestAnimationFrame(tick);
            }
            raf = requestAnimationFrame(tick);
        } catch (e) { /* 裝飾效果，失敗不影響頁面 */ }
    })();
    <\/script>`;

const CNY_DRAGON_SVG = `<svg viewBox="24 20 276 80" aria-hidden="true" focusable="false"><!-- body -->
  <path d="M262 62 C240 30 210 30 190 58 C172 84 140 86 122 60 C106 36 76 36 58 60" fill="none" stroke="#B7791F" stroke-width="22" stroke-linecap="round"/>
  <path d="M262 62 C240 30 210 30 190 58 C172 84 140 86 122 60 C106 36 76 36 58 60" fill="none" stroke="#F2B632" stroke-width="18" stroke-linecap="round"/>
  <path d="M262 66 C240 36 212 36 192 62 C174 86 142 88 124 64 C108 42 78 42 60 64" fill="none" stroke="#D7262E" stroke-width="6" stroke-linecap="round" opacity=".85"/>
  <!-- dorsal fins -->
  <g fill="#D7262E" stroke="#9B1419" stroke-width=".8">
    <path d="M236 40 l6 -12 l5 11z"/><path d="M214 36 l4 -13 l6 12z"/><path d="M150 76 l-2 13 l-7 -11z"/><path d="M128 66 l-6 12 l-5 -13z"/><path d="M84 42 l3 -12 l6 11z"/>
  </g>
  <!-- tail -->
  <path d="M60 60 C44 70 34 60 30 48 C40 52 46 50 50 44 C46 58 56 62 64 56Z" fill="#D7262E" stroke="#9B1419" stroke-width="1"/>
  <!-- head -->
  <g transform="translate(262 58)">
    <path d="M-4 -16 C-8 -30 -2 -34 4 -26" stroke="#F6D98A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M8 -18 C8 -32 16 -34 18 -24" stroke="#F6D98A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M-14 -6 C-6 -20 18 -20 26 -6 C32 4 30 16 20 20 L-6 18 C-16 14 -18 2 -14 -6Z" fill="#E23A3A" stroke="#9B1419" stroke-width="1.2"/>
    <path d="M14 4 C26 2 36 6 36 12 C30 14 26 18 18 18 C12 18 10 10 14 4Z" fill="#F2B632" stroke="#B7791F" stroke-width="1"/>
    <circle cx="31" cy="9" r="1.3" fill="#7F1D1D"/>
    <path d="M16 16 Q24 24 34 18" stroke="#7F1D1D" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M22 19 q2 8 6 10" stroke="#D7262E" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="-2" r="6" fill="#fff" stroke="#7A4A12" stroke-width="1"/>
    <circle cx="9.5" cy="-1.5" r="3.2" fill="#1F1B16"/><circle cx="10.6" cy="-2.8" r="1.1" fill="#fff"/>
    <path d="M0 -9 Q8 -14 15 -9" stroke="#2E7D4F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M-12 0 C-22 -4 -26 4 -20 8" stroke="#F6D98A" stroke-width="2" fill="none"/>
    <path d="M-10 12 C-20 16 -22 8 -16 6" stroke="#F6D98A" stroke-width="2" fill="none"/>
  </g>
  <!-- pearl -->
  <circle cx="296" cy="40" r="0" fill="#fff"/></svg>`;
const CNY_HEADER_PARADE = `<span class="cny-parade" aria-hidden="true"><span class="cny-parade-cracker">` + CNY_CRACKERS_SVG + `</span><span class="cny-parade-lion">` + CNY_LION_SVG + `</span><span class="cny-parade-dragon">` + CNY_DRAGON_SVG + `</span></span>`;

const CNY_WM_LANTERN = `<div class="cny-watermark" aria-hidden="true">` + cnyLanternSvg('cnyWM1') + `</div>`;
const CNY_WM_INGOT = `<div class="cny-watermark" aria-hidden="true" style="width:64px;height:42px">` + CNY_INGOT + `</div>`;

function buildHTML(updateDate) {
    console.log('📄 [Step 3/4] 編譯產生 index.html 與 宜蘭建案檢索系統.html...');
    const jsonData = fs.readFileSync(jsonPath, 'utf-8');
    const buildersData = fs.readFileSync(buildersDbPath, 'utf-8');
    const allProjParsed = JSON.parse(jsonData);

    function parseRocDate(str) {
        if (!str) return null;
        const parts = str.split('/');
        if (parts.length !== 3) return null;
        const y = parseInt(parts[0], 10) + 1911;
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        return new Date(y, m, d);
    }

    function diffMonths(d1, d2) {
        if (!d1 || !d2) return null;
        return (d2 - d1) / (1000 * 60 * 60 * 24 * 30.4375);
    }

    const researchProjects = [];
    const withBothList = [];

    allProjParsed.forEach(p => {
        const hasLand = p.landStats && p.landStats.hasLandData && p.landStats.txCount > 0;
        const hasSales = p.salesStats && p.salesStats.hasSalesData && p.salesStats.soldUnits > 0;

        if (hasLand) {
            const avgLandPrice = p.landStats.avgLandPricePerPing;
            const avgSalesPrice = hasSales ? p.salesStats.avgPricePerPing : null;

            if (avgLandPrice > 0) {
                const salesTx = (p.salesStats && p.salesStats.transactions) || [];
                const landTx = (p.landStats && p.landStats.transactions) || [];
                const salesDates = salesTx.map(t => parseRocDate(t.dateRoc)).filter(Boolean).sort((a,b) => a - b);
                const landDates = landTx.map(t => parseRocDate(t.dateRoc)).filter(Boolean).sort((a,b) => a - b);

                const firstSaleDateObj = salesDates.length > 0 ? salesDates[0] : null;
                const latestLandDateObj = landDates.length > 0 ? landDates[landDates.length - 1] : parseRocDate(p.landStats.latestLandDate);

                const leadMonthsVal = (latestLandDateObj && firstSaleDateObj) ? diffMonths(latestLandDateObj, firstSaleDateObj) : null;
                const leadMonths = leadMonthsVal !== null ? Math.round(leadMonthsVal * 10) / 10 : null;

                const predPrice = parseFloat((0.595 * avgLandPrice + 18.42).toFixed(1));
                let diff = null;
                let diffPct = null;
                if (hasSales && avgSalesPrice > 0) {
                    diff = parseFloat((avgSalesPrice - predPrice).toFixed(1));
                    diffPct = parseFloat(((diff / predPrice) * 100).toFixed(1));
                }

                const item = {
                    id: p.id,
                    caseName: p.caseName,
                    town: p.town,
                    builder: p.builder,
                    household: p.household,
                    status: hasSales ? 'sold' : 'reserve',
                    avgLandPrice,
                    avgSalesPrice,
                    predPrice,
                    diff,
                    diffPct,
                    priceRatio: (hasSales && avgSalesPrice > 0) ? parseFloat((avgSalesPrice / avgLandPrice).toFixed(2)) : null,
                    soldUnits: hasSales ? p.salesStats.soldUnits : 0,
                    salesRate: hasSales ? p.salesStats.salesRate : 0,
                    isSoldOut: hasSales ? p.salesStats.isSoldOut : false,
                    latestLandDate: p.landStats.latestLandDate || '',
                    firstSaleDate: salesTx.length > 0 ? salesTx[salesTx.length-1].dateRoc : '',
                    latestSaleDate: salesTx.length > 0 ? salesTx[0].dateRoc : '',
                    leadMonths: leadMonths,
                    firstSaleYearRoc: firstSaleDateObj ? (firstSaleDateObj.getFullYear() - 1911) : null
                };

                researchProjects.push(item);
                if (hasSales && avgSalesPrice > 0) {
                    withBothList.push(item);
                }
            }
        }
    });

    // Township Matrix Summary
    const byTown = {};
    withBothList.forEach(p => {
        if (!byTown[p.town]) byTown[p.town] = [];
        byTown[p.town].push(p);
    });

    const townNotesMap = {
        '冬山鄉': '推案量全縣第一，剛性自住買盤穩固，去化健康',
        '五結鄉': '緊鄰羅東第一環，二結重劃區推案活絡，房地比 2.67 倍',
        '員山鄉': '宜蘭市外溢主要受惠區，透天別墅主力，價格親民',
        '宜蘭市': '政經核心，建案均價全縣最高，大樓與別墅並存',
        '壯圍鄉': '低地價轉化成屋，房地單價倍數放大全縣最高 (3.14x)',
        '礁溪鄉': '溫泉宅高單價 (最高40+萬) 與外圍透天二元市場',
        '三星鄉': '休閒別墅與自住退休族青睞，房地比 2.84 倍',
        '蘇澳鎮': '基地取得單價全縣最親民 (7.3萬)，總價門檻親民',
        '頭城鎮': '烏石港重劃區開發時程全縣最快 (16.0個月)，度假景觀宅',
        '羅東鎮': '土地寸土寸金，地價佔比極高，房地倍數全縣最低 (1.35x)'
    };

    const townshipMatrix = Object.keys(byTown).map(town => {
        const list = byTown[town];
        const avgLand = list.reduce((a,b) => a + b.avgLandPrice, 0) / list.length;
        const avgSales = list.reduce((a,b) => a + b.avgSalesPrice, 0) / list.length;
        const avgRatio = list.reduce((a,b) => a + b.priceRatio, 0) / list.length;
        const validDeltas = list.map(p => p.leadMonths).filter(v => v !== null && v >= 0 && v <= 120);
        const avgMonths = validDeltas.length > 0 ? (validDeltas.reduce((a,b) => a + b, 0) / validDeltas.length) : 0;
        return {
            town,
            count: list.length,
            avgLand: Math.round(avgLand * 10) / 10,
            avgSales: Math.round(avgSales * 10) / 10,
            avgRatio: Math.round(avgRatio * 100) / 100,
            avgMonths: Math.round(avgMonths * 10) / 10,
            notes: townNotesMap[town] || '自住與投資型產品兼具'
        };
    }).sort((a,b) => b.count - a.count);

    // Yearly Price Trend Summary
    const bySaleYear = {};
    withBothList.forEach(p => {
        if (!p.firstSaleYearRoc) return;
        if (!bySaleYear[p.firstSaleYearRoc]) bySaleYear[p.firstSaleYearRoc] = [];
        bySaleYear[p.firstSaleYearRoc].push(p);
    });

    const yearlyTrend = Object.keys(bySaleYear).sort((a,b) => a - b).map(y => {
        const arr = bySaleYear[y];
        const avgLand = arr.reduce((a,b) => a + b.avgLandPrice, 0) / arr.length;
        const avgSales = arr.reduce((a,b) => a + b.avgSalesPrice, 0) / arr.length;
        const validM = arr.map(p => p.leadMonths).filter(m => m !== null && m >= 0 && m <= 120);
        const avgM = validM.length > 0 ? (validM.reduce((a,b) => a + b, 0) / validM.length) : 0;
        return {
            yearRoc: String(y),
            yearAd: parseInt(y, 10) + 1911,
            count: arr.length,
            avgLand: Math.round(avgLand * 10) / 10,
            avgSales: Math.round(avgSales * 10) / 10,
            avgMonths: Math.round(avgM * 10) / 10
        };
    });

    // 「更新：日期」用內政部該期公布日（每月 1、11、21 日），不用程式執行當日，避免排程跨日補跑改到日期。
    let updateDateStr = (typeof updateDate === 'string' && /^\d{4}\/\d{2}\/\d{2}$/.test(updateDate)) ? updateDate : '';
    if (!updateDateStr) {
        try {
            const log = JSON.parse(fs.readFileSync(path.join(rootDir, 'changelog.json'), 'utf-8'));
            if (log.entries && log.entries[0] && log.entries[0].release) updateDateStr = log.entries[0].release;
        } catch (e) {}
    }
    if (!updateDateStr) {
        const now = new Date();
        const taipeiFormatter = new Intl.DateTimeFormat('zh-TW', {
            timeZone: 'Asia/Taipei',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        updateDateStr = taipeiFormatter.format(now).replace(/-/g, '/');
    }
    console.log(`📅 頁面更新日期：${updateDateStr}`);

    // 排行榜統計期間（熱銷榜、解約榜共用）：以本站更新日回推 6 個月，產生頁面時就寫死進頁面，不依賴瀏覽當天
    const rankBaseParts = updateDateStr.split('/').map(n => parseInt(n, 10));
    const rankCutoff = new Date(rankBaseParts[0], rankBaseParts[1] - 1 - 6, rankBaseParts[2]);
    const toRoc = (y, m, d) => (y - 1911) + '/' + String(m).padStart(2, '0') + '/' + String(d).padStart(2, '0');
    const rankBaseRoc = toRoc(rankBaseParts[0], rankBaseParts[1], rankBaseParts[2]);
    const rankCutoffRoc = toRoc(rankCutoff.getFullYear(), rankCutoff.getMonth() + 1, rankCutoff.getDate());




const htmlTemplate = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>宜蘭縣預售屋建案備查與實價登錄銷售檢索系統</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/xlsx/dist/xlsx.full.min.js"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@500;700;900&family=Noto+Sans+TC:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --wabi-bg: #F6F3ED;
            --wabi-surface: #FFFFFF;
            --wabi-card-bg: #FFFFFF;
            --wabi-border: #DCD4C5;
            --wabi-border-subtle: #EBE5DA;
            --wabi-ink: #1C1B18;
            --wabi-ink-secondary: #423E37;
            --wabi-ink-muted: #6E675B;
            --wabi-clay: #7A5338;
            --wabi-clay-bg: #F7EFE8;
            --wabi-moss: #4A5D44;
            --wabi-moss-bg: #EEF4EC;
        }

        html {
            font-size: 16px;
        }
        @media (max-width: 640px) {
            html { font-size: 14.5px; }
        }
        @media (min-width: 1536px) {
            html { font-size: 16.5px; }
        }

        body {
            font-family: 'Noto Sans TC', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: var(--wabi-bg);
            color: var(--wabi-ink);
            line-height: 1.6;
            -webkit-font-smoothing: antialiased;
            overflow-x: hidden;
        }

        .font-serif-tc {
            font-family: 'Noto Serif TC', 'Noto Sans TC', serif;
        }

        /* Fluid Container with Safe Edge Margin */
        .fluid-container {
            width: 100%;
            max-width: 1400px;
            margin-left: auto;
            margin-right: auto;
            padding-left: clamp(0.75rem, 2.5vw, 2rem);
            padding-right: clamp(0.75rem, 2.5vw, 2rem);
        }

        /* Fluid Card Grids */
        .fluid-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(clamp(280px, 28vw, 380px), 1fr));
            gap: clamp(1rem, 1.6vw, 1.5rem);
        }

        .builders-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(clamp(300px, 30vw, 420px), 1fr));
            gap: clamp(1rem, 1.6vw, 1.5rem);
        }

        /* Wabi Sabi Card */
        .wabi-card {
            background-color: #FFFFFF;
            border: 1px solid #DCD4C5;
            border-radius: clamp(1rem, 1.4vw, 1.3rem);
            padding: clamp(1.15rem, 1.8vw, 1.5rem);
            box-shadow: 0 3px 12px rgba(45, 40, 30, 0.03);
            transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .wabi-card:hover {
            transform: translateY(-3px);
            border-color: #BAAF9C;
            box-shadow: 0 12px 28px rgba(45, 40, 30, 0.075);
        }

        /* Badges */
        .badge {
            display: inline-flex;
            align-items: center;
            padding: 0.28rem clamp(0.55rem, 0.8vw, 0.8rem);
            border-radius: 9999px;
            font-size: clamp(0.76rem, 0.15vw + 0.75rem, 0.86rem);
            font-weight: 600;
            letter-spacing: 0.02em;
            line-height: 1.25;
        }

        /* Township Pills */
        .town-btn {
            background-color: #FFFFFF;
            color: #423E37;
            border: 1px solid #DCD4C5;
            padding: 0.38rem clamp(0.65rem, 0.9vw, 0.9rem);
            border-radius: 9999px;
            font-size: clamp(0.8rem, 0.15vw + 0.78rem, 0.88rem);
            font-weight: 600;
            transition: all 0.18s ease;
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            white-space: nowrap;
        }
        .town-btn:hover {
            background-color: #EAE4D8;
            color: #1C1B18;
            border-color: #BAAF9C;
        }
        .town-btn.active {
            background-color: #1C1B18;
            color: #FFFFFF;
            border-color: #1C1B18;
            box-shadow: 0 3px 10px rgba(28, 27, 24, 0.16);
        }

        /* Sorter Toggle Button */
        .sort-toggle-btn {
            background-color: #FFFFFF;
            color: #38342D;
            border: 1px solid #DCD4C5;
            padding: 0.38rem clamp(0.6rem, 0.8vw, 0.85rem);
            border-radius: 0.75rem;
            font-size: clamp(0.78rem, 0.15vw + 0.76rem, 0.86rem);
            font-weight: 600;
            transition: all 0.18s ease;
            user-select: none;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            white-space: nowrap;
        }
        .sort-toggle-btn:hover {
            background-color: #EAE4D8;
            color: #1C1B18;
            border-color: #BAAF9C;
        }
        .sort-toggle-btn.active {
            background-color: #1C1B18;
            color: #FFFFFF;
            border-color: #1C1B18;
            box-shadow: 0 3px 10px rgba(28, 27, 24, 0.14);
        }
        .sort-toggle-btn.active .sort-arrow {
            color: #E5C392;
        }
        .sort-toggle-btn.active .sort-icon {
            color: #E5C392;
        }

        .sortable-th {
            cursor: pointer;
            user-select: none;
            transition: all 0.15s ease;
        }
        .sortable-th:hover {
            background-color: #E6DFD2;
            color: #1C1B18;
        }
        .sortable-th.active-sort {
            background-color: #DDD4C4;
            color: #1C1B18;
            font-weight: 700;
        }

        /* Progress Bar Animation */
        .progress-bar-fill {
            transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Custom Scrollbar */
        ::-webkit-scrollbar {
            width: 6px;
            height: 6px;
        }
        ::-webkit-scrollbar-track {
            background: #EAE4D8;
        }
        ::-webkit-scrollbar-thumb {
            background: #C4B9A7;
            border-radius: 3px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #A09480;
        }
        @media print {
            .no-print { display: none !important; }
            .print-only { display: block !important; }
            body { background: white; }
        }
        /* NLSC 地籍圖精準直連定位按鈕與標籤（嚴格遵循 iOS Safari 防雙擊規範） */
        .nlsc-lot-link {
            display: inline-flex;
            align-items: center;
            gap: 0.3rem;
            padding: 0.32rem 0.62rem;
            border-radius: 0.6rem;
            font-size: 0.75rem;
            line-height: 1.25;
            font-weight: 600;
            color: #1F4B38;
            background: #EFF6F1;
            border: 1px solid #C6DEC9;
            text-decoration: none;
            transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
            -webkit-tap-highlight-color: transparent;
        }
        .nlsc-lot-link.nlsc-lot-mapped {
            color: #5B3E1B;
            background: #FBF4E7;
            border-color: #E4CFA8;
        }
        .nlsc-remap-tag {
            font-size: 0.625rem;
            font-weight: 700;
            padding: 0.05rem 0.3rem;
            border-radius: 0.35rem;
            background: #EAD4A8;
            color: #5B3E1B;
        }
        .nlsc-lot-unresolved {
            display: inline-flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 0.35rem;
            padding: 0.32rem 0.62rem;
            border-radius: 0.6rem;
            font-size: 0.75rem;
            line-height: 1.25;
            font-weight: 500;
            color: #6E675B;
            background: #F4F1EB;
            border: 1px dashed #CBC2B2;
        }
        .nlsc-fallback-link {
            font-size: 0.7rem;
            font-weight: 700;
            color: #7A5338;
            text-decoration: underline;
            text-underline-offset: 2px;
        }
        .nlsc-pin-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.2rem;
            padding: 0.15rem 0.48rem;
            border-radius: 0.45rem;
            font-size: 0.7rem;
            font-weight: 700;
            color: #1F4B38;
            background: #EFF6F1;
            border: 1px solid #C6DEC9;
            text-decoration: none;
            white-space: nowrap;
            -webkit-tap-highlight-color: transparent;
        }
        .nlsc-pin-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.45rem;
            height: 1.45rem;
            border-radius: 0.4rem;
            font-size: 0.75rem;
            background: #EFF6F1;
            border: 1px solid #C6DEC9;
            text-decoration: none;
            -webkit-tap-highlight-color: transparent;
        }
        @media (hover: hover) and (pointer: fine) {
            .nlsc-lot-link:hover { background: #1F4B38; color: #FFFFFF; border-color: #1F4B38; }
            .nlsc-lot-link.nlsc-lot-mapped:hover { background: #7A5338; color: #FFFFFF; border-color: #7A5338; }
            .nlsc-lot-link.nlsc-lot-mapped:hover .nlsc-remap-tag { background: rgba(255,255,255,0.22); color: #FFFFFF; }
            .nlsc-fallback-link:hover { color: #4A2F1C; }
            .nlsc-pin-btn:hover { background: #1F4B38; color: #FFFFFF; border-color: #1F4B38; }
            .nlsc-pin-icon:hover { background: #1F4B38; border-color: #1F4B38; }
        }
    </style>
    ${CHRISTMAS_THEME ? XMAS_CSS + XMAS_CSS2 : ''}
    ${CNY_THEME ? CNY_CSS : ''}
    <style id="layoutPolishCss">
        /* 版面與字級比例優化：分頁鈕、數據卡、排行榜說明避免不美觀的換行 */
        #tabSearchBtn, #tabBuildersBtn, #tabStatsBtn, #tabUpdateBtn { white-space: nowrap; }
        .kpi-unit { font-size: 0.58em; font-weight: 700; margin-left: 0.18em; letter-spacing: 0; }
        #kpiOverallSalesRate { white-space: nowrap; }
        #kpiMetricsSection h3 { white-space: nowrap; }
        @media (max-width: 639px) {
            #tabSearchBtn, #tabBuildersBtn, #tabStatsBtn, #tabUpdateBtn { padding-left: 0.25rem; padding-right: 0.25rem; gap: 0.25rem; font-size: 0.8125rem; min-height: 2.25rem; }
            #tabTopPill { display: none; }
            #kpiMetricsSection { align-items: stretch; }
            #kpiMetricsSection > div { padding: 0.75rem 0.8rem 0.8rem; align-items: flex-start; }
            #kpiMetricsSection > div > .kpi-icon { display: none; }
            #kpiMetricsSection > div > div:not(.kpi-icon):not(.cny-watermark):not(.cny-accent) { min-width: 0; width: 100%; }
            #kpiMetricsSection h3 { font-size: 1.4rem; line-height: 1.25; margin-top: 0.15rem; }
            #kpiMetricsSection p, #kpiMetricsSection .kpi-sold-label { letter-spacing: 0; }
            .kpi-sold-label { flex-wrap: wrap; row-gap: 0.2rem; }
            .kpi-sold-label > #kpiLabelSoldUnits { flex-basis: 100%; white-space: nowrap; }
            #kpiOverallSalesRate { margin-left: 0 !important; }
            #kpiTotalHouseholdsSub, #kpiCancelSub { font-size: 0.7rem; line-height: 1.4; }
            .kpi-paren { display: block; }
        }
        @media (max-width: 359px) {
            #tabSearchBtn svg, #tabBuildersBtn svg, #tabStatsBtn svg, #tabUpdateBtn svg { display: none; }
        }
    </style>
    ${responsiveCss}
</head>
<body class="antialiased min-h-screen flex flex-col selection:bg-[#DCD3C3] selection:text-[#1C1B18]${CHRISTMAS_THEME ? ' xmas' : ''}${CNY_THEME ? ' cny' : ''}">

    <!-- Top Navigation / Header -->
    <header class="bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#DCD4C5] sticky top-0 z-30 shadow-xs">
        ${CHRISTMAS_THEME ? XMAS_SVG_DEFS + XMAS_ORNAMENTS : ''}
        ${CNY_THEME ? CNY_HEADER_LANTERNS : ''}
        <div class="fluid-container">
            <!-- Mobile: 2 rows (Row 1: Title/Badge/Export, Row 2: 4 Tabs) | Desktop: 1 row -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 sm:py-2.5 gap-2 sm:gap-4 sm:min-h-[4.5rem]">
                
                <!-- Row 1 on mobile / Left on desktop -->
                <div class="flex items-center justify-between min-w-0 flex-1">
                    <div class="min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                            <h1 class="text-base sm:text-2xl md:text-3xl font-serif-tc font-black tracking-tight sm:tracking-wide text-[#1C1B18] leading-tight truncate${CHRISTMAS_THEME ? ' pl-2 sm:pl-3 pt-1' : ''}">
                                ${CHRISTMAS_THEME ? '<span class="xmas-title-wrap">' + XMAS_HAT_SVG + '宜蘭縣建案備查與實價登錄檢索</span>' : CNY_THEME ? '<span class="cny-title-wrap">' + CNY_PLUM_SVG + '宜蘭縣建案備查與實價登錄檢索</span>' : '宜蘭縣建案備查與實價登錄檢索'}
                            </h1>
                            ${CHRISTMAS_THEME ? '<span class="xmas-greet hidden sm:inline-flex" title="祝您聖誕快樂、新年如意">🎄 聖誕快樂</span><span class="xg-header-tree" aria-hidden="true">' + XMAS_TREE_SVG + '</span>' : ''}${CNY_THEME ? CNY_HEADER_PARADE : ''}
                            <button type="button" onclick="openChangelog()" title="查看每期更新日誌" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] sm:text-xs font-mono font-semibold bg-[#EEF4EC] text-[#2C4A24] border border-[#C5D9C0] hover:bg-[#DDEBD8] shrink-0">
                                <span class="w-1.5 h-1.5 rounded-full bg-[#4A5D44] animate-pulse"></span>
                                更新：${updateDateStr}
                                <span class="font-sans underline underline-offset-2 ml-0.5">更新日誌</span>
                            </button>
                        </div>
                        <p class="text-xs sm:text-sm text-[#6E675B] hidden md:block font-normal truncate mt-0.5">
                            整合預售屋申報備查、實價登錄銷售率、成交單價區間、基地購地成本與建商負責人資料庫
                        </p>
                    </div>

                    <!-- Mobile Visitor Counter -->
                    <div class="visit-counter sm:hidden ml-2 shrink-0 flex flex-col items-end leading-tight text-[10px] text-[#6E675B] font-sans" title="本站瀏覽次數（每次開啟頁面計一次）">
                        <span>今日 <b class="vc-today font-mono text-[#38342D]">-</b></span>
                        <span>累計 <b class="vc-total font-mono text-[#38342D]">-</b></span>
                    </div>

                    <!-- Mobile Export Excel Button -->
                    <button onclick="exportCurrentViewToExcel()" title="匯出 Excel" class="sm:hidden ml-2 p-1.5 text-xs font-semibold rounded-lg bg-[#FFFFFF] text-[#3E523A] border border-[#C5D4C2] hover:bg-[#EEF4EC] shrink-0 shadow-xs flex items-center justify-center">
                        <svg class="w-4 h-4 text-[#4A5D44]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
                    </button>
                </div>

                <!-- Row 2 on mobile (4 columns grid) / Right on desktop (Flex row) -->
                <div class="grid grid-cols-4 sm:flex sm:items-center gap-1 sm:gap-2 shrink-0 w-full sm:w-auto">
                    <!-- 1. 建案檢索 Tab -->
                    <button id="tabSearchBtn" onclick="switchView('search')" class="px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#1C1B18] text-[#FAF8F5] flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E5C392]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        <span class="hidden sm:inline">建案檢索</span>
                        <span class="sm:hidden">檢索</span>
                    </button>
                    
                    <!-- 2. 建商名冊 Tab -->
                    <button id="tabBuildersBtn" onclick="switchView('builders')" class="px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-[#38342D] hover:bg-[#EAE4D8] border border-[#DCD4C5] bg-[#FFFFFF] flex items-center justify-center gap-1 sm:gap-1.5 transition">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#7A5338]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                        <span class="hidden sm:inline">建商名冊</span>
                        <span class="sm:hidden">建商</span>
                    </button>

                    <!-- 3. 行情統計 Tab -->
                    <button id="tabStatsBtn" onclick="switchView('stats')" class="px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-[#38342D] hover:bg-[#EAE4D8] border border-[#DCD4C5] bg-[#FFFFFF] flex items-center justify-center gap-1 sm:gap-1.5 transition">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4A5D44]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>
                        <span class="hidden sm:inline">行情統計</span>
                        <span class="sm:hidden">統計</span>
                    </button>

                    <!-- 4. 排行榜 Tab -->
                    <button id="tabUpdateBtn" onclick="switchView('update')" class="px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-[#38342D] hover:bg-[#EAE4D8] border border-[#DCD4C5] bg-[#FFFFFF] flex items-center justify-center gap-1 sm:gap-1.5 transition">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C98A2C]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.496m5.007 0a2.25 2.25 0 002.25-2.25V5.25A2.25 2.25 0 0014.503 3H9.496a2.25 2.25 0 00-2.25 2.25v7.875a2.25 2.25 0 002.25 2.25z"/></svg>
                        <span>排行榜</span>
                        <span id="tabTopPill" class="px-1 py-0.2 rounded-full text-[9px] font-mono font-bold bg-[#FEF3C7] text-[#92400E] ml-0.5 border border-[#FDE68A]">TOP</span>
                    </button>

                    <!-- Desktop Export Excel Button -->
                    <button onclick="exportCurrentViewToExcel()" title="匯出 Excel" class="hidden sm:flex px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#FFFFFF] text-[#3E523A] border border-[#C5D4C2] hover:bg-[#EEF4EC] items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4A5D44]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
                        <span>匯出</span>
                    </button>

                    <!-- Desktop Visitor Counter -->
                    <div class="visit-counter hidden sm:flex sm:flex-col sm:items-end ml-1 pl-2.5 border-l border-[#DCD4C5] leading-snug text-[11px] text-[#6E675B] font-sans whitespace-nowrap" title="本站瀏覽次數（每次開啟頁面計一次）">
                        <span>今日瀏覽 <b class="vc-today font-mono text-[#38342D]">-</b></span>
                        <span>累計瀏覽 <b class="vc-total font-mono text-[#38342D]">-</b></span>
                    </div>
                </div>
            </div>
        </div>
    </header>

    <!-- Main Content Container -->
    <main class="fluid-container py-6 flex-1 w-full">

        <!-- KPI Metrics Banner (簡潔流體卡片 - 隨篩選條件動態連動) -->
        ${CHRISTMAS_THEME ? XMAS_SKY : ''}
        <section id="kpiMetricsSection" class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4.5 mb-6">
            
            <!-- 1. 建案備查總數 -->
            <div class="kpi-sparse bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs flex items-center justify-between transition-all duration-200">
                ${CNY_THEME ? CNY_ACCENTS[0] : ''}
                ${CNY_THEME ? CNY_WM_LANTERN : ''}
                ${CHRISTMAS_THEME ? XMAS_PEEK_DEER : ''}
                <div>
                    <p id="kpiLabelTotalCases" class="text-xs font-semibold text-[#6E675B] uppercase tracking-wider truncate max-w-[140px] sm:max-w-none">建案備查總數</p>
                    <h3 id="kpiTotalCases" class="text-2xl sm:text-3xl font-serif-tc font-bold text-[#1C1B18] mt-0.5">--</h3>
                    <p id="kpiTownsSub" class="kpi-subline">涵蓋 -- 個鄉鎮市</p>
                </div>
                <div class="kpi-icon w-10 h-10 rounded-xl bg-[#F7EFE8] text-[#7A5338] flex items-center justify-center border border-[#DECDBE] shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-9h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.75a1.5 1.5 0 011.5-1.5h1.5a1.5 1.5 0 011.5 1.5V21"/></svg>
                </div>
            </div>

            <!-- 2. 實登已售總戶數 -->
            <div class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs flex items-center justify-between transition-all duration-200">
                ${CNY_THEME ? CNY_ACCENTS[1] : ''}
                <div>
                    <p class="kpi-sold-label text-xs font-semibold text-[#6E675B] uppercase tracking-wider flex items-center gap-1">
                        <span id="kpiLabelSoldUnits">實登已售總戶數</span>
                        <span id="kpiOverallSalesRate" class="text-[11px] font-bold text-[#4A5D44] bg-[#EEF4EC] px-1.5 py-0.2 rounded-md transition-all">--%</span>
                    </p>
                    <h3 id="kpiTotalSoldUnits" class="text-2xl sm:text-3xl font-serif-tc font-bold text-[#4A5D44] mt-0.5">--</h3>
                </div>
                <div class="kpi-icon w-10 h-10 rounded-xl bg-[#EEF4EC] text-[#4A5D44] flex items-center justify-center border border-[#C9DAC5] shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
            </div>

            <!-- 3. 實登平均單價 -->
            <div class="kpi-sparse bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs flex items-center justify-between transition-all duration-200">
                ${CNY_THEME ? CNY_ACCENTS[2] : ''}
                ${CNY_THEME ? CNY_WM_INGOT : ''}
                <div>
                    <p id="kpiLabelAvgPrice" class="text-xs font-semibold text-[#6E675B] uppercase tracking-wider truncate max-w-[140px] sm:max-w-none">實登平均單價</p>
                    <h3 id="kpiAvgUnitPrice" class="text-2xl sm:text-3xl font-serif-tc font-bold text-[#7A5338] mt-0.5">--</h3>
                    <p id="kpiPriceCasesSub" class="kpi-subline">共 -- 案有實登單價</p>
                </div>
                <div class="kpi-icon w-10 h-10 rounded-xl bg-[#F8F3E6] text-[#8C6D2B] flex items-center justify-center border border-[#E5D7B3] shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
            </div>

            <!-- 4. 申報總戶數 -->
            <div class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs flex items-center justify-between transition-all duration-200">
                ${CNY_THEME ? CNY_ACCENTS[3] : ''}
                ${CHRISTMAS_THEME ? XMAS_PEEK_SANTA : ''}
                <div>
                    <p id="kpiLabelTotalHouseholds" class="text-xs font-semibold text-[#6E675B] uppercase tracking-wider truncate max-w-[140px] sm:max-w-none">申報總戶數</p>
                    <h3 id="kpiTotalHouseholds" class="text-2xl sm:text-3xl font-serif-tc font-bold text-[#1C1B18] mt-0.5">--</h3>
                    <p id="kpiTotalHouseholdsSub" class="text-[11px] text-[#4A5D44] font-semibold">已銷售 -- 戶</p>
                    <p id="kpiCancelSub" class="text-[11px] text-[#9B3B2F] font-semibold">解約 -- 戶</p>
                </div>
                <div class="kpi-icon w-10 h-10 rounded-xl bg-[#EEF3F7] text-[#3D5266] flex items-center justify-center border border-[#C5D5E2] shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205l3 1m1.5.5l-1.5-.5M6.75 7.364V3h-3v6M12 3v18"/></svg>
                </div>
            </div>
        </section>

        <!-- VIEW 1: SEARCH & FILTER VIEW (建案檢索) -->
        <div id="searchView">
            <!-- Search & Filter Card (精簡極簡化版面) -->
            <div class="bg-[#FFFFFF] rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs p-4 sm:p-6 mb-6 space-y-4">
                <!-- 1. Main Search Bar (簡潔 Placeholder) -->
                <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none text-[#736B5E]">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </div>
                    <input 
                        type="text" 
                        id="globalKeyword" 
                        placeholder="請搜尋案名、建設公司、負責人、街道..." 
                        class="w-full pl-12 sm:pl-14 pr-24 sm:pr-28 py-3 sm:py-3.5 bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl sm:rounded-2xl text-sm sm:text-base text-[#1C1B18] placeholder-[#7A7366] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#7A5338]/40 focus:border-[#7A5338] transition font-medium"
                        oninput="debounceSearch()"
                    >
                    <button 
                        onclick="clearKeyword()" 
                        id="clearKeywordBtn" 
                        class="hidden absolute inset-y-0 right-20 sm:right-24 px-2 flex items-center text-[#7A7366] hover:text-[#1C1B18]"
                        title="清除輸入"
                    >
                        ✕
                    </button>
                    <button 
                        onclick="performSearch()" 
                        class="absolute inset-y-1.5 sm:inset-y-2 right-1.5 sm:right-2 px-4 sm:px-5 bg-[#1C1B18] hover:bg-[#38342D] text-[#FAF8F5] font-semibold rounded-lg sm:rounded-xl text-xs sm:text-sm transition shadow-xs"
                    >
                        檢索
                    </button>
                </div>

                <!-- 2. Township Quick Filter Pills (乾淨橫向滑動) -->
                <div class="flex items-center gap-2 overflow-x-auto pb-1 -mb-1 scrollbar-none" id="townPillsContainer">
                    <!-- Populated by JavaScript -->
                </div>

                <!-- 3. Core Quick Dropdowns Row (精簡整合) -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#EBE5DA]">
                    
                    <!-- 土地使用分區 -->
                    <div>
                        <select id="filterUnifiedZoning" class="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl p-2.5 text-[#1C1B18] focus:bg-[#FFFFFF] focus:outline-none font-medium" onchange="performSearch()">
                            <option value="">全部土地分區 (不限)</option>
                            <optgroup label="── 非都市土地 (都市計畫外) ──">
                                <option value="nonurban_all">全部非都市土地 (337 案)</option>
                                <option value="特定農業區甲種建築用地">特定農業區 · 甲種建築用地 (257 案)</option>
                                <option value="鄉村區乙種建築用地">鄉村區 · 乙種建築用地 (52 案)</option>
                                <option value="一般農業區甲種建築用地">一般農業區 · 甲種建築用地 (19 案)</option>
                                <option value="工業區丁種建築用地">工業區 · 丁種建築用地 (6 案)</option>
                                <option value="風景區丙種建築用地">風景區 · 丙種建築用地 (3 案)</option>
                            </optgroup>
                            <optgroup label="── 都市土地 (都市計畫內) ──">
                                <option value="urban_all">全部都市計畫內 (240 案)</option>
                                <option value="住宅區">住宅區 (含住一、住二、住四) (187 案)</option>
                                <option value="都市計畫農業區">都市計畫農業區 (38 案)</option>
                                <option value="商業區">商業區 (10 案)</option>
                                <option value="工業/產業專用區">工業區 / 產業專用區 (4 案)</option>
                                <option value="特定專用區">特定專用區 (1 案)</option>
                            </optgroup>
                        </select>
                    </div>

                    <!-- 起造建商 -->
                    <div>
                        <select id="filterBuilder" class="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl p-2.5 text-[#1C1B18] focus:bg-[#FFFFFF] focus:outline-none font-medium" onchange="performSearch()">
                            <option value="">全部建設公司 (不限)</option>
                        </select>
                    </div>

                    <!-- 實價登錄銷售進度 -->
                    <div>
                        <select id="filterSalesRate" class="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl p-2.5 text-[#1C1B18] focus:bg-[#FFFFFF] focus:outline-none font-medium" onchange="performSearch()">
                            <option value="">全部實登銷售進度 (不限)</option>
                            <option value="100">已完銷 100%</option>
                            <option value="90">熱銷 90% 以上 (接近完銷)</option>
                            <option value="60-89">銷售 60% ~ 89% (熱賣中)</option>
                            <option value="1-59">銷售 1% ~ 59% (銷售中)</option>
                            <option value="has_sales">已有實價登錄成交</option>
                            <option value="no_sales">尚無實登交易紀錄</option>
                        </select>
                    </div>
                </div>

                <!-- 4. Advanced Filter Toggle Bar -->
                <div class="flex items-center justify-between text-xs sm:text-sm pt-1">
                    <button 
                        type="button" 
                        onclick="toggleAdvancedFilters()" 
                        class="font-semibold text-[#7A5338] hover:text-[#4A2F1C] flex items-center gap-1.5 py-1 transition"
                    >
                        <svg id="advFilterArrow" class="w-3.5 h-3.5 transform transition-transform" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
                        <span id="advFilterText">更多進階條件 (單價行情 / 用途 / 年份 / 戶數)</span>
                        <span id="activeFilterBadge" class="hidden bg-[#EFEAE1] text-[#5C4530] px-2 py-0.2 rounded-full text-[11px] font-bold border border-[#D5C7B5]">已篩選</span>
                    </button>
                    <button 
                        type="button" 
                        onclick="resetAllFilters()" 
                        class="text-[#6E675B] hover:text-[#992E2E] font-medium flex items-center gap-1 py-1 transition text-xs"
                    >
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                        重設
                    </button>
                </div>

                <!-- Advanced Extra Drawer -->
                <div id="advancedFiltersBox" class="hidden grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EBE5DA]">
                    <div>
                        <label class="block text-xs font-semibold text-[#38342D] mb-1">成交單價行情</label>
                        <select id="filterPriceRange" class="w-full text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-lg p-2 text-[#1C1B18]" onchange="performSearch()">
                            <option value="">全部單價區間</option>
                            <option value="40_up">40 萬/坪 以上</option>
                            <option value="30_40">30 ~ 40 萬/坪</option>
                            <option value="20_30">20 ~ 30 萬/坪</option>
                            <option value="20_down">20 萬/坪 以下</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-[#38342D] mb-1">主要用途</label>
                        <select id="filterMainUse" class="w-full text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-lg p-2 text-[#1C1B18]" onchange="performSearch()">
                            <option value="">全部用途</option>
                            <option value="純住宅用">純住宅用</option>
                            <option value="住商用 (含店面)">住商用 / 含店面</option>
                            <option value="商辦/倉儲">商辦 / 倉儲</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-[#38342D] mb-1">建照核發年份</label>
                        <select id="filterPermitYear" class="w-full text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-lg p-2 text-[#1C1B18]" onchange="performSearch()">
                            <option value="">全部年份</option>
                            <option value="115">民國 115 年</option>
                            <option value="114">民國 114 年</option>
                            <option value="113">民國 113 年</option>
                            <option value="112">民國 112 年</option>
                            <option value="111">民國 111 年</option>
                            <option value="110">民國 110 年</option>
                            <option value="109">民國 109 年</option>
                            <option value="108">民國 108 年</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-[#38342D] mb-1">戶數規模區間</label>
                        <div class="flex items-center space-x-1.5">
                            <input type="number" id="filterMinUnits" placeholder="最小" class="w-1/2 text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-lg p-2 text-[#1C1B18]" oninput="debounceSearch()">
                            <span class="text-[#7A7366] text-xs">~</span>
                            <input type="number" id="filterMaxUnits" placeholder="最大" class="w-1/2 text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-lg p-2 text-[#1C1B18]" oninput="debounceSearch()">
                        </div>
                    </div>
                </div>
            </div>

            <!-- PROMINENT SORTING TOOLBAR (簡潔流體排版) -->
            <div class="bg-[#FFFFFF] rounded-2xl border border-[#DCD4C5] shadow-xs p-3.5 sm:p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <!-- Left: Quick Sort Buttons -->
                <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                    <span id="resultsCountBadge" class="bg-[#1C1B18] text-[#FAF8F5] text-xs font-bold px-3 py-1 rounded-full font-mono shrink-0">共 0 筆</span>
                    
                    <button onclick="toggleSortButton('permitDate')" id="btnSort_permitDate" class="sort-toggle-btn active" title="點擊切換建照日期排序">
                        <span>最新建照</span>
                        <span id="arrowSort_permitDate" class="sort-arrow font-mono">▼</span>
                    </button>

                    <button onclick="toggleSortButton('salesRate')" id="btnSort_salesRate" class="sort-toggle-btn" title="點擊切換銷售率排序">
                        <span>銷售率</span>
                        <span id="arrowSort_salesRate" class="sort-arrow font-mono">▼</span>
                    </button>

                    <button onclick="toggleSortButton('avgPrice')" id="btnSort_avgPrice" class="sort-toggle-btn" title="點擊切換單價排序">
                        <span>實登單價</span>
                        <span id="arrowSort_avgPrice" class="sort-arrow font-mono">▼</span>
                    </button>

                    <button onclick="toggleSortButton('cancel')" id="btnSort_cancel" class="sort-toggle-btn" title="點擊切換解約戶數排序">
                        <span>解約數</span>
                        <span id="arrowSort_cancel" class="sort-arrow font-mono">▼</span>
                    </button>

                    <button onclick="toggleSortButton('caseName')" id="btnSort_caseName" class="sort-toggle-btn" title="點擊切換案名期數排序">
                        <span>建案名稱</span>
                        <span id="arrowSort_caseName" class="sort-arrow font-mono">▲</span>
                    </button>

                    <button onclick="toggleSortButton('household')" id="btnSort_household" class="sort-toggle-btn" title="點擊切換總戶數排序">
                        <span>總戶數</span>
                        <span id="arrowSort_household" class="sort-arrow font-mono">▼</span>
                    </button>
                </div>

                <!-- Right: View Mode Toggle -->
                <div class="inline-flex p-1 bg-[#F0EBE1] rounded-xl text-xs sm:text-sm font-semibold border border-[#D5C7B5] shrink-0 self-end sm:self-auto">
                    <button id="viewCardBtn" onclick="switchResultMode('cards')" class="px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs transition flex items-center gap-1 font-bold">
                        <svg class="w-3.5 h-3.5 text-[#7A5338]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg>
                        圖卡
                    </button>
                    <button id="viewTableBtn" onclick="switchResultMode('table')" class="px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition flex items-center gap-1">
                        <svg class="w-3.5 h-3.5 text-[#7A7366]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"/></svg>
                        表格
                    </button>
                </div>
            </div>

            <!-- CARD VIEW CONTAINER -->
            <div id="cardsContainer" class="fluid-grid">
                <!-- Dynamic Cards -->
            </div>

            <!-- TABLE VIEW CONTAINER (自適應螢幕寬度，完全不溢出) -->
            <div id="tableContainer" class="hidden bg-[#FFFFFF] rounded-2xl border border-[#DCD4C5] shadow-xs overflow-hidden w-full">
                <div class="overflow-x-auto w-full">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D] border-collapse">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 w-16 sm:w-20 sortable-th" onclick="toggleSortButton('town')" id="th_town">
                                    <div class="flex items-center gap-1">
                                        <span>鄉鎮</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_town">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-3 min-w-[8.5rem] sortable-th" onclick="toggleSortButton('caseName')" id="th_caseName">
                                    <div class="flex items-center gap-1">
                                        <span>建案名稱</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_caseName">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-3 min-w-[9.5rem] sortable-th" onclick="toggleSortButton('builder')" id="th_builder">
                                    <div class="flex items-center gap-1">
                                        <span>起造人 / 負責人</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_builder">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-2 text-center min-w-[5.5rem] sortable-th" onclick="toggleSortButton('household')" id="th_household">
                                    <div class="flex items-center justify-center gap-1">
                                        <span>戶數規模</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_household">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-2 text-center min-w-[6.5rem] sortable-th" onclick="toggleSortButton('salesRate')" id="th_salesRate">
                                    <div class="flex items-center justify-center gap-1">
                                        <span>實登銷售率</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_salesRate">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-2 text-center min-w-[6.5rem] sortable-th" onclick="toggleSortButton('avgPrice')" id="th_avgPrice">
                                    <div class="flex items-center justify-center gap-1">
                                        <span>實登均價</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_avgPrice">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-2 text-center min-w-[5.5rem] sortable-th" onclick="toggleSortButton('cancel')" id="th_cancel">
                                    <div class="flex items-center justify-center gap-1">
                                        <span>解約數</span>
                                        <span class="text-[11px] text-[#7A7366] font-mono" id="sortIcon_cancel">↕</span>
                                    </div>
                                </th>
                                <th class="py-3 px-3 min-w-[10rem]">坐落街道 / 基地</th>
                                <th class="py-3 px-3 w-24 sm:w-28 sortable-th" onclick="toggleSortButton('permitDate')" id="th_permitDate">
                                    <div class="flex items-center gap-1">
                                        <span>建照核發日</span>
                                        <span class="text-[11px] text-[#7A5338] font-bold font-mono" id="sortIcon_permitDate">▼</span>
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody id="tableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Dynamic Table Rows -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- No Results Message -->
            <div id="noResultsState" class="hidden text-center py-16 bg-[#FFFFFF] rounded-2xl border border-[#DCD4C5] shadow-xs">
                <h3 class="text-lg font-serif-tc font-bold text-[#1C1B18]">查無符合條件的建案紀錄</h3>
                <p class="text-xs text-[#6E675B] mt-1">請嘗試放寬搜尋條件或點擊重設</p>
                <button onclick="resetAllFilters()" class="mt-4 px-5 py-2 bg-[#1C1B18] text-[#FAF8F5] rounded-xl text-xs font-semibold hover:bg-[#38342D] transition shadow-xs">
                    重設所有條件
                </button>
            </div>

            <!-- Pagination Bar -->
            <div id="paginationBar" class="mt-6 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-[#6E675B] py-2">
                <span id="pageInfoText" class="font-medium">顯示 1 ~ 30 筆</span>
                <div id="paginationControls" class="flex items-center gap-1.5 mt-2.5 sm:mt-0">
                </div>
            </div>
        </div>

        <!-- VIEW 2: BUILDERS DIRECTORY VIEW (全新優化建商名冊資料庫) -->
        <div id="buildersView" class="hidden space-y-5">
            <!-- Search & Controls for Builders -->
            <div class="bg-[#FFFFFF] rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs p-4 sm:p-6 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 class="text-lg sm:text-xl font-serif-tc font-black tracking-wide text-[#1C1B18] flex items-center gap-2">
                            <svg class="w-5 h-5 text-[#7A5338]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                            <span>宜蘭起造建商與負責人名冊</span>
                        </h2>
                        <p class="text-xs text-[#6E675B] mt-0.5">
                            收錄 360 家建設公司之負責人、統一編號、資本額與累計推案總覽
                        </p>
                    </div>

                    <!-- Builder View Switcher & Export -->
                    <div class="flex items-center gap-2">
                        <div class="inline-flex p-1 bg-[#F0EBE1] rounded-xl text-xs font-semibold border border-[#D5C7B5]">
                            <button id="builderCardModeBtn" onclick="switchBuilderViewMode('cards')" class="px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs font-bold transition">
                                名片模式
                            </button>
                            <button id="builderTableModeBtn" onclick="switchBuilderViewMode('table')" class="px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition">
                                清冊模式
                            </button>
                        </div>
                        <button onclick="exportBuildersDatabaseToExcel()" class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#FFFFFF] text-[#3E523A] border border-[#C5D4C2] hover:bg-[#EEF4EC] flex items-center gap-1 transition shadow-xs">
                            <svg class="w-3.5 h-3.5 text-[#4A5D44]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
                            <span>匯出名冊</span>
                        </button>
                    </div>
                </div>

                <!-- Builder Search Bar -->
                <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#736B5E]">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </div>
                    <input 
                        type="text" 
                        id="builderKeyword" 
                        placeholder="搜尋建商名稱、負責人姓名、統編或公司地址..." 
                        class="w-full pl-11 pr-10 py-2.5 sm:py-3 bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl text-xs sm:text-sm text-[#1C1B18] placeholder-[#7A7366] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#7A5338] focus:outline-none transition font-medium"
                        oninput="filterBuilders()"
                    >
                </div>
            </div>

            <!-- 1. BUILDERS CARDS CONTAINER (名片模式) -->
            <div id="buildersCardsContainer" class="builders-grid">
                <!-- Dynamically generated builder cards -->
            </div>

            <!-- 2. BUILDERS TABLE CONTAINER (清冊模式) -->
            <div id="buildersTableContainer" class="hidden bg-[#FFFFFF] rounded-2xl border border-[#DCD4C5] shadow-xs overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3.5">起造人 / 公司名稱</th>
                                <th class="py-3 px-3 font-bold text-[#7A5338]">負責人 / 代表人</th>
                                <th class="py-3 px-3">統一編號</th>
                                <th class="py-3 px-2.5 text-center">推案量</th>
                                <th class="py-3 px-2.5 text-center">總戶數</th>
                                <th class="py-3 px-3">資本額</th>
                                <th class="py-3 px-3">公司登記地址</th>
                                <th class="py-3 px-3 text-center">操作</th>
                            </tr>
                        </thead>
                        <tbody id="buildersTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- VIEW 3: 行情統計與基地實價關聯深度研究儀表板 (statsView) -->
        <div id="statsView" class="hidden space-y-8">
            
            <!-- SECTION 1: 經驗定價模型與白話解讀橫幅 (Hero Formula Banner) -->
            <div class="bg-gradient-to-r from-[#241E19] via-[#352B23] to-[#241E19] rounded-3xl p-6 sm:p-8 text-[#FAF8F5] shadow-md border border-[#4A3D31]">
                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div class="space-y-3 max-w-4xl">
                        <div class="flex items-center gap-2 rt-stats-meta">
                            <span class="px-3 py-1 rounded-full text-xs font-bold font-mono bg-[#E5C392] text-[#241E19]">實證大數據經驗模型</span>
                            <span class="text-xs text-[#D5C7B5]"><span class="rt-phrase">全縣 581 建案</span> · <span class="rt-phrase">367 筆基地實價勾稽</span> · <span class="rt-phrase">295 筆雙向成交驗證</span></span>
                        </div>
                        <h2 class="text-xl sm:text-2xl lg:text-3xl font-serif-tc font-black tracking-wide text-[#FFFFFF] flex items-center gap-2">
                            <span><span class="rt-phrase">📐 宜蘭建案</span> <span class="rt-phrase">「基地地價 ➔ 預售成交價」</span><span class="rt-phrase">定價回歸公式</span></span>
                        </h2>
                        
                        <!-- Formula Display Box -->
                        <div class="bg-[#1C1713]/80 border border-[#524436] rounded-2xl p-4 sm:p-5 mt-2">
                            <div class="text-center sm:text-left">
                                <span class="text-xs sm:text-sm font-semibold text-[#D5C7B5] block mb-1">精確線性回歸經驗公式：</span>
                                <div class="text-xl sm:text-2xl md:text-3xl font-serif-tc font-bold text-[#F4DCB9] tracking-wider rt-stats-formula">
                                    <span class="rt-phrase">建案成交均價 <span class="text-xs font-normal text-[#D5C7B5]">(萬/坪)</span></span> <span class="rt-phrase">＝ 0.595 × 基地成交單價</span> <span class="rt-phrase">＋ 18.42 萬/坪</span>
                                </div>
                            </div>
                        </div>

                        <!-- 3 Intuitive Cards for Layman Explanation -->
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                            <div class="bg-[#FFFFFF]/10 backdrop-blur-sm rounded-xl p-3.5 border border-[#FFFFFF]/15">
                                <div class="flex items-center gap-2 text-[#E5C392] font-bold text-xs sm:text-sm mb-1">
                                    <span>🏗️ 18.42 萬/坪：硬底成本線</span>
                                </div>
                                <p class="text-xs text-[#E0D8CB] leading-relaxed">
                                    不管地價多低，在宜蘭蓋房有鋼筋營造工料（每坪 13~16 萬）、建築師廣告管銷（8~10%）與建商基本利潤，這構成推案的最低售價底線。
                                </p>
                            </div>
                            <div class="bg-[#FFFFFF]/10 backdrop-blur-sm rounded-xl p-3.5 border border-[#FFFFFF]/15">
                                <div class="flex items-center gap-2 text-[#E5C392] font-bold text-xs sm:text-sm mb-1">
                                    <span>📈 0.595 斜率：地價轉嫁率</span>
                                </div>
                                <p class="text-xs text-[#E0D8CB] leading-relaxed">
                                    基地單價每上漲 10 萬元/坪，經建築容積率（如建蔽 60%、容積 180~200%）分攤稀釋後，最終終端預售單價約反映 5.95 萬元。
                                </p>
                            </div>
                            <div class="bg-[#FFFFFF]/10 backdrop-blur-sm rounded-xl p-3.5 border border-[#FFFFFF]/15">
                                <div class="flex items-center gap-2 text-[#E5C392] font-bold text-xs sm:text-sm mb-1">
                                    <span>⚖️ 實價 vs 預估：一眼判斷開價</span>
                                </div>
                                <p class="text-xs text-[#E0D8CB] leading-relaxed">
                                    實際均價高於預估代表建商具品牌/地段溢價能力；低於預估代表讓利親民或平價促銷；儲備案則可推估未來的合理開價起點！
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Right Key Stat Widget -->
                    <div class="bg-[#FFFFFF]/10 backdrop-blur-sm rounded-2xl p-5 border border-[#FFFFFF]/20 text-center shrink-0 min-w-[200px] flex flex-col justify-center">
                        <div class="text-xs font-semibold text-[#D5C7B5] uppercase">模型統計信賴度</div>
                        <div class="text-3xl sm:text-4xl font-serif-tc font-black text-[#F4DCB9] mt-1">r = 0.67</div>
                        <div class="text-xs text-[#48C774] font-bold mt-1">高度顯著正相關</div>
                        <div class="text-[11px] text-[#D5C7B5] mt-2 border-t border-[#FFFFFF]/15 pt-2">
                            判定係數 R² ＝ 0.45<br>地價直接解釋 45% 房價落點
                        </div>
                    </div>
                </div>
            </div>

            <!-- SECTION 2: 6 大核心市場 KPI 指標卡片 (Summary Metrics Grid) -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">實證分析樣本數</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#1C1B18] mt-1">295 <span class="text-xs font-normal text-[#6E675B]">案</span></div>
                    <div class="text-[11px] font-bold text-[#2C4A24] mt-1">另有 72 筆儲備建案</div>
                </div>
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">基地成交中位單價</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#8C6D2B] mt-1">10.0 <span class="text-xs font-normal text-[#6E675B]">萬/坪</span></div>
                    <div class="text-[11px] text-[#6E675B] mt-1">全縣均值 11.7 萬/坪</div>
                </div>
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">建案預售中位均價</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#2874A6] mt-1">24.4 <span class="text-xs font-normal text-[#6E675B]">萬/坪</span></div>
                    <div class="text-[11px] text-[#6E675B] mt-1">全縣均值 25.3 萬/坪</div>
                </div>
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">平均房地倍數比</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#7A5338] mt-1">2.50 <span class="text-xs font-normal text-[#6E675B]">倍</span></div>
                    <div class="text-[11px] text-[#6E675B] mt-1">中位數 2.40 倍</div>
                </div>
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">平均開發推案時程</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#A04000] mt-1">21.3 <span class="text-xs font-normal text-[#6E675B]">個月</span></div>
                    <div class="text-[11px] text-[#6E675B] mt-1">購地至首售約 1.8 年</div>
                </div>
                <div class="bg-[#FFFFFF] p-4 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="text-xs text-[#6E675B] font-semibold">五年累積房價漲幅</div>
                    <div class="text-2xl font-serif-tc font-bold text-[#2C4A24] mt-1">+33.3%</div>
                    <div class="text-[11px] text-[#6E675B] mt-1">由 21.3 ➔ 28.4 萬/坪</div>
                </div>
            </div>

            <!-- SECTION 3: 4 大深度研究圖表 (Charts Grid) -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <!-- Chart 1: Scatter & Regression Trendline -->
                <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div>
                            <h3 class="text-sm sm:text-base font-serif-tc font-bold text-[#1C1B18] flex items-center gap-2">
                                <span>📊 基地單價 vs 建案均價 散佈圖與回歸趨勢線</span>
                            </h3>
                            <p class="text-xs text-[#6E675B] mt-0.5">295 筆雙向成交樣本與線性回歸模型擬合</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#EBF5FB] text-[#2874A6] border border-[#AED6F1]">r = 0.67</span>
                    </div>
                    <div class="h-68 sm:h-76">
                        <canvas id="chartScatterRegression"></canvas>
                    </div>
                </div>

                <!-- Chart 2: Regional Township Comparison -->
                <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div>
                            <h3 class="text-sm sm:text-base font-serif-tc font-bold text-[#1C1B18] flex items-center gap-2">
                                <span>🏙️ 各行政區：基地平均單價 vs 建案成交均價 對比</span>
                            </h3>
                            <p class="text-xs text-[#6E675B] mt-0.5">單位：萬元/坪 (按推案樣本數排序)</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#FAF3EB] text-[#8C6D2B] border border-[#DECDBE]">十大鄉鎮對比</span>
                    </div>
                    <div class="h-68 sm:h-76">
                        <canvas id="chartTownLandSales"></canvas>
                    </div>
                </div>

                <!-- Chart 3: Yearly Price Evolution -->
                <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div>
                            <h3 class="text-sm sm:text-base font-serif-tc font-bold text-[#1C1B18] flex items-center gap-2">
                                <span>📈 歷年價格走勢演變 (民國 110 ~ 115 年)</span>
                            </h3>
                            <p class="text-xs text-[#6E675B] mt-0.5">建案預售成交均價 vs 基地購地單價 (萬/坪)</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#EEF4EC] text-[#2C4A24] border border-[#BDD9B4]">穩健走揚</span>
                    </div>
                    <div class="h-68 sm:h-76">
                        <canvas id="chartYearlyPriceTrend"></canvas>
                    </div>
                </div>

                <!-- Chart 4: Lead Time Evolution -->
                <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
                        <div>
                            <h3 class="text-sm sm:text-base font-serif-tc font-bold text-[#1C1B18] flex items-center gap-2">
                                <span>⏳ 建商推案週期演變 (購地至首筆預售成交)</span>
                            </h3>
                            <p class="text-xs text-[#6E675B] mt-0.5">單位：個月 (推案週期由 15.8 個月逐年拉長至 26.6 個月)</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#FADBD8] text-[#78281F] border border-[#F5B7B1]">推案週期拉長</span>
                    </div>
                    <div class="h-68 sm:h-76">
                        <canvas id="chartLeadTimeTrend"></canvas>
                    </div>
                </div>
            </div>

            <!-- SECTION 4: 十大行政區房地結構綜合矩陣表 (Township Matrix Table) -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span>📋 十大行政區房地結構綜合指標矩陣</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            城鄉地價、預售房價、房地倍數比與平均推案週期完整對照（依推案樣本數排序）
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="sm:hidden text-[11px] font-medium text-[#8C6D2B] bg-[#FAF3EB] px-2.5 py-1 rounded-lg border border-[#DECDBE]">
                            👈 左右滑動表格 👉
                        </span>
                        <span class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#F7F4EE] text-[#38342D] border border-[#DCD4C5]">
                            295 案雙向統計
                        </span>
                    </div>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA] shadow-xs">
                    <table class="w-full min-w-[760px] text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3.5 whitespace-nowrap min-w-[80px]">行政區</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap min-w-[90px]">樣本數</th>
                                <th class="py-3 px-3 text-right whitespace-nowrap min-w-[105px] text-[#8C6D2B]">基地平均單價</th>
                                <th class="py-3 px-3 text-right whitespace-nowrap min-w-[105px] font-bold text-[#1C1B18]">建案成交均價</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap min-w-[90px]">房地倍數比</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap min-w-[95px]">平均開發時程</th>
                                <th class="py-3 px-4 whitespace-nowrap min-w-[220px]">區域市場特性解析</th>
                            </tr>
                        </thead>
                        <tbody id="researchTownMatrixBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SECTION 5: 【核心功能】建案實價關聯明細資料庫檢索（含公式預測售價 & 實際溢折價指標） -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs space-y-4">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span>🔍 建案實價關聯明細資料庫檢索（含公式預估價與溢折價分析）</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            點選建案可開啟完整實登明細；透過公式預估售價與實際成交對比，一眼看穿是溢價案還是讓利超值案！
                        </p>
                    </div>

                    <!-- Filter Controls -->
                    <div class="flex flex-wrap items-center gap-2">
                        <!-- Status Toggle Buttons -->
                        <div class="flex bg-[#F2ECE1] p-0.5 sm:p-1 rounded-xl text-xs font-semibold border border-[#DCD4C5]">
                            <button id="rBtnStatusAll" onclick="filterResearchStatus('all')" class="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs transition text-[11px] sm:text-xs">全部 (367)</button>
                            <button id="rBtnStatusSold" onclick="filterResearchStatus('sold')" class="px-2.5 sm:px-3 py-1.5 rounded-lg text-[#6E675B] hover:text-[#1C1B18] transition text-[11px] sm:text-xs">已開賣 (295)</button>
                            <button id="rBtnStatusReserve" onclick="filterResearchStatus('reserve')" class="px-2.5 sm:px-3 py-1.5 rounded-lg text-[#6E675B] hover:text-[#1C1B18] transition text-[11px] sm:text-xs">儲備中 (72)</button>
                        </div>

                        <!-- Town Filter -->
                        <select id="rTownFilter" onchange="applyResearchFilters()" class="text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl px-2.5 py-2 text-[#1C1B18] font-medium focus:bg-[#FFFFFF] focus:outline-none">
                            <option value="">全部鄉鎮</option>
                        </select>

                        <!-- Search Input -->
                        <div class="relative flex-1 min-w-[170px] sm:flex-initial">
                            <input type="text" id="rSearchInput" oninput="applyResearchFilters()" placeholder="搜尋建案、建商、地號、路名..." class="text-xs bg-[#FAF8F5] border border-[#D0C7B8] rounded-xl pl-8 pr-3 py-2 w-full sm:w-64 text-[#1C1B18] placeholder-[#9E9689] focus:bg-[#FFFFFF] focus:outline-none">
                            <svg class="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#9E9689]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        </div>

                        <span class="sm:hidden text-[11px] font-medium text-[#8C6D2B] bg-[#FAF3EB] px-2.5 py-1 rounded-lg border border-[#DECDBE]">
                            👈 左右滑動表格 👉
                        </span>
                    </div>
                </div>

                <!-- Table Container -->
                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA] max-h-[640px] overflow-y-auto shadow-xs">
                    <table class="w-full min-w-[1180px] text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5] sticky top-0 z-10">
                            <tr>
                                <th class="py-3 px-2.5 text-center whitespace-nowrap">序</th>
                                <th class="py-3 px-3 whitespace-nowrap cursor-pointer select-none" onclick="sortResearchTable('caseName')">建案名稱 ↕</th>
                                <th class="py-3 px-2.5 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3 whitespace-nowrap">投資興建商</th>
                                <th class="py-3 px-2 text-center whitespace-nowrap">戶數</th>
                                <th class="py-3 px-2.5 text-right whitespace-nowrap text-[#8C6D2B] cursor-pointer select-none" onclick="sortResearchTable('avgLandPrice')">基地單價 ↕</th>
                                <th class="py-3 px-3 text-right whitespace-nowrap font-bold text-[#4A5D44] bg-[#EFEAE1] cursor-pointer select-none" onclick="sortResearchTable('predPrice')">公式預估售價 ↕</th>
                                <th class="py-3 px-3 text-right whitespace-nowrap font-bold text-[#1C1B18] cursor-pointer select-none" onclick="sortResearchTable('avgSalesPrice')">實際成交均價 ↕</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap font-bold cursor-pointer select-none" onclick="sortResearchTable('diff')">實際 vs 預估 (溢折價) ↕</th>
                                <th class="py-3 px-2 text-center whitespace-nowrap cursor-pointer select-none" onclick="sortResearchTable('priceRatio')">房地倍數 ↕</th>
                                <th class="py-3 px-2.5 text-center whitespace-nowrap">購地日 ➔ 首售日</th>
                                <th class="py-3 px-2 text-center whitespace-nowrap">開發時程</th>
                                <th class="py-3 px-2.5 text-center whitespace-nowrap cursor-pointer select-none" onclick="sortResearchTable('salesRate')">實登銷售率 ↕</th>
                                <th class="py-3 px-2 text-center whitespace-nowrap">狀態</th>
                            </tr>
                        </thead>
                        <tbody id="researchDataTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>

                <!-- Table Footer Info -->
                <div class="flex items-center justify-between text-xs text-[#6E675B] pt-1 rt-table-footer">
                    <span id="rTableCountDisplay">顯示 367 筆建案</span>
                    <span class="text-[11px] text-[#9E9689]">公式：預估售價 ＝ 0.595 × 基地單價 ＋ 18.42 萬/坪 · 點擊建案名稱可展開實登成交明細</span>
                </div>
            </div>

            <!-- SECTION 6: 全縣建照推案大盤分析 (Macro Baseline Charts) -->
            <div class="pt-4 border-t border-[#DCD4C5]">
                <div class="mb-4">
                    <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                        <span>🏛️ 全縣建照推案大盤分析（分區結構與活躍建商）</span>
                    </h3>
                    <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                        全宜蘭 581 個建照建案之土地使用分區體系分佈與推案量領先建設公司
                    </p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <!-- Zoning System Distribution -->
                    <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                        <h4 class="text-sm font-serif-tc font-bold text-[#1C1B18] mb-3 flex items-center gap-2">
                            <span>土地規劃體系與分區結構分布</span>
                        </h4>
                        <div class="h-60 sm:h-68">
                            <canvas id="chartZoningDistribution"></canvas>
                        </div>
                    </div>

                    <!-- Top Builders Chart -->
                    <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl border border-[#DCD4C5] shadow-xs">
                        <h4 class="text-sm font-serif-tc font-bold text-[#1C1B18] mb-3 flex items-center gap-2">
                            <span>推案量領先建設公司 (Top 10)</span>
                        </h4>
                        <div class="h-60 sm:h-68">
                            <canvas id="chartTopBuilders"></canvas>
                        </div>
                    </div>
                </div>
            </div>

        </div>

            <!-- VIEW 4: RANKING & UPDATE VIEW (排行榜) -->
        <div id="updateView" class="hidden space-y-6">

            <!-- SECTION 1: 十大熱銷建案排行榜 (本站更新日回推 6 個月，getRankingCutoffDate) -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span class="text-xl">🔥</span>
                            <span>十大熱銷建案排行榜</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            統計期間：<b class="font-mono">${rankCutoffRoc}</b> 起至本期資料（以本站更新日 ${rankBaseRoc} 回推 6 個月），取期間內實價登錄去化量<span class="whitespace-nowrap">（不含車位）</span>最多之十大建案
                        </p>
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#EEF4EC] text-[#2C4A24] border border-[#C5D9C0]">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#4A5D44] animate-pulse"></span>
                        近 6 個月熱銷 Top 10
                    </span>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA]">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 text-center whitespace-nowrap">排名</th>
                                <th class="py-3 px-3 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3.5 whitespace-nowrap">建案名稱</th>
                                <th class="py-3 px-3 whitespace-nowrap">起造建商</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">最新成交日</th>
                                <th class="py-3 px-3 text-center font-bold text-[#2C4A24] whitespace-nowrap">近6個月新增實登</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">累計銷售進度</th>
                                <th class="py-3 px-3 text-center font-bold text-[#7A5338] whitespace-nowrap">實登成交均價</th>
                                <th class="py-3 px-3 text-center font-bold text-[#2C4A24] whitespace-nowrap">🌱 基地購地地價</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">詳情</th>
                            </tr>
                        </thead>
                        <tbody id="updateTopHotProjectsTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SECTION 1b: 十大解約建案排行榜 (與熱銷榜共用 getRankingCutoffDate()，依解約日期計) -->
            <div id="cancelRankSection" class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span class="text-xl">↩️</span>
                            <span>十大解約建案排行榜</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            統計期間：<b class="font-mono">${rankCutoffRoc}</b> 起至本期資料（與熱銷榜相同，以本站更新日 ${rankBaseRoc} 回推 6 個月），依內政部實登註記之「解約日期」計算各建案解約戶數（含全部解約與部分解約），作為熱銷去化的對照數據
                        </p>
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FBEDEC] text-[#9B3B2F] border border-[#EBC7C2]">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#9B3B2F] animate-pulse"></span>
                        <span id="cancelRankBadgeText">近 6 個月解約 Top 10</span>
                    </span>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA]">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 text-center whitespace-nowrap">排名</th>
                                <th class="py-3 px-3 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3.5 whitespace-nowrap">建案名稱</th>
                                <th class="py-3 px-3 whitespace-nowrap">起造建商</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">最近解約日</th>
                                <th class="py-3 px-3 text-center font-bold text-[#9B3B2F] whitespace-nowrap">近6個月解約</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">累計解約／已售</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">累計銷售進度</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">詳情</th>
                            </tr>
                        </thead>
                        <tbody id="updateTopCancelProjectsTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
                <p id="cancelRankNote" class="text-[11px] text-[#6E675B] mt-2.5 leading-relaxed"></p>
            </div>

            <!-- SECTION 2: 成交單價前十名建案 (以單價中位數排名) -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span class="text-xl">💎</span>
                            <span>成交單價前十名建案</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            依全縣建案實價登錄之成交單價中位數排序（排除極端高低樓層偏差），並詳列成交單價區間、成交總價區間與成交時間
                        </p>
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FAF5EB] text-[#7A5338] border border-[#E5D7B3]">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#8C6D2B] animate-pulse"></span>
                        單價中位數 Top 10
                    </span>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA]">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 text-center whitespace-nowrap">排名</th>
                                <th class="py-3 px-3 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3.5 whitespace-nowrap">建案名稱</th>
                                <th class="py-3 px-3 whitespace-nowrap">起造建商</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">成交時間</th>
                                <th class="py-3 px-3 text-center font-bold text-[#7A5338] whitespace-nowrap">單價中位數 (排名)</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">單價成交區間</th>
                                <th class="py-3 px-3 text-center font-bold text-[#1C1B18] whitespace-nowrap">成交總價區間</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">累計銷售進度</th>
                                <th class="py-3 px-3 text-center font-bold text-[#2C4A24] whitespace-nowrap">🌱 基地購地地價</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">詳情</th>
                            </tr>
                        </thead>
                        <tbody id="updateTopPriceProjectsTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SECTION 3: 最新備查建案登錄 (依序五名 表格版) -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span class="text-xl">🆕</span>
                            <span>最新備查建案登錄</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            依宜蘭縣政府與內政部最新核准申報備查日期排序，精選最新核准申報之 5 大指標建案（依序五名）
                        </p>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#F4F1EA] text-[#5C564C] border border-[#DCD4C5]">
                        最新備查前 5 案
                    </span>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA]">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 text-center whitespace-nowrap">排名</th>
                                <th class="py-3 px-3 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3.5 whitespace-nowrap">建案名稱</th>
                                <th class="py-3 px-3 whitespace-nowrap">起造建商</th>
                                <th class="py-3 px-3 text-center font-bold text-[#1C1B18] whitespace-nowrap">申報備查日</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">建照核准日</th>
                                <th class="py-3 px-3 text-center font-bold text-[#7A5338] whitespace-nowrap">規劃總戶數</th>
                                <th class="py-3 px-3 whitespace-nowrap">建造執照字號</th>
                                <th class="py-3 px-3 whitespace-nowrap">基地座落地號</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">實登去化進度</th>
                                <th class="py-3 px-3 text-center font-bold text-[#2C4A24] whitespace-nowrap">🌱 基地購地地價</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">詳情</th>
                            </tr>
                        </thead>
                        <tbody id="updateNewProjectsTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SECTION 4: 最新成交實價登錄 -->
            <div class="bg-[#FFFFFF] p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#DCD4C5] shadow-xs">
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                        <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-2">
                            <span class="text-xl">📈</span>
                            <span>最新成交實價登錄</span>
                        </h3>
                        <p class="text-xs text-[#6E675B] mt-0.5 font-medium">
                            內政部最新揭露之預售屋買賣交易明細，依成交日期遞減排序精選最新 30 筆
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                            最新揭露 30 筆成交
                        </span>
                    </div>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#EBE5DA]">
                    <table class="w-full text-left text-xs sm:text-sm text-[#24211D]">
                        <thead class="bg-[#F2ECE1] text-[#38342D] font-serif-tc font-bold border-b border-[#DCD4C5]">
                            <tr>
                                <th class="py-3 px-3 text-center whitespace-nowrap">成交日期</th>
                                <th class="py-3 px-3 whitespace-nowrap">鄉鎮</th>
                                <th class="py-3 px-3.5 whitespace-nowrap">建案名稱</th>
                                <th class="py-3 px-3 whitespace-nowrap">起造建商</th>
                                <th class="py-3 px-3 whitespace-nowrap">交易戶別 / 樓層</th>
                                <th class="py-3 px-3 text-right whitespace-nowrap">面積 (坪)</th>
                                <th class="py-3 px-3 text-right font-bold text-[#7A5338] whitespace-nowrap">成交單價</th>
                                <th class="py-3 px-3 text-right font-bold text-[#1C1B18] whitespace-nowrap">成交總價</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">格局 / 車位</th>
                                <th class="py-3 px-3 text-center whitespace-nowrap">建案詳情</th>
                            </tr>
                        </thead>
                        <tbody id="updateNewTxTableBody" class="divide-y divide-[#EBE5DA]">
                            <!-- Populated dynamically by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

    </main>

    <!-- Footer -->
    <footer class="bg-[#FFFFFF] border-t border-[#DCD4C5] py-6 mt-12 text-center text-xs text-[#6E675B] no-print space-y-1">
        ${CHRISTMAS_THEME ? XMAS_FOOTER_SCENE : ''}
        ${CNY_THEME ? CNY_FOOTER_SCENE_V2 : ''}
        <p class="font-serif-tc font-bold text-[#38342D] tracking-wide">宜蘭縣建案備查與實價登錄銷售檢索系統</p>
        <p class="text-xs text-[#7A7366]"><span class="rt-footer-part">資料來源：內政部不動產交易實價查詢服務網</span> ＆ <span class="rt-footer-part">經濟部商工登記資料庫</span> · <span class="whitespace-nowrap">最新更新日期：<b class="text-[#2C4A24] font-mono font-bold">${updateDateStr}</b></span></p>
    </footer>

    <!-- DETAIL MODAL -->
    <div id="detailModal" class="hidden fixed inset-0 z-50 overflow-y-auto bg-[#1C1B18]/70 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-5">
        <div class="bg-[#FFFFFF] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#C5BCAD] max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <!-- Modal Header -->
            <div class="px-6 sm:px-8 py-4 sm:py-5 bg-[#1C1B18] text-[#FAF8F5] flex items-start justify-between border-b border-[#38342D]">
                <div>
                    <div class="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span id="modalTownBadge" class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#38342D] text-[#E5C392] border border-[#544F45]"></span>
                        <span id="modalPlanBadge" class="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#38342D] text-[#D5CEC2] border border-[#544F45]"></span>
                        <span id="modalNumberCode" class="text-xs text-[#A8A090] font-mono"></span>
                    </div>
                    <h2 id="modalCaseName" class="text-2xl sm:text-3xl leading-snug font-serif-tc font-black tracking-wide text-[#FAF8F5] break-words"></h2>
                    <p id="modalBuilderHeader" class="text-xs sm:text-sm text-[#D5CEC2] font-medium mt-1"></p>
                </div>
                <button onclick="closeModal()" class="text-[#A8A090] hover:text-[#FAF8F5] p-1.5 rounded-xl hover:bg-[#38342D] transition">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>

            <!-- Modal Body Scrollable -->
            <div class="p-5 sm:p-7 overflow-y-auto space-y-5 text-[#24211D] text-xs sm:text-sm">
                
                <!-- 1. 實價登錄銷售成效與單價行情 -->
                <div class="bg-[#F4EFE6] p-4 sm:p-5 rounded-2xl border border-[#D5C7B5] shadow-xs space-y-3">
                    <div class="flex items-center justify-between flex-wrap gap-2">
                        <span class="text-sm font-serif-tc font-black text-[#1C1B18] tracking-wide flex items-center gap-1.5 rt-title">
                            <svg class="w-4 h-4 text-[#4A5D44]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5M9 11.25l3-3m0 0l3 3m-3-3v7.5"/></svg>
                            <span>實價登錄銷售進度與成交行情</span>
                        </span>
                        <span id="modalSalesStatusBadge" class="px-2.5 py-0.5 text-xs font-bold rounded-full font-mono"></span>
                    </div>

                    <!-- Progress Bar -->
                    <div>
                        <div class="flex items-center justify-between text-xs sm:text-sm font-bold text-[#1C1B18] mb-1">
                            <span id="modalSalesCountText">已售 0 / 0 戶</span>
                            <span id="modalSalesRateText" class="font-serif-tc font-black text-base text-[#4A5D44]">0%</span>
                        </div>
                        <div class="w-full h-2 bg-[#E5DDD0] rounded-full overflow-hidden">
                            <div id="modalProgressBar" class="h-full bg-[#4A5D44] progress-bar-fill rounded-full" style="width: 0%"></div>
                        </div>
                    </div>

                    <!-- Core Sales Metrics Grid -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-1">
                        <div class="bg-[#FFFFFF] p-2.5 rounded-xl border border-[#D5C7B5]">
                            <span class="text-[#6E675B] block font-medium">實登平均單價</span>
                            <span id="modalAvgPricePing" class="text-base font-serif-tc font-black text-[#7A5338] mt-0.5 block">--</span>
                        </div>
                        <div class="bg-[#FFFFFF] p-2.5 rounded-xl border border-[#D5C7B5]">
                            <span class="text-[#6E675B] block font-medium">成交單價區間</span>
                            <span id="modalPriceRangePing" class="text-xs font-bold text-[#1C1B18] mt-0.5 block font-mono">--</span>
                        </div>
                        <div class="bg-[#FFFFFF] p-2.5 rounded-xl border border-[#D5C7B5]">
                            <span class="text-[#6E675B] block font-medium">平均成交總價</span>
                            <span id="modalAvgTotalPrice" class="text-base font-serif-tc font-black text-[#1C1B18] mt-0.5 block">--</span>
                        </div>
                        <div class="bg-[#FFFFFF] p-2.5 rounded-xl border border-[#D5C7B5]">
                            <span class="text-[#6E675B] block font-medium">最新成交日期</span>
                            <span id="modalLatestTransDate" class="text-xs font-semibold text-[#5C564C] mt-0.5 block font-mono">--</span>
                        </div>
                    </div>
                </div>

                <!-- 2. 各戶實價登錄成交明細表 -->
                <div class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-2.5 flex-wrap gap-2 rt-title-row">
                        <span class="text-sm font-serif-tc font-bold text-[#1C1B18] tracking-wide flex items-center gap-1.5 rt-title">
                            <svg class="w-4 h-4 text-[#7A5338]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"/></svg>
                            <span>各戶實價登錄成交明細清冊</span>
                            <span id="modalTransCountBadge" class="bg-[#EFEAE1] text-[#5C564C] px-2 py-0.2 rounded-full text-xs font-mono font-bold">0 筆交易</span>
                        </span>
                    </div>
                    
                    <div class="overflow-x-auto max-h-64 overflow-y-auto rounded-xl border border-[#EBE5DA]">
                        <table class="w-full text-left text-xs text-[#24211D]">
                            <thead class="bg-[#FAF8F5] text-[#38342D] font-serif-tc font-bold sticky top-0 border-b border-[#DCD4C5]">
                                <tr>
                                    <th class="py-2 px-2.5">交易年月</th>
                                    <th class="py-2 px-2 text-center">類別</th>
                                    <th class="py-2 px-2.5">棟別 / 門牌</th>
                                    <th class="py-2 px-2 text-center">樓層</th>
                                    <th class="py-2 px-2 text-right">建坪</th>
                                    <th class="py-2 px-2 text-right font-bold text-[#7A5338]">單價(萬/坪)</th>
                                    <th class="py-2 px-2 text-right font-bold text-[#1C1B18]">總價(萬元)</th>
                                    <th class="py-2 px-2 text-center">格局</th>
                                    <th class="py-2 px-2">車位</th>
                                </tr>
                            </thead>
                            <tbody id="modalTransactionsTableBody" class="divide-y divide-[#EBE5DA]">
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- 2.2 解約明細 -->
                <div id="modalCancelSection" class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#E8CFCB] shadow-xs">
                    <div class="flex items-center justify-between mb-2.5 flex-wrap gap-2 rt-title-row">
                        <span class="text-sm font-serif-tc font-bold text-[#1C1B18] tracking-wide flex items-center gap-1.5 rt-title">
                            <span>解約明細</span>
                            <span id="modalCancelBadge" class="bg-[#FBEDEA] text-[#9B3B2F] px-2 py-0.2 rounded-full text-xs font-mono font-bold">0 戶</span>
                        </span>
                        <span id="modalCancelSummary" class="text-[11px] font-semibold text-[#9B3B2F]"></span>
                    </div>
                    <div id="modalCancelEmpty" class="text-xs text-[#7A7366] py-2">內政部實價登錄資料中，此案沒有解約紀錄。</div>
                    <div id="modalCancelTableWrap" class="overflow-x-auto max-h-64 overflow-y-auto rounded-xl border border-[#EBE5DA] hidden">
                        <table class="w-full text-left text-xs text-[#24211D]">
                            <thead class="bg-[#FAF8F5] text-[#38342D] font-serif-tc font-bold sticky top-0 border-b border-[#DCD4C5]">
                                <tr>
                                    <th class="py-2 px-2.5">解約日期</th>
                                    <th class="py-2 px-2 text-center">解約類型</th>
                                    <th class="py-2 px-2.5">原成交日期</th>
                                    <th class="py-2 px-2.5">棟別 / 戶別</th>
                                    <th class="py-2 px-2 text-center">樓層</th>
                                    <th class="py-2 px-2 text-right font-bold text-[#1C1B18]">總價(萬元)</th>
                                </tr>
                            </thead>
                            <tbody id="modalCancelTableBody" class="divide-y divide-[#EBE5DA]">
                            </tbody>
                        </table>
                    </div>
                    <p class="text-[10.5px] text-[#7A7366] mt-2">資料來源：內政部預售屋實價登錄「解約情形」欄。全部解約的交易不計入已售戶數；部分解約的交易仍計入已售。</p>
                </div>

                <!-- 2.5 基地原始購地實價紀錄 (建商購地成本參考 - 獨立呈現) -->
                <div class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-2.5 flex-wrap gap-2 rt-title-row">
                        <span class="text-sm font-serif-tc font-bold text-[#1C1B18] tracking-wide flex items-center gap-1.5 rt-title">
                            <span class="text-base">🌱</span>
                            <span class="rt-land-title"><span class="rt-phrase">基地原始購地實價紀錄</span> <span class="rt-phrase rt-land-sub">(建商購地成本參考)</span></span>
                        </span>
                        <span id="modalLandTxCountBadge" class="bg-[#EEF4EC] text-[#2C4A24] px-2 py-0.5 rounded-full text-xs font-mono font-bold whitespace-nowrap shrink-0">0 筆購地</span>
                    </div>

                    <!-- Land KPI Overview Grid -->
                    <div id="modalLandSummaryGrid" class="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 text-xs bg-[#FAF8F5] p-3 rounded-xl border border-[#EBE5DA]">
                        <div>
                            <span class="text-[#6E675B] block font-medium">基地平均地價</span>
                            <span id="modalAvgLandPrice" class="text-sm font-serif-tc font-black text-[#2C4A24] mt-0.5 block">--</span>
                        </div>
                        <div>
                            <span class="text-[#6E675B] block font-medium">購地成交總額</span>
                            <span id="modalTotalLandCost" class="text-xs font-mono font-bold text-[#1C1B18] mt-0.5 block">--</span>
                        </div>
                        <div>
                            <span class="text-[#6E675B] block font-medium">移轉土地面積</span>
                            <span id="modalTotalLandArea" class="text-xs font-mono font-semibold text-[#1C1B18] mt-0.5 block">--</span>
                        </div>
                        <div>
                            <span class="text-[#6E675B] block font-medium">最新購地日期</span>
                            <span id="modalLatestLandDate" class="text-xs font-mono text-[#5C564C] mt-0.5 block">--</span>
                        </div>
                    </div>

                    <!-- Land Tx Table -->
                    <div id="modalLandTableContainer" class="overflow-x-auto max-h-48 overflow-y-auto rounded-xl border border-[#EBE5DA]">
                        <table class="w-full text-left text-xs text-[#24211D]">
                            <thead class="bg-[#FAF8F5] text-[#38342D] font-serif-tc font-bold sticky top-0 border-b border-[#DCD4C5]">
                                <tr>
                                    <th class="py-2 px-2.5">交易年月</th>
                                    <th class="py-2 px-2.5">地段地號</th>
                                    <th class="py-2 px-2 text-right">土地坪數</th>
                                    <th class="py-2 px-2 text-right font-bold text-[#2C4A24]">土地單價(萬/坪)</th>
                                    <th class="py-2 px-2 text-right font-bold text-[#1C1B18]">總價(萬元)</th>
                                    <th class="py-2 px-2">備註說明</th>
                                </tr>
                            </thead>
                            <tbody id="modalLandTableBody" class="divide-y divide-[#EBE5DA]">
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- 3. 起造建商商工檔案 -->
                <div class="bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <span class="text-sm font-serif-tc font-bold text-[#1C1B18] tracking-wide flex items-center gap-1.5 mb-2.5 rt-title">
                        <svg class="w-4 h-4 text-[#7A5338]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                        <span>起造公司與負責人商工檔案</span>
                    </span>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs rt-builder-grid">
                        <div class="bg-[#FFFFFF] p-3 rounded-xl border border-[#DCD4C5]">
                            <span class="text-[#6E675B] block font-medium">負責人 / 代表人</span>
                            <span id="modalBuilderRep" class="text-sm font-serif-tc font-black text-[#7A5338] mt-0.5 block"></span>
                        </div>
                        <div class="bg-[#FFFFFF] p-3 rounded-xl border border-[#DCD4C5]">
                            <span class="text-[#6E675B] block font-medium">統一編號 / 現況</span>
                            <span id="modalBuilderUni" class="text-xs font-mono font-bold text-[#1C1B18] mt-0.5 block"></span>
                        </div>
                        <div class="bg-[#FFFFFF] p-3 rounded-xl border border-[#DCD4C5]">
                            <span class="text-[#6E675B] block font-medium">登記資本額</span>
                            <span id="modalBuilderCap" class="text-xs font-semibold text-[#1C1B18] mt-0.5 block"></span>
                        </div>
                        <div class="bg-[#FFFFFF] p-3 rounded-xl border border-[#DCD4C5]">
                            <span class="text-[#6E675B] block font-medium">公司地址</span>
                            <span id="modalBuilderAddr" class="text-xs font-medium text-[#423E37] mt-0.5 block truncate"></span>
                        </div>
                    </div>
                </div>

                <!-- 4. 基地位置與基本資訊 -->
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#FAF8F5] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] text-xs">
                    <div>
                        <span class="text-[#6E675B] block font-medium">申報總戶數</span>
                        <span id="modalHousehold" class="text-sm font-serif-tc font-bold text-[#1C1B18] mt-0.5 block"></span>
                        <span id="modalHouseholdSoldSub" class="text-[11px] font-semibold text-[#4A5D44] block"></span>
                    </div>
                    <div>
                        <span class="text-[#6E675B] block font-medium">主要用途</span>
                        <span id="modalMainUse" class="text-xs font-semibold text-[#1C1B18] mt-0.5 block"></span>
                    </div>
                    <div>
                        <span class="text-[#6E675B] block font-medium">主要建材</span>
                        <span id="modalMaterial" class="text-xs font-semibold text-[#1C1B18] mt-0.5 block"></span>
                    </div>
                    <div>
                        <span class="text-[#6E675B] block font-medium">建照核發日</span>
                        <span id="modalPermitDate" class="text-xs font-semibold text-[#1C1B18] font-mono mt-0.5 block"></span>
                    </div>
                    <div>
                        <span class="text-[#6E675B] block font-medium">申報備查日</span>
                        <span id="modalDeclareDate" class="text-xs font-semibold text-[#1C1B18] font-mono mt-0.5 block"></span>
                    </div>
                    <div>
                        <span class="text-[#6E675B] block font-medium">第1次登記日</span>
                        <span id="modalFirstRegDate" class="text-xs font-semibold text-[#1C1B18] font-mono mt-0.5 block"></span>
                    </div>
                </div>

                <!-- 5. 坐落街道與基地地號 -->
                <div class="bg-[#FFFFFF] p-4 sm:p-5 rounded-2xl border border-[#DCD4C5] shadow-xs">
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-sm font-serif-tc font-bold text-[#38342D] tracking-wide">坐落街道與基地</span>
                        <a id="modalMapLink" href="#" target="_blank" class="text-xs font-bold text-[#7A5338] hover:text-[#4A2F1C] flex items-center gap-1 bg-[#F7EFE8] px-2.5 py-0.5 rounded-lg transition border border-[#DECDBE]">
                            Google 地圖 ➔
                        </a>
                    </div>
                    <div class="text-xs sm:text-sm font-semibold text-[#1C1B18]" id="modalStreetLocation"></div>
                    <div class="text-xs text-[#5C564C] font-mono mt-0.5" id="modalMainLand"></div>
                    <div id="modalNlscLotsSection" class="mt-3 pt-3 border-t border-[#EAE4D8]"></div>
                </div>
            </div>

            <!-- Modal Footer Actions -->
            <div class="px-6 sm:px-8 py-3.5 bg-[#FAF8F5] border-t border-[#DCD4C5] flex items-center justify-between">
                <button onclick="copyModalCaseSummary()" class="px-4 py-2 bg-[#FFFFFF] border border-[#D0C7B8] hover:bg-[#EAE4D8] text-[#1C1B18] rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs">
                    複製檔案
                </button>
                <button onclick="closeModal()" class="px-5 py-2 bg-[#1C1B18] hover:bg-[#38342D] text-[#FAF8F5] rounded-xl text-xs font-semibold transition shadow-xs">
                    關閉
                </button>
            </div>
        </div>
    </div>

    <!-- Notification Toast -->
    <div id="toastNotification" class="hidden fixed bottom-6 right-6 z-50 bg-[#1C1B18] text-[#FAF8F5] px-4.5 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border border-[#423E37]">
        <svg class="w-4 h-4 text-[#E5C392]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
        <span id="toastMessage">已完成操作</span>
    </div>

    <!-- Embedded Complete Data Engine -->
    <script id="embeddedDataScript">
        window.YILAN_CASES_DATA = ${jsonData};
        window.YILAN_BUILDERS_DATA = ${buildersData};
        window.RESEARCH_PROJECTS = ${JSON.stringify(researchProjects)};
        window.TOWNSHIP_MATRIX = ${JSON.stringify(townshipMatrix)};
        window.YEARLY_PRICE_TREND = ${JSON.stringify(yearlyTrend)};
    </script>

    <!-- Application Logic Script -->
    <script>
        let allProjects = [];
        let filteredProjects = [];
        let allBuilders = [];
        let filteredBuilders = [];
        let buildersMap = {};

        let selectedTown = '全部';
        let currentView = 'search';
        let resultViewMode = 'cards';
        let builderViewMode = 'cards';
        let currentPage = 1;
        const pageSize = 30;
        let activeModalProject = null;
        let chartInstances = {};
        let debounceTimer = null;

        let currentSortKey = 'permitDate';
        let currentSortDir = 'desc';

        const sortDescriptions = {
            'permitDate_desc': '最新建照 ▼',
            'permitDate_asc': '最舊建照 ▲',
            'salesRate_desc': '實登銷售率 ▼',
            'salesRate_asc': '實登銷售率 ▲',
            'avgPrice_desc': '實登單價 ▼',
            'avgPrice_asc': '實登單價 ▲',
            'caseName_asc': '建案名稱 ▲',
            'caseName_desc': '建案名稱 ▼',
            'cancel_desc': '解約戶數 ▼',
            'cancel_asc': '解約戶數 ▲',
            'household_desc': '總戶數 ▼',
            'household_asc': '總戶數 ▲',
            'town_asc': '鄉鎮市區 ▲',
            'town_desc': '鄉鎮市區 ▼',
            'builder_asc': '建商名稱 ▲',
            'builder_desc': '建商名稱 ▼'
        };

        function parseChineseNum(str) {
            const map = {
                '零': 0, '〇': 0, 'O': 0, 'o': 0,
                '一': 1, '壹': 1,
                '二': 2, '貳': 2, '两': 2, '兩': 2,
                '三': 3, '參': 3, '叁': 3,
                '四': 4, '肆': 4,
                '五': 5, '伍': 5,
                '六': 6, '陸': 6,
                '七': 7, '柒': 7,
                '八': 8, '捌': 8,
                '九': 9, '玖': 9
            };
            if (!str) return null;
            str = str.trim();
            if (/^\\d+$/.test(str)) return parseInt(str, 10);

            let total = 0;
            let section = 0;

            for (let i = 0; i < str.length; i++) {
                const char = str[i];
                if (map[char] !== undefined) {
                    section = section * 10 + map[char];
                } else if (char === '十' || char === '拾') {
                    if (section === 0) section = 1;
                    total += section * 10;
                    section = 0;
                } else if (char === '百' || char === '佰') {
                    if (section === 0) section = 1;
                    total += section * 100;
                    section = 0;
                } else {
                    return null;
                }
            }
            total += section;
            return total;
        }

        function normalizeSmartText(raw) {
            if (!raw) return '';
            let s = String(raw);

            const roman = [
                [/\\bX\\b/gi, '10'], [/\\bIX\\b/gi, '9'], [/\\bVIII\\b/gi, '8'], [/\\bVII\\b/gi, '7'],
                [/\\bVI\\b/gi, '6'], [/\\bV\\b/gi, '5'], [/\\bIV\\b/gi, '4'], [/\\bIII\\b/gi, '3'],
                [/\\bII\\b/gi, '2'], [/\\bI\\b/gi, '1'],
                [/III(?=[\\s期號]|$)/g, '3'], [/II(?=[\\s期號]|$)/g, '2'], [/IV(?=[\\s期號]|$)/g, '4'], [/VI(?=[\\s期號]|$)/g, '6'],
                [/VII(?=[\\s期號]|$)/g, '7'], [/VIII(?=[\\s期號]|$)/g, '8'], [/IX(?=[\\s期號]|$)/g, '9'], [/X(?=[\\s期號]|$)/g, '10']
            ];
            roman.forEach(([reg, rep]) => { s = s.replace(reg, rep); });

            s = s.replace(/第\\s*([零一二三四五六七八九十百壹貳兩參肆伍陸柒捌玖拾佰\\d]+)\\s*期/g, (match, p1) => {
                const num = parseChineseNum(p1);
                return num !== null ? \`\${num}期\` : match;
            });

            s = s.replace(/[Nn][Oo][\\.\\s]*([零一二三四五六七八九十百壹貳兩參肆伍陸柒捌玖拾佰\\d]+)/g, (match, p1) => {
                const num = parseChineseNum(p1);
                return num !== null ? \`NO\${num}\` : match;
            });

            s = s.replace(/([零一二三四五六七八九十百壹貳兩參肆伍陸柒捌玖拾佰]+)(?=\\s*(?:期|代|段|區|號|棟))/g, (match, p1) => {
                const num = parseChineseNum(p1);
                return num !== null ? String(num) : match;
            });

            return s;
        }

        function getNaturalSortTokens(str) {
            const norm = normalizeSmartText(str).replace(/[-_－—·\\s]/g, '');
            const parts = norm.split(/(\\d+)/).filter(Boolean);
            return parts.map(p => {
                if (/^\d+$/.test(p)) {
                    return { isNum: true, val: parseInt(p, 10) };
                }
                return { isNum: false, val: p.toLowerCase() };
            });
        }

        function smartNaturalCompare(a, b) {
            const tokensA = getNaturalSortTokens(a);
            const tokensB = getNaturalSortTokens(b);

            const len = Math.min(tokensA.length, tokensB.length);
            for (let i = 0; i < len; i++) {
                const itemA = tokensA[i];
                const itemB = tokensB[i];

                if (itemA.isNum && itemB.isNum) {
                    if (itemA.val !== itemB.val) return itemA.val - itemB.val;
                } else if (!itemA.isNum && !itemB.isNum) {
                    const cmp = itemA.val.localeCompare(itemB.val, 'zh-Hant');
                    if (cmp !== 0) return cmp;
                } else if (itemA.isNum && !itemB.isNum) {
                    return -1;
                } else {
                    return 1;
                }
            }
            return tokensA.length - tokensB.length;
        }

        const townColors = {
            '員山鄉': 'bg-[#EEF5EC] text-[#2C4A24] border-[#BDD9B4]',
            '宜蘭市': 'bg-[#EDF3F7] text-[#253D52] border-[#BACFDF]',
            '冬山鄉': 'bg-[#F2F4EB] text-[#3E4D20] border-[#C8D4B4]',
            '五結鄉': 'bg-[#EFF4F5] text-[#24424D] border-[#BAD1D8]',
            '壯圍鄉': 'bg-[#F5F2EB] text-[#523F20] border-[#D8CEBA]',
            '礁溪鄉': 'bg-[#F4EFF5] text-[#4A2552] border-[#D5BCD8]',
            '蘇澳鎮': 'bg-[#F7EFE8] text-[#5C2B14] border-[#E0C0AF]',
            '三星鄉': 'bg-[#F7F4EB] text-[#594819] border-[#DFCFA2]',
            '羅東鎮': 'bg-[#F7EFEF] text-[#5E2020] border-[#DFC0C0]',
            '頭城鎮': 'bg-[#F8F1EB] text-[#5E3716] border-[#E0C3A8]'
        };

        document.addEventListener('DOMContentLoaded', async () => {
            if (window.YILAN_BUILDERS_DATA) {
                allBuilders = window.YILAN_BUILDERS_DATA;
                filteredBuilders = [...allBuilders];
                allBuilders.forEach(b => {
                    buildersMap[b.builderName] = b;
                    if (b.matchedName) buildersMap[b.matchedName] = b;
                });
                // 聯合起造人（例：「A、B」「A，B，C」「A及B」）：拆開各自查負責人／統編，合併顯示
                const jointSplit = (n) => String(n || '').split(/[、，,;；\\/＆&+＋]|\\s+及\\s*|及(?=[^\\s])|\\s+和\\s*|與(?=[^\\s])/).map(x => x.trim()).filter(Boolean);
                (window.YILAN_CASES_DATA || []).forEach(c => {
                    const nm = c.builder;
                    if (!nm || buildersMap[nm]) return;
                    const parts = jointSplit(nm);
                    if (parts.length < 2) return;
                    const infos = parts.map(x => buildersMap[x]).filter(Boolean);
                    if (!infos.length) return;
                    const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
                    buildersMap[nm] = {
                        _joint: true,
                        builderName: nm,
                        representative: parts.map((x, i) => buildersMap[x] ? buildersMap[x].representative : x).join(' / '),
                        unifiedNo: uniq(infos.map(i => i.unifiedNo)).join(' / '),
                        status: uniq(infos.map(i => i.status)).join(' / '),
                        capital: uniq(infos.map(i => i.capital)).join(' / '),
                        address: uniq(infos.map(i => i.address)).join(' / '),
                        isCompany: true
                    };
                });
            }

            if (window.YILAN_CASES_DATA && window.YILAN_CASES_DATA.length > 0) {
                initData(window.YILAN_CASES_DATA);
            }
        });

        function initData(data) {
            allProjects = data;
            filteredProjects = [...allProjects];
            buildTownPills();
            populateBuilderDropdown();
            renderBuildersView();
            performSearch();

            // Support direct linking via hash (#stats, #builders, #update, #search) or url param ?tab=
            const hashTab = (window.location.hash || '').replace('#', '').toLowerCase();
            const urlParams = new URLSearchParams(window.location.search);
            const targetTab = urlParams.get('tab') || (['stats', 'builders', 'update', 'search'].includes(hashTab) ? hashTab : null);
            if (targetTab && targetTab !== 'search') {
                switchView(targetTab);
            }
        }

        window.addEventListener('hashchange', () => {
            const h = (window.location.hash || '').replace('#', '').toLowerCase();
            if (['stats', 'builders', 'update', 'search'].includes(h) && h !== currentView) {
                switchView(h);
            }
        });

        // 數據卡數字與單位分開：單位字級較小，比例較協調
        function setKpiFigure(id, text) {
            const el = document.getElementById(id);
            if (!el) return;
            const m = String(text).match(/^(.*?)\\s+(筆|戶|萬\\/坪)$/);
            if (!m) { el.textContent = text; return; }
            el.innerHTML = '<span class="kpi-num">' + m[1] + '</span><span class="kpi-unit">' + m[2] + '</span>';
        }

        function updateDynamicKPIs(data) {
            const list = data || filteredProjects || allProjects;
            const totalCases = list.length;
            setKpiFigure('kpiTotalCases', totalCases.toLocaleString() + ' 筆');
            
            const totalPlannedUnits = list.reduce((acc, p) => acc + (p.household || 0), 0);
            const totalSold = list.reduce((acc, p) => acc + (p.salesStats?.soldUnits || 0), 0);
            
            setKpiFigure('kpiTotalSoldUnits', totalSold.toLocaleString() + ' 戶');
            const rateVal = totalPlannedUnits > 0 ? ((totalSold / totalPlannedUnits) * 100).toFixed(1) : '0';

            // Determine active scope label
            const scopeParts = [];
            if (selectedTown && selectedTown !== '全部') {
                scopeParts.push(selectedTown);
            }
            const permitYear = document.getElementById('filterPermitYear')?.value;
            if (permitYear) {
                scopeParts.push(\`\${permitYear}年\`);
            }
            const builder = document.getElementById('filterBuilder')?.value;
            if (builder) {
                const shortBuilder = builder.length > 6 ? builder.slice(0, 6) + '…' : builder;
                scopeParts.push(shortBuilder);
            }
            const keyword = (document.getElementById('globalKeyword')?.value || '').trim();
            if (keyword && scopeParts.length === 0) {
                scopeParts.push(\`「\${keyword.length > 5 ? keyword.slice(0, 5) + '…' : keyword}」\`);
            }

            const isFiltered = scopeParts.length > 0;
            const scopeText = isFiltered ? scopeParts.join(' · ') : '全縣';

            document.getElementById('kpiOverallSalesRate').innerText = \`\${scopeText} \${rateVal}%\`;

            // Dynamic card headers
            const labelTotalCases = document.getElementById('kpiLabelTotalCases');
            if (labelTotalCases) labelTotalCases.innerText = isFiltered ? \`\${scopeText} 建案數\` : '建案備查總數';

            const labelSoldUnits = document.getElementById('kpiLabelSoldUnits');
            if (labelSoldUnits) labelSoldUnits.innerText = isFiltered ? \`\${scopeText} 已售\` : '實登已售總戶數';

            const labelAvgPrice = document.getElementById('kpiLabelAvgPrice');
            if (labelAvgPrice) labelAvgPrice.innerText = isFiltered ? \`\${scopeText} 均價\` : '實登平均單價';

            const labelHouseholds = document.getElementById('kpiLabelTotalHouseholds');
            if (labelHouseholds) labelHouseholds.innerText = isFiltered ? \`\${scopeText} 申報戶數\` : '申報總戶數';

            const townsSubEl = document.getElementById('kpiTownsSub');
            if (townsSubEl) townsSubEl.innerText = '涵蓋 ' + new Set(list.map(p => p.town).filter(Boolean)).size + ' 個鄉鎮市';
            const validPrices = list.filter(p => p.salesStats?.avgPricePerPing > 0).map(p => p.salesStats.avgPricePerPing);
            const priceCasesSubEl = document.getElementById('kpiPriceCasesSub');
            if (priceCasesSubEl) priceCasesSubEl.innerText = '共 ' + validPrices.length.toLocaleString() + ' 案有實登單價';
            const avgPrice = validPrices.length > 0 ? (validPrices.reduce((a, b) => a + b, 0) / validPrices.length).toFixed(1) : '--';
            setKpiFigure('kpiAvgUnitPrice', (avgPrice !== '--') ? \`\${avgPrice} 萬/坪\` : '--');

            setKpiFigure('kpiTotalHouseholds', totalPlannedUnits.toLocaleString() + ' 戶');
            document.getElementById('kpiTotalHouseholdsSub').innerHTML = \`已銷售 \${totalSold.toLocaleString()} 戶 <span class="kpi-paren">(佔 \${rateVal}%)</span>\`;
            const cFull = list.reduce((a, p) => a + ((p.cancelStats && p.cancelStats.full) || 0), 0);
            const cPart = list.reduce((a, p) => a + ((p.cancelStats && p.cancelStats.partial) || 0), 0);
            const cancelSubEl = document.getElementById('kpiCancelSub');
            if (cancelSubEl) cancelSubEl.innerHTML = '解約 ' + (cFull + cPart).toLocaleString() + ' 戶<span class="kpi-paren">（全部 ' + cFull + '・部分 ' + cPart + '）</span>';
        }

        function buildTownPills() {
            const counts = { '全部': allProjects.length };
            allProjects.forEach(p => {
                const t = p.town || '其他';
                counts[t] = (counts[t] || 0) + 1;
            });

            const order = ['全部', '員山鄉', '宜蘭市', '冬山鄉', '五結鄉', '壯圍鄉', '礁溪鄉', '蘇澳鎮', '三星鄉', '羅東鎮', '頭城鎮'];
            const container = document.getElementById('townPillsContainer');
            container.innerHTML = '';

            order.forEach(town => {
                if (counts[town] === undefined && town !== '全部') return;
                const count = counts[town] || 0;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = \`town-btn \${town === selectedTown ? 'active' : ''}\`;
                btn.innerHTML = \`<span>\${town}</span> <span class="text-[11px] px-1.5 py-0.2 rounded-full font-mono font-bold \${town === selectedTown ? 'bg-[#38342D] text-[#FAF8F5]' : 'bg-[#EAE4D8] text-[#423E37]'}">\${count}</span>\`;
                btn.onclick = () => selectTown(town);
                container.appendChild(btn);
            });
        }

        function selectTown(town) {
            selectedTown = town;
            buildTownPills();
            performSearch();
        }

        function populateBuilderDropdown() {
            const buildersCounts = {};
            allProjects.forEach(p => {
                if (p.builder) buildersCounts[p.builder] = (buildersCounts[p.builder] || 0) + 1;
            });

            const sortedBuilders = Object.entries(buildersCounts).sort((a, b) => b[1] - a[1]);
            const topBuilders = sortedBuilders.filter(b => b[1] >= 4);
            const otherBuilders = sortedBuilders.filter(b => b[1] < 4).sort((a, b) => a[0].localeCompare(b[0], 'zh-Hant'));

            const select = document.getElementById('filterBuilder');
            select.innerHTML = '<option value="">全部建設公司 (不限)</option>';

            const topGroup = document.createElement('optgroup');
            topGroup.label = '── 活躍推案建商 (4 案以上) ──';
            topBuilders.forEach(([b, cnt]) => {
                const bInfo = buildersMap[b];
                const repText = bInfo?.representative ? \` (\${bInfo.representative})\` : '';
                const opt = document.createElement('option');
                opt.value = b;
                opt.textContent = \`\${b}\${repText} - \${cnt} 案\`;
                topGroup.appendChild(opt);
            });
            select.appendChild(topGroup);

            const otherGroup = document.createElement('optgroup');
            otherGroup.label = '── 其他建商 (筆畫排序) ──';
            otherBuilders.forEach(([b, cnt]) => {
                const bInfo = buildersMap[b];
                const repText = bInfo?.representative ? \` (\${bInfo.representative})\` : '';
                const opt = document.createElement('option');
                opt.value = b;
                opt.textContent = \`\${b}\${repText} - \${cnt} 案\`;
                otherGroup.appendChild(opt);
            });
            select.appendChild(otherGroup);
        }

        function debounceSearch() {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(performSearch, 200);
        }

        function clearKeyword() {
            document.getElementById('globalKeyword').value = '';
            document.getElementById('clearKeywordBtn').classList.add('hidden');
            performSearch();
        }

        function toggleAdvancedFilters() {
            const box = document.getElementById('advancedFiltersBox');
            const arrow = document.getElementById('advFilterArrow');
            const text = document.getElementById('advFilterText');
            if (box.classList.contains('hidden')) {
                box.classList.remove('hidden');
                arrow.classList.add('rotate-180');
                text.innerText = '收合進階條件';
            } else {
                box.classList.add('hidden');
                arrow.classList.remove('rotate-180');
                text.innerText = '更多進階條件 (單價行情 / 用途 / 年份 / 戶數)';
            }
        }

        function resetAllFilters() {
            document.getElementById('globalKeyword').value = '';
            document.getElementById('clearKeywordBtn').classList.add('hidden');
            selectedTown = '全部';
            buildTownPills();
            document.getElementById('filterUnifiedZoning').value = '';
            document.getElementById('filterBuilder').value = '';
            document.getElementById('filterSalesRate').value = '';
            document.getElementById('filterPriceRange').value = '';
            document.getElementById('filterMainUse').value = '';
            document.getElementById('filterPermitYear').value = '';
            document.getElementById('filterMinUnits').value = '';
            document.getElementById('filterMaxUnits').value = '';
            document.getElementById('activeFilterBadge').classList.add('hidden');
            
            currentSortKey = 'permitDate';
            currentSortDir = 'desc';
            updateSortUI();
            performSearch();
        }

        function toggleSortButton(key) {
            if (currentSortKey === key) {
                currentSortDir = (currentSortDir === 'asc') ? 'desc' : 'asc';
            } else {
                currentSortKey = key;
                if (key === 'permitDate' || key === 'household' || key === 'salesRate' || key === 'avgPrice' || key === 'cancel') {
                    currentSortDir = 'desc';
                } else {
                    currentSortDir = 'asc';
                }
            }
            updateSortUI();
            performSortAndRender();
        }

        function updateSortUI() {
            const sortKeys = ['permitDate', 'salesRate', 'avgPrice', 'cancel', 'caseName', 'household', 'builder', 'town'];
            sortKeys.forEach(k => {
                const btn = document.getElementById(\`btnSort_\${k}\`);
                const arrow = document.getElementById(\`arrowSort_\${k}\`);
                if (!btn || !arrow) return;

                if (currentSortKey === k) {
                    btn.classList.add('active');
                    arrow.innerText = (currentSortDir === 'desc') ? '▼' : '▲';
                } else {
                    btn.classList.remove('active');
                    if (k === 'permitDate' || k === 'household' || k === 'salesRate' || k === 'avgPrice' || k === 'cancel') arrow.innerText = '▼';
                    else arrow.innerText = '▲';
                }
            });

            ['town', 'caseName', 'builder', 'salesRate', 'avgPrice', 'cancel', 'household', 'permitDate'].forEach(col => {
                const th = document.getElementById(\`th_\${col}\`);
                const icon = document.getElementById(\`sortIcon_\${col}\`);
                if (!th || !icon) return;

                if (currentSortKey === col) {
                    th.classList.add('active-sort');
                    icon.innerText = (currentSortDir === 'asc') ? '▲' : '▼';
                    icon.className = 'text-[11px] text-[#7A5338] font-bold font-mono';
                } else {
                    th.classList.remove('active-sort');
                    icon.innerText = '↕';
                    icon.className = 'text-[11px] text-[#7A7366] font-mono';
                }
            });
        }

        function sortArray(arr) {
            return arr.sort((a, b) => {
                let res = 0;
                if (currentSortKey === 'caseName') {
                    res = smartNaturalCompare(a.caseName || '', b.caseName || '');
                } else if (currentSortKey === 'salesRate') {
                    res = (a.salesStats?.salesRate || 0) - (b.salesStats?.salesRate || 0);
                } else if (currentSortKey === 'avgPrice') {
                    res = (a.salesStats?.avgPricePerPing || 0) - (b.salesStats?.avgPricePerPing || 0);
                } else if (currentSortKey === 'cancel') {
                    res = ((a.cancelStats && a.cancelStats.total) || 0) - ((b.cancelStats && b.cancelStats.total) || 0);
                } else if (currentSortKey === 'builder') {
                    res = smartNaturalCompare(a.builder || '', b.builder || '');
                } else if (currentSortKey === 'town') {
                    res = (a.town || '').localeCompare(b.town || '', 'zh-Hant');
                } else if (currentSortKey === 'permitDate') {
                    res = (a.permitDateRaw || '').localeCompare(b.permitDateRaw || '');
                } else if (currentSortKey === 'household') {
                    res = (a.household || 0) - (b.household || 0);
                }
                return currentSortDir === 'desc' ? -res : res;
            });
        }

        function performSortAndRender() {
            sortArray(filteredProjects);
            currentPage = 1;
            renderResults();
        }

        function performSearch() {
            const rawKeyword = (document.getElementById('globalKeyword').value || '').trim();
            const clearBtn = document.getElementById('clearKeywordBtn');
            if (rawKeyword) clearBtn.classList.remove('hidden');
            else clearBtn.classList.add('hidden');

            const keywords = rawKeyword.toLowerCase().split(/\\s+/).filter(Boolean);
            const unifiedZoning = document.getElementById('filterUnifiedZoning').value;
            const builder = document.getElementById('filterBuilder').value;
            const salesRateFilter = document.getElementById('filterSalesRate').value;
            const priceRangeFilter = document.getElementById('filterPriceRange').value;
            
            const mainUse = document.getElementById('filterMainUse').value;
            const permitYear = document.getElementById('filterPermitYear').value;
            const minUnits = parseInt(document.getElementById('filterMinUnits').value, 10);
            const maxUnits = parseInt(document.getElementById('filterMaxUnits').value, 10);

            let hasAdvFilter = (mainUse || permitYear || !isNaN(minUnits) || !isNaN(maxUnits) || priceRangeFilter);
            const activeBadge = document.getElementById('activeFilterBadge');
            if (hasAdvFilter) activeBadge.classList.remove('hidden');
            else activeBadge.classList.add('hidden');

            filteredProjects = allProjects.filter(p => {
                if (selectedTown !== '全部' && p.town !== selectedTown) return false;

                if (unifiedZoning) {
                    if (unifiedZoning === 'nonurban_all') {
                        if (!p.zoningInfo.planType.includes('都市計畫外')) return false;
                    } else if (unifiedZoning === 'urban_all') {
                        if (!p.zoningInfo.planType.includes('都市計畫內')) return false;
                    } else {
                        if (p.zoningInfo.category !== unifiedZoning && p.zoningInfo.urbanZone !== unifiedZoning && p.zoningInfo.nonUrbanZone !== unifiedZoning) {
                            return false;
                        }
                    }
                }

                if (builder && p.builder !== builder) return false;

                if (salesRateFilter) {
                    const s = p.salesStats;
                    if (salesRateFilter === '100' && (!s.hasSalesData || s.salesRate < 100)) return false;
                    if (salesRateFilter === '90' && (!s.hasSalesData || s.salesRate < 90)) return false;
                    if (salesRateFilter === '60-89' && (!s.hasSalesData || s.salesRate < 60 || s.salesRate >= 90)) return false;
                    if (salesRateFilter === '1-59' && (!s.hasSalesData || s.salesRate <= 0 || s.salesRate >= 60)) return false;
                    if (salesRateFilter === 'has_sales' && (!s.hasSalesData || s.soldUnits === 0)) return false;
                    if (salesRateFilter === 'no_sales' && (s.hasSalesData && s.soldUnits > 0)) return false;
                }

                if (priceRangeFilter) {
                    const s = p.salesStats;
                    if (!s.hasSalesData || !s.avgPricePerPing) return false;
                    if (priceRangeFilter === '40_up' && s.avgPricePerPing < 40) return false;
                    if (priceRangeFilter === '30_40' && (s.avgPricePerPing < 30 || s.avgPricePerPing >= 40)) return false;
                    if (priceRangeFilter === '20_30' && (s.avgPricePerPing < 20 || s.avgPricePerPing >= 30)) return false;
                    if (priceRangeFilter === '20_down' && s.avgPricePerPing >= 20) return false;
                }

                if (mainUse && p.normalizedUse !== mainUse) return false;
                if (permitYear && String(p.permitYearRoc) !== String(permitYear)) return false;
                if (!isNaN(minUnits) && p.household < minUnits) return false;
                if (!isNaN(maxUnits) && p.household > maxUnits) return false;

                if (keywords.length > 0) {
                    const bInfo = buildersMap[p.builder];
                    const repName = bInfo?.representative || '';
                    const uniNo = bInfo?.unifiedNo || '';
                    const extraSearchTokens = \`\${p.searchTokens} \${repName.toLowerCase()} \${uniNo}\`;

                    const matched = keywords.every(kw => {
                        if (extraSearchTokens.includes(kw)) return true;
                        const normW = normalizeSmartText(kw).replace(/[-_－—·\\s]/g, '').toLowerCase();
                        return extraSearchTokens.includes(normW);
                    });
                    if (!matched) return false;
                }

                return true;
            });

            updateSortUI();
            performSortAndRender();
            updateDynamicKPIs(filteredProjects);
            if (currentView === 'stats') renderStatsCharts();
        }

        function renderResults() {
            const countBadge = document.getElementById('resultsCountBadge');
            countBadge.innerText = \`共 \${filteredProjects.length.toLocaleString()} 筆\`;

            const noResults = document.getElementById('noResultsState');
            const cardsContainer = document.getElementById('cardsContainer');
            const tableContainer = document.getElementById('tableContainer');
            const paginationBar = document.getElementById('paginationBar');

            if (filteredProjects.length === 0) {
                noResults.classList.remove('hidden');
                cardsContainer.innerHTML = '';
                document.getElementById('tableBody').innerHTML = '';
                paginationBar.classList.add('hidden');
                return;
            }

            noResults.classList.add('hidden');
            paginationBar.classList.remove('hidden');

            const totalPages = Math.ceil(filteredProjects.length / pageSize);
            const startIdx = (currentPage - 1) * pageSize;
            const pageData = filteredProjects.slice(startIdx, startIdx + pageSize);

            document.getElementById('pageInfoText').innerText = \`顯示第 \${startIdx + 1} ~ \${Math.min(startIdx + pageSize, filteredProjects.length)} 筆 (共 \${filteredProjects.length} 筆)\`;

            renderPaginationControls(totalPages);

            if (resultViewMode === 'cards') {
                cardsContainer.classList.remove('hidden');
                tableContainer.classList.add('hidden');
                renderCards(pageData);
            } else {
                cardsContainer.classList.add('hidden');
                tableContainer.classList.remove('hidden');
                renderTable(pageData);
            }
        }

        function renderCards(projects) {
            const container = document.getElementById('cardsContainer');
            container.innerHTML = '';

            projects.forEach(p => {
                const townColor = townColors[p.town] || 'bg-[#FFFFFF] text-[#38342D] border-[#DCD4C5]';
                const bInfo = buildersMap[p.builder];
                const repLabel = bInfo?.representative ? \`<span class="text-[11px] bg-[#FAF8F5] text-[#7A5338] px-2 py-0.5 rounded-md border border-[#DCD4C5] font-serif-tc font-bold">負責人: \${bInfo.representative}</span>\` : '';

                const s = p.salesStats || {};
                const hasSales = s.hasSalesData && s.soldUnits > 0;
                const isSoldOut = s.isSoldOut || s.salesRate >= 100;
                
                let progressBg = 'bg-[#7A5338]';
                let rateBadgeColor = 'bg-[#F7EFE8] text-[#7A5338] border-[#DECDBE]';
                let rateBadgeText = \`\${s.salesRate}%\`;
                if (isSoldOut) {
                    progressBg = 'bg-[#2C4A24]';
                    rateBadgeColor = 'bg-[#EEF4EC] text-[#2C4A24] border-[#BDD9B4]';
                    rateBadgeText = '完銷 100%';
                } else if (s.salesRate >= 90) {
                    progressBg = 'bg-[#4A5D44]';
                    rateBadgeColor = 'bg-[#EEF4EC] text-[#2C4A24] border-[#BDD9B4]';
                } else if (s.salesRate < 50) {
                    progressBg = 'bg-[#8C6D2B]';
                    rateBadgeColor = 'bg-[#F7F4EB] text-[#594819] border-[#DFCFA2]';
                }

                const card = document.createElement('div');
                card.className = 'wabi-card';
                card.onclick = () => openDetailModal(p.id);

                card.innerHTML = \`
                    <div>
                        <!-- Header: 鄉鎮與總戶數 (下方標示已售戶數) -->
                        <div class="flex items-start justify-between gap-3 mb-2.5">
                            <div class="min-w-0 flex-1 flex flex-col items-start gap-1.5">
                            <span class="badge border \${townColor} text-xs font-bold font-serif-tc">\${p.town || '宜蘭縣'}</span>
                        <!-- Case Name -->
                        <h4 class="text-xl sm:text-[22px] leading-snug font-serif-tc font-black text-[#1C1B18] tracking-wide hover:text-[#7A5338] transition break-words">
                            \${escapeHtml(p.caseName || '未命名建案')}
                        </h4>
                            </div>
                            <div class="text-right shrink-0">
                                <span class="badge bg-[#F7F4EE] text-[#38342D] font-mono border border-[#D5C7B5] font-bold text-xs">
                                    總 \${p.household ? p.household + ' 戶' : '未填'}
                                </span>
                                <div class="text-[11px] font-semibold \${isSoldOut ? 'text-[#2C4A24] font-bold' : (hasSales ? 'text-[#4A5D44]' : 'text-[#7A7366]')} mt-0.5 font-mono">
                                    \${isSoldOut ? \`已完銷 (\${s.soldUnits}戶)\` : (hasSales ? \`已售 \${s.soldUnits} 戶\` : '尚無實登')}
                                </div>
                                \${(p.cancelStats && p.cancelStats.total) ? \`<div class="text-[11px] font-semibold text-[#9B3B2F] mt-0.5 font-mono">解約 \${p.cancelStats.total} 戶</div>\` : ''}
                            </div>
                        </div>

                        <!-- Builder & Representative -->
                        <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
                            <p class="text-xs sm:text-sm text-[#4A463E] font-medium flex items-center gap-1 truncate">
                                <svg class="w-3.5 h-3.5 text-[#7A7366] shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                                <span class="truncate font-semibold">\${escapeHtml(p.builder || '未提供起造人')}</span>
                            </p>
                            \${repLabel}
                        </div>

                        <!-- REAL PRICE SALES & PROGRESS BOX -->
                        <div class="bg-[#FAF8F5] p-2.5 sm:p-3 rounded-xl border border-[#DCD4C5] mb-3 space-y-1.5">
                            <div class="flex items-center justify-between text-xs">
                                <span class="font-serif-tc font-bold text-[#1C1B18] flex items-center gap-1">
                                    <svg class="w-3.5 h-3.5 \${isSoldOut ? 'text-[#2C4A24]' : 'text-[#4A5D44]'}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                    實登銷售：\${hasSales ? (isSoldOut ? \`已售 \${s.soldUnits} / \${s.totalHouseholds} 戶 (完銷)\` : \`已售 \${s.soldUnits} / \${s.totalHouseholds} 戶\`) : '尚無實登交易'}
                                </span>
                                <span class="font-mono font-bold px-1.5 py-0.2 rounded-md border text-[11px] \${rateBadgeColor}">
                                    \${hasSales ? rateBadgeText : '無交易'}
                                </span>
                            </div>
                            
                            <!-- Mini Progress Bar -->
                            <div class="w-full h-1.5 bg-[#EAE4D8] rounded-full overflow-hidden">
                                <div class="h-full \${progressBg} rounded-full" style="width: \${hasSales ? s.salesRate : 0}%"></div>
                            </div>

                            <!-- Price Highlights -->
                            \${hasSales && s.avgPricePerPing ? \`
                            <div class="flex items-center justify-between text-[11px] pt-1 border-t border-[#EAE4D8] text-[#5C564C]">
                                <span>均價：<b class="text-[#7A5338] font-bold text-xs">\${s.avgPricePerPing}</b> 萬/坪</span>
                                <span class="font-mono text-[10.5px]">區間: \${s.minPricePerPing}~\${s.maxPricePerPing}萬</span>
                            </div>
                            \` : \`
                            <div class="text-[11px] text-[#7A7366] pt-0.5">尚未登錄建案實價買賣紀錄</div>
                            \`}

                            <!-- Separate Land Acquisition Cost (🌱 基地購地實價) -->
                            \${p.landStats && p.landStats.hasLandData ? \`
                            <div class="flex items-center justify-between text-[11px] pt-1 border-t border-[#EAE4D8] text-[#2C4A24]">
                                <span class="flex items-center gap-0.5"><span>🌱</span> 基地購地：<b class="font-bold text-xs font-mono">\${p.landStats.avgLandPricePerPing}</b> 萬/坪</span>
                                <span class="font-mono text-[10px] text-[#5C564C]">\${p.landStats.latestLandDate}</span>
                            </div>
                            \` : ''}
                        </div>

                        <!-- Info Rows -->
                        <div class="space-y-1.5 text-xs text-[#423E37] border-t border-[#EBE5DA] pt-2.5 mb-2.5">
                            <div class="flex items-start gap-1.5">
                                <span class="text-[#7A7366] shrink-0 font-medium min-w-[3.2rem]">地點：</span>
                                <span class="text-[#1C1B18] font-medium truncate">\${escapeHtml(p.location || p.mainLand || '無詳細地址')}</span>
                            </div>
                            <div class="flex items-start gap-1.5">
                                <span class="text-[#7A7366] shrink-0 font-medium min-w-[3.2rem]">建照：</span>
                                <span class="text-[#1C1B18] font-medium font-mono">\${p.permitDate ? \`核發 \${p.permitDate}\` : '無核發日'}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Card Footer Actions -->
                    <div class="flex items-center justify-between gap-2 pt-2 border-t border-[#EBE5DA] text-[11px] sm:text-xs">
                        <span class="text-[#6E675B] font-mono truncate">備查: \${p.declareDate || '--'}</span>
                        <div class="flex items-center gap-2 shrink-0">
                            \${p.mainParno ? \`<a class="nlsc-pin-btn" href="\${buildNlscMapUrl(p.mainParno)}" target="_blank" rel="noopener noreferrer" data-copy="\${escapeHtml(p.mainLand || '')}" onclick="event.stopPropagation(); copyParcelAsync(this.dataset.copy)" title="開啟國土測繪雲地籍圖（\${escapeHtml(p.mainLand || '')}）">📍 地籍圖</a>\` : ''}
                            <span class="text-[#7A5338] font-bold flex items-center gap-0.5">
                                實登詳情 ➔
                            </span>
                        </div>
                    </div>
                \`;
                container.appendChild(card);
            });
        }

        function renderTable(projects) {
            const tbody = document.getElementById('tableBody');
            tbody.innerHTML = '';

            projects.forEach(p => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-[#F7F3EB] transition-colors cursor-pointer group';
                tr.onclick = () => openDetailModal(p.id);

                const townColor = townColors[p.town] || 'bg-[#FAF8F5] text-[#38342D] border-[#DCD4C5]';
                const bInfo = buildersMap[p.builder];
                const repBadge = bInfo?.representative ? \`<span class="text-[11px] font-serif-tc font-bold text-[#7A5338] bg-[#F7EFE8] px-1.5 py-0.2 rounded border border-[#DECDBE] ml-1">\${bInfo.representative}</span>\` : '';

                const s = p.salesStats || {};
                const hasSales = s.hasSalesData && s.soldUnits > 0;
                const isSoldOut = s.isSoldOut || s.salesRate >= 100;

                tr.innerHTML = \`
                    <!-- 鄉鎮 -->
                    <td class="py-2.5 px-3 whitespace-nowrap">
                        <span class="badge border \${townColor} text-xs px-2 py-0.2 font-serif-tc font-bold">
                            \${p.town || '宜蘭縣'}
                        </span>
                    </td>
                    <!-- 建案名稱 -->
                    <td class="py-2.5 px-3 font-serif-tc font-black text-xs sm:text-sm text-[#1C1B18] group-hover:text-[#7A5338] whitespace-nowrap transition-colors">
                        \${escapeHtml(p.caseName || '未命名')}
                    </td>
                    <!-- 起造人 / 負責人 -->
                    <td class="py-2.5 px-3 text-[#38342D] font-medium whitespace-nowrap text-xs">
                        <span>\${escapeHtml(p.builder || '--')}</span>
                        \${repBadge}
                    </td>
                    <!-- 戶數規模 (總戶數 + 下方顯示已售戶數) -->
                    <td class="py-2.5 px-2 text-center whitespace-nowrap">
                        <div class="font-mono font-bold text-xs text-[#1C1B18]">\${p.household ? p.household + ' 戶' : '--'}</div>
                        <div class="text-[10.5px] font-semibold \${isSoldOut ? 'text-[#2C4A24] font-bold' : (hasSales ? 'text-[#4A5D44]' : 'text-[#7A7366]')}">
                            \${isSoldOut ? '已完銷' : (hasSales ? \`已售 \${s.soldUnits} 戶\` : '尚無實登')}
                        </div>
                    </td>
                    <!-- 實登銷售率 -->
                    <td class="py-2.5 px-2 text-center whitespace-nowrap">
                        \${hasSales ? (isSoldOut ? \`
                        <span class="font-mono font-bold text-xs text-[#2C4A24] bg-[#EEF4EC] px-2 py-0.5 rounded-md border border-[#BDD9B4]">完銷 100%</span>
                        \` : \`
                        <div class="inline-flex items-center gap-1">
                            <div class="w-10 sm:w-12 h-1.5 bg-[#EAE4D8] rounded-full overflow-hidden">
                                <div class="h-full bg-[#4A5D44] rounded-full" style="width: \${s.salesRate}%"></div>
                            </div>
                            <span class="font-mono font-bold text-xs text-[#4A5D44]">\${s.salesRate}%</span>
                        </div>
                        \`) : \`<span class="text-xs text-[#7A7366]">--</span>\`}
                    </td>
                    <!-- 實登平均單價 -->
                    <td class="py-2.5 px-2 text-center whitespace-nowrap">
                        \${hasSales && s.avgPricePerPing ? \`
                        <div>
                            <span class="font-mono font-bold text-xs text-[#7A5338]">\${s.avgPricePerPing}</span>
                            <span class="text-[10px] text-[#6E675B]">萬/坪</span>
                        </div>
                        \` : \`<span class="text-xs text-[#7A7366]">--</span>\`}
                    </td>
                    <!-- 解約數 -->
                    <td class="py-2.5 px-2 text-center whitespace-nowrap">
                        \${(p.cancelStats && p.cancelStats.total) ? \`
                        <div class="font-mono font-bold text-xs text-[#9B3B2F]">\${p.cancelStats.total} 戶</div>
                        <div class="text-[10px] text-[#7A7366]">全部 \${p.cancelStats.full}・部分 \${p.cancelStats.partial}</div>
                        \` : \`<span class="text-xs text-[#7A7366]">--</span>\`}
                    </td>
                    <!-- 坐落街道 -->
                    <td class="py-2.5 px-3 text-[#423E37] max-w-xs text-xs" title="\${escapeHtml(p.location || p.mainLand || '')}">
                        <div class="flex items-center gap-1.5 min-w-0">
                            <span class="truncate">\${escapeHtml(p.location || p.mainLand || '--')}</span>
                            \${p.mainParno ? \`<a class="nlsc-pin-icon shrink-0" href="\${buildNlscMapUrl(p.mainParno)}" target="_blank" rel="noopener noreferrer" data-copy="\${escapeHtml(p.mainLand || '')}" onclick="event.stopPropagation(); copyParcelAsync(this.dataset.copy)" title="開啟國土測繪雲地籍圖（\${escapeHtml(p.mainLand || '')}）">📍</a>\` : ''}
                        </div>
                    </td>
                    <!-- 建照核發日 -->
                    <td class="py-2.5 px-3 text-[#1C1B18] font-mono font-medium whitespace-nowrap text-xs">
                        \${p.permitDate || '--'}
                    </td>
                \`;
                tbody.appendChild(tr);
            });
        }

        /* ── BUILDERS DIRECTORY: BEAUTIFUL WABI-SABI CARDS & TABLE ── */
        function switchBuilderViewMode(mode) {
            builderViewMode = mode;
            const cardBtn = document.getElementById('builderCardModeBtn');
            const tableBtn = document.getElementById('builderTableModeBtn');
            const cardsBox = document.getElementById('buildersCardsContainer');
            const tableBox = document.getElementById('buildersTableContainer');

            if (mode === 'cards') {
                cardBtn.className = 'px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs font-bold transition';
                tableBtn.className = 'px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition';
                cardsBox.classList.remove('hidden');
                tableBox.classList.add('hidden');
            } else {
                tableBtn.className = 'px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs font-bold transition';
                cardBtn.className = 'px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition';
                tableBox.classList.remove('hidden');
                cardsBox.classList.add('hidden');
            }
            renderBuildersView();
        }

        function renderBuildersView() {
            if (builderViewMode === 'cards') {
                renderBuildersCards();
            } else {
                renderBuildersTable();
            }
        }

        function renderBuildersCards() {
            const container = document.getElementById('buildersCardsContainer');
            container.innerHTML = '';

            filteredBuilders.forEach(b => {
                const card = document.createElement('div');
                card.className = 'wabi-card';

                const repText = b.representative || '未載明';
                const uniText = b.unifiedNo || '個人起造';
                const townsList = (b.towns || []).slice(0, 3).map(t => \`<span class="px-2 py-0.5 bg-[#FAF8F5] text-[#423E37] rounded-md border border-[#DCD4C5] text-[11px]">\${t}</span>\`).join(' ');
                const casesPreview = (b.cases || []).slice(0, 3).map(c => escapeHtml(c.caseName)).join('、');

                card.innerHTML = \`
                    <div>
                        <!-- Header -->
                        <div class="flex items-start justify-between gap-2 mb-2.5">
                            <div>
                                <h3 class="text-base sm:text-lg font-serif-tc font-black text-[#1C1B18] tracking-wide">
                                    \${escapeHtml(b.builderName)}
                                </h3>
                                <div class="flex items-center gap-1.5 mt-0.5">
                                    <span class="text-[11px] font-mono font-semibold text-[#6E675B]">\${uniText}</span>
                                    <span class="text-[10.5px] px-1.5 py-0.2 rounded font-bold \${b.status === '核准設立' ? 'bg-[#EEF4EC] text-[#2C4A24] border border-[#BDD9B4]' : 'bg-[#FAF8F5] text-[#7A7366] border border-[#DCD4C5]'}">
                                        \${b.status || '核准設立'}
                                    </span>
                                </div>
                            </div>
                            <span class="badge bg-[#1C1B18] text-[#FAF8F5] font-mono text-xs shrink-0 font-bold">
                                \${b.caseCount} 案 · \${b.totalHouseholds ? b.totalHouseholds + '戶' : ''}
                            </span>
                        </div>

                        <!-- Key Highlight Grid -->
                        <div class="grid grid-cols-2 gap-2 bg-[#FAF8F5] p-3 rounded-xl border border-[#DCD4C5] mb-3 text-xs">
                            <div>
                                <span class="text-[#6E675B] block font-medium text-[11px]">負責人 / 代表人</span>
                                <span class="text-sm font-serif-tc font-bold text-[#7A5338] mt-0.5 block">
                                    \${escapeHtml(repText)}
                                </span>
                            </div>
                            <div>
                                <span class="text-[#6E675B] block font-medium text-[11px]">登記資本額</span>
                                <span class="text-xs font-semibold text-[#1C1B18] font-mono mt-0.5 block">
                                    \${b.capital || '未提供'}
                                </span>
                            </div>
                        </div>

                        <!-- 推案區域與代表作 -->
                        <div class="space-y-1.5 text-xs text-[#423E37] mb-3">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="text-[#7A7366] shrink-0 text-[11px]">推案區域：</span>
                                \${townsList || '<span class="text-[#7A7366]">宜蘭全縣</span>'}
                            </div>
                            \${casesPreview ? \`
                            <div class="flex items-start gap-1.5 text-[11.5px]">
                                <span class="text-[#7A7366] shrink-0">代表建案：</span>
                                <span class="text-[#1C1B18] font-medium truncate" title="\${casesPreview}">\${casesPreview}</span>
                            </div>
                            \` : ''}
                        </div>
                    </div>

                    <!-- Footer Action -->
                    <div class="pt-2.5 border-t border-[#EBE5DA] flex items-center justify-between text-xs">
                        <span class="text-[#7A7366] text-[11px] truncate max-w-[140px]" title="\${escapeHtml(b.address || '')}">
                            \${escapeHtml(b.address || '未登錄地址')}
                        </span>
                        <button onclick="filterBySpecificBuilder('\${escapeHtml(b.builderName)}')" class="px-3 py-1 bg-[#1C1B18] hover:bg-[#38342D] text-[#FAF8F5] rounded-lg font-semibold text-xs transition shadow-xs">
                            查推案 (\${b.caseCount}) ➔
                        </button>
                    </div>
                \`;
                container.appendChild(card);
            });
        }

        function renderBuildersTable() {
            const tbody = document.getElementById('buildersTableBody');
            tbody.innerHTML = '';

            filteredBuilders.forEach(b => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-[#FAF8F5] transition text-xs sm:text-sm';

                tr.innerHTML = \`
                    <td class="py-3 px-3.5 font-serif-tc font-black text-[#1C1B18]">
                        \${escapeHtml(b.builderName)}
                        \${b.matchedName && b.matchedName !== b.builderName && /股份有限公司|有限公司/.test(b.matchedName) && b.isCompany ? \`<span class="text-[10px] text-[#5C4A2E] bg-[#F7F2E6] px-1.5 py-0.2 rounded border border-[#E3D7B8] ml-1">商工登記現名：\${escapeHtml(b.matchedName)}</span>\` : ''}
                        \${b.status && b.status !== '核准設立' ? \`<span class="text-[10px] text-[#992E2E] bg-[#FDF2F2] px-1.5 py-0.2 rounded border border-[#F5C2C2] ml-1">\${b.status}</span>\` : ''}
                    </td>
                    <td class="py-3 px-3 font-serif-tc font-bold text-[#7A5338] whitespace-nowrap">
                        \${escapeHtml(b.representative || '未提供')}
                    </td>
                    <td class="py-3 px-3 font-mono text-[#423E37] font-semibold whitespace-nowrap text-xs">
                        \${b.unifiedNo || '無/個人'}
                    </td>
                    <td class="py-3 px-2.5 text-center font-mono font-bold text-sm text-[#1C1B18]">
                        \${b.caseCount}
                    </td>
                    <td class="py-3 px-2.5 text-center font-mono text-[#38342D] text-xs">
                        \${b.totalHouseholds ? b.totalHouseholds.toLocaleString() + ' 戶' : '--'}
                    </td>
                    <td class="py-3 px-3 text-xs text-[#423E37] font-mono whitespace-nowrap">
                        \${b.capital || '未提供'}
                    </td>
                    <td class="py-3 px-3 text-xs text-[#6E675B] max-w-xs truncate" title="\${escapeHtml(b.address || '')}">
                        \${escapeHtml(b.address || '未提供')}
                    </td>
                    <td class="py-3 px-3 text-center whitespace-nowrap">
                        <button onclick="filterBySpecificBuilder('\${escapeHtml(b.builderName)}')" class="px-2.5 py-1 bg-[#FFFFFF] border border-[#D0C7B8] hover:bg-[#EAE4D8] text-[#1C1B18] rounded-lg font-bold text-xs transition shadow-xs">
                            查建案 (\${b.caseCount})
                        </button>
                    </td>
                \`;
                tbody.appendChild(tr);
            });
        }

        function filterBuilders() {
            const kw = (document.getElementById('builderKeyword').value || '').trim().toLowerCase();
            if (!kw) {
                filteredBuilders = [...allBuilders];
            } else {
                filteredBuilders = allBuilders.filter(b => {
                    const searchStr = \`\${b.builderName} \${b.representative || ''} \${b.unifiedNo || ''} \${b.address || ''} \${(b.towns || []).join(' ')}\`.toLowerCase();
                    return searchStr.includes(kw);
                });
            }
            renderBuildersView();
        }

        function filterBySpecificBuilder(builderName) {
            switchView('search');
            document.getElementById('filterBuilder').value = builderName;
            document.getElementById('globalKeyword').value = '';
            selectedTown = '全部';
            buildTownPills();
            performSearch();
            window.scrollTo({ top: 350, behavior: 'smooth' });
        }

        function renderPaginationControls(totalPages) {
            const controls = document.getElementById('paginationControls');
            controls.innerHTML = '';
            if (totalPages <= 1) return;

            const prevBtn = document.createElement('button');
            prevBtn.className = \`px-2.5 py-1 rounded-lg border text-xs font-semibold \${currentPage === 1 ? 'opacity-30 cursor-not-allowed bg-[#FAF8F5]' : 'bg-[#FFFFFF] hover:bg-[#EAE4D8] text-[#38342D] border-[#D0C7B8]'}\`;
            prevBtn.innerHTML = '‹ 上頁';
            prevBtn.disabled = currentPage === 1;
            prevBtn.onclick = () => { if (currentPage > 1) { currentPage--; renderResults(); window.scrollTo({top: 200, behavior: 'smooth'}); } };
            controls.appendChild(prevBtn);

            let startP = Math.max(1, currentPage - 2);
            let endP = Math.min(totalPages, startP + 4);
            if (endP - startP < 4) startP = Math.max(1, endP - 4);

            for (let i = startP; i <= endP; i++) {
                const btn = document.createElement('button');
                btn.className = \`px-2.5 py-1 rounded-lg border text-xs font-bold font-mono \${i === currentPage ? 'bg-[#1C1B18] text-[#FAF8F5] border-[#1C1B18] shadow-xs' : 'bg-[#FFFFFF] hover:bg-[#EAE4D8] text-[#38342D] border-[#D0C7B8]'}\`;
                btn.innerText = i;
                btn.onclick = () => { currentPage = i; renderResults(); window.scrollTo({top: 200, behavior: 'smooth'}); };
                controls.appendChild(btn);
            }

            const nextBtn = document.createElement('button');
            nextBtn.className = \`px-2.5 py-1 rounded-lg border text-xs font-semibold \${currentPage === totalPages ? 'opacity-30 cursor-not-allowed bg-[#FAF8F5]' : 'bg-[#FFFFFF] hover:bg-[#EAE4D8] text-[#38342D] border-[#D0C7B8]'}\`;
            nextBtn.innerHTML = '下頁 ›';
            nextBtn.disabled = currentPage === totalPages;
            nextBtn.onclick = () => { if (currentPage < totalPages) { currentPage++; renderResults(); window.scrollTo({top: 200, behavior: 'smooth'}); } };
            controls.appendChild(nextBtn);
        }

        function switchResultMode(mode) {
            resultViewMode = mode;
            const cardBtn = document.getElementById('viewCardBtn');
            const tableBtn = document.getElementById('viewTableBtn');
            if (mode === 'cards') {
                cardBtn.className = 'px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs transition flex items-center gap-1 font-bold';
                tableBtn.className = 'px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition flex items-center gap-1';
            } else {
                tableBtn.className = 'px-3 py-1 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs transition flex items-center gap-1 font-bold';
                cardBtn.className = 'px-3 py-1 rounded-lg text-[#5C564C] hover:text-[#1C1B18] transition flex items-center gap-1';
            }
            updateSortUI();
            renderResults();
        }

        function switchView(view) {
            currentView = view;
            const searchView = document.getElementById('searchView');
            const buildersView = document.getElementById('buildersView');
            const statsView = document.getElementById('statsView');
            const updateView = document.getElementById('updateView');
            const kpiSection = document.getElementById('kpiMetricsSection');

            const searchBtn = document.getElementById('tabSearchBtn');
            const buildersBtn = document.getElementById('tabBuildersBtn');
            const statsBtn = document.getElementById('tabStatsBtn');
            const updateBtn = document.getElementById('tabUpdateBtn');

            [searchBtn, buildersBtn, statsBtn, updateBtn].forEach(btn => {
                if (btn) btn.className = 'px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl text-[#38342D] hover:bg-[#EAE4D8] border border-[#DCD4C5] bg-[#FFFFFF] flex items-center justify-center gap-1 sm:gap-1.5 transition';
            });

            if (searchView) searchView.classList.add('hidden');
            if (buildersView) buildersView.classList.add('hidden');
            if (statsView) statsView.classList.add('hidden');
            if (updateView) updateView.classList.add('hidden');

            if (view === 'update') {
                if (kpiSection) kpiSection.classList.add('hidden');
                if (updateView) updateView.classList.remove('hidden');
                if (updateBtn) updateBtn.className = 'px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#1C1B18] text-[#FAF8F5] flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs';
                renderWeeklyUpdateView();
            } else {
                if (kpiSection) kpiSection.classList.remove('hidden');
                if (view === 'search') {
                    if (searchView) searchView.classList.remove('hidden');
                    if (searchBtn) searchBtn.className = 'px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#1C1B18] text-[#FAF8F5] flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs';
                } else if (view === 'builders') {
                    if (buildersView) buildersView.classList.remove('hidden');
                    if (buildersBtn) buildersBtn.className = 'px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#1C1B18] text-[#FAF8F5] flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs';
                    renderBuildersView();
                } else {
                    if (kpiSection) kpiSection.classList.add('hidden');
                    if (statsView) statsView.classList.remove('hidden');
                    if (statsBtn) statsBtn.className = 'px-2 sm:px-4 py-1.5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl bg-[#1C1B18] text-[#FAF8F5] flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-xs';
                    renderStatsCharts();
                }
            }

            if (window.history && window.history.replaceState) {
                const curHash = (window.location.hash || '').replace('#', '').toLowerCase();
                if (curHash !== view) {
                    window.history.replaceState(null, '', '#' + view);
                }
            }
        }

        function renderWeeklyUpdateView() {
            // 1. Render Section 1: Top 10 Hot Selling Projects
            renderTopHotSellingProjects('updateTopHotProjectsTableBody');
            renderTopCancelProjects('updateTopCancelProjectsTableBody');
            renderTopPriceProjects('updateTopPriceProjectsTableBody');

            // 2. Render Section 3: Recent 5 Pre-sale Buildcases (最新備查建案登錄 依序五名 表格版)
            const sortedByDeclare = [...allProjects].filter(p => p.declareDateRaw || p.declareDate);
            sortedByDeclare.sort((a, b) => {
                const da = String(a.declareDateRaw || a.declareDate || '');
                const db = String(b.declareDateRaw || b.declareDate || '');
                return db.localeCompare(da);
            });
            const recentProjects = sortedByDeclare.slice(0, 5);

            const tableBody = document.getElementById('updateNewProjectsTableBody');
            if (tableBody) {
                tableBody.innerHTML = '';
                recentProjects.forEach((p, idx) => {
                    const bInfo = buildersMap[p.builder] || {};
                    const rep = (bInfo.representative || bInfo.rep) ? ('<span class="text-[10.5px] font-serif-tc font-bold text-[#7A5338] bg-[#F7EFE8] px-1.5 py-0.2 rounded border border-[#DECDBE] ml-1">' + escapeHtml(bInfo.representative || bInfo.rep) + '</span>') : '';
                    const s = p.salesStats || {};
                    const l = p.landStats || {};
                    const hasSales = s.hasSalesData && s.soldUnits > 0;
                    const townColor = townColors[p.town] || 'bg-[#FFFFFF] text-[#38342D] border-[#DCD4C5]';

                    let rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#FAF8F5] text-[#5C564C] border border-[#D5C7B5]">' + (idx + 1) + '</span>';
                    if (idx === 0) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E5C392] text-[#4A2F1C] shadow-xs">🥇</span>';
                    else if (idx === 1) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#D8D2C4] text-[#2C2924] shadow-xs">🥈</span>';
                    else if (idx === 2) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E8C5A8] text-[#592D14] shadow-xs">🥉</span>';

                    let salesTag = '';
                    if (hasSales) {
                        salesTag = '<div class="font-mono text-xs font-semibold text-[#1C1B18]">' + s.soldUnits + ' / ' + (p.household || s.totalHouseholds) + ' 戶</div>' +
                                   '<div class="text-[10.5px] font-bold ' + (s.isSoldOut ? 'text-[#2C4A24]' : 'text-[#4A5D44]') + '">' + (s.isSoldOut ? '完銷 100%' : (s.salesRate + '%')) + '</div>';
                    } else {
                        salesTag = '<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-[#FAF8F5] text-[#7A7366] border border-[#DCD4C5]">尚無成交揭露</span>';
                    }

                    const landSubtext = l.hasLandData ? ('<span class="font-mono font-bold text-xs text-[#2C4A24]">' + l.avgLandPricePerPing + ' 萬/坪</span>') : '<span class="text-xs text-[#A8A090]">--</span>';

                    const row = document.createElement('tr');
                    row.className = 'hover:bg-[#F7F3EB] transition-colors cursor-pointer group';
                    row.onclick = () => openDetailModal(p.id);

                    row.innerHTML = 
                        '<td class="py-3 px-3 text-center whitespace-nowrap font-mono">' + rankBadge + '</td>' +
                        '<td class="py-3 px-3 whitespace-nowrap">' +
                            '<span class="badge border ' + townColor + ' text-xs px-2 py-0.2 font-serif-tc font-bold">' +
                                escapeHtml(p.town || '宜蘭縣') +
                            '</span>' +
                        '</td>' +
                        '<td class="py-3 px-3.5 font-serif-tc font-black text-xs sm:text-sm text-[#1C1B18] group-hover:text-[#7A5338] whitespace-nowrap transition-colors">' +
                            escapeHtml(p.caseName || '未命名') +
                        '</td>' +
                        '<td class="py-3 px-3 text-[#38342D] font-medium whitespace-nowrap text-xs">' +
                            '<span>' + escapeHtml(p.builder || '--') + '</span>' +
                            rep +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap font-mono font-black text-xs sm:text-sm text-[#1C1B18]">' +
                            escapeHtml(p.declareDate || p.declareDateRaw || '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap font-mono text-xs text-[#38342D]">' +
                            escapeHtml(p.permitDate || p.permitDateRaw || '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap font-mono font-black text-xs sm:text-sm text-[#7A5338]">' +
                            (p.household || '--') + ' 戶' +
                        '</td>' +
                        '<td class="py-3 px-3 text-xs font-mono text-[#5C564C] whitespace-nowrap">' +
                            escapeHtml(p.permitNo || '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-xs text-[#38342D] max-w-[200px] truncate" title="' + escapeHtml(p.mainLand || '') + '">' +
                            escapeHtml(p.mainLand || '未載明') +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                            salesTag +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                            landSubtext +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                            '<button onclick="openDetailModal(' + p.id + '); event.stopPropagation();" class="text-xs font-semibold text-[#7A5338] hover:text-[#4A2F1C] bg-[#F7EFE8] hover:bg-[#EAE0D4] px-2.5 py-1 rounded-lg transition border border-[#DECDBE]">' +
                                '詳情 ➔' +
                            '</button>' +
                        '</td>';
                    tableBody.appendChild(row);
                });
            }

            // 3. Render Section 4: Recent 30 Transactions (固定近期30筆)
            const allTx = [];
            allProjects.forEach(p => {
                const s = p.salesStats || {};
                const txList = s.transactions || [];
                txList.forEach(t => {
                    allTx.push({
                        projectId: p.id,
                        caseName: p.caseName,
                        town: p.town,
                        builder: p.builder,
                        ...t
                    });
                });
            });

            // Sort all transactions by date descending and take top 30
            allTx.sort((a, b) => String(b.dateRoc || '').localeCompare(String(a.dateRoc || '')));
            const recentTx = allTx.slice(0, 30);

            const txTableBody = document.getElementById('updateNewTxTableBody');
            if (txTableBody) {
                txTableBody.innerHTML = '';
                recentTx.forEach(t => {
                    const bInfo = buildersMap[t.builder] || {};
                    const rep = (bInfo.representative || bInfo.rep) ? (' (' + (bInfo.representative || bInfo.rep) + ')') : '';
                    
                    const row = document.createElement('tr');
                    row.className = 'hover:bg-[#FAF8F5] transition text-xs sm:text-sm cursor-pointer';
                    row.onclick = (event) => {
                        if (!event.target.closest('a,button')) openDetailModal(t.projectId);
                    };
                    row.innerHTML = 
                        '<td class="py-3 px-3 text-center whitespace-nowrap font-mono font-bold text-[#1C1B18]">' +
                            escapeHtml(t.dateRoc || '') +
                        '</td>' +
                        '<td class="py-3 px-3 whitespace-nowrap">' +
                            '<span class="px-2 py-0.5 rounded text-xs font-bold bg-[#EAE4D8] text-[#38342D]">' + escapeHtml(t.town) + '</span>' +
                        '</td>' +
                        '<td class="py-3 px-3.5 whitespace-nowrap font-bold text-[#1C1B18]">' +
                            '<a href="javascript:void(0)" onclick="openDetailModal(' + t.projectId + ')" class="hover:text-[#4A5D44] hover:underline flex items-center gap-1">' +
                                escapeHtml(t.caseName) +
                            '</a>' +
                        '</td>' +
                        '<td class="py-3 px-3 whitespace-nowrap text-xs text-[#5C564C]">' +
                            escapeHtml(t.builder) + escapeHtml(rep) +
                        '</td>' +
                        '<td class="py-3 px-3 text-[#38342D] max-w-[220px] truncate" title="' + escapeHtml(t.unit || '') + '">' +
                            escapeHtml(t.unit || '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-right font-mono text-[#38342D] whitespace-nowrap">' +
                            (t.areaPing ? t.areaPing + ' 坪' : '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-right font-mono font-bold text-[#7A5338] whitespace-nowrap">' +
                            (t.pricePerPing ? t.pricePerPing + ' 萬/坪' : '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-right font-mono font-black text-[#1C1B18] whitespace-nowrap">' +
                            (t.totalPrice ? t.totalPrice.toLocaleString() + ' 萬' : '--') +
                        '</td>' +
                        '<td class="py-3 px-3 text-center text-xs text-[#6E675B] whitespace-nowrap">' +
                            escapeHtml(t.layout || '') + (t.parking ? ' | ' + escapeHtml(t.parking) : '') +
                        '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                            '<button onclick="openDetailModal(' + t.projectId + ')" class="px-2.5 py-1 text-xs font-bold rounded-md bg-[#1C1B18] text-[#FAF8F5] hover:bg-[#4A5D44] transition shadow-2xs">' +
                                '查看' +
                            '</button>' +
                        '</td>';
                    txTableBody.appendChild(row);
                });
            }
        }

        function renderTopPriceProjects(targetTableId) {
            if (!targetTableId) targetTableId = 'updateTopPriceProjectsTableBody';
            const tbody = document.getElementById(targetTableId);
            if (!tbody) return;
            tbody.innerHTML = '';

            function calculateMedian(arr) {
                if (!arr || arr.length === 0) return 0;
                const sorted = [...arr].sort((a, b) => a - b);
                const mid = Math.floor(sorted.length / 2);
                if (sorted.length % 2 !== 0) {
                    return Math.round(sorted[mid] * 10) / 10;
                } else {
                    return Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;
                }
            }

            // 計算各建案成交單價中位數
            allProjects.forEach(p => {
                const s = p.salesStats;
                if (s && s.transactions && s.transactions.length > 0) {
                    const prices = s.transactions.map(t => Number(t.pricePerPing)).filter(v => !isNaN(v) && v > 0);
                    s.medianPricePerPing = calculateMedian(prices);
                } else if (s && s.avgPricePerPing) {
                    s.medianPricePerPing = s.avgPricePerPing;
                } else if (s) {
                    s.medianPricePerPing = 0;
                }
            });

            const candidates = allProjects.filter(p => p.salesStats && p.salesStats.medianPricePerPing > 0);
            // 以成交單價中位數排名 (若相同以平均單價次之排序)
            candidates.sort((a, b) => {
                if (b.salesStats.medianPricePerPing !== a.salesStats.medianPricePerPing) {
                    return b.salesStats.medianPricePerPing - a.salesStats.medianPricePerPing;
                }
                return (b.salesStats.avgPricePerPing || 0) - (a.salesStats.avgPricePerPing || 0);
            });

            const top10 = candidates.slice(0, 10);

            top10.forEach((p, idx) => {
                const s = p.salesStats;
                const l = p.landStats || {};
                const bInfo = buildersMap[p.builder] || {};
                const townColor = townColors[p.town] || 'bg-[#FFFFFF] text-[#38342D] border-[#DCD4C5]';

                let rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#FAF8F5] text-[#5C564C] border border-[#D5C7B5]">' + (idx + 1) + '</span>';
                if (idx === 0) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E5C392] text-[#4A2F1C] shadow-xs">🥇</span>';
                else if (idx === 1) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#D8D2C4] text-[#2C2924] shadow-xs">🥈</span>';
                else if (idx === 2) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E8C5A8] text-[#592D14] shadow-xs">🥉</span>';

                const rep = (bInfo.representative || bInfo.rep) ? '<span class="text-[10.5px] font-serif-tc font-bold text-[#7A5338] bg-[#F7EFE8] px-1.5 py-0.2 rounded border border-[#DECDBE] ml-1">' + escapeHtml(bInfo.representative || bInfo.rep) + '</span>' : '';

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-[#F7F3EB] transition-colors cursor-pointer group';
                tr.onclick = () => openDetailModal(p.id);

                // 單價區間
                const priceRangeStr = (s.minPricePerPing && s.maxPricePerPing && s.minPricePerPing !== s.maxPricePerPing)
                    ? (s.minPricePerPing + ' ~ ' + s.maxPricePerPing + ' 萬/坪')
                    : (s.medianPricePerPing ? (s.medianPricePerPing + ' 萬/坪') : '--');

                // 總價區間與均價
                let totalRangeStr = '--';
                if (s.minTotalPrice && s.maxTotalPrice && s.minTotalPrice !== s.maxTotalPrice) {
                    totalRangeStr = s.minTotalPrice.toLocaleString() + ' ~ ' + s.maxTotalPrice.toLocaleString() + ' 萬';
                } else if (s.minTotalPrice || s.maxTotalPrice) {
                    totalRangeStr = (s.minTotalPrice || s.maxTotalPrice).toLocaleString() + ' 萬';
                } else if (s.avgTotalPrice) {
                    totalRangeStr = Math.round(s.avgTotalPrice).toLocaleString() + ' 萬';
                }

                // 最新成交時間
                const latestDate = s.latestTransactionDate || '--';

                const avgPriceSubtext = s.avgPricePerPing ? '<div class="text-[10.5px] text-[#8C8477] font-mono">均價 ' + s.avgPricePerPing + ' 萬</div>' : '';
                const avgTotalSubtext = s.avgTotalPrice ? '<div class="text-[10.5px] text-[#7A7366] font-mono">均總 ' + Math.round(s.avgTotalPrice).toLocaleString() + ' 萬</div>' : '';
                const landSubtext = l.hasLandData ? '<span class="font-mono font-bold text-xs text-[#2C4A24]">' + l.avgLandPricePerPing + ' 萬/坪</span>' : '<span class="text-xs text-[#A8A090]">--</span>';
                const salesRateClass = s.isSoldOut ? 'text-[#2C4A24]' : 'text-[#4A5D44]';
                const salesRateText = s.isSoldOut ? '完銷 100%' : (s.salesRate + '%');

                tr.innerHTML = 
                    '<td class="py-3 px-3 text-center whitespace-nowrap font-mono">' + rankBadge + '</td>' +
                    '<td class="py-3 px-3 whitespace-nowrap">' +
                        '<span class="badge border ' + townColor + ' text-xs px-2 py-0.2 font-serif-tc font-bold">' +
                            escapeHtml(p.town || '宜蘭縣') +
                        '</span>' +
                    '</td>' +
                    '<td class="py-3 px-3.5 font-serif-tc font-black text-xs sm:text-sm text-[#1C1B18] group-hover:text-[#7A5338] whitespace-nowrap transition-colors">' +
                        escapeHtml(p.caseName || '未命名') +
                    '</td>' +
                    '<td class="py-3 px-3 text-[#38342D] font-medium whitespace-nowrap text-xs">' +
                        '<span>' + escapeHtml(p.builder || '--') + '</span>' +
                        rep +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-mono text-xs font-semibold text-[#1C1B18]">' + latestDate + '</span>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-serif-tc font-black text-sm sm:text-base text-[#7A5338]">' + (s.medianPricePerPing ? s.medianPricePerPing + ' 萬/坪' : '--') + '</span>' +
                        avgPriceSubtext +
                    '</td>' +
                    '<td class="py-3 px-3 text-center font-mono text-xs text-[#5C564C] whitespace-nowrap">' +
                        priceRangeStr +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-mono font-bold text-xs sm:text-sm text-[#1C1B18]">' + totalRangeStr + '</span>' +
                        avgTotalSubtext +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<div class="font-mono text-xs font-semibold text-[#1C1B18]">' + s.soldUnits + ' / ' + (p.household || s.totalHouseholds) + ' 戶</div>' +
                        '<div class="text-[10.5px] font-bold ' + salesRateClass + '">' + salesRateText + '</div>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        landSubtext +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<button onclick="openDetailModal(' + p.id + '); event.stopPropagation();" class="text-xs font-semibold text-[#7A5338] hover:text-[#4A2F1C] bg-[#F7EFE8] hover:bg-[#EAE0D4] px-2.5 py-1 rounded-lg transition border border-[#DECDBE]">' +
                            '詳情 ➔' +
                        '</button>' +
                    '</td>';
                tbody.appendChild(tr);
            });
        }

        // ==========================================
        // 十大解約建案排行榜：與熱銷榜相同時段（本站更新日回推 6 個月），依解約日期計算
        // ==========================================
        // 熱銷榜與解約榜共用的統計起點＝本站更新日回推 6 個月。
        // 更新日在產生頁面時直接寫入（SITE_UPDATE_DATE），每期排程更新會自動換成新的日期，不讀畫面文字、也不用瀏覽當天。
        const SITE_UPDATE_DATE = '${updateDateStr}';
        function getRankingCutoffDate() {
            const parts = String(SITE_UPDATE_DATE).split('/').map(n => parseInt(n, 10));
            let base = (parts.length === 3 && parts.every(n => !isNaN(n))) ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
            return new Date(base.getFullYear(), base.getMonth() - 6, base.getDate());
        }

        function computeCancelRanking() {
            const cutoff = getRankingCutoffDate();
            const pad = n => (n < 10 ? '0' : '') + n;
            const cutStr = cutoff.getFullYear() + '-' + pad(cutoff.getMonth() + 1) + '-' + pad(cutoff.getDate());
            const list = [];
            allProjects.forEach(p => {
                const cs = p.cancelStats;
                if (!cs || !Array.isArray(cs.list) || cs.list.length === 0) return;
                const recent = cs.list.filter(c => c.cancelDate && c.cancelDate >= cutStr);
                if (recent.length === 0) return;
                const full = recent.filter(c => c.kind === '全部').length;
                const latest = recent.map(c => c.cancelDate).sort().pop();
                const sold = (p.salesStats && p.salesStats.soldUnits) || 0;
                list.push({
                    project: p,
                    recentCount: recent.length,
                    recentFull: full,
                    recentPartial: recent.length - full,
                    latestCancel: latest,
                    totalCancel: cs.total || cs.list.length,
                    soldUnits: sold,
                    cancelRatio: sold > 0 ? Math.round((cs.total || cs.list.length) / sold * 1000) / 10 : null
                });
            });
            // 排名：近6個月解約戶數 → 全部解約較多者 → 最近解約日較新者 → 累計解約較多者 → 建案名稱
            list.sort((a, b) => (b.recentCount - a.recentCount) || (b.recentFull - a.recentFull) ||
                b.latestCancel.localeCompare(a.latestCancel) || (b.totalCancel - a.totalCancel) ||
                String(a.project.caseName || '').localeCompare(String(b.project.caseName || ''), 'zh-Hant'));
            return { cutoff: cutoff, cutStr: cutStr, list: list };
        }

        function adToRocStr(ad) {
            const m = String(ad || '').match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
            return m ? ((parseInt(m[1]) - 1911) + '/' + m[2] + '/' + m[3]) : (ad || '--');
        }

        function renderTopCancelProjects(targetTableId) {
            const tbody = document.getElementById(targetTableId || 'updateTopCancelProjectsTableBody');
            if (!tbody) return;
            tbody.innerHTML = '';
            const res = computeCancelRanking();
            const top10 = res.list.slice(0, 10);
            const note = document.getElementById('cancelRankNote');
            const cutRoc = adToRocStr(res.cutStr);

            if (top10.length === 0) {
                tbody.innerHTML = '<tr><td colspan="9" class="py-6 text-center text-xs text-[#6E675B]">' + cutRoc + ' 以來無解約註記紀錄</td></tr>';
            }

            top10.forEach((item, idx) => {
                const p = item.project;
                const s = p.salesStats || {};
                const bInfo = buildersMap[p.builder] || {};
                const townColor = townColors[p.town] || 'bg-[#FFFFFF] text-[#38342D] border-[#DCD4C5]';

                let rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#FAF8F5] text-[#5C564C] border border-[#D5C7B5]">' + (idx + 1) + '</span>';
                if (idx === 0) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E5C392] text-[#4A2F1C] shadow-xs">🥇</span>';
                else if (idx === 1) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#D8D2C4] text-[#2C2924] shadow-xs">🥈</span>';
                else if (idx === 2) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E8C5A8] text-[#592D14] shadow-xs">🥉</span>';

                const rep = (bInfo.representative || bInfo.rep) ? ('<span class="text-[10.5px] font-serif-tc font-bold text-[#7A5338] bg-[#F7EFE8] px-1.5 py-0.2 rounded border border-[#DECDBE] ml-1">' + escapeHtml(bInfo.representative || bInfo.rep) + '</span>') : '';
                const hh = p.household || s.totalHouseholds || '--';
                const salesRateText = s.isSoldOut ? '完銷 100%' : ((s.salesRate != null ? s.salesRate : '--') + '%');
                const salesRateClass = s.isSoldOut ? 'text-[#2C4A24]' : 'text-[#4A5D44]';
                const splitText = '全部 ' + item.recentFull + '・部分 ' + item.recentPartial;
                const ratioText = item.cancelRatio != null ? ('占已售 ' + item.cancelRatio + '%') : '尚無已售';

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-[#F7F3EB] transition-colors cursor-pointer group';
                tr.onclick = () => openDetailModal(p.id);
                tr.innerHTML =
                    '<td class="py-3 px-3 text-center whitespace-nowrap font-mono">' + rankBadge + '</td>' +
                    '<td class="py-3 px-3 whitespace-nowrap"><span class="badge border ' + townColor + ' text-xs px-2 py-0.2 font-serif-tc font-bold">' + escapeHtml(p.town || '宜蘭縣') + '</span></td>' +
                    '<td class="py-3 px-3.5 font-serif-tc font-black text-xs sm:text-sm text-[#1C1B18] group-hover:text-[#7A5338] whitespace-nowrap transition-colors">' + escapeHtml(p.caseName || '未命名') + '</td>' +
                    '<td class="py-3 px-3 text-[#38342D] font-medium whitespace-nowrap text-xs"><span>' + escapeHtml(p.builder || '--') + '</span>' + rep + '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap font-mono text-xs text-[#38342D]">' + escapeHtml(adToRocStr(item.latestCancel)) + '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-mono font-black text-xs sm:text-sm text-[#9B3B2F] bg-[#FBEDEC] px-2.5 py-1 rounded-full border border-[#EBC7C2]">' + item.recentCount + ' 戶</span>' +
                        '<div class="text-[10.5px] text-[#6E675B] mt-1">' + splitText + '</div>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<div class="font-mono text-xs font-semibold text-[#1C1B18]">' + item.totalCancel + ' / ' + item.soldUnits + ' 戶</div>' +
                        '<div class="text-[10.5px] font-bold text-[#9B3B2F]">' + ratioText + '</div>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<div class="font-mono text-xs font-semibold text-[#1C1B18]">' + (s.soldUnits || 0) + ' / ' + hh + ' 戶</div>' +
                        '<div class="text-[10.5px] font-bold ' + salesRateClass + '">' + salesRateText + '</div>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<button onclick="openDetailModal(' + p.id + '); event.stopPropagation();" class="text-xs font-semibold text-[#7A5338] hover:text-[#4A2F1C] bg-[#F7EFE8] hover:bg-[#EAE0D4] px-2.5 py-1 rounded-lg transition border border-[#DECDBE]">詳情 ➔</button>' +
                    '</td>';
                tbody.appendChild(tr);
            });

            const badgeText = document.getElementById('cancelRankBadgeText');
            if (badgeText) badgeText.textContent = top10.length >= 10 ? '近 6 個月解約 Top 10' : ('近 6 個月解約 ' + top10.length + ' 案');
            if (note) {
                let t = '統計區間：' + cutRoc + ' 起（以本站更新日 ' + adToRocStr(SITE_UPDATE_DATE.replace(/\\//g, '-')) + ' 回推 6 個月，依解約日期）。「累計解約／已售」為全案歷來解約戶數對照目前實登已售戶數。';
                if (top10.length < 10) t += ' 目前區間內僅 ' + res.list.length + ' 個建案有解約註記，故列出全部 ' + res.list.length + ' 案（不足十名）。';
                t += ' 解約註記由內政部於實登資料事後補登，近期解約可能尚未出現，會隨每期更新自動重算。';
                note.textContent = t;
            }
        }

        function renderTopHotSellingProjects(targetTableId) {
            if (!targetTableId) targetTableId = 'updateTopHotProjectsTableBody';
            const tbody = document.getElementById(targetTableId);
            if (!tbody) return;
            tbody.innerHTML = '';

            function rocToDate(rocStr) {
                if (!rocStr) return null;
                const parts = rocStr.split('/');
                if (parts.length < 3) return null;
                const yr = parseInt(parts[0]) + 1911;
                const m = parseInt(parts[1]) - 1;
                const d = parseInt(parts[2]);
                return new Date(yr, m, d);
            }

            // 統計截止點：與十大解約榜共用 getRankingCutoffDate()，確保兩榜時段完全一致
            const cutoffDate = getRankingCutoffDate();

            const candidates = [];

            allProjects.forEach(p => {
                const s = p.salesStats;
                if (!s || !s.transactions) return;

                const recentTx = s.transactions.filter(t => {
                    const isPark = t.isParking || t.layout === '獨立車位' || t.source === '預售車位';
                    if (isPark) return false;
                    const d = rocToDate(t.dateRoc);
                    return d && d >= cutoffDate;
                });

                if (recentTx.length > 0) {
                    candidates.push({
                        project: p,
                        recentCount: recentTx.length,
                        latestDate: recentTx[0].dateRoc,
                        soldUnits: s.soldUnits,
                        totalHouseholds: p.household || s.totalHouseholds,
                        salesRate: s.salesRate,
                        isSoldOut: s.isSoldOut,
                        avgPrice: s.avgPricePerPing
                    });
                }
            });

            candidates.sort((a, b) => {
                if (b.recentCount !== a.recentCount) return b.recentCount - a.recentCount;
                return (b.latestDate || '').localeCompare(a.latestDate || '');
            });

            const top10 = candidates.slice(0, 10);

            top10.forEach((item, idx) => {
                const p = item.project;
                const s = p.salesStats;
                const l = p.landStats || {};
                const bInfo = buildersMap[p.builder] || {};
                const townColor = townColors[p.town] || 'bg-[#FFFFFF] text-[#38342D] border-[#DCD4C5]';

                let rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#FAF8F5] text-[#5C564C] border border-[#D5C7B5]">' + (idx + 1) + '</span>';
                if (idx === 0) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E5C392] text-[#4A2F1C] shadow-xs">🥇</span>';
                else if (idx === 1) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#D8D2C4] text-[#2C2924] shadow-xs">🥈</span>';
                else if (idx === 2) rankBadge = '<span class="w-6 h-6 rounded-full inline-flex items-center justify-center font-bold text-xs bg-[#E8C5A8] text-[#592D14] shadow-xs">🥉</span>';

                const rep = (bInfo.representative || bInfo.rep) ? ('<span class="text-[10.5px] font-serif-tc font-bold text-[#7A5338] bg-[#F7EFE8] px-1.5 py-0.2 rounded border border-[#DECDBE] ml-1">' + escapeHtml(bInfo.representative || bInfo.rep) + '</span>') : '';

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-[#F7F3EB] transition-colors cursor-pointer group';
                tr.onclick = () => openDetailModal(p.id);

                const landSubtext = l.hasLandData ? ('<span class="font-mono font-bold text-xs text-[#2C4A24]">' + l.avgLandPricePerPing + ' 萬/坪</span>') : '<span class="text-xs text-[#A8A090]">--</span>';
                const salesRateClass = item.isSoldOut ? 'text-[#2C4A24]' : 'text-[#4A5D44]';
                const salesRateText = item.isSoldOut ? '完銷 100%' : (s.salesRate + '%');

                tr.innerHTML = 
                    '<td class="py-3 px-3 text-center whitespace-nowrap font-mono">' + rankBadge + '</td>' +
                    '<td class="py-3 px-3 whitespace-nowrap">' +
                        '<span class="badge border ' + townColor + ' text-xs px-2 py-0.2 font-serif-tc font-bold">' +
                            escapeHtml(p.town || '宜蘭縣') +
                        '</span>' +
                    '</td>' +
                    '<td class="py-3 px-3.5 font-serif-tc font-black text-xs sm:text-sm text-[#1C1B18] group-hover:text-[#7A5338] whitespace-nowrap transition-colors">' +
                        escapeHtml(p.caseName || '未命名') +
                    '</td>' +
                    '<td class="py-3 px-3 text-[#38342D] font-medium whitespace-nowrap text-xs">' +
                        '<span>' + escapeHtml(p.builder || '--') + '</span>' +
                        rep +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap font-mono text-xs text-[#38342D]">' +
                        escapeHtml(item.latestDate || '--') +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-mono font-black text-xs sm:text-sm text-[#2C4A24] bg-[#EEF5EC] px-2.5 py-1 rounded-full border border-[#BDD9B4]">+' + item.recentCount + ' 戶</span>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<div class="font-mono text-xs font-semibold text-[#1C1B18]">' + s.soldUnits + ' / ' + (p.household || s.totalHouseholds) + ' 戶</div>' +
                        '<div class="text-[10.5px] font-bold ' + salesRateClass + '">' + salesRateText + '</div>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<span class="font-serif-tc font-bold text-xs sm:text-sm text-[#7A5338]">' + (s.avgPricePerPing ? s.avgPricePerPing + ' 萬/坪' : '--') + '</span>' +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        landSubtext +
                    '</td>' +
                    '<td class="py-3 px-3 text-center whitespace-nowrap">' +
                        '<button onclick="openDetailModal(' + p.id + '); event.stopPropagation();" class="text-xs font-semibold text-[#7A5338] hover:text-[#4A2F1C] bg-[#F7EFE8] hover:bg-[#EAE0D4] px-2.5 py-1 rounded-lg transition border border-[#DECDBE]">' +
                            '詳情 ➔' +
                        '</button>' +
                    '</td>';
                tbody.appendChild(tr);
            });
        }


        // ==========================================
        // RESEARCH DASHBOARD & PRICE PREDICTION LOGIC
        // ==========================================
        let researchDataList = [];
        let currentResearchStatus = 'all';
        let currentResearchSortKey = 'avgLandPrice';
        let currentResearchSortDir = 'desc';

        function initResearchView() {
            if (!window.RESEARCH_PROJECTS || window.RESEARCH_PROJECTS.length === 0) return;
            researchDataList = window.RESEARCH_PROJECTS;

            // 1. Populate Town Filter
            const rTownSelect = document.getElementById('rTownFilter');
            if (rTownSelect && rTownSelect.options.length <= 1) {
                const townCounts = {};
                researchDataList.forEach(d => {
                    const t = d.town || '其他';
                    townCounts[t] = (townCounts[t] || 0) + 1;
                });
                const sortedTowns = Object.entries(townCounts).sort((a, b) => b[1] - a[1]);
                sortedTowns.forEach(([town, cnt]) => {
                    const opt = document.createElement('option');
                    opt.value = town;
                    opt.innerText = town + ' (' + cnt + ')';
                    rTownSelect.appendChild(opt);
                });
            }

            // 2. Populate Township Matrix Table
            const matrixBody = document.getElementById('researchTownMatrixBody');
            if (matrixBody && window.TOWNSHIP_MATRIX) {
                matrixBody.innerHTML = window.TOWNSHIP_MATRIX.map(t => {
                    return '<tr class="hover:bg-[#FAF8F5] transition text-xs sm:text-sm">' +
                        '<td class="py-3 px-3.5 font-bold text-[#1C1B18] whitespace-nowrap">' + t.town + '</td>' +
                        '<td class="py-3 px-3 text-center whitespace-nowrap"><span class="inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EBF5FB] text-[#2874A6] border border-[#AED6F1]">' + t.count + ' 案</span></td>' +
                        '<td class="py-3 px-3 text-right font-medium text-[#8C6D2B] font-mono whitespace-nowrap">' + t.avgLand + ' 萬/坪</td>' +
                        '<td class="py-3 px-3 text-right font-bold text-[#1C1B18] font-mono whitespace-nowrap">' + t.avgSales + ' 萬/坪</td>' +
                        '<td class="py-3 px-3 text-center font-bold text-[#7A5338] font-mono whitespace-nowrap">' + t.avgRatio + ' 倍</td>' +
                        '<td class="py-3 px-3 text-center text-[#6E675B] font-mono whitespace-nowrap">' + (t.avgMonths ? t.avgMonths + ' 個月' : '--') + '</td>' +
                        '<td class="py-3 px-4 text-xs text-[#5C564C] min-w-[200px] leading-relaxed">' + (t.notes || '--') + '</td>' +
                    '</tr>';
                }).join('');
            }

            // 3. Render Table
            applyResearchFilters();
        }

        function filterResearchStatus(status) {
            currentResearchStatus = status;
            ['all', 'sold', 'reserve'].forEach(s => {
                const btn = document.getElementById('rBtnStatus' + s.charAt(0).toUpperCase() + s.slice(1));
                if (btn) {
                    if (s === status) {
                        btn.className = 'px-3 py-1.5 rounded-lg bg-[#FFFFFF] text-[#1C1B18] shadow-xs transition';
                    } else {
                        btn.className = 'px-3 py-1.5 rounded-lg text-[#6E675B] hover:text-[#1C1B18] transition';
                    }
                }
            });
            applyResearchFilters();
        }

        function sortResearchTable(key) {
            if (currentResearchSortKey === key) {
                currentResearchSortDir = currentResearchSortDir === 'desc' ? 'asc' : 'desc';
            } else {
                currentResearchSortKey = key;
                currentResearchSortDir = 'desc';
            }
            applyResearchFilters();
        }

        function applyResearchFilters() {
            const townFilter = document.getElementById('rTownFilter') ? document.getElementById('rTownFilter').value : '';
            const searchInput = document.getElementById('rSearchInput') ? document.getElementById('rSearchInput').value.trim().toLowerCase() : '';

            let filtered = researchDataList.filter(d => {
                if (currentResearchStatus === 'sold' && d.status !== 'sold') return false;
                if (currentResearchStatus === 'reserve' && d.status !== 'reserve') return false;
                if (townFilter && d.town !== townFilter) return false;
                if (searchInput) {
                    const matchCase = (d.caseName || '').toLowerCase().includes(searchInput);
                    const matchBuilder = (d.builder || '').toLowerCase().includes(searchInput);
                    const matchLand = (d.mainLand || '').toLowerCase().includes(searchInput);
                    const matchLoc = (d.location || '').toLowerCase().includes(searchInput);
                    if (!matchCase && !matchBuilder && !matchLand && !matchLoc) return false;
                }
                return true;
            });

            // Sorting
            filtered.sort((a, b) => {
                let vA = a[currentResearchSortKey];
                let vB = b[currentResearchSortKey];
                if (vA === null || vA === undefined) vA = (currentResearchSortDir === 'desc') ? -999999 : 999999;
                if (vB === null || vB === undefined) vB = (currentResearchSortDir === 'desc') ? -999999 : 999999;

                if (typeof vA === 'string') {
                    return currentResearchSortDir === 'desc' ? vB.localeCompare(vA) : vA.localeCompare(vB);
                }
                return currentResearchSortDir === 'desc' ? (vB - vA) : (vA - vB);
            });

            renderResearchTable(filtered);
        }

        function renderResearchTable(list) {
            const tbody = document.getElementById('researchDataTableBody');
            const countDisplay = document.getElementById('rTableCountDisplay');
            if (countDisplay) {
                countDisplay.innerText = '顯示 ' + list.length + ' 筆建案 (共 ' + researchDataList.length + ' 筆勾稽)';
            }

            if (!tbody) return;
            if (list.length === 0) {
                tbody.innerHTML = '<tr><td colspan="14" class="py-10 text-center text-[#7A7366]">查無符合條件之基地實價關聯建案</td></tr>';
                return;
            }

            tbody.innerHTML = list.map((d, i) => {
                const isSold = (d.status === 'sold');
                
                // Diff Badge
                let diffBadge = '';
                if (!isSold) {
                    diffBadge = '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#F4ECF7] text-[#6C3483] border border-[#D7BDE2]" title="尚未開賣，預估合理開價底線約 ' + d.predPrice + ' 萬/坪">預估參考 ' + d.predPrice + '萬</span>';
                } else if (d.diff > 1.0) {
                    diffBadge = '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#FDF2E9] text-[#A04000] border border-[#EDBB99]" title="實際均價比公式預估高出 ' + d.diff + ' 萬/坪">高於預估 +' + d.diff + '萬 (+' + d.diffPct + '%)</span>';
                } else if (d.diff < -1.0) {
                    diffBadge = '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EAFaf1] text-[#196F3D] border border-[#A9DFBF]" title="實際均價比公式預估低 ' + Math.abs(d.diff) + ' 萬/坪，相對平價讓利">低於預估 ' + d.diff + '萬 (' + d.diffPct + '%)</span>';
                } else {
                    diffBadge = '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EBF5FB] text-[#2874A6] border border-[#AED6F1]" title="實際售價極為貼合定價模型">貼合預估 ' + (d.diff >= 0 ? '+' : '') + d.diff + '萬</span>';
                }

                // Lead time text
                const leadText = (isSold && d.leadMonths !== null && d.leadMonths !== undefined) ? (d.leadMonths + ' 個月') : '--';

                // Sales rate badge
                let salesBadge = '<span class="text-[#7A7366] text-[10.5px]">儲備未售</span>';
                if (isSold) {
                    salesBadge = d.isSoldOut 
                        ? '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EEF4EC] text-[#2C4A24] border border-[#BDD9B4]">100% 完銷</span>'
                        : '<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#FAF3EB] text-[#7A5338] border border-[#DECDBE]">' + d.salesRate + '% (' + d.soldUnits + '戶)</span>';
                }

                const statusLabel = isSold ? '<span class="text-[#2C4A24] font-medium text-xs">已開賣</span>' : '<span class="text-[#6C3483] font-medium text-xs">儲備案</span>';

                return '<tr class="hover:bg-[#FAF8F5] transition border-b border-[#EBE5DA] text-xs sm:text-sm">' +
                    '<td class="py-2.5 px-2.5 text-center text-[#7A7366] font-mono">' + (i + 1) + '</td>' +
                    '<td class="py-2.5 px-3 font-bold text-[#1C1B18]">' +
                        '<button onclick="openDetailModal(' + d.id + ')" class="text-left font-bold text-[#1C1B18] hover:text-[#7A5338] transition underline decoration-[#DCD4C5] underline-offset-2 hover:decoration-[#7A5338]">' +
                            escapeHtml(d.caseName || '未命名') +
                        '</button>' +
                    '</td>' +
                    '<td class="py-2.5 px-2.5 whitespace-nowrap text-[#4A463E]">' + escapeHtml(d.town || '') + '</td>' +
                    '<td class="py-2.5 px-3 text-[#5C564C] truncate max-w-[130px]" title="' + escapeHtml(d.builder || '') + '">' + escapeHtml(d.builder || '未提供') + '</td>' +
                    '<td class="py-2.5 px-2 text-center font-mono text-[#5C564C] whitespace-nowrap">' + (d.household ? d.household + '戶' : '--') + '</td>' +
                    '<td class="py-2.5 px-2.5 text-right font-bold text-[#8C6D2B] font-mono whitespace-nowrap">' + (d.avgLandPrice ? d.avgLandPrice + ' 萬' : '--') + '</td>' +
                    '<td class="py-2.5 px-3 text-right font-bold text-[#4A5D44] font-mono whitespace-nowrap bg-[#F7F4EE]">' + d.predPrice + ' 萬</td>' +
                    '<td class="py-2.5 px-3 text-right font-bold text-[#1C1B18] font-mono whitespace-nowrap">' + (isSold ? (d.avgSalesPrice + ' 萬') : '<span class="text-[#9E9689] font-normal">--</span>') + '</td>' +
                    '<td class="py-2.5 px-3 text-center whitespace-nowrap">' + diffBadge + '</td>' +
                    '<td class="py-2.5 px-2 text-center font-mono font-medium ' + (isSold ? 'text-[#7A5338]' : 'text-[#9E9689]') + ' whitespace-nowrap">' + (isSold && d.priceRatio ? d.priceRatio + 'x' : '--') + '</td>' +
                    '<td class="py-2.5 px-2.5 text-center text-[#6E675B] font-mono text-[11px] whitespace-nowrap">' + (d.latestLandDate || '--') + ' ➔ ' + (d.firstSaleDate || '--') + '</td>' +
                    '<td class="py-2.5 px-2 text-center text-[#5C564C] font-mono text-xs whitespace-nowrap">' + leadText + '</td>' +
                    '<td class="py-2.5 px-2.5 text-center whitespace-nowrap">' + salesBadge + '</td>' +
                    '<td class="py-2.5 px-2 text-center whitespace-nowrap">' + statusLabel + '</td>' +
                '</tr>';
            }).join('');
        }

        function renderStatsCharts() {
            if (typeof Chart === 'undefined') return;

            Chart.defaults.font.family = "'Noto Sans TC', sans-serif";
            Chart.defaults.color = '#5C564C';
            Chart.defaults.font.size = 11;

            // 1. Scatter Chart with Trendline
            if (window.RESEARCH_PROJECTS && window.RESEARCH_PROJECTS.length > 0) {
                const soldProjects = window.RESEARCH_PROJECTS.filter(d => d.status === 'sold' && d.avgLandPrice > 0 && d.avgSalesPrice > 0);
                const scatterPoints = soldProjects.map(d => ({ x: d.avgLandPrice, y: d.avgSalesPrice }));

                const minX = 0;
                const maxX = 42;
                const trendLinePoints = [
                    { x: minX, y: parseFloat((0.595 * minX + 18.42).toFixed(1)) },
                    { x: maxX, y: parseFloat((0.595 * maxX + 18.42).toFixed(1)) }
                ];

                if (chartInstances.scatter) chartInstances.scatter.destroy();
                const ctxScatter = document.getElementById('chartScatterRegression')?.getContext('2d');
                if (ctxScatter) {
                    chartInstances.scatter = new Chart(ctxScatter, {
                        type: 'scatter',
                        data: {
                            datasets: [
                                {
                                    type: 'line',
                                    label: '線性回歸線 (y = 0.595x + 18.42)',
                                    data: trendLinePoints,
                                    borderColor: '#C0392B',
                                    borderWidth: 2.5,
                                    borderDash: [5, 5],
                                    fill: false,
                                    pointRadius: 0
                                },
                                {
                                    label: '建案雙向成交樣本 (295 案)',
                                    data: scatterPoints,
                                    backgroundColor: 'rgba(74, 93, 68, 0.65)',
                                    borderColor: '#2C4A24',
                                    borderWidth: 1,
                                    pointRadius: 4,
                                    pointHoverRadius: 6
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { position: 'top', labels: { boxWidth: 12 } }
                            },
                            scales: {
                                x: {
                                    title: { display: true, text: '基地成交單價 (萬元/坪)' },
                                    min: 0,
                                    max: 42,
                                    grid: { color: '#EAE4D8' }
                                },
                                y: {
                                    title: { display: true, text: '建案預售成交均價 (萬元/坪)' },
                                    min: 10,
                                    max: 50,
                                    grid: { color: '#EAE4D8' }
                                }
                            }
                        }
                    });
                }
            }

            // 2. Town Land vs Sales Bar Chart
            if (window.TOWNSHIP_MATRIX && window.TOWNSHIP_MATRIX.length > 0) {
                if (chartInstances.townLandSales) chartInstances.townLandSales.destroy();
                const ctxTLS = document.getElementById('chartTownLandSales')?.getContext('2d');
                if (ctxTLS) {
                    chartInstances.townLandSales = new Chart(ctxTLS, {
                        type: 'bar',
                        data: {
                            labels: window.TOWNSHIP_MATRIX.map(t => t.town),
                            datasets: [
                                {
                                    label: '建案成交均價 (萬/坪)',
                                    data: window.TOWNSHIP_MATRIX.map(t => t.avgSales),
                                    backgroundColor: '#7A5338',
                                    borderRadius: 6
                                },
                                {
                                    label: '基地平均單價 (萬/坪)',
                                    data: window.TOWNSHIP_MATRIX.map(t => t.avgLand),
                                    backgroundColor: '#C98A2C',
                                    borderRadius: 6
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
                            scales: {
                                y: { beginAtZero: true, grid: { color: '#EAE4D8' }, title: { display: true, text: '單價 (萬/坪)' } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }
            }

            // 3. Yearly Price Trend Line Chart
            if (window.YEARLY_PRICE_TREND && window.YEARLY_PRICE_TREND.length > 0) {
                if (chartInstances.yearlyPrice) chartInstances.yearlyPrice.destroy();
                const ctxYP = document.getElementById('chartYearlyPriceTrend')?.getContext('2d');
                if (ctxYP) {
                    chartInstances.yearlyPrice = new Chart(ctxYP, {
                        type: 'line',
                        data: {
                            labels: window.YEARLY_PRICE_TREND.map(y => y.yearRoc + '年 (' + y.yearAd + ')'),
                            datasets: [
                                {
                                    label: '建案成交均價 (萬/坪)',
                                    data: window.YEARLY_PRICE_TREND.map(y => y.avgSales),
                                    borderColor: '#4A5D44',
                                    backgroundColor: 'rgba(74, 93, 68, 0.1)',
                                    fill: true,
                                    tension: 0.3,
                                    pointRadius: 4.5,
                                    pointBackgroundColor: '#2C4A24'
                                },
                                {
                                    label: '基地取得單價 (萬/坪)',
                                    data: window.YEARLY_PRICE_TREND.map(y => y.avgLand),
                                    borderColor: '#C98A2C',
                                    backgroundColor: 'rgba(201, 138, 44, 0.1)',
                                    fill: true,
                                    tension: 0.3,
                                    pointRadius: 4.5,
                                    pointBackgroundColor: '#8C6D2B'
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
                            scales: {
                                y: { min: 5, max: 35, grid: { color: '#EAE4D8' }, title: { display: true, text: '單價 (萬/坪)' } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }
            }

            // 4. Lead Time Bar Chart
            if (window.YEARLY_PRICE_TREND && window.YEARLY_PRICE_TREND.length > 0) {
                if (chartInstances.leadTime) chartInstances.leadTime.destroy();
                const ctxLT = document.getElementById('chartLeadTimeTrend')?.getContext('2d');
                if (ctxLT) {
                    chartInstances.leadTime = new Chart(ctxLT, {
                        type: 'bar',
                        data: {
                            labels: window.YEARLY_PRICE_TREND.map(y => y.yearRoc + '年 (' + y.yearAd + ')'),
                            datasets: [{
                                label: '購地至首筆預售成交時程 (個月)',
                                data: window.YEARLY_PRICE_TREND.map(y => y.avgMonths),
                                backgroundColor: '#A04000',
                                borderRadius: 6
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
                            scales: {
                                y: { beginAtZero: true, grid: { color: '#EAE4D8' }, title: { display: true, text: '時程 (個月)' } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }
            }

            // 5. Zoning System Distribution
            const zCounts = {};
            allProjects.forEach(p => {
                const c = p.zoningInfo.category || '未分類';
                zCounts[c] = (zCounts[c] || 0) + 1;
            });
            const sortedZ = Object.entries(zCounts).sort((a, b) => b[1] - a[1]);

            if (chartInstances.zoning) chartInstances.zoning.destroy();
            const ctxZ = document.getElementById('chartZoningDistribution')?.getContext('2d');
            if (ctxZ) {
                chartInstances.zoning = new Chart(ctxZ, {
                    type: 'bar',
                    data: {
                        labels: sortedZ.map(x => x[0]),
                        datasets: [{
                            label: '推案數量',
                            data: sortedZ.map(x => x[1]),
                            backgroundColor: [
                                '#7A5338', '#4A5D44', '#8C6D2B', '#3D5266', '#8C4B30',
                                '#6B5E4F', '#465E48', '#826B50', '#4A5B69', '#73614F'
                            ],
                            borderRadius: 6
                        }]
                    },
                    options: {
                        indexAxis: 'y',
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            x: { beginAtZero: true, grid: { color: '#EAE4D8' }, border: { dash: [4, 4] } },
                            y: { grid: { display: false } }
                        }
                    }
                });
            }

            // 6. Active Builders
            const builderCounts = {};
            allProjects.forEach(p => {
                if (p.builder) builderCounts[p.builder] = (builderCounts[p.builder] || 0) + 1;
            });
            const top10Builders = Object.entries(builderCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

            if (chartInstances.builder) chartInstances.builder.destroy();
            const ctxBuilder = document.getElementById('chartTopBuilders')?.getContext('2d');
            if (ctxBuilder) {
                chartInstances.builder = new Chart(ctxBuilder, {
                    type: 'bar',
                    data: {
                        labels: top10Builders.map(b => {
                            const bInfo = buildersMap[b[0]];
                            return bInfo?.representative ? (b[0] + ' (' + bInfo.representative + ')') : b[0];
                        }),
                        datasets: [{
                            label: '推案數量',
                            data: top10Builders.map(b => b[1]),
                            backgroundColor: '#3D5266',
                            borderRadius: 6
                        }]
                    },
                    options: {
                        indexAxis: 'y',
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            x: { beginAtZero: true, grid: { color: '#EAE4D8' }, border: { dash: [4, 4] } },
                            y: { grid: { display: false } }
                        }
                    }
                });
            }

            // Also initialize research interactive table
            initResearchView();
        }

        function openDetailModal(id) {
            const p = allProjects.find(item => String(item.id) === String(id) || item.id === id);
            if (!p) return;
            activeModalProject = p;

            const z = p.zoningInfo || {};
            const bInfo = buildersMap[p.builder];
            const s = p.salesStats || {};
            const hasSales = s.hasSalesData && s.soldUnits > 0;

            const townElem = document.getElementById('modalTownBadge');
            if (townElem) townElem.innerText = p.town || '宜蘭縣';
            const planElem = document.getElementById('modalPlanBadge');
            if (planElem) planElem.innerText = z.planTypeShort || '土地分區';
            const numElem = document.getElementById('modalNumberCode');
            if (numElem) numElem.innerText = p.numberCode ? ('備查編號: ' + p.numberCode) : '';
            const caseElem = document.getElementById('modalCaseName');
            if (caseElem) caseElem.innerText = p.caseName || '未命名建案';
            const builderHdr = document.getElementById('modalBuilderHeader');
            if (builderHdr) builderHdr.innerText = '起造人：' + (p.builder || '未提供');
            
            const statusBadge = document.getElementById('modalSalesStatusBadge');
            const progBar = document.getElementById('modalProgressBar');
            if (hasSales) {
                const sCount = document.getElementById('modalSalesCountText');
                if (sCount) {
                    let extraTx = '';
                    if (s.parkingCount > 0) {
                        extraTx = ' (含純車位 ' + s.parkingCount + ' 筆 · 累計 ' + s.rawTxCount + ' 筆)';
                    } else if (s.rawTxCount && s.rawTxCount > s.soldUnits) {
                        extraTx = ' (累計登錄 ' + s.rawTxCount + ' 筆)';
                    }
                    sCount.innerText = '實登已售 ' + s.soldUnits + ' / ' + (s.totalHouseholds || p.household || s.soldUnits) + ' 戶' + extraTx;
                }
                const sRate = document.getElementById('modalSalesRateText');
                if (sRate) sRate.innerText = s.salesRate + '%';
                if (progBar) progBar.style.width = s.salesRate + '%';
                
                if (statusBadge) {
                    if (s.salesRate >= 90) {
                        statusBadge.className = 'px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#EEF4EC] text-[#2C4A24] border border-[#BDD9B4]';
                        statusBadge.innerText = s.salesRate >= 100 ? '已完銷 100%' : '熱銷完銷倒數';
                        if (progBar) progBar.className = 'h-full bg-[#4A5D44] progress-bar-fill rounded-full';
                    } else {
                        statusBadge.className = 'px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F7EFE8] text-[#7A5338] border border-[#DECDBE]';
                        statusBadge.innerText = '熱烈銷售中';
                        if (progBar) progBar.className = 'h-full bg-[#7A5338] progress-bar-fill rounded-full';
                    }
                }

                const avgP = document.getElementById('modalAvgPricePing');
                if (avgP) avgP.innerText = (s.avgPricePerPing ? s.avgPricePerPing + ' 萬/坪' : '--');
                const rangeP = document.getElementById('modalPriceRangePing');
                if (rangeP) rangeP.innerText = (s.minPricePerPing && s.maxPricePerPing) ? (s.minPricePerPing + ' ~ ' + s.maxPricePerPing + ' 萬/坪') : '--';
                const totalP = document.getElementById('modalAvgTotalPrice');
                if (totalP) totalP.innerText = s.avgTotalPrice ? (Math.round(s.avgTotalPrice).toLocaleString() + ' 萬元') : '--';
                const dateP = document.getElementById('modalLatestTransDate');
                if (dateP) dateP.innerText = s.latestTransactionDate || '--';
            } else {
                const sCount = document.getElementById('modalSalesCountText');
                if (sCount) sCount.innerText = '實登已售 0 / ' + (p.household || s.totalHouseholds || '0') + ' 戶';
                const sRate = document.getElementById('modalSalesRateText');
                if (sRate) sRate.innerText = '0%';
                if (progBar) {
                    progBar.style.width = '0%';
                    progBar.className = 'h-full bg-[#7A5338] progress-bar-fill rounded-full';
                }
                if (statusBadge) {
                    statusBadge.className = 'px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FAF8F5] text-[#7A7366] border border-[#DCD4C5]';
                    statusBadge.innerText = '尚無實登交易';
                }

                const avgP = document.getElementById('modalAvgPricePing');
                if (avgP) avgP.innerText = '--';
                const rangeP = document.getElementById('modalPriceRangePing');
                if (rangeP) rangeP.innerText = '--';
                const totalP = document.getElementById('modalAvgTotalPrice');
                if (totalP) totalP.innerText = '--';
                const dateP = document.getElementById('modalLatestTransDate');
                if (dateP) dateP.innerText = '尚無成交';
            }

            // Populate Transactions Ledger Table
            const txBody = document.getElementById('modalTransactionsTableBody');
            if (txBody) {
                txBody.innerHTML = '';
                const txList = s.transactions || [];
                const txCountBadge = document.getElementById('modalTransCountBadge');
                if (txCountBadge) txCountBadge.innerText = txList.length + ' 筆交易';

                if (txList.length === 0) {
                    txBody.innerHTML = '<tr><td colspan="9" class="text-center py-5 text-[#7A7366]">目前尚未有實價登錄成交明細紀錄</td></tr>';
                } else {
                    txList.slice(0, 60).forEach(tx => {
                        const row = document.createElement('tr');
                        row.className = 'hover:bg-[#FAF8F5] transition text-xs';
                        const isPkg = tx.isParking || tx.source === '預售車位' || tx.source === '車位';
                        const typeBadge = isPkg 
                            ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#F4ECF7] text-[#6C3483] border border-[#D7BDE2]">車位</span>' 
                            : (tx.source === '成屋/買賣實登' 
                                ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#EBF5FB] text-[#2874A6] border border-[#AED6F1]">成屋</span>' 
                                : '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#EEF4EC] text-[#2C4A24] border border-[#BDD9B4]">預售</span>');
                        const floorText = isPkg
                            ? (tx.floor ? (tx.floor.includes('車位') ? tx.floor : tx.floor + ' (車位)') : '獨立車位')
                            : (tx.floor === '全' ? '透天全棟' : (tx.floor ? (tx.floor.includes('層') || tx.floor.includes('樓') ? tx.floor : tx.floor + 'F') : '--'));
                        const layoutText = isPkg ? '獨立車位' : escapeHtml(tx.layout || '--');
                        const areaText = (isPkg && (!tx.areaPing || tx.areaPing === 0)) ? '--' : (tx.areaPing ? tx.areaPing + ' 坪' : '--');
                        const unitPriceText = (isPkg && (!tx.pricePerPing || tx.pricePerPing === 0)) ? '--' : (tx.pricePerPing ? tx.pricePerPing + ' 萬' : '--');

                        row.innerHTML = 
                            '<td class="py-2 px-2.5 font-mono font-medium text-[#1C1B18] whitespace-nowrap">' + (tx.dateRoc || '--') + '</td>' +
                            '<td class="py-2 px-2 text-center whitespace-nowrap">' + typeBadge + '</td>' +
                            '<td class="py-2 px-2.5 font-medium text-[#38342D] max-w-xs truncate" title="' + escapeHtml(tx.unit) + '">' + escapeHtml(tx.unit || '未揭示') + '</td>' +
                            '<td class="py-2 px-2 text-center font-mono text-[#6E675B]">' + floorText + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono">' + areaText + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono font-bold text-[#7A5338]">' + unitPriceText + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono font-bold text-[#1C1B18]">' + (tx.totalPrice ? tx.totalPrice.toLocaleString() + ' 萬' : '--') + '</td>' +
                            '<td class="py-2 px-2 text-center text-[#6E675B] whitespace-nowrap">' + layoutText + '</td>' +
                            '<td class="py-2 px-2 text-[#7A7366] text-[10.5px] whitespace-nowrap">' + escapeHtml(tx.parking || '無車位') + '</td>';
                        txBody.appendChild(row);
                    });
                }
            }

            // Populate 解約明細
            (function () {
                const c = p.cancelStats || { full: 0, partial: 0, total: 0, list: [] };
                const badge = document.getElementById('modalCancelBadge');
                const sum = document.getElementById('modalCancelSummary');
                const empty = document.getElementById('modalCancelEmpty');
                const wrap = document.getElementById('modalCancelTableWrap');
                const body = document.getElementById('modalCancelTableBody');
                if (badge) badge.innerText = c.total + ' 戶';
                if (sum) sum.innerText = c.total ? ('全部解約 ' + c.full + ' 戶・部分解約 ' + c.partial + ' 戶') : '';
                if (body) body.innerHTML = '';
                if (!c.total) {
                    if (empty) empty.classList.remove('hidden');
                    if (wrap) wrap.classList.add('hidden');
                    return;
                }
                if (empty) empty.classList.add('hidden');
                if (wrap) wrap.classList.remove('hidden');
                const fmtAd = d => (d ? d.replace(/-/g, '/') : '--');
                (c.list || []).forEach(it => {
                    const tr = document.createElement('tr');
                    tr.className = 'hover:bg-[#FAF8F5] transition text-xs';
                    const fl = it.floor === '全' ? '透天全棟' : (it.floor ? (it.floor.includes('層') || it.floor.includes('樓') ? it.floor : it.floor + 'F') : '--');
                    const kindBadge = it.kind === '部分'
                        ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FDF3E3] text-[#9A6A12] border border-[#EBD3A3]">部分解約</span>'
                        : '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FBEDEA] text-[#9B3B2F] border border-[#E8CFCB]">全部解約</span>';
                    tr.innerHTML =
                        '<td class="py-2 px-2.5 font-mono font-medium text-[#9B3B2F] whitespace-nowrap">' + fmtAd(it.cancelDate) + '</td>' +
                        '<td class="py-2 px-2 text-center whitespace-nowrap">' + kindBadge + '</td>' +
                        '<td class="py-2 px-2.5 font-mono text-[#1C1B18] whitespace-nowrap">' + fmtAd(it.dealDate) + '</td>' +
                        '<td class="py-2 px-2.5 font-medium text-[#38342D]" title="' + escapeHtml(it.address || '') + '">' + escapeHtml(it.unitNo || it.address || '未揭示') + '</td>' +
                        '<td class="py-2 px-2 text-center font-mono text-[#6E675B]">' + fl + '</td>' +
                        '<td class="py-2 px-2 text-right font-mono font-bold text-[#1C1B18]">' + (it.totalPriceWan ? Number(it.totalPriceWan).toLocaleString() + ' 萬' : '--') + '</td>';
                    body.appendChild(tr);
                });
            })();

            // Populate Land Acquisition Stats (基地原始購地實價紀錄)
            const l = p.landStats || {};
            const landBody = document.getElementById('modalLandTableBody');
            if (landBody) {
                landBody.innerHTML = '';
                const landBadge = document.getElementById('modalLandTxCountBadge');
                const avgLandP = document.getElementById('modalAvgLandPrice');
                const totalLandC = document.getElementById('modalTotalLandCost');
                const totalLandA = document.getElementById('modalTotalLandArea');
                const latestLandD = document.getElementById('modalLatestLandDate');

                if (l.hasLandData && l.txCount > 0) {
                    if (landBadge) landBadge.innerText = l.txCount + ' 筆購地交易';
                    if (avgLandP) avgLandP.innerText = l.avgLandPricePerPing + ' 萬/坪';
                    if (totalLandC) totalLandC.innerText = l.totalLandCostWan ? (l.totalLandCostWan.toLocaleString() + ' 萬元') : '--';
                    if (totalLandA) totalLandA.innerText = l.totalLandAreaPing ? (l.totalLandAreaPing.toLocaleString() + ' 坪') : '--';
                    if (latestLandD) latestLandD.innerText = l.latestLandDate || '--';

                    (l.transactions || []).forEach(tx => {
                        const row = document.createElement('tr');
                        row.className = 'hover:bg-[#FAF8F5] transition text-xs';
                        row.innerHTML = 
                            '<td class="py-2 px-2.5 font-mono font-medium text-[#1C1B18] whitespace-nowrap">' + (tx.dateRoc || '--') + '</td>' +
                            '<td class="py-2 px-2.5 font-medium text-[#38342D] max-w-xs truncate" title="' + escapeHtml(tx.landParcel) + '">' + escapeHtml(tx.landParcel || '未揭示') + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono">' + (tx.areaPing ? tx.areaPing + ' 坪' : '--') + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono font-bold text-[#2C4A24]">' + (tx.pricePerPing ? tx.pricePerPing + ' 萬' : '--') + '</td>' +
                            '<td class="py-2 px-2 text-right font-mono font-bold text-[#1C1B18]">' + (tx.totalPrice ? tx.totalPrice.toLocaleString() + ' 萬' : '--') + '</td>' +
                            '<td class="py-2 px-2 text-[#7A7366] text-[10.5px] max-w-xs truncate" title="' + escapeHtml(tx.note || '') + '">' + escapeHtml(tx.note || '無特殊備註') + '</td>';
                        landBody.appendChild(row);
                    });
                } else {
                    if (landBadge) landBadge.innerText = '無購地揭露';
                    if (avgLandP) avgLandP.innerText = '--';
                    if (totalLandC) totalLandC.innerText = '--';
                    if (totalLandA) totalLandA.innerText = '--';
                    if (latestLandD) latestLandD.innerText = '無紀錄';
                    landBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-[#7A7366]">實價登錄暫無此基地在建照核發前之土地獨立買賣揭露紀錄（可能為地主合建、自地自建或早期取得）</td></tr>';
                }
            }

            // Builder Info
            const bRep = document.getElementById('modalBuilderRep');
            const bUni = document.getElementById('modalBuilderUni');
            const bCap = document.getElementById('modalBuilderCap');
            const bAddr = document.getElementById('modalBuilderAddr');
            if (bInfo) {
                if (bRep) bRep.innerText = bInfo.representative || '自然人/未提供';
                if (bUni) bUni.innerText = (bInfo.unifiedNo || '無統編') + ' (' + (bInfo.status || '核准設立') + ')'
                    + ((!bInfo._joint && bInfo.matchedName && bInfo.matchedName !== p.builder && bInfo.matchedName !== bInfo.builderName) ? ' ・商工登記現名：' + bInfo.matchedName : '')
                    + ((!bInfo._joint && bInfo.matchedName && bInfo.builderName === p.builder && bInfo.matchedName !== p.builder) ? ' ・商工登記現名：' + bInfo.matchedName : '');
                if (bCap) bCap.innerText = bInfo.capital || '未提供';
                if (bAddr) bAddr.innerText = bInfo.address || '未提供公司地址';
            } else {
                if (bRep) bRep.innerText = p.builder || '未提供';
                if (bUni) bUni.innerText = '未建立工商登記';
                if (bCap) bCap.innerText = '未提供';
                if (bAddr) bAddr.innerText = '未提供';
            }

            const mH = document.getElementById('modalHousehold');
            if (mH) mH.innerText = p.householdDetail || (p.household ? (p.household + ' 戶') : '未填寫');
            const mHSub = document.getElementById('modalHouseholdSoldSub');
            if (mHSub) mHSub.innerText = (hasSales ? ('已銷售 ' + s.soldUnits + ' 戶 (去化率 ' + s.salesRate + '%)') : '尚無實登交易') + ((p.cancelStats && p.cancelStats.total) ? ('・解約 ' + p.cancelStats.total + ' 戶') : '');
            
            const mUse = document.getElementById('modalMainUse');
            if (mUse) mUse.innerText = p.normalizedUse || '住宅';
            const mMat = document.getElementById('modalMaterial');
            if (mMat) mMat.innerText = p.normalizedMaterial || 'RC';
            const mPDate = document.getElementById('modalPermitDate');
            if (mPDate) mPDate.innerText = p.permitDate || '未填寫';
            const mDDate = document.getElementById('modalDeclareDate');
            if (mDDate) mDDate.innerText = p.declareDate || '未填寫';
            const mFDate = document.getElementById('modalFirstRegDate');
            if (mFDate) mFDate.innerText = p.firstRegDate || '尚未登記';
            
            const mStreet = document.getElementById('modalStreetLocation');
            if (mStreet) mStreet.innerText = '坐落位置：' + (p.town || '') + ' ' + (p.location || '無街道路名');
            const mLand = document.getElementById('modalMainLand');
            if (mLand) mLand.innerText = '基地地號：' + (p.mainLand || '無');

            const mapLink = document.getElementById('modalMapLink');
            if (mapLink) {
                const mapQuery = encodeURIComponent('宜蘭縣 ' + (p.town || '') + ' ' + (p.location || p.mainLand || p.caseName));
                mapLink.href = 'https://www.google.com/maps/search/?api=1&query=' + mapQuery;
            }

            renderModalNlscLots(p, false);

            const modal = document.getElementById('detailModal');
            if (modal) modal.classList.remove('hidden');
        }

        const NLSC_FALLBACK_QUERY_URL = 'https://drivethru.e-land.gov.tw/query/oldnew.jsp?menu=true&type=R';

        function buildNlscMapUrl(parno) {
            const clean = String(parno || '').replace(/\\D/g, '');
            if (clean.length !== 12) return 'https://maps.nlsc.gov.tw/';
            return 'https://maps.nlsc.gov.tw/T09/mapshow.action?county=G&parno=' + clean + '&layers=EMAP_B&overlay=DMAPS';
        }

        function copyParcelAsync(label) {
            if (!label) return;
            setTimeout(() => {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(label).catch(() => {});
                }
            }, 180);
        }

        function shortLotLabel(raw) {
            return String(raw || '').replace(/地號$/, '');
        }

        function renderModalNlscLots(p, expanded) {
            const box = document.getElementById('modalNlscLotsSection');
            if (!box) return;
            const lots = Array.isArray(p && p.nlscLots) ? p.nlscLots : [];
            if (!lots.length) {
                box.innerHTML = '<div class="text-xs text-[#7A7366]">尚無可定位之地籍地號資料</div>';
                return;
            }

            const LIMIT = 12;
            const resolvedCount = lots.filter(l => l.p && l.p.length === 12).length;
            const mappedCount = lots.filter(l => l.p && l.m).length;
            const unresolvedCount = lots.length - resolvedCount;
            const visibleLots = expanded ? lots : lots.slice(0, LIMIT);

            const pillsHtml = visibleLots.map(l => {
                const rawShort = shortLotLabel(l.r);
                if (l.p && l.p.length === 12) {
                    const url = buildNlscMapUrl(l.p);
                    const copyText = (p.town || '') + (l.m || l.r || '');
                    const safeCopy = escapeHtml(copyText);
                    if (l.m) {
                        const newShort = shortLotLabel(l.m);
                        return '<a class="nlsc-lot-link nlsc-lot-mapped" href="' + url + '" target="_blank" rel="noopener noreferrer" data-copy="' + safeCopy + '" onclick="copyParcelAsync(this.dataset.copy)" title="舊段重測對照：' + escapeHtml(l.r) + ' → ' + escapeHtml(l.m) + '">' +
                            '<span>📍</span><span>' + escapeHtml(rawShort) + ' → ' + escapeHtml(newShort) + '</span><span class="nlsc-remap-tag">重測</span></a>';
                    }
                    return '<a class="nlsc-lot-link" href="' + url + '" target="_blank" rel="noopener noreferrer" data-copy="' + safeCopy + '" onclick="copyParcelAsync(this.dataset.copy)" title="開啟國土測繪雲定位：' + escapeHtml(l.r) + '">' +
                        '<span>📍</span><span>' + escapeHtml(rawShort) + '</span></a>';
                }
                return '<span class="nlsc-lot-unresolved" title="此筆為重測前舊段且查無官方一對一對照，請至宜蘭地政查詢確認">舊段待確認：' + escapeHtml(rawShort) +
                    ' <a class="nlsc-fallback-link" href="' + NLSC_FALLBACK_QUERY_URL + '" target="_blank" rel="noopener noreferrer">查宜蘭新舊地號 ↗</a></span>';
            }).join('');

            const summaryParts = ['共 ' + lots.length + ' 筆地號'];
            if (mappedCount > 0) summaryParts.push('含 ' + mappedCount + ' 筆重測新號');
            if (unresolvedCount > 0) summaryParts.push(unresolvedCount + ' 筆舊段待確認');

            const toggleBtn = lots.length > LIMIT
                ? '<div class="mt-2"><button type="button" onclick="if(activeModalProject) renderModalNlscLots(activeModalProject, ' + (!expanded) + ')" class="text-xs font-bold text-[#7A5338] bg-[#F7EFE8] border border-[#DECDBE] px-2.5 py-1 rounded-lg">' +
                    (expanded ? '收合地號清單 ▴' : ('展開全部 ' + lots.length + ' 筆地號 ▾')) + '</button></div>'
                : '';

            box.innerHTML =
                '<div class="flex flex-wrap items-center justify-between gap-1.5 mb-2">' +
                    '<span class="text-xs font-bold text-[#1F4B38] flex items-center gap-1">🗺️ 地籍圖精準定位（國土測繪雲）</span>' +
                    '<span class="text-[11px] text-[#6E675B]">' + summaryParts.map(function(v){return '<span class="rt-lots-summary">' + v + '</span>';}).join('・') + '</span>' +
                '</div>' +
                '<div class="flex flex-wrap gap-1.5' + (expanded && lots.length > 24 ? ' max-h-56 overflow-y-auto pr-1' : '') + '">' + pillsHtml + '</div>' +
                toggleBtn;
        }

        function closeModal() {
            const modal = document.getElementById('detailModal');
            if (modal) modal.classList.add('hidden');
            activeModalProject = null;
        }

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });

        function exportCurrentViewToExcel() {
            if (typeof XLSX === 'undefined') {
                alert('Excel 匯出元件載入中，請稍候重試');
                return;
            }
            try {
                const wb = XLSX.utils.book_new();
                if (currentView === 'update') {
                    // Export Rankings and Updates
                    function rocToDate(rocStr) {
                        if (!rocStr) return null;
                        const parts = rocStr.split('/');
                        if (parts.length < 3) return null;
                        return new Date(parseInt(parts[0]) + 1911, parseInt(parts[1]) - 1, parseInt(parts[2]));
                    }
                    const cutoffDate = getRankingCutoffDate();

                    const hotCandidates = [];
                    allProjects.forEach(p => {
                        const s = p.salesStats;
                        if (!s || !s.transactions) return;
                        const recentTx = s.transactions.filter(t => {
                            const isPark = t.isParking || t.layout === '獨立車位' || t.source === '預售車位';
                            if (isPark) return false;
                            const d = rocToDate(t.dateRoc);
                            return d && d >= cutoffDate;
                        });
                        if (recentTx.length > 0) {
                            hotCandidates.push({
                                project: p,
                                recentCount: recentTx.length,
                                latestDate: recentTx[0].dateRoc,
                                soldUnits: s.soldUnits,
                                totalHouseholds: p.household || s.totalHouseholds,
                                salesRate: s.salesRate,
                                avgPrice: s.avgPricePerPing,
                                avgLandPrice: p.landStats?.avgLandPricePerPing || '--'
                            });
                        }
                    });
                    hotCandidates.sort((a, b) => {
                        if (b.recentCount !== a.recentCount) return b.recentCount - a.recentCount;
                        return (b.latestDate || '').localeCompare(a.latestDate || '');
                    });
                    const topHotRows = hotCandidates.slice(0, 10).map((item, idx) => ({
                        '排名': idx + 1,
                        '建案名稱': item.project.caseName,
                        '近6個月去化戶數(本榜排名依據)': item.recentCount,
                        '鄉鎮市': item.project.town,
                        '起造建商': item.project.builder,
                        '最新成交日': item.latestDate,
                        '全案累計已售(戶)': item.soldUnits,
                        '全案規劃總戶數': item.totalHouseholds,
                        '全案銷售率(%)': item.salesRate + '%',
                        '實登均價(萬/坪)': item.avgPrice || '--',
                        '基地購地地價(萬/坪)': item.avgLandPrice
                    }));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(topHotRows), '十大熱銷建案榜');
                    try {
                        const cr = computeCancelRanking();
                        const topCancelRows = cr.list.slice(0, 10).map((item, idx) => ({
                            '排名': idx + 1,
                            '建案名稱': item.project.caseName,
                            '近6個月解約戶數(本榜排名依據，依解約日期)': item.recentCount,
                            '鄉鎮市': item.project.town,
                            '起造建商': item.project.builder,
                            '最近解約日': adToRocStr(item.latestCancel),
                            '其中全部解約': item.recentFull,
                            '其中部分解約': item.recentPartial,
                            '全案累計解約(戶)': item.totalCancel,
                            '全案累計已售(戶)': item.soldUnits,
                            '累計解約占已售(%)': item.cancelRatio != null ? item.cancelRatio + '%' : '--'
                        }));
                        if (topCancelRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(topCancelRows), '十大解約建案榜');
                    } catch (e) { console.warn('cancel ranking export skipped', e); }

                    const priceCandidates = allProjects.filter(p => p.salesStats && (p.salesStats.medianPricePerPing > 0 || p.salesStats.avgPricePerPing > 0));
                    priceCandidates.sort((a, b) => {
                        const mB = b.salesStats.medianPricePerPing || b.salesStats.avgPricePerPing || 0;
                        const mA = a.salesStats.medianPricePerPing || a.salesStats.avgPricePerPing || 0;
                        if (mB !== mA) return mB - mA;
                        return (b.salesStats.avgPricePerPing || 0) - (a.salesStats.avgPricePerPing || 0);
                    });
                    const topPriceRows = priceCandidates.slice(0, 10).map((p, idx) => ({
                        '排名': idx + 1,
                        '建案名稱': p.caseName,
                        '單價中位數(萬/坪)': p.salesStats.medianPricePerPing || p.salesStats.avgPricePerPing || '--',
                        '鄉鎮市': p.town,
                        '起造建商': p.builder,
                        '單價區間(萬/坪)': (p.salesStats.minPricePerPing && p.salesStats.maxPricePerPing) ? (p.salesStats.minPricePerPing + ' ~ ' + p.salesStats.maxPricePerPing) : '--',
                        '成交均價(萬/坪)': p.salesStats.avgPricePerPing || '--',
                        '全案規劃戶數': p.household || p.salesStats.totalHouseholds,
                        '全案銷售率(%)': p.salesStats.salesRate + '%'
                    }));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(topPriceRows), '成交單價前十名建案');

                    const sortedByDeclare = [...allProjects].filter(p => p.declareDateRaw || p.declareDate);
                    sortedByDeclare.sort((a, b) => String(b.declareDateRaw || b.declareDate || '').localeCompare(String(a.declareDateRaw || a.declareDate || '')));
                    const top5 = sortedByDeclare.slice(0, 5).map(p => ({
                        '建案名稱': p.caseName,
                        '申報備查日': p.declareDate,
                        '鄉鎮市': p.town,
                        '建設公司': p.builder,
                        '建照核准日': p.permitDate,
                        '規劃戶數': p.household,
                        '基地座落': p.mainLand,
                        '建照字號': p.permitNo
                    }));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(top5), '最新備查五案');

                    const allTx = [];
                    allProjects.forEach(p => (p.salesStats?.transactions || []).forEach(t => allTx.push({
                        '建案名稱': p.caseName,
                        '成交日期': t.dateRoc,
                        '鄉鎮市': p.town,
                        '起造建商': p.builder,
                        '交易戶別/樓層': t.unit,
                        '面積(坪)': t.areaPing,
                        '成交單價(萬/坪)': t.pricePerPing,
                        '成交總價(萬)': t.totalPrice,
                        '格局': t.layout,
                        '車位': t.parking
                    })));
                    allTx.sort((a, b) => String(b['成交日期'] || '').localeCompare(String(a['成交日期'] || '')));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allTx.slice(0, 30)), '最新成交30筆');

                    XLSX.writeFile(wb, '宜蘭建案_房市排行榜.xlsx');
                } else if (currentView === 'builders') {
                    const rows = Object.entries(buildersMap).filter(([name, info]) => !info._joint).map(([name, info]) => ({
                        '建商名稱': name,
                        '統一編號': info.unifiedNo || '--',
                        '代表人/負責人': info.representative || '--',
                        '公司地址': info.address || '--',
                        '資本額': info.capital || '--',
                        '推案量(案)': info.projectCount || 0
                    }));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), '建商名冊');
                    XLSX.writeFile(wb, '宜蘭建商與負責人名冊.xlsx');
                } else {
                    const rows = filteredProjects.map(p => ({
                        '編號': p.id,
                        '鄉鎮市': p.town,
                        '建案名稱': p.caseName,
                        '起造建商': p.builder,
                        '負責人': buildersMap[p.builder]?.representative || '--',
                        '規劃戶數': p.household,
                        '已售戶數': p.salesStats?.soldUnits || 0,
                        '銷售率(%)': p.salesStats?.salesRate || 0,
                        '平均單價(萬/坪)': p.salesStats?.avgPricePerPing || '--',
                        '申報備查日': p.declareDate,
                        '建照字號': p.permitNo,
                        '土地使用分區': p.useZoning
                    }));
                    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), '建案檢索結果');
                    XLSX.writeFile(wb, '宜蘭建案檢索列表.xlsx');
                }
            } catch (e) {
                console.error('Export error:', e);
            }
        }

        function escapeHtml(str) {
            if (!str) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }
    </script>
    <!-- 每期更新日誌 小提醒視窗 -->
    <div id="clPanel" role="dialog" aria-labelledby="clTitle" aria-hidden="true" class="hidden fixed z-50 bottom-3 right-3 left-3 sm:left-auto sm:w-[400px] max-h-[70vh] flex flex-col bg-[#FFFFFF] border border-[#DCD4C5] rounded-2xl shadow-xl text-[#1C1B18]">
        <div class="flex items-center justify-between gap-2 px-4 pt-3 pb-2 border-b border-[#EAE4D8]">
            <div class="min-w-0">
                <div id="clTitle" class="font-serif-tc font-black text-base truncate">本期更新</div>
                <div id="clSub" class="text-[11px] text-[#6E675B] font-mono truncate"></div>
            </div>
            <button type="button" onclick="clClose()" aria-label="關閉" class="shrink-0 w-8 h-8 rounded-lg text-[#6E675B] hover:bg-[#EAE4D8] flex items-center justify-center text-lg leading-none">&times;</button>
        </div>
        <div id="clBody" class="px-4 py-3 overflow-y-auto text-[13px] leading-relaxed"></div>
        <div class="flex items-center justify-between gap-2 px-4 py-2 border-t border-[#EAE4D8]">
            <button type="button" id="clToggle" onclick="clToggleHistory()" class="text-xs font-semibold text-[#4A5D44] hover:underline">查看過往日誌</button>
            <button type="button" onclick="clClose()" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1C1B18] text-[#FAF8F5]">知道了</button>
        </div>
    </div>
    <script>
        (function () {
            var CL_KEY = 'yb_changelog_seen';
            var clData = null, clShowAll = false;
            function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]; }); }
            function entryHtml(e, full) {
                var h = [];
                if (e.noNewData) {
                    h.push('<p class="text-[#6E675B]">' + esc(e.summary || '本期無新資料') + '</p>');
                } else {
                    var pt = e.presaleTx || { total: 0, byCase: [] };
                    if (e.saleRegPeriod || e.presalePeriod) {
                        h.push('<p class="text-[12px] text-[#6E675B]">內政部本期：' + (e.saleRegPeriod ? '買賣登記 ' + esc(e.saleRegPeriod) : '') + (e.saleRegPeriod && e.presalePeriod ? '；' : '') + (e.presalePeriod ? '預售屋交易 ' + esc(e.presalePeriod) : '') + '</p>');
                    }
                    if (pt.total) {
                        h.push('<p class="mt-1"><b>預售屋成交 +' + pt.total + ' 筆</b>，' + pt.caseCount + ' 個建案' + (pt.tradeDateFrom ? '（交易日 ' + esc(pt.tradeDateFrom) + '–' + esc(pt.tradeDateTo) + '）' : '') + '</p>');
                        var lim = full ? pt.byCase.length : 5;
                        var items = pt.byCase.slice(0, lim).map(function (c) { return '<li>' + esc(c.caseName) + ' <span class="text-[#6E675B]">' + esc(c.town) + '</span> <b class="font-mono">' + c.count + '</b> 筆</li>'; });
                        h.push('<ul class="mt-1 pl-4 list-disc">' + items.join('') + '</ul>');
                        if (pt.byCase.length > lim) h.push('<p class="text-[12px] text-[#6E675B]">…另 ' + (pt.byCase.length - lim) + ' 個建案</p>');
                    } else {
                        h.push('<p class="mt-1">預售屋成交：無新增</p>');
                    }
                    var a = e.addedCases || [], r = e.removedCases || [];
                    if (!a.length && !r.length) {
                        h.push('<p class="mt-1">建案備查無變動' + (e.totalCases ? '（共 ' + e.totalCases + ' 案）' : '') + '</p>');
                    } else {
                        h.push('<p class="mt-1"><b>建案備查 新增 ' + a.length + ' 案' + (r.length ? '、移除 ' + r.length + ' 案' : '') + '</b>' + (e.totalCases ? '（共 ' + e.totalCases + ' 案）' : '') + '</p>');
                        if (a.length) h.push('<p class="text-[12px]">新增：' + a.map(function (c) { return esc(c.caseName) + '（' + esc(c.town) + '）'; }).join('、') + '</p>');
                        if (r.length) h.push('<p class="text-[12px]">移除：' + r.map(function (c) { return esc(c.caseName) + '（' + esc(c.town) + '）'; }).join('、') + '</p>');
                    }
                }
                if (e.remark) h.push('<p class="mt-1 text-[11px] text-[#8A8275]">' + esc(e.remark) + '</p>');
                return h.join('');
            }
            function render() {
                var es = clData.entries, latest = es[0];
                document.getElementById('clTitle').textContent = clShowAll ? '更新日誌' : '本期更新 ' + latest.release;
                document.getElementById('clSub').textContent = clShowAll ? '共 ' + es.length + ' 期，新到舊' : '每月 1、11、21 日依內政部資料自動更新';
                document.getElementById('clToggle').textContent = clShowAll ? '只看本期' : '查看過往日誌';
                document.getElementById('clToggle').style.display = es.length > 1 ? '' : 'none';
                var body = document.getElementById('clBody');
                if (clShowAll) {
                    body.innerHTML = es.map(function (e, i) { return '<div class="' + (i ? 'mt-3 pt-3 border-t border-[#EAE4D8]' : '') + '"><div class="font-mono font-bold text-[12px] text-[#2C4A24]">' + esc(e.release) + '</div>' + entryHtml(e, true) + '</div>'; }).join('');
                } else {
                    body.innerHTML = entryHtml(latest, false);
                }
                body.scrollTop = 0;
            }
            function show() { if (!clData || !clData.entries.length) return; render(); var p = document.getElementById('clPanel'); p.classList.remove('hidden'); p.setAttribute('aria-hidden', 'false'); }
            window.clClose = function () {
                var p = document.getElementById('clPanel'); p.classList.add('hidden'); p.setAttribute('aria-hidden', 'true');
                try { if (clData && clData.entries.length) localStorage.setItem(CL_KEY, clData.entries[0].release); } catch (e) {}
            };
            window.clToggleHistory = function () { clShowAll = !clShowAll; render(); };
            window.openChangelog = function () { clShowAll = true; if (clData) show(); else load(true); };
            function load(force) {
                fetch('changelog.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
                    if (!d || !d.entries || !d.entries.length) return;
                    clData = d;
                    var seen = null; try { seen = localStorage.getItem(CL_KEY); } catch (e) {}
                    if (force || seen !== d.entries[0].release) show();
                }).catch(function () {});
            }
            document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !document.getElementById('clPanel').classList.contains('hidden')) window.clClose(); });
            load(false);
        })();
    </script>
    <style>html:not(.vc-on) .visit-counter { display: none !important; }</style>
    ${responsiveJs}
    <!-- 瀏覽人數計數器（abacus.jasoncameron.dev，免費免註冊） -->
    <script>
    (function () {
        try {
            var NS = 'yilan-land-8866-yilan-buildings';
            var BASE = 'https://abacus.jasoncameron.dev/';
            var live = location.hostname.slice(-10) === '.github.io';
            var action = live ? 'hit/' : 'get/';
            var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
            var ymd = '';
            ['year', 'month', 'day'].forEach(function (t) { parts.forEach(function (p) { if (p.type === t) ymd += p.value; }); });
            function call(key) {
                var ctrl = window.AbortController ? new AbortController() : null;
                var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
                return fetch(BASE + action + NS + '/' + key, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : { cache: 'no-store' })
                    .then(function (r) { if (timer) clearTimeout(timer); if (!r.ok) throw new Error(r.status); return r.json(); })
                    .then(function (j) { if (typeof j.value !== 'number') throw new Error('bad'); return j.value; });
            }
            Promise.all([call('d-' + ymd), call('total')]).then(function (v) {
                function fill(cls, n) { document.querySelectorAll('.' + cls).forEach(function (el) { el.textContent = n.toLocaleString('zh-TW'); }); }
                fill('vc-today', v[0]);
                fill('vc-total', v[1]);
                document.documentElement.classList.add('vc-on');
            }).catch(function () { /* 計數服務失敗時不顯示 */ });
        } catch (e) { /* 不影響頁面 */ }
    })();
    </script>
    ${CHRISTMAS_THEME ? XMAS_JS : ''}
</body>
</html>`;

        fs.writeFileSync(htmlPath, htmlTemplate, 'utf-8');
    fs.writeFileSync(indexPath, htmlTemplate, 'utf-8');
    console.log('✓ 成功編譯產出最新 index.html 與 宜蘭建案檢索系統.html！');
}

if (require.main === module) {
    buildHTML();
}

module.exports = { buildHTML };

