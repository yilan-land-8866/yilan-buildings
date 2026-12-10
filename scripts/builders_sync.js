// 建商名冊（builders_database.json）同步：
// 1) data.json 出現但名冊沒有的起造人 → 查經濟部商工登記公開資料（data.gcis.nat.gov.tw）補上
// 2) 已有統編的建商 → 以商工登記刷新負責人／狀態／地址／資本額／現名（查不到或負責人欄為空者保留原值）
//    公司更名時，案件仍保留原起造人名稱，現名記在 matchedName（頁面會標示「商工登記現名」）
// 3) 全部重算推案量（caseCount/towns/totalHouseholds/cases）
// 查詢失敗時只記警告，不影響其他流程；查不到的不編造。
const fs = require('fs');
const path = require('path');
const https = require('https');

const rootDir = path.resolve(__dirname, '..');
const dbPath = path.join(rootDir, 'builders_database.json');
const OVERRIDES_PATH = path.join(__dirname, 'data_overrides.json');
const API_BASIC = 'https://data.gcis.nat.gov.tw/od/data/api/5F64D864-61CB-4D0D-8AD9-492047CC1EA6';
const API_DIRECTORS = 'https://data.gcis.nat.gov.tw/od/data/api/4E5F7653-1B91-4DDC-99D5-468530FAE396';
const COMPANY_RE = /(公司|企業社|商行|行|社|工作室|事務所)$/;
const SPLIT_RE = /[、，,;；\/＆&+＋]|\s+及\s*|及(?=[^\s])|\s+和\s*|與(?=[^\s])/;

function getJson(url, retries = 2) {
    return new Promise(resolve => {
        const attempt = n => {
            let done = false;
            const fail = () => { if (done) return; done = true; n < retries ? setTimeout(() => attempt(n + 1), 1500) : resolve(null); };
            const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
                const chunks = [];
                res.on('data', c => chunks.push(c));
                res.on('end', () => {
                    if (done) return;
                    const txt = Buffer.concat(chunks).toString('utf-8').trim();
                    if (res.statusCode !== 200) return fail();
                    if (!txt) { done = true; return resolve([]); }
                    try { const j = JSON.parse(txt); done = true; resolve(j); } catch (e) { fail(); }
                });
                res.on('error', fail);
            });
            req.setTimeout(20000, () => req.destroy(new Error('timeout')));
            req.on('error', fail);
        };
        attempt(0);
    });
}

const q = s => encodeURIComponent(s);
const gcisById = id => getJson(`${API_BASIC}?$format=json&$filter=${q('Business_Accounting_NO eq ' + id)}`);
const gcisByName = name => getJson(`${API_BASIC}?$format=json&$filter=${q('Company_Name like ' + name)}&$skip=0&$top=20`);
const gcisDirectors = id => getJson(`${API_DIRECTORS}?$format=json&$filter=${q('Business_Accounting_NO eq ' + id)}`);

const fmtCapital = n => (Number(n) > 0 ? Number(n).toLocaleString('en-US') + ' 元' : '未提供');
const typeOf = name => /股份有限公司$/.test(name) ? '股份有限公司' : /有限公司$/.test(name) ? '有限公司' : '法人公司';
const dirLines = list => (list || []).map(d => `${d.Person_Position_Name}: ${d.Person_Name} (${d.Juristic_Person_Name || ''})`);

// 「A、B」「A，B，C」「A及B」「A / B」「A、B」… → 各別名稱
function splitNames(name) {
    return String(name || '').split(SPLIT_RE).map(s => s.trim()).filter(Boolean);
}

function recomputeStats(db, projects) {
    const byBuilder = new Map();
    const add = (name, p) => { if (!byBuilder.has(name)) byBuilder.set(name, new Set()); byBuilder.get(name).add(p); };
    for (const p of projects) {
        if (!p.builder) continue;
        add(p.builder, p);
        const parts = splitNames(p.builder);
        if (parts.length > 1) parts.forEach(n => add(n, p));
    }
    for (const b of db) {
        const set = new Set([...(byBuilder.get(b.builderName) || []), ...(b.matchedName ? byBuilder.get(b.matchedName) || [] : [])]);
        const cases = Array.from(set).sort((a, c) => a.id - c.id);
        b.caseCount = cases.length;
        b.towns = Array.from(new Set(cases.map(p => p.town)));
        b.totalHouseholds = cases.reduce((s, p) => s + (p.household || 0), 0);
        b.cases = cases.map(p => ({ id: p.id, caseName: p.caseName, town: p.town, household: p.household || 0, permitDate: p.permitDate, location: p.location }));
    }
}

const API_ACTIVE = 'https://data.gcis.nat.gov.tw/od/data/api/6BBA2268-1367-4B42-9CCA-BC17499EBE8C';
async function lookupCompany(name) {
    // 優先查「核准設立」的公司（公司登記基本資料），查不到再用含各種狀態的版本
    let rows = await getJson(`${API_ACTIVE}?$format=json&$filter=${q('Company_Name like ' + name + ' and Company_Status eq 01')}&$skip=0&$top=20`);
    let exact = (rows || []).filter(r => r.Company_Name === name);
    if (exact.length) return { rows: exact.map(r => Object.assign({ Company_Status_Desc: r.Company_Status_Desc || '核准設立' }, r)) };
    const rows2 = await gcisByName(name);
    if (!rows && !rows2) return { error: true };
    exact = (rows2 || []).filter(r => r.Company_Name === name);
    return { rows: exact };
}

