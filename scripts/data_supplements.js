// 資料補齊／刷新（每次更新都會執行，不會被自動更新覆蓋）
// 1) 戶數：內政部清冊新版「層棟戶數」欄只有數字（沒有「戶」字），舊解析會漏掉 → 改成可解析純數字
// 2) 既有建案刷新：內政部清冊會持續補正（第1次登記日期、銷售期間、備查編號、更名…），
//    原本只新增不刷新 → 依備查編號／建照字號比對後刷新
// 3) scripts/data_overrides.json：人工查證後的補值（以 numberCode 為鍵），最後套用
const fs = require('fs');
const path = require('path');

const OVERRIDES_PATH = path.join(__dirname, 'data_overrides.json');
const BAD_CHAR_RE = /[?\uFFFD\uE000-\uF8FF]/;
const hasBad = s => typeof s === 'string' && BAD_CHAR_RE.test(s);

function loadOverrides() {
    try { return JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf-8')); } catch (e) { return {}; }
}

function parseHousehold(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const m = s.match(/(\d+)\s*戶/);
    return m ? parseInt(m[1], 10) : null;
}

function repairHouseholds(projects) {
    let n = 0;
    for (const p of projects) {
        if (p.household) continue;
        const h = parseHousehold(p.householdRaw);
        if (h) { p.household = h; n++; console.log(`  ✎ 戶數補齊 [${p.id}] ${p.town} ${p.caseName}：${h} 戶（內政部原值 ${JSON.stringify(p.householdRaw)}）`); }
    }
    return n;
}

function nameToRegex(name) {
    const esc = Array.from(String(name)).map(ch => (BAD_CHAR_RE.test(ch) || ch === '?') ? '.' : ch.replace(/[.*+^${}()|[\]\\\/]/g, '\\$&'));
    return new RegExp('^' + esc.join('') + '$');
}
const norm = s => String(s || '').replace(/[\s\-_－—·•．・\.]/g, '').replace(/臺/g, '台').toLowerCase();

function matchRows(projects, rows) {
    const byCode = new Map();
    rows.forEach((r, i) => { if (r.numberCode) byCode.set(r.numberCode, i); });
    const claimed = new Set();
    const result = new Map();
    for (const p of projects) {
        const i = p.numberCode ? byCode.get(p.numberCode) : undefined;
        if (i !== undefined && !claimed.has(i) && rows[i].town === p.town) { claimed.add(i); result.set(p.id, { row: rows[i], how: 'code' }); }
    }
    for (const p of projects) {
        if (result.has(p.id)) continue;
        const cands = rows.map((r, i) => [r, i]).filter(([r, i]) => !claimed.has(i) && r.town === p.town && r.permitNo === (p.permitNo || '').trim()
            && (norm(r.caseName) === norm(p.caseName) || nameToRegex(norm(r.caseName)).test(norm(p.caseName)) || nameToRegex(norm(p.caseName)).test(norm(r.caseName))));
        if (cands.length === 1) { claimed.add(cands[0][1]); result.set(p.id, { row: cands[0][0], how: 'name' }); }
    }
    for (const p of projects) {
        if (result.has(p.id)) continue;
        const cands = rows.map((r, i) => [r, i]).filter(([r, i]) => !claimed.has(i) && r.town === p.town && r.permitNo === (p.permitNo || '').trim()
            && r.mainLand === (p.mainLand || '').trim() && norm(r.builder) === norm(p.builder));
        if (cands.length === 1) { claimed.add(cands[0][1]); result.set(p.id, { row: cands[0][0], how: 'rename' }); }
    }
    return result;
}

function refreshExisting(projects, rows, ctx) {
    const { parseRocDate, generateSearchAliases, knownFixes } = ctx;
    const matches = matchRows(projects, rows);
    const stats = { matched: matches.size, firstRegDate: 0, sellingPeriod: 0, household: 0, builder: 0, numberCode: 0, caseName: 0, builderMismatch: [], notInMoi: [] };
    const ov = loadOverrides().byNumberCode || {};
    for (const p of projects) {
        const m = matches.get(p.id);
        if (!m) { stats.notInMoi.push(p); continue; }
        const r = m.row;
        const fix = (p.numberCode && knownFixes[p.numberCode]) || {};
        const addTokens = (...vals) => {
            const add = vals.filter(Boolean).map(v => String(v).toLowerCase()).filter(v => !(p.searchTokens || '').includes(v));
            if (add.length) p.searchTokens = ((p.searchTokens || '') + ' ' + add.join(' ')).trim();
        };
        if (r.firstRegDateRaw && r.firstRegDateRaw !== p.firstRegDateRaw) {
            const d = parseRocDate(r.firstRegDateRaw);
            if (d.adDate) {
                console.log(`  ✎ 第1次登記日期 [${p.id}] ${p.caseName}：${p.firstRegDate || '(空)'} → ${d.rocFormatted}`);
                p.firstRegDateRaw = d.raw; p.firstRegDate = d.rocFormatted; p.firstRegDateAd = d.adDate; stats.firstRegDate++;
            }
        }
        if (r.sellingPeriod && r.sellingPeriod !== p.sellingPeriod) {
            console.log(`  ✎ 銷售期間 [${p.id}] ${p.caseName}：${p.sellingPeriod} → ${r.sellingPeriod}`);
            p.sellingPeriod = r.sellingPeriod; addTokens(r.sellingPeriod); stats.sellingPeriod++;
        }
        const h = parseHousehold(r.householdRaw);
        if (h && h !== p.household && !(p.caseName || '').includes('牡羊座')) {
            console.log(`  ✎ 戶數 [${p.id}] ${p.caseName}：${p.household == null ? '(空)' : p.household} → ${h}`);
            p.household = h; p.householdRaw = String(r.householdRaw).trim(); stats.household++;
        }
        // 起造人：內政部清冊偶有筆誤（例：富登新18「閎綸」被改成不存在的「閎倫」），不自動採用，只提示
        if (r.builder && r.builder !== p.builder && !hasBad(r.builder) && !fix.builder
            && ![p.numberCode, r.numberCode].some(c => c && (ov[c] || {}).builder)) {
            console.log(`  ⚠️ 起造人與內政部最新清冊不同（未自動套用，請查商工登記）[${p.id}] ${p.caseName}：本站「${p.builder}」／內政部「${r.builder}」`);
            stats.builderMismatch.push({ id: p.id, caseName: p.caseName, site: p.builder, moi: r.builder });
        }
        if (m.how === 'rename' && r.caseName && r.caseName !== p.caseName && !hasBad(r.caseName)) {
            console.log(`  ✎ 建案更名 [${p.id}] ${p.caseName} → ${r.caseName}（同建照、同基地、同起造人）`);
            p.formerNames = Array.from(new Set([...(p.formerNames || []), p.caseName]));
            addTokens(r.caseName, generateSearchAliases(r.caseName));
            p.caseName = r.caseName; delete p._caseNameNorm; stats.caseName++;
        }
        if (r.numberCode && r.numberCode !== p.numberCode) {
            console.log(`  ✎ 備查編號 [${p.id}] ${p.caseName}：${p.numberCode || '(空)'} → ${r.numberCode}`);
            if (p.numberCode) p.prevNumberCodes = Array.from(new Set([...(p.prevNumberCodes || []), p.numberCode]));
            p.numberCode = r.numberCode; addTokens(r.numberCode); stats.numberCode++;
        }
    }
    return stats;
}

function applyOverrides(projects) {
    const ovAll = loadOverrides();
    const by = ovAll.byNumberCode || {};
    // 備查編號空白的舊案改用「鄉鎮|建照字號|建照核發日」為鍵（建照字號每年重編，須加日期）
    const byPermit = ovAll.byPermit || {};
    let changed = 0;
    for (const p of projects) {
        const o = (p.numberCode && by[p.numberCode]) || (p.prevNumberCodes || []).map(c => by[c]).find(Boolean)
            || byPermit[`${p.town}|${(p.permitNo || '').trim()}|${p.permitDate || ''}`];
        if (!o) continue;
        for (const [k, v] of Object.entries(o)) {
            if (k.startsWith('_') || v === undefined || p[k] === v) continue;
            console.log(`  ✎ 人工補值 [${p.id}] ${p.caseName}.${k}：${JSON.stringify(p[k])} → ${JSON.stringify(v)}`);
            if (k === 'builder' && typeof p.searchTokens === 'string') p.searchTokens += ' ' + String(v).toLowerCase();
            p[k] = v; changed++;
        }
    }
    return changed;
}

module.exports = { parseHousehold, repairHouseholds, refreshExisting, applyOverrides, matchRows };
