const fs = require('fs');
const path = require('path');

const NLSC_NODES = new Set([
    'landmaps_HS43s_v4',
    'landmaps_HS44s_v4',
    'landmaps_TC22s_v4',
    'landmaps_TC61s_v4',
    'landmaps_TC62s_v4',
    'landmpas_HS62s_v4',
]);

function toHalfWidth(str) {
    return String(str || '')
        .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        .replace(/\u3000/g, ' ')
        .replace(/[－—–−]/g, '-');
}

function formatLand8(land8) {
    const main = parseInt(land8.slice(0, 4), 10);
    const sub = parseInt(land8.slice(4, 8), 10);
    return sub > 0 ? `${main}-${sub}` : String(main);
}

/**
 * Robustly parse land lot strings (arrays, 、/,-separated, ranges, multiple sections, 之 sub-numbers).
 */
function parseLandStrings(rawInput) {
    const rawList = Array.isArray(rawInput) ? rawInput : (rawInput ? [rawInput] : []);
    const parsed = [];
    const seen = new Set();

    for (const entry of rawList) {
        if (!entry) continue;
        const normalized = toHalfWidth(entry).trim();
        if (!normalized) continue;

        const parts = normalized.split(/[、,，;；\n]+/).map(s => s.trim()).filter(Boolean);
        let currentSec = '';

        for (const part of parts) {
            let s = part.replace(/\s+/g, '');
            // Strip leading town prefix if present (e.g. 宜蘭縣壯圍鄉復興段900地號)
            s = s.replace(/^宜蘭縣/, '').replace(/^(宜蘭市|羅東鎮|蘇澳鎮|頭城鎮|礁溪鄉|壯圍鄉|員山鄉|冬山鄉|五結鄉|三星鄉|大同鄉|南澳鄉)/, '');

            // Extract section name if present
            const secMatch = s.match(/^([^\d]+(?:小段|段))(.*)$/);
            let rest = s;
            if (secMatch) {
                currentSec = secMatch[1];
                rest = secMatch[2];
            }
            if (!currentSec || !rest) continue;

            // Remove trailing 地號 / 號 / 等N筆
            rest = rest.replace(/等\d+筆.*$/, '').replace(/地號?$/, '').replace(/號$/, '');
            // Normalize 之 to -
            rest = rest.replace(/之/g, '-');

            // Handle range e.g. 100~105 or 100至105
            const rangeMatch = rest.match(/^(\d+)[~～至](\d+)$/);
            if (rangeMatch) {
                const start = parseInt(rangeMatch[1], 10);
                const end = parseInt(rangeMatch[2], 10);
                if (end >= start && end - start <= 50) {
                    for (let n = start; n <= end; n++) {
                        const main4 = String(n).padStart(4, '0');
                        const land8 = main4 + '0000';
                        const dedupKey = currentSec + '|' + land8;
                        if (!seen.has(dedupKey)) {
                            seen.add(dedupKey);
                            parsed.push({ sec: currentSec, land8, label: `${currentSec}${n}地號` });
                        }
                    }
                    continue;
                }
            }

            const numMatch = rest.match(/^(\d{1,4})(?:-(\d{1,4}))?$/);
            if (!numMatch) continue;
            const mainNum = parseInt(numMatch[1], 10);
            const subNum = numMatch[2] ? parseInt(numMatch[2], 10) : 0;
            const land8 = String(mainNum).padStart(4, '0') + String(subNum).padStart(4, '0');
            const dedupKey = currentSec + '|' + land8;
            if (!seen.has(dedupKey)) {
                seen.add(dedupKey);
                const lotDisp = subNum > 0 ? `${mainNum}-${subNum}` : String(mainNum);
                parsed.push({ sec: currentSec, land8, label: `${currentSec}${lotDisp}地號` });
            }
        }
    }
    return parsed;
}

async function fetchNlscSectionsLive(county = 'G') {
    const townResp = await fetch(`https://api.nlsc.gov.tw/other/ListTown/${county}`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(12000),
    });
    if (!townResp.ok) throw new Error(`ListTown HTTP ${townResp.status}`);
    const townXml = await townResp.text();
    const towns = [...townXml.matchAll(/<towncode>([^<]+)<\/towncode>\s*<townname>([^<]+)<\/townname>/g)]
        .map(m => ({ code: m[1].trim(), name: m[2].trim() }));
    if (towns.length < 10) throw new Error('ListTown returned too few towns');

    const sections = [];
    for (let i = 0; i < towns.length; i += 6) {
        const batch = towns.slice(i, i + 6);
        const results = await Promise.all(batch.map(async t => {
            const r = await fetch(`https://api.nlsc.gov.tw/other/ListLandSection/${county}/${t.code}`, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(12000),
            });
            if (!r.ok) throw new Error(`ListLandSection ${t.code} HTTP ${r.status}`);
            const xml = await r.text();
            return [...xml.matchAll(/<sectcode>([^<]+)<\/sectcode>\s*<sectstr>([^<]+)<\/sectstr>/g)]
                .map(m => ({ townCode: t.code, townName: t.name, sectCode: m[1].trim().padStart(4, '0'), sectStr: m[2].trim() }));
        }));
        sections.push(...results.flat());
    }
    return sections;
}

