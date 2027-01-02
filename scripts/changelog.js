// 每期更新日誌：比對前後兩版 data.json，產生並寫入 changelog.json
// 期別身分以內政部資料期間為準（買賣登記／預售屋交易期間），不用執行當日，避免排程跨日補跑多出一筆。
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const changelogPath = path.join(rootDir, 'changelog.json');

function txKey(t) {
    return [t.source, t.dateRoc, t.unit, t.floor, t.areaPing, t.totalPrice, t.pricePerPing, t.isParking ? 1 : 0].join('|');
}
function rocToNum(s) { return Number(String(s || '').replace(/\D/g, '')) || 0; }

function computeDiff(oldProjects, newProjects) {
    const keyOf = p => p.numberCode || p.caseName;
    const oldByCode = new Map(oldProjects.map(p => [keyOf(p), p]));
    const newByCode = new Map(newProjects.map(p => [keyOf(p), p]));

    // 內政部可能變更既有建案的備查編號或更名；沿用刷新時記錄的舊編號／舊名稱。
    const previousFor = new Map();
    const matchedOld = new Set();
    for (const code of newByCode.keys()) {
        if (oldByCode.has(code)) {
            previousFor.set(code, oldByCode.get(code));
            matchedOld.add(code);
        }
    }
    for (const [code, p] of newByCode) {
        if (previousFor.has(code)) continue;
        let matches = [...new Set(p.prevNumberCodes || [])].filter(k => {
            const o = oldByCode.get(k);
            return o && !matchedOld.has(k) && o.town === p.town;
        });
        if (!matches.length) {
            const former = new Set(p.formerNames || []);
            matches = [...oldByCode.keys()].filter(k => {
                if (matchedOld.has(k)) return false;
                const o = oldByCode.get(k);
                if (o.town !== p.town) return false;
                // 舊案原本沒有備查編號，後來補上編號。
                const sameIdentity = !!o.permitNo && o.permitNo === p.permitNo
                    && !!o.permitDate && o.permitDate === p.permitDate
                    && !!o.mainLand && o.mainLand === p.mainLand;
                if (!sameIdentity) return false;
                return former.has(o.caseName) || ((!o.numberCode || !p.numberCode) && o.caseName === p.caseName);
            });
        }
        if (matches.length === 1) {
            // 若多個新案都指向同一舊案，維持原本的新增／移除紀錄，避免誤配。
            const k = matches[0];
            const o = oldByCode.get(k);
            const competitors = [...newByCode].filter(([otherCode, other]) => {
                if (otherCode === code || previousFor.has(otherCode) || oldByCode.has(otherCode)) return false;
                if (other.town !== o.town) return false;
                return (other.prevNumberCodes || []).includes(k)
                    || (!!o.permitNo && o.permitNo === other.permitNo
                        && !!o.permitDate && o.permitDate === other.permitDate
                        && !!o.mainLand && o.mainLand === other.mainLand
                        && ((other.formerNames || []).includes(o.caseName)
                            || ((!o.numberCode || !other.numberCode) && o.caseName === other.caseName)));
            });
            if (!competitors.length) {
                previousFor.set(code, o);
                matchedOld.add(k);
            }
        }
    }

    // 備查編號改變但未留下舊編號時，直接以同鄉鎮的案名、建照及基地／坐落辨識。
    const ignored = new Set(['_', '-', '－', '—', '·', '•', '．', '・', '.']);
    const norm = v => Array.from(String(v == null ? '' : v).normalize('NFKC'))
        .filter(c => c.trim() && !ignored.has(c)).join('')
        .replace(/臺/g, '台').replace(/褔/g, '福').toLowerCase();
    const same = (a, b) => !!norm(a) && norm(a) === norm(b);
    const stableMatch = (o, p) => {
        if (o.town !== p.town) return false;
        const samePermit = same(o.permitNo, p.permitNo)
            && same(o.permitDate || o.permitDateRaw, p.permitDate || p.permitDateRaw);
        const sameLand = same(o.mainLand, p.mainLand);
        const sameLocation = same(o.location, p.location);
        const sameName = same(o.caseName, p.caseName)
            || (p.formerNames || []).some(n => same(n, o.caseName));
        if (sameName) {
            if (samePermit) return true;
            // 建照資料補齊或變更時，仍須有相同基地與坐落，且案名一致。
            if (sameLand && sameLocation && same(o.builder, p.builder)) return true;
            if (!o.permitNo && !p.permitNo && (sameLand || sameLocation)) return true;
            return false;
        }
        // 更名：同建照、同基地、同起造人。
        return samePermit && sameLand && same(o.builder, p.builder);
    };
    {
        const unmatchedNew = [...newByCode].filter(([code]) => !previousFor.has(code));
        const unmatchedOld = [...oldByCode].filter(([code]) => !matchedOld.has(code));
        const candidates = new Map(unmatchedNew.map(([code, p]) => [
            code, unmatchedOld.filter(([, o]) => stableMatch(o, p)).map(([k]) => k)
        ]));
        for (const [code, matches] of candidates) {
            if (matches.length !== 1) continue;
            const k = matches[0];
            const competitors = [...candidates].filter(([, ms]) => ms.includes(k));
            if (competitors.length !== 1) continue;
            previousFor.set(code, oldByCode.get(k));
            matchedOld.add(k);
        }
    }

    const brief = p => ({ caseName: p.caseName, town: p.town, builder: p.builder || '', household: p.household || 0 });
    const addedCases = [...newByCode.keys()].filter(k => !previousFor.has(k)).map(k => brief(newByCode.get(k)));
    const removedCases = [...oldByCode.keys()].filter(k => !matchedOld.has(k)).map(k => brief(oldByCode.get(k)));

    const byCase = [];
    let minD = null, maxD = null, total = 0;
    // 成交以交易本身的內容辨識，不受建案備查編號或成交歸屬改變影響。
    // 內容完全相同但實際有多筆的成交，依原有筆數保留。
    const txOf = p => (p && p.salesStats && p.salesStats.transactions) || [];
    const oldTx = new Map();
    const oldTxByProject = new Map();
    const addTo = (map, k, entry) => {
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(entry);
    };
    for (const o of oldProjects) {
        const local = new Map();
        for (const t of txOf(o)) {
            const k = txKey(t);
            const entry = { used: false };
            addTo(oldTx, k, entry);
            addTo(local, k, entry);
        }
        oldTxByProject.set(o, local);
    }
    const take = (map, t) => {
        const list = map && map.get(txKey(t));
        if (!list) return false;
        while (list.length) {
            const entry = list.pop();
            if (!entry.used) { entry.used = true; return true; }
        }
        return false;
    };
    const addedByCode = new Map();
    // 先對應同一建案的成交，再全站比對轉移到其他建案的既有成交。
    for (const [code, p] of newByCode) {
        const local = oldTxByProject.get(previousFor.get(code));
        addedByCode.set(code, txOf(p).filter(t => !take(local, t)));
    }
    for (const [code, p] of newByCode) {
        const added = addedByCode.get(code).filter(t => !take(oldTx, t));
        const presale = added.filter(t => t.source === '預售屋實登' && !t.isParking);
        if (!presale.length) continue;
        presale.forEach(t => {
            const n = rocToNum(t.dateRoc);
            if (minD === null || n < rocToNum(minD)) minD = t.dateRoc;
            if (maxD === null || n > rocToNum(maxD)) maxD = t.dateRoc;
        });
        total += presale.length;
        const prices = presale.map(t => t.pricePerPing).filter(Number.isFinite);
        byCase.push({
            caseName: p.caseName, town: p.town, count: presale.length,
            minPricePerPing: prices.length ? Math.min(...prices) : null,
            maxPricePerPing: prices.length ? Math.max(...prices) : null
        });
    }
    byCase.sort((a, b) => b.count - a.count || a.town.localeCompare(b.town, 'zh-Hant'));
    const byTown = {};
    byCase.forEach(c => { byTown[c.town] = (byTown[c.town] || 0) + c.count; });

    return {
        totalCases: newProjects.length,
        addedCases, removedCases,
        presaleTx: { total, caseCount: byCase.length, tradeDateFrom: minD, tradeDateTo: maxD, byTown, byCase }
    };
}