function entryFromGcis(name, c, directors) {
    return {
        builderName: name, matchedName: c.Company_Name, isCompany: true,
        representative: c.Responsible_Name || '', type: typeOf(c.Company_Name), status: c.Company_Status_Desc || '',
        unifiedNo: c.Business_Accounting_NO, capital: fmtCapital(c.Capital_Stock_Amount),
        address: (c.Company_Location || '').trim(), directors: directors || [],
        caseCount: 0, towns: [], totalHouseholds: 0, cases: []
    };
}

async function pool(items, n, fn) {
    let i = 0;
    await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; try { await fn(it); } catch (e) { console.warn('  ⚠️ 處理失敗：', e.message); } } }));
}

async function syncBuilders(projects, { refreshExisting = true } = {}) {
    console.log('🏢 同步建商名冊（經濟部商工登記）...');
    let db = [];
    try { db = JSON.parse(fs.readFileSync(dbPath, 'utf-8')); } catch (e) { console.warn('  ⚠️ 讀不到 builders_database.json，略過'); return { added: 0, updated: 0, unresolved: [] }; }
    let overrides = {};
    try { overrides = (JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf-8')).builders) || {}; } catch (e) {}

    const stats = { added: 0, updated: 0, unresolved: [], renamed: [] };
    const find = name => db.find(b => b.builderName === name || b.matchedName === name);

    const names = Array.from(new Set(projects.map(p => p.builder).filter(Boolean)));
    const singles = new Set();
    names.forEach(n => { const parts = splitNames(n); (parts.length > 1 ? parts : [n]).forEach(x => singles.add(x)); });
    const missing = Array.from(singles).filter(n => !find(n));
    await pool(missing, 4, async name => {
        if (overrides[name]) { db.push(Object.assign({ builderName: name, caseCount: 0, towns: [], totalHouseholds: 0, cases: [] }, overrides[name])); stats.added++; return; }
        if (!COMPANY_RE.test(name)) {
            db.push({ builderName: name, isCompany: false, representative: name, type: '自然人起造人', status: '個人起造', unifiedNo: '', capital: '個人自籌', address: '', directors: [`起造人: ${name} (個人)`], caseCount: 0, towns: [], totalHouseholds: 0, cases: [] });
            stats.added++; console.log(`  + 自然人起造人：${name}`); return;
        }
        const r = await lookupCompany(name);
        if (r.error) { console.warn(`  ⚠️ 商工登記查詢失敗：${name}（下次更新再試）`); stats.unresolved.push({ name, reason: '查詢失敗' }); return; }
        if (!r.rows.length) { console.warn(`  ⚠️ 商工登記查無此名稱：${name}`); stats.unresolved.push({ name, reason: '商工登記查無同名公司' }); return; }
        const c = r.rows[0];
        const dirs = await gcisDirectors(c.Business_Accounting_NO);
        db.push(entryFromGcis(name, c, dirLines(dirs)));
        stats.added++;
        console.log(`  + 新增建商 ${name}（負責人 ${c.Responsible_Name || '商工登記未載'}，統編 ${c.Business_Accounting_NO}，${c.Company_Status_Desc}）`);
    });

    if (refreshExisting) {
        const targets = db.filter(b => /^\d{8}$/.test(b.unifiedNo || ''));
        await pool(targets, 4, async b => {
            const rows = await gcisById(b.unifiedNo);
            if (!rows || !rows.length) return;
            const c = rows[0];
            const changes = [];
            const set = (k, v, label) => { if (v !== undefined && v !== null && v !== '' && b[k] !== v) { changes.push(`${label}：${b[k] || '(空)'} → ${v}`); b[k] = v; } };
            set('representative', c.Responsible_Name, '負責人');
            set('address', (c.Company_Location || '').trim(), '地址');
            if (Number(c.Capital_Stock_Amount) > 0) set('capital', fmtCapital(c.Capital_Stock_Amount), '資本額');
            const curName = b.matchedName || b.builderName;
            if (c.Company_Name && c.Company_Name !== curName) {
                changes.push(`公司現名：${curName} → ${c.Company_Name}`); b.matchedName = c.Company_Name;
                stats.renamed.push({ builderName: b.builderName, now: c.Company_Name });
            }
            const st = c.Company_Status_Desc;
            if (st && b.status !== st && !(b.status || '').startsWith(st) && !(/解散/.test(b.status || '') && /解散/.test(st))) { changes.push(`狀態：${b.status} → ${st}`); b.status = st; }
            if (changes.length) { stats.updated++; console.log(`  ↻ ${b.builderName}：${changes.join('；')}`); }
            if (!(b.directors || []).length && b.isCompany !== false) {
                const dirs = await gcisDirectors(b.unifiedNo);
                if (dirs && dirs.length) b.directors = dirLines(dirs);
            }
        });
    }

    recomputeStats(db, projects);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + '\n', 'utf-8');
    console.log(`  ✓ 建商名冊：共 ${db.length} 家（新增 ${stats.added}、刷新 ${stats.updated}）${stats.unresolved.length ? `，未能查到 ${stats.unresolved.length} 家：${stats.unresolved.map(u => u.name).join('、')}` : ''}`);
    return stats;
}

module.exports = { syncBuilders, splitNames, recomputeStats };