async function loadNlscSections(scriptsDir, refresh = true) {
    const cachePath = path.join(scriptsDir, 'nlsc_sections_cache.json');
    if (refresh) {
        try {
            const live = await fetchNlscSectionsLive('G');
            if (live.length >= 600) {
                fs.writeFileSync(cachePath, JSON.stringify({
                    county: 'G',
                    fetchedAt: new Date().toISOString(),
                    count: live.length,
                    sections: live,
                }, null, 2));
                return live;
            }
        } catch (e) {
            console.warn(`⚠️ 無法即時連線 NLSC API (${e.message})，改用本機段碼快取。`);
        }
    }
    const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    return cached.sections || [];
}

async function warmupOneParno(parno, county = 'G', timeoutMs = 4000) {
    const url = `https://landmaps.nlsc.gov.tw/S_Maps/qryTileMapIndex?type=2&flag=3&county=${county}&parno=${parno}&alpah=0.5f&imgflag=1&callback=w`;
    const targets = [...NLSC_NODES, null];
    let hits = 0;
    await Promise.all(targets.map(async node => {
        const headers = { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://maps.nlsc.gov.tw/' };
        if (node) headers['Cookie'] = `JSESSIONID=${node}~warmup00000000000000000000000001`;
        try {
            const r = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
            const txt = await r.text();
            if (txt.length > 10) hits++;
            const sc = r.headers.get('set-cookie') || '';
            const m = sc.match(/JSESSIONID=([^~;=\s]+)~/);
            if (m) NLSC_NODES.add(m[1]);
        } catch (_) {}
    }));
    return hits;
}

async function warmupParnos(parnos, concurrency = 8) {
    const unique = [...new Set(parnos.filter(p => /^\d{12}$/.test(p)))];
    let done = 0;
    const t0 = Date.now();
    for (let i = 0; i < unique.length; i += concurrency) {
        const batch = unique.slice(i, i + concurrency);
        await Promise.all(batch.map(p => warmupOneParno(p)));
        done += batch.length;
    }
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`🔥 NLSC 6 節點預熱完成：${done} 筆地號，耗時 ${sec}s（偵測節點數：${NLSC_NODES.size}）`);
    return { warmed: done, nodes: [...NLSC_NODES], elapsedSec: Number(sec) };
}

async function spotCheckNlsc(sampleItems) {
    let ok = 0;
    const misses = [];
    for (const item of sampleItems) {
        // Warm pass + verify pass so cold cache doesn't produce false negatives
        await warmupOneParno(item.p);
        await new Promise(r => setTimeout(r, 300));
        const hits = await warmupOneParno(item.p);
        if (hits > 0) ok++;
        else misses.push(item);
    }
    return { checked: sampleItems.length, ok, misses };
}