function parseReleaseNote(note) {
    if (!note) return {};
    const r = {};
    const m1 = note.match(/登記日期\s*(\d+)年(\d+)月(\d+)日至\s*(\d+)年(\d+)月(\d+)日之買賣/);
    if (m1) r.saleRegPeriod = `${m1[1]}/${m1[2]}/${m1[3]}–${m1[4]}/${m1[5]}/${m1[6]}`;
    const m2 = note.match(/交易日期\s*(\d+)年(\d+)月(\d+)日至\s*(\d+)年(\d+)月(\d+)日之預售屋/);
    if (m2) r.presalePeriod = `${m2[1]}/${m2[2]}/${m2[3]}–${m2[4]}/${m2[5]}/${m2[6]}`;
    return r;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function formatAdDate(year, month, day) {
    return `${year}/${pad2(month)}/${pad2(day)}`;
}

// 內政部於每月 1、11、21 日公布上一旬資料。
// 以買賣登記期間的起始日推算公布日：1 日→當月 21 日；11 日→次月 1 日；21 日→次月 11 日。
function publicationDateFromSaleRegPeriod(saleRegPeriod) {
    if (!saleRegPeriod) return null;
    const m = String(saleRegPeriod).match(/(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/);
    if (!m) return null;
    let year = Number(m[1]) + 1911;
    let month = Number(m[2]);
    const startDay = Number(m[3]);
    let day;
    if (startDay <= 10) {
        day = 21;
    } else if (startDay <= 20) {
        day = 1;
        month += 1;
        if (month > 12) { month = 1; year += 1; }
    } else {
        day = 11;
        month += 1;
        if (month > 12) { month = 1; year += 1; }
    }
    return formatAdDate(year, month, day);
}

// 後備：取執行當日（台灣時間）當天或之前最近的 1／11／21 日。有公告期間時不要用這個，以免跨日或跨旬補跑標錯期。
function latestPublicationOnOrBefore(d = new Date()) {
    const s = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' }); // YYYY-MM-DD
    const [y, m, day] = s.split('-').map(Number);
    const pubDay = day >= 21 ? 21 : day >= 11 ? 11 : 1;
    return formatAdDate(y, m, pubDay);
}

function periodIdentity(entryOrParsed) {
    if (!entryOrParsed) return null;
    const sale = entryOrParsed.saleRegPeriod || '';
    const presale = entryOrParsed.presalePeriod || '';
    if (sale || presale) return `sale:${sale}|presale:${presale}`;
    const note = entryOrParsed.moiNote || entryOrParsed.releaseNote || '';
    return note ? `note:${note}` : null;
}

function resolveRelease({ releaseNote, now } = {}) {
    const parsed = parseReleaseNote(releaseNote);
    const periodKey = periodIdentity({ ...parsed, moiNote: releaseNote || '' });
    const fromPeriod = publicationDateFromSaleRegPeriod(parsed.saleRegPeriod);
    return {
        release: fromPeriod || latestPublicationOnOrBefore(now),
        periodKey,
        moiNote: releaseNote || '',
        ...parsed,
        derivedFrom: fromPeriod ? 'saleRegPeriod' : 'fallback-1-11-21'
    };
}

function mergeInto(entry, prev) {
    const key = c => c.town + '|' + c.caseName;
    const add = new Map((prev.addedCases || []).map(c => [key(c), c]));
    (entry.addedCases || []).forEach(c => add.set(key(c), c));
    const rem = new Map((prev.removedCases || []).map(c => [key(c), c]));
    (entry.removedCases || []).forEach(c => rem.set(key(c), c));
    entry.addedCases = [...add.values()];
    entry.removedCases = [...rem.values()];
    const cases = new Map(((prev.presaleTx && prev.presaleTx.byCase) || []).map(c => [key(c), { ...c }]));
    ((entry.presaleTx && entry.presaleTx.byCase) || []).forEach(c => {
        const o = cases.get(key(c));
        if (!o) { cases.set(key(c), { ...c }); return; }
        o.count += c.count;
        o.minPricePerPing = Math.min(...[o.minPricePerPing, c.minPricePerPing].filter(Number.isFinite));
        o.maxPricePerPing = Math.max(...[o.maxPricePerPing, c.maxPricePerPing].filter(Number.isFinite));
    });
    const byCase = [...cases.values()].sort((a, b) => b.count - a.count || a.town.localeCompare(b.town, 'zh-Hant'));
    const byTown = {};
    byCase.forEach(c => { byTown[c.town] = (byTown[c.town] || 0) + c.count; });
    const prevTx = prev.presaleTx || {};
    const entryTx = entry.presaleTx || {};
    const ds = [prevTx.tradeDateFrom, prevTx.tradeDateTo, entryTx.tradeDateFrom, entryTx.tradeDateTo].filter(Boolean).sort((a, b) => rocToNum(a) - rocToNum(b));
    entry.presaleTx = { total: (prevTx.total || 0) + (entryTx.total || 0), caseCount: byCase.length,
        tradeDateFrom: ds[0] || null, tradeDateTo: ds[ds.length - 1] || null, byTown, byCase };
    entry.mergedRuns = (prev.mergedRuns || 1) + 1;
}

function hasChange(diff) {
    return diff && (diff.addedCases.length || diff.removedCases.length || diff.presaleTx.total);
}

function loadChangelog() {
    try { return JSON.parse(fs.readFileSync(changelogPath, 'utf-8')); } catch (e) { return { entries: [] }; }
}

function findExistingIndex(log, info) {
    if (info.periodKey) {
        const idx = log.entries.findIndex(e => periodIdentity(e) === info.periodKey);
        if (idx >= 0) return idx;
    }
    // 沒有公告期間時（下載失敗或舊資料），視為同一期，併入最新一筆，避免用執行日新開一期。
    if (!info.periodKey && log.entries.length) return 0;
    return -1;
}

// 頁面「更新：日期」標示：同一內政部期間沿用既有公布日；新期間才改用推算出來的 1／11／21 日。
function releaseLabel({ releaseNote } = {}) {
    const log = loadChangelog();
    const info = resolveRelease({ releaseNote: releaseNote != null ? releaseNote : readStoredReleaseNote() });
    const idx = findExistingIndex(log, info);
    if (idx >= 0) return log.entries[idx].release;
    return info.release;
}

function readStoredReleaseNote() {
    const p = path.join(rootDir, 'data', 'release_note.txt');
    try { return fs.readFileSync(p, 'utf-8').trim(); } catch (e) { return ''; }
}

// 期別身分以內政部資料期間為準。同一期間不新增日誌、不改標示日期；期間內若有變動（例如建案備查補正）則合併進原筆。
function upsertEntry({ release, diff, releaseNote, dryRun = false } = {}) {
    const log = loadChangelog();
    const info = resolveRelease({ releaseNote });
    const changed = !!hasChange(diff);
    const idx = findExistingIndex(log, info);
    const releaseDate = idx >= 0 ? log.entries[idx].release : (info.saleRegPeriod ? info.release : (release || info.release));

    if (idx >= 0 && !changed) {
        const periodText = info.saleRegPeriod || log.entries[idx].saleRegPeriod || releaseDate;
        console.log(`ℹ️ 更新日誌：內政部資料期間未變（${periodText}），維持 ${releaseDate}，不新增日誌、不改標示日期。`);
        return log;
    }

    const entry = {
        release: releaseDate,
        noNewData: !changed,
        summary: changed ? undefined : '本期無新資料',
        moiNote: releaseNote || (idx >= 0 ? log.entries[idx].moiNote : '') || '',
        ...parseReleaseNote(releaseNote),
        ...(idx >= 0 && !releaseNote ? { saleRegPeriod: log.entries[idx].saleRegPeriod, presalePeriod: log.entries[idx].presalePeriod } : {}),
        ...(diff || {}),
        generatedAt: new Date().toISOString()
    };
    if (!diff) delete entry.totalCases;
    if (idx >= 0 && !entry.saleRegPeriod && log.entries[idx].saleRegPeriod) {
        entry.saleRegPeriod = log.entries[idx].saleRegPeriod;
        entry.presalePeriod = log.entries[idx].presalePeriod;
        if (!entry.moiNote) entry.moiNote = log.entries[idx].moiNote || '';
    }

    if (idx >= 0) {
        const prev = log.entries[idx];
        if (!prev.noNewData && prev.presaleTx) {
            // 同一期再次執行又有變動（例如當日補正）：與既有差異合併，不另列一筆，公布日不變
            mergeInto(entry, prev);
        }
        if (prev.remark && !entry.remark) entry.remark = prev.remark;
        log.entries[idx] = entry;
    } else {
        log.entries.push(entry);
    }
    log.entries.sort((a, b) => b.release.localeCompare(a.release));
    log.updatedAt = new Date().toISOString();
    if (!dryRun) fs.writeFileSync(changelogPath, JSON.stringify(log, null, 2) + '\n', 'utf-8');
    console.log(`📝 更新日誌：${releaseDate} ${changed ? `新增預售成交 ${diff.presaleTx.total} 筆／${diff.presaleTx.caseCount} 案，建案備查 +${diff.addedCases.length} −${diff.removedCases.length}` : '本期無新資料'}${dryRun ? '（dry run，未寫入）' : ''}`);
    return log;
}

function taipeiDate(d = new Date()) {
    const s = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' }); // YYYY-MM-DD
    return s.replace(/-/g, '/');
}

module.exports = {
    computeDiff, parseReleaseNote, upsertEntry, taipeiDate, changelogPath,
    publicationDateFromSaleRegPeriod, latestPublicationOnOrBefore, periodIdentity,
    resolveRelease, releaseLabel, findExistingIndex, hasChange, loadChangelog
};

if (require.main === module) {
    // node scripts/changelog.js <old.json> <new.json> [YYYY/MM/DD] [noteFile] [--write]
    // 有 noteFile 時以內政部期間決定期別；YYYY/MM/DD 僅在無法解析期間時作為後備。
    const [oldF, newF, releaseOrNote, noteOrUnused] = process.argv.slice(2).filter(a => !a.startsWith('--'));
    const diff = computeDiff(JSON.parse(fs.readFileSync(oldF, 'utf-8')), JSON.parse(fs.readFileSync(newF, 'utf-8')));
    let release = '', noteF = '';
    if (releaseOrNote && fs.existsSync(releaseOrNote) && !/^\d{4}\/\d{2}\/\d{2}$/.test(releaseOrNote)) {
        noteF = releaseOrNote;
    } else {
        release = releaseOrNote || '';
        noteF = noteOrUnused || '';
    }
    const note = noteF && fs.existsSync(noteF) ? fs.readFileSync(noteF, 'utf-8').trim() : '';
    const write = process.argv.includes('--write');
    upsertEntry({ release, diff, releaseNote: note, dryRun: !write });
    if (!write) console.log(JSON.stringify(diff, null, 1).slice(0, 3000));
}