async function resolveAllProjects(options = {}) {
    const rootDir = options.rootDir || path.join(__dirname, '..');
    const scriptsDir = __dirname;
    const dataPath = path.join(rootDir, 'data.json');
    const projects = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    const sections = await loadNlscSections(scriptsDir, options.refreshSections !== false);
    const validByCode = new Map(sections.map(s => [s.sectCode, s]));
    const validByTownName = new Map(sections.map(s => [`${s.townName}|${s.sectStr}`, s.sectCode]));
    const byNameCount = new Map();
    for (const s of sections) {
        const arr = byNameCount.get(s.sectStr) || [];
        arr.push(s);
        byNameCount.set(s.sectStr, arr);
    }

    const oldMapPath = path.join(scriptsDir, 'nlsc_old_to_new_map.json');
    const oldMap = fs.existsSync(oldMapPath)
        ? (JSON.parse(fs.readFileSync(oldMapPath, 'utf8')).mappings || {})
        : {};

    const stats = {
        totalCases: projects.length,
        casesWithDirectLink: 0,
        casesAllResolved: 0,
        casesPartialUnresolved: 0,
        casesNoneResolved: 0,
        totalLots: 0,
        directLots: 0,
        mappedLots: 0,
        unresolvedLots: 0,
        unresolvedDetails: [],
    };

    const allResolvedSamplePool = [];
    const mainParnos = [];

    for (const p of projects) {
        // Put mainLand first so it stays first in nlscLots
        const rawOrder = [];
        if (p.mainLand) rawOrder.push(p.mainLand);
        if (Array.isArray(p.allLands)) {
            for (const l of p.allLands) rawOrder.push(l);
        }
        const parsed = parseLandStrings(rawOrder);
        const lots = [];
        let caseDirectOrMapped = 0;
        let caseUnresolved = 0;

        for (const item of parsed) {
            stats.totalLots++;
            const townSecKey = `${p.town}|${item.sec}`;
            const directCode = validByTownName.get(townSecKey);
            if (directCode) {
                const parno = directCode + item.land8;
                lots.push({ r: item.label, p: parno });
                stats.directLots++;
                caseDirectOrMapped++;
                allResolvedSamplePool.push({ id: p.id, caseName: p.caseName, r: item.label, p: parno, kind: 'direct' });
                continue;
            }

            const mapKey = `${p.town}|${item.sec}|${item.land8}`;
            const mapped = oldMap[mapKey];
            if (mapped && validByCode.has(mapped.newCode)) {
                const parno = mapped.newCode + mapped.newLand;
                const mappedLabel = `${mapped.newName}${formatLand8(mapped.newLand)}地號`;
                lots.push({ r: item.label, p: parno, m: mappedLabel });
                stats.mappedLots++;
                caseDirectOrMapped++;
                allResolvedSamplePool.push({ id: p.id, caseName: p.caseName, r: item.label, p: parno, m: mappedLabel, kind: 'mapped' });
                continue;
            }

            // Unique county-wide section fallback (e.g. border project 保昌段 uniquely in 五結鄉)
            const sameName = byNameCount.get(item.sec);
            if (sameName && sameName.length === 1) {
                const parno = sameName[0].sectCode + item.land8;
                lots.push({ r: item.label, p: parno });
                stats.directLots++;
                caseDirectOrMapped++;
                allResolvedSamplePool.push({ id: p.id, caseName: p.caseName, r: item.label, p: parno, kind: 'direct_border' });
                continue;
            }

            lots.push({ r: item.label, p: '' });
            stats.unresolvedLots++;
            caseUnresolved++;
            stats.unresolvedDetails.push({ id: p.id, town: p.town, caseName: p.caseName, lot: item.label });
        }

        // Audit every resolved parno in this project
        for (const l of lots) {
            if (l.p) {
                if (!/^\d{12}$/.test(l.p) || !validByCode.has(l.p.slice(0, 4))) {
                    throw new Error(`Audit failed for #${p.id} ${l.r}: invalid parno ${l.p}`);
                }
            }
        }

        p.nlscLots = lots;
        const firstResolved = lots.find(l => l.p);
        p.mainParno = firstResolved ? firstResolved.p : '';
        if (p.mainParno) mainParnos.push(p.mainParno);

        if (caseDirectOrMapped > 0) stats.casesWithDirectLink++;
        if (caseUnresolved === 0 && caseDirectOrMapped > 0) stats.casesAllResolved++;
        else if (caseDirectOrMapped > 0 && caseUnresolved > 0) stats.casesPartialUnresolved++;
        else stats.casesNoneResolved++;
    }

    fs.writeFileSync(dataPath, JSON.stringify(projects, null, 2), 'utf8');
    console.log(`🗺️ NLSC 地籍解析完成：${stats.totalCases} 案 / ${stats.totalLots} 筆（直接 ${stats.directLots}、重測轉換 ${stats.mappedLots}、待確認 ${stats.unresolvedLots}；全案有直連 ${stats.casesWithDirectLink}/${stats.totalCases}）`);

    if (options.spotCheckCount && options.spotCheckCount > 0) {
        const directPool = allResolvedSamplePool.filter(x => x.kind !== 'mapped');
        const mappedPool = allResolvedSamplePool.filter(x => x.kind === 'mapped');
        const half = Math.min(Math.floor(options.spotCheckCount / 2), mappedPool.length);
        const picks = [];
        for (let i = 0; i < half; i++) picks.push(mappedPool[Math.floor((i * mappedPool.length) / half)]);
        const rest = options.spotCheckCount - picks.length;
        for (let i = 0; i < rest; i++) picks.push(directPool[Math.floor((i * directPool.length) / rest)]);
        const sc = await spotCheckNlsc(picks);
        console.log(`✅ NLSC 即時抽檢：${sc.ok}/${sc.checked} 筆命中`, sc.misses.length ? sc.misses : '');
        stats.spotCheck = sc;
    }

    if (options.warmupMainLots) {
        stats.warmup = await warmupParnos(mainParnos, 10);
    }

    return stats;
}

if (require.main === module) {
    const args = process.argv.slice(2);
    const refreshSections = !args.includes('--no-refresh');
    const warmupMainLots = args.includes('--warmup-main');
    const scIdx = args.indexOf('--spot-check');
    const spotCheckCount = scIdx >= 0 ? parseInt(args[scIdx + 1] || '25', 10) : 0;
    resolveAllProjects({ refreshSections, warmupMainLots, spotCheckCount })
        .then(s => {
            if (s.unresolvedDetails.length) {
                console.log('未解析明細：', s.unresolvedDetails.map(x => `#${x.id} ${x.town} ${x.caseName} ${x.lot}`).join('; '));
            }
        })
        .catch(err => {
            console.error('❌ NLSC 地籍解析失敗：', err);
            process.exit(1);
        });
}

module.exports = { resolveAllProjects, parseLandStrings, warmupParnos };
