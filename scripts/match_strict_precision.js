const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const rootDir = path.resolve(__dirname, '..');
const dataJsonPath = path.join(rootDir, 'data.json');
const rawAFile = path.join(rootDir, 'data', 'raw_transactions_a.json');
const rawBFile = path.join(rootDir, 'data', 'raw_transactions_b.json');
const excelPath = path.join(rootDir, '宜蘭建案實價登錄銷售統計.xlsx');

function normalizeText(str) {
    if (!str) return '';
    return String(str)
        .replace(/[０-９]/g, d => String.fromCharCode(d.charCodeAt(0) - 0xFEE0))
        .replace(/Ⅰ/g, '1')
        .replace(/Ⅱ/g, '2')
        .replace(/Ⅲ/g, '3')
        .replace(/Ⅳ/g, '4')
        .replace(/Ⅴ/g, '5')
        .replace(/(?<![a-z0-9])no\.?\s*(?=\d)/gi, '')
        .replace(/[\s\-_－—–―·・．\.]/g, '')
        .replace(/[【】]/g, '')
        .replace(/臺/g, '台')
        .replace(/褔/g, '福') // 異體字：內政部「上喬雙福城」＝本站「上喬雙褔城」
        .replace(/（/g, '(')
        .replace(/）/g, ')')
        .replace(/，/g, ',')
        .toLowerCase();
}

function caseNameMatches(rawNorm, projectNorm) {
    if (!rawNorm || !projectNorm) return false;
    if (rawNorm === projectNorm) return true;
    if (rawNorm.includes('?') && rawNorm.length >= 3) {
        const parts = rawNorm.split('?');
        const regexStr = '^' + parts.map(s => s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')).join('.?') + '$';
        const re = new RegExp(regexStr);
        if (re.test(projectNorm)) return true;
    }
    return false;
}

// ── 道路比對（用於「建案名稱只是部分相同」時的佐證）──────────────────────────
// 內政部實登的「建案名稱」常是簡稱或前期名稱（例：「藏睿」「輕時尚」「朗朗居」），
// 若只因名稱互相包含就歸戶，會把前期／鄰案的成交誤算到後期案（例：藏睿別墅被算入「藏睿」公寓 33 筆）。
// 因此：名稱完全相同才直接歸戶；僅部分相同時，必須道路（路名＋段＋巷）與建案坐落相同，且只有唯一一個建案符合。
const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function normRoadText(str) {
    return String(str || '')
        .replace(/[０-９]/g, d => String.fromCharCode(d.charCodeAt(0) - 0xFEE0))
        .replace(/[\s　]/g, '')
        .replace(/臺/g, '台').replace(/褔/g, '福').replace(/潞/g, '路')
        .replace(/(\d+)段/g, (m, n) => (Object.keys(CN_NUM).find(k => CN_NUM[k] === parseInt(n, 10)) || n) + '段');
}
function parseRoads(str) {
    let s = normRoadText(str).replace(/^宜蘭縣/, '').replace(/^[^\d路街]{1,3}?[鄉鎮市區](?=[^\d]*[路街])/, '');
    const roads = [];
    const re = /([^\d路街、與及,，;；()（）]{0,8}?(?:大道|路|街))(?:([一二三四五六七八九十]+)段)?(?:(\d+)巷)?/g;
    let m;
    while ((m = re.exec(s)) !== null) {
        let road = m[1].replace(/^.*?[村里]\d*鄰?/, '');
        if (road.length < 2) continue;
        roads.push({ road, sec: m[2] || '', lane: m[3] || '' });
    }
    return roads;
}
function roadsCorroborate(txAddr, projLocation) {
    const tr = parseRoads(txAddr);
    const pr = parseRoads(projLocation);
    if (!tr.length || !pr.length) return false;
    return tr.some(a => pr.some(b => a.road === b.road && (!a.sec || !b.sec || a.sec === b.sec) && a.lane === b.lane));
}

function parseSectionAndNum(landStr) {
    if (!landStr) return [];
    const results = [];
    const regex = /([\u4e00-\u9fa5\d]+段)(?:[\s,、]*(\d+(?:-\d+)?))?/g;
    let match;
    while ((match = regex.exec(landStr)) !== null) {
        results.push({
            section: match[1],
            normSec: normalizeText(match[1]),
            num: match[2] || '',
            numBase: match[2] ? match[2].split('-')[0] : ''
        });
    }
    return results;
}

function getVal(row, keys) {
    for (const k of keys) {
        if (row[k] !== undefined && row[k] !== '') return row[k];
        if (row['\ufeff' + k] !== undefined && row['\ufeff' + k] !== '') return row['\ufeff' + k];
    }
    return '';
}

// 「棟及號」是否能代表單一戶：只寫棟＋樓層（如「B2棟11樓號」「3F號」）或號碼為 0（如「A1棟0號」）者，
// 同層可能有多戶同面積，不能據此判斷為同一戶
function isReliableUnitLabel(label) {
    if (!label) return false;
    if (/(^|[^\d])0號?$/.test(label)) return false;
    if (/^[A-Za-z]*\d*棟?\d+[樓Ff]號?$/.test(label)) return false;
    return true;
}

function runMatching() {
    console.log('⚙️ [Step 2/4] 執行高精度防誤抓勾稽與基地購地地價分離運算...');

    if (!fs.existsSync(dataJsonPath) || !fs.existsSync(rawAFile) || !fs.existsSync(rawBFile)) {
        console.error('❌ 缺少必要資料檔案！');
        process.exit(1);
    }

    const projects = JSON.parse(fs.readFileSync(dataJsonPath, 'utf-8'));
    const rawTxA = JSON.parse(fs.readFileSync(rawAFile, 'utf-8'));
    const rawTxB = JSON.parse(fs.readFileSync(rawBFile, 'utf-8'));

    // Load historical seed transactions to protect past intermediate 10-day batches
    const seedFile = path.join(__dirname, 'historical_incremental_tx.json');
    let historicalSeed = [];
    if (fs.existsSync(seedFile)) {
        try {
            historicalSeed = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));
        } catch (e) {}
    }
    const seedByProject = {};
    historicalSeed.forEach(item => {
        const pName = item.pName || item.caseName;
        if (pName) {
            if (!seedByProject[pName]) seedByProject[pName] = [];
            seedByProject[pName].push(item.tx || item);
        }
    });

    function makeTxKey(t) {
        const d = (t.dateRoc || '').trim();
        const fl = (t.floor || '').trim();
        const tp = Math.round(t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0));
        const ap = t.areaPing ? parseFloat(t.areaPing).toFixed(1) : '0';
        return `${d}_${fl}_${tp}_${ap}`;
    }

    function makeLandKey(t) {
        const d = (t.dateRoc || '').trim();
        const tp = Math.round(t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0));
        const ap = t.areaPing ? parseFloat(t.areaPing).toFixed(1) : '0';
        return `${d}_${tp}_${ap}`;
    }

    // 本次下載的原始資料中所有成交的鍵值：已在原始資料裡的紀錄，一律重新依最新規則判斷歸戶；
    // 不在原始資料裡的（內政部旬報中途批次，之後不再提供）才從舊資料保留。
    const rawKeys = new Set();
    // 內政部「解約情形」欄寫法為「1120703全部解約」（不是「已解約」）：整筆解約的不計入成交，
    // 並記下日期＋總價，讓舊資料／歷史種子裡同一筆也一併排除
    const cancelledDp = new Set();
    const isFullCancel = c => !!c && (c.includes('全部解約') || c.includes('已解約'));
    const txByTownB = {};
    const txByTownA_Building = {};
    const txByTownA_Land = {};

    // 1. Process PRE-SALE (g_lvr_land_b)
    rawTxB.forEach(row => {
        const cancel = getVal(row, ['解約情形']);
        const cancelled = isFullCancel(cancel);

        const town = getVal(row, ['鄉鎮市區']).trim();
        const address = getVal(row, ['土地區段位置建物區門牌', '土地位置建物門牌', '建物門牌', '門牌']).trim();
        const rawDate = getVal(row, ['交易年月日']).trim();
        const target = getVal(row, ['交易標的']).trim();
        const unitPriceM2 = parseFloat(getVal(row, ['單價元平方公尺'])) || 0;
        const totalPrice = parseFloat(getVal(row, ['總價元'])) || 0;
        const areaM2 = parseFloat(getVal(row, ['建物移轉總面積平方公尺'])) || 0;
        const room = getVal(row, ['建物現況格局-房']);
        const hall = getVal(row, ['建物現況格局-廳']);
        const bath = getVal(row, ['建物現況格局-衛']);
        const layout = room ? `${room}房${hall}廳${bath}衛` : '';
        const floor = getVal(row, ['移轉層次', '總樓層數']).trim();
        const parking = getVal(row, ['車位類別', '交易筆棟數']).trim();
        const note = getVal(row, ['備註']).trim();
        const buildCaseName = getVal(row, ['建案名稱']).trim();

        if (!address || (totalPrice === 0 && unitPriceM2 === 0)) return;

        // Check if pure parking space transfer (純車位移轉)
        let isParking = false;
        if (target === '車位') {
            if (!(areaM2 > 50 && room && room !== '0' && totalPrice > 4000000)) {
                isParking = true;
            }
        } else if (areaM2 === 0 && room === '0' && (floor.includes('地下') || floor === '車位') && totalPrice > 0 && totalPrice <= 3500000) {
            isParking = true;
        }

        const pricePerPing = unitPriceM2 > 0 ? parseFloat(((unitPriceM2 * 3.305785) / 10000).toFixed(1)) : 0;
        const totalPriceWan = totalPrice > 0 ? parseFloat((totalPrice / 10000).toFixed(1)) : 0;
        const areaPing = areaM2 > 0 ? parseFloat((areaM2 * 0.3025).toFixed(1)) : 0;

        let dateRoc = rawDate;
        let rocYear = 0;
        if (rawDate.length === 7) {
            rocYear = parseInt(rawDate.slice(0, 3), 10);
            dateRoc = `${rawDate.slice(0, 3)}/${rawDate.slice(3, 5)}/${rawDate.slice(5, 7)}`;
        } else if (rawDate.length === 6) {
            rocYear = parseInt(rawDate.slice(0, 2), 10);
            dateRoc = `${rawDate.slice(0, 2)}/${rawDate.slice(2, 4)}/${rawDate.slice(4, 6)}`;
        }

        const t = town || '宜蘭縣';
        if (!txByTownB[t]) txByTownB[t] = [];
        rawKeys.add(makeTxKey({ dateRoc, floor, totalPriceWan, areaPing }));
        if (cancelled) cancelledDp.add(dateRoc + '|' + Math.round(totalPriceWan));
        const cm = (cancel || '').match(/^(\d{7})?\s*(全部|部分)?解約/);
        txByTownB[t].push({
            cancelKind: cm ? (cm[2] || '全部') : '',
            cancelDateRaw: cm && cm[1] ? cm[1] : '',
            unitNo: getVal(row, ['棟及號']).trim(),
            // 戶別識別：棟及號＋移轉層次＋建物面積＋土地面積（同一戶再度成交＝換約／轉售，不重複計戶）
            unitKey: (isReliableUnitLabel(getVal(row, ['棟及號']).trim()) && areaM2 > 0)
                ? [getVal(row, ['棟及號']).trim(), getVal(row, ['移轉層次']).trim(), areaM2, getVal(row, ['土地移轉總面積平方公尺']).trim()].join('|') : '',
            source: isParking ? '預售車位' : '預售屋實登',
            isParking,
            town,
            address,
            normAddr: normalizeText(address),
            normNote: normalizeText(note),
            normCase: normalizeText(buildCaseName),
            dateRoc,
            rocYear,
            rawDate,
            target,
            pricePerPing,
            totalPriceWan,
            areaPing,
            layout: isParking ? '獨立車位' : layout,
            floor,
            parking,
            note
        });
    });

    // 2. Process COMPLETED TRANSFERS (g_lvr_land_a)
    rawTxA.forEach(row => {
        const cancel = getVal(row, ['解約情形']);
        const cancelled = isFullCancel(cancel);

        const target = getVal(row, ['交易標的']).trim();
        const town = getVal(row, ['鄉鎮市區']).trim();
        const address = getVal(row, ['土地區段位置建物區門牌', '土地位置建物門牌', '建物門牌', '門牌']).trim();
        const rawDate = getVal(row, ['交易年月日']).trim();
        const unitPriceM2 = parseFloat(getVal(row, ['單價元平方公尺'])) || 0;
        const totalPrice = parseFloat(getVal(row, ['總價元'])) || 0;
        const landAreaM2 = parseFloat(getVal(row, ['土地移轉總面積平方公尺'])) || 0;
        const bldgAreaM2 = parseFloat(getVal(row, ['建物移轉總面積平方公尺'])) || 0;
        const note = getVal(row, ['備註']).trim();

        if (!address || (totalPrice === 0 && unitPriceM2 === 0)) return;

        let dateRoc = rawDate;
        let rocYear = 0;
        if (rawDate.length === 7) {
            rocYear = parseInt(rawDate.slice(0, 3), 10);
            dateRoc = `${rawDate.slice(0, 3)}/${rawDate.slice(3, 5)}/${rawDate.slice(5, 7)}`;
        } else if (rawDate.length === 6) {
            rocYear = parseInt(rawDate.slice(0, 2), 10);
            dateRoc = `${rawDate.slice(0, 2)}/${rawDate.slice(2, 4)}/${rawDate.slice(4, 6)}`;
        }

        const t = town || '宜蘭縣';

        // Check if PURE LAND ACQUISITION
        if (target === '土地' || (bldgAreaM2 === 0 && landAreaM2 > 0)) {
            const landPricePerPing = unitPriceM2 > 0 
                ? parseFloat(((unitPriceM2 * 3.305785) / 10000).toFixed(1)) 
                : (landAreaM2 > 0 ? parseFloat((((totalPrice / landAreaM2) * 3.305785) / 10000).toFixed(1)) : 0);
            const landTotalPriceWan = parseFloat((totalPrice / 10000).toFixed(1));
            const landAreaPing = parseFloat((landAreaM2 * 0.3025).toFixed(1));

            if (!txByTownA_Land[t]) txByTownA_Land[t] = [];
            txByTownA_Land[t].push({
                town,
                address,
                normAddr: normalizeText(address),
                rawDate,
                dateRoc,
                rocYear,
                pricePerPing: landPricePerPing,
                totalPriceWan: landTotalPriceWan,
                areaPing: landAreaPing,
                note
            });
            return;
        }

        // COMPLETED HOUSING TRANSACTION
        const bType = getVal(row, ['建物型態']).trim();
        if (bType.includes('工廠') || bType.includes('倉庫') || bType.includes('農舍')) return;
        if (bldgAreaM2 <= 0) return;
        if (target === '車位') return;

        const buildYearMonth = getVal(row, ['建築完成年月']).trim();
        let buildYearRoc = 0;
        if (buildYearMonth.length >= 5) {
            buildYearRoc = parseInt(buildYearMonth.slice(0, buildYearMonth.length - 2), 10);
        }

        const room = getVal(row, ['建物現況格局-房']);
        const hall = getVal(row, ['建物現況格局-廳']);
        const bath = getVal(row, ['建物現況格局-衛']);
        const layout = room ? `${room}房${hall}廳${bath}衛` : '';
        const floor = getVal(row, ['移轉層次', '總樓層數']).trim();
        const parking = getVal(row, ['車位類別', '交易筆棟數']).trim();

        const pricePerPing = unitPriceM2 > 0 ? parseFloat(((unitPriceM2 * 3.305785) / 10000).toFixed(1)) : 0;
        const totalPriceWan = totalPrice > 0 ? parseFloat((totalPrice / 10000).toFixed(1)) : 0;
        const areaPing = bldgAreaM2 > 0 ? parseFloat((bldgAreaM2 * 0.3025).toFixed(1)) : 0;

        if (!txByTownA_Building[t]) txByTownA_Building[t] = [];
        rawKeys.add(makeTxKey({ dateRoc, floor, totalPriceWan, areaPing }));
        if (cancelled) { cancelledDp.add(dateRoc + '|' + Math.round(totalPriceWan)); return; }
        txByTownA_Building[t].push({
            source: '成屋/買賣實登',
            town,
            address,
            normAddr: normalizeText(address),
            normNote: normalizeText(note),
            buildYearRoc,
            dateRoc,
            rocYear,
            rawDate,
            target,
            pricePerPing,
            totalPriceWan,
            areaPing,
            layout,
            floor,
            parking,
            note
        });
    });

    let totalMatchedProjects = 0;
    let totalMatchedUnits = 0;
    let totalSoldOutProjects = 0;
    let totalProjectsWithLand = 0;

    const townProjectsMap = {};
    projects.forEach(p => {
        const t = p.town || '';
        if (!townProjectsMap[t]) townProjectsMap[t] = [];
        townProjectsMap[t].push(p);
        p._caseNameNorm = normalizeText(p.caseName);
        // 內政部實登可能仍用舊名／含亂碼字的原名：改名或人工校正名稱後，保留原名作為比對用別名
        p._allNorms = Array.from(new Set([p.caseName, ...(p.altNames || []), ...(p.formerNames || [])].map(normalizeText).filter(n => n.length >= 2)));
    });

    projects.forEach(p => {
        if (p.caseName && p.caseName.includes('牡羊座')) {
            p.household = 247;
            p.householdDetail = '華廈 221 戶 · 透天 26 戶 (合計 247 戶)';
            p.householdRaw = '247戶 (華廈221戶 / 透天26戶)';
        }
        const pTown = p.town || '';
        const pCaseNameNorm = normalizeText(p.caseName);
        const pMainLand = p.mainLand || '';
        const pAllLands = p.allLands || [];
        const pPermitYear = p.permitYearRoc || 0;

        const isGenericCaseName = /^[^\d]+段$/.test(pCaseNameNorm) || ['透天別墅', '花園別墅', '新成屋', '喜堂', '集合住宅'].includes(pCaseNameNorm);

        const parsedLands = [];
        [pMainLand, ...pAllLands].forEach(l => {
            parsedLands.push(...parseSectionAndNum(l));
        });

        // A. Match Pre-sale
        const candidatesB = txByTownB[pTown] || [];
        let matchedB = [];

        for (const tx of candidatesB) {
            let isMatch = false;

            if (pCaseNameNorm.length >= 2) {
                if (tx.normCase) {
                    const exactName = p._allNorms.some(n => caseNameMatches(tx.normCase, n));
                    if (exactName) {
                        // 名稱像「東榮二段」「喜堂」這類泛稱時，須道路相同才歸戶
                        if (!isGenericCaseName || roadsCorroborate(tx.address, p.location)) isMatch = true;
                    } else if (!isGenericCaseName && p._allNorms.some(n => tx.normCase.includes(n) || n.includes(tx.normCase))) {
                        // 名稱僅部分相同（簡稱／前期名稱）：需道路相同，且唯一建案符合才歸戶
                        if (!tx._owners) {
                            const townList = townProjectsMap[pTown] || [];
                            const exactOwner = townList.some(o => (o._allNorms || []).some(n => caseNameMatches(tx.normCase, n)));
                            let owners = exactOwner ? [] : townList.filter(o => (o._allNorms || []).some(n => tx.normCase.includes(n) || n.includes(tx.normCase))
                                && roadsCorroborate(tx.address, o.location));
                            if (owners.length > 1 && tx.rawDate.length === 7) {
                                // 同路同名簡稱有多案時：成交日早於該案備查日者不可能屬於該案（預售屋須先備查才能銷售）
                                const txAd = new Date(parseInt(tx.rawDate.slice(0, 3), 10) + 1911, parseInt(tx.rawDate.slice(3, 5), 10) - 1, parseInt(tx.rawDate.slice(5, 7), 10));
                                const ok = owners.filter(o => !o.declareDateAd || txAd >= new Date(o.declareDateAd));
                                if (ok.length >= 1) owners = ok;
                            }
                            tx._owners = owners.map(o => o.id);
                        }
                        if (tx._owners.length === 1 && tx._owners[0] === p.id) isMatch = true;
                    }
                } else if (!isGenericCaseName && (tx.normAddr.includes(pCaseNameNorm) || tx.normNote.includes(pCaseNameNorm))) {
                    isMatch = true;
                }
            }

            if (!isMatch && parsedLands.length > 0) {
                for (const pl of parsedLands) {
                    if (pl.normSec && tx.normAddr.includes(pl.normSec)) {
                        if (pl.num) {
                            const exactNumRegex = new RegExp(`(?:^|[^\\d])${pl.num}(?:地號|號|[^\\d]|$)`);
                            const exactBaseRegex = new RegExp(`(?:^|[^\\d])${pl.numBase}(?:地號|號|[^\\d]|$)`);
                            if (exactNumRegex.test(tx.normAddr) || exactBaseRegex.test(tx.normAddr)) {
                                isMatch = true;
                                break;
                            }
                        } else {
                            isMatch = true;
                            break;
                        }
                    }
                }
            }

            if (isMatch) {
                if (pPermitYear > 0 && tx.rocYear < pPermitYear - 1) continue;
                matchedB.push(tx);
            }
        }

        // 解約：整筆解約不計入成交，改列入解約統計；部分解約的交易仍計入成交，同時列入解約統計
        const cancelRows = matchedB.filter(t => t.cancelKind && !t.isParking);
        matchedB = matchedB.filter(t => t.cancelKind !== '全部');
        // 換約／轉售：同一案內「同一戶」（棟及號＋層次＋面積皆同）出現多筆成交，只保留最後一筆，
        // 較早的視為被取代（內政部未標示解約，但同一戶不可能同時賣兩次）；記錄於 supersededTx 供查核
        // （只在兩筆相隔 90 天以上時才認定為換約／轉售；數日內的多筆無法判斷是否同一戶，一律保留）
        const adMs = r => { const m = String(r || '').match(/^(\d{3})(\d{2})(\d{2})$/); return m ? new Date(parseInt(m[1], 10) + 1911, parseInt(m[2], 10) - 1, parseInt(m[3], 10)).getTime() : 0; };
        const lastByUnit = {};
        matchedB.forEach(t => {
            if (!t.unitKey || t.isParking) return;
            const cur = lastByUnit[t.unitKey];
            if (!cur || (t.rawDate || '') >= (cur.rawDate || '')) lastByUnit[t.unitKey] = t;
        });
        const supersededTx = [];
        matchedB = matchedB.filter(t => {
            if (!t.unitKey || t.isParking) return true;
            const last = lastByUnit[t.unitKey];
            if (last === t || (adMs(last.rawDate) - adMs(t.rawDate)) < 90 * 86400000) return true;
            supersededTx.push({ unitNo: t.unitNo, dateRoc: t.dateRoc, totalPriceWan: t.totalPriceWan, supersededBy: last.dateRoc });
            return false;
        });
        p.supersededTx = supersededTx;
        const rocToAd = r => { const m = String(r || '').match(/^(\d{3})(\d{2})(\d{2})$/); return m ? `${parseInt(m[1], 10) + 1911}-${m[2]}-${m[3]}` : ''; };
        const cancelList = cancelRows.map(t => ({
            kind: t.cancelKind,
            cancelDate: rocToAd(t.cancelDateRaw),
            dealDate: rocToAd(t.rawDate),
            dealDateRoc: t.dateRoc,
            unitNo: t.unitNo || '',
            floor: t.floor || '',
            address: t.address || '',
            totalPriceWan: t.totalPriceWan,
            areaPing: t.areaPing,
            pricePerPing: t.pricePerPing
        })).sort((a, b) => (b.cancelDate || '').localeCompare(a.cancelDate || '') || (b.dealDate || '').localeCompare(a.dealDate || ''));
        p.cancelStats = {
            full: cancelList.filter(c => c.kind === '全部').length,
            partial: cancelList.filter(c => c.kind === '部分').length,
            total: cancelList.length,
            list: cancelList
        };

        // B. Match Completed Housing
        const candidatesA_Bldg = txByTownA_Building[pTown] || [];
        const matchedA_Bldg = [];

        for (const tx of candidatesA_Bldg) {
            if (pPermitYear > 0 && tx.rocYear < pPermitYear) continue;
            if (tx.buildYearRoc > 0 && pPermitYear > 0 && tx.buildYearRoc < pPermitYear - 1) continue;

            let isMatch = false;

            if (pCaseNameNorm.length >= 3 && !isGenericCaseName) {
                if (tx.normAddr.includes(pCaseNameNorm) || tx.normNote.includes(pCaseNameNorm)) {
                    const townList = townProjectsMap[pTown] || [];
                    const hasBetter = townList.some(otherP => {
                        if (otherP.id === p.id) return false;
                        const otherNorm = otherP._caseNameNorm;
                        if (!otherNorm || otherNorm.length <= pCaseNameNorm.length) return false;
                        if (tx.normAddr.includes(otherNorm) || tx.normNote.includes(otherNorm)) return true;
                        return false;
                    });
                    if (!hasBetter) isMatch = true;
                }
            }

            if (!isMatch && parsedLands.length > 0) {
                for (const pl of parsedLands) {
                    if (pl.normSec && tx.normAddr.includes(pl.normSec) && pl.num) {
                        const exactNumRegex = new RegExp(`(?:^|[^\\d])${pl.num}(?:地號|號|[^\\d]|$)`);
                        const exactBaseRegex = new RegExp(`(?:^|[^\\d])${pl.numBase}(?:地號|號|[^\\d]|$)`);
                        if (exactNumRegex.test(tx.normAddr) || exactBaseRegex.test(tx.normAddr)) {
                            isMatch = true;
                            break;
                        }
                    }
                }
            }

            if (isMatch) {
                matchedA_Bldg.push(tx);
            }
        }

        // Combine newly matched transactions (Pre-sale + Completed Housing)
        const newlyMatchedTxs = [...matchedB, ...matchedA_Bldg].map(t => ({
            source: t.source,
            isParking: !!t.isParking,
            dateRoc: t.dateRoc,
            rawDate: t.rawDate,
            unit: t.address,
            floor: t.floor,
            areaPing: t.areaPing,
            pricePerPing: t.pricePerPing,
            totalPrice: t.totalPriceWan,
            totalPriceWan: t.totalPriceWan,
            layout: t.layout,
            parking: t.parking
        }));

        // Collect existing transactions from data.json + seed transactions from intermediate 10-day batches
        const existingTxs = (p.salesStats && Array.isArray(p.salesStats.transactions)) ? p.salesStats.transactions : [];
        const seedTxs = seedByProject[p.caseName] || [];

        // Build priorPool idempotently: take max(count(existing), count(seed)) for each key
        const existCounts = {};
        const existByKey = {};
        existingTxs.forEach(t => {
            const k = makeTxKey(t);
            existCounts[k] = (existCounts[k] || 0) + 1;
            if (!existByKey[k]) existByKey[k] = [];
            existByKey[k].push(t);
        });

        const seedCounts = {};
        const seedByKey = {};
        seedTxs.forEach(t => {
            const k = makeTxKey(t);
            seedCounts[k] = (seedCounts[k] || 0) + 1;
            if (!seedByKey[k]) seedByKey[k] = [];
            seedByKey[k].push(t);
        });

        const priorPool = [];
        const priorKeys = new Set([...Object.keys(existCounts), ...Object.keys(seedCounts)]);
        priorKeys.forEach(k => {
            // 已在本次原始資料中的紀錄由最新規則重新判斷；不在原始資料中的才保留舊的歸戶
            if (rawKeys.has(k)) return;
            const eList = existByKey[k] || [];
            const sList = seedByKey[k] || [];
            if (eList.length >= sList.length) {
                priorPool.push(...eList);
            } else {
                priorPool.push(...eList, ...sList.slice(eList.length));
            }
        });

        // 舊資料（含歷史旬報種子）中、不在本次原始資料裡的紀錄，若與本次已歸戶的成交「同日期同總價」，
        // 多半是同一筆（樓層寫法／面積不同造成鍵值不同）→ 視為重複，只保留超出的部分
        const dpKey = t => (t.dateRoc || '').trim() + '|' + Math.round(t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0));
        const newDp = {};
        newlyMatchedTxs.forEach(t => { const k = dpKey(t); newDp[k] = (newDp[k] || 0) + 1; });
        const priorDp = {};
        priorPool.forEach(t => { const k = dpKey(t); priorDp[k] = (priorDp[k] || 0) + 1; });
        const keptDp = {};
        const dedupedPrior = priorPool.filter(t => {
            const k = dpKey(t);
            const allowed = Math.max(0, priorDp[k] - (newDp[k] || 0));
            keptDp[k] = (keptDp[k] || 0) + 1;
            return keptDp[k] <= allowed;
        });
        priorPool.length = 0;
        priorPool.push(...dedupedPrior.filter(t => !cancelledDp.has(dpKey(t))));

        // Multiset merge: take all newly matched, and if prior pool had more instances for any key, preserve the extras
        const newCounts = {};
        const newByKey = {};
        newlyMatchedTxs.forEach(t => {
            const k = makeTxKey(t);
            newCounts[k] = (newCounts[k] || 0) + 1;
            if (!newByKey[k]) newByKey[k] = [];
            newByKey[k].push(t);
        });

        const priorCounts = {};
        const priorByKey = {};
        priorPool.forEach(t => {
            const k = makeTxKey(t);
            priorCounts[k] = (priorCounts[k] || 0) + 1;
            if (!priorByKey[k]) priorByKey[k] = [];
            priorByKey[k].push(t);
        });

        const allTransactions = [];
        const allKeys = new Set([...Object.keys(newCounts), ...Object.keys(priorCounts)]);
        allKeys.forEach(k => {
            const nList = newByKey[k] || [];
            const pList = priorByKey[k] || [];
            allTransactions.push(...nList);
            if (pList.length > nList.length) {
                const extra = pList.slice(nList.length);
                extra.forEach(t => {
                    allTransactions.push({
                        source: t.source || '預售屋實登',
                        isParking: !!t.isParking,
                        dateRoc: t.dateRoc,
                        rawDate: t.rawDate || (t.dateRoc ? t.dateRoc.replace(/\//g, '') : ''),
                        unit: t.unit || t.address || '',
                        floor: t.floor || '',
                        areaPing: t.areaPing || 0,
                        pricePerPing: t.pricePerPing || 0,
                        totalPrice: t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0),
                        totalPriceWan: t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0),
                        layout: t.layout || '',
                        parking: t.parking || ''
                    });
                });
            }
        });

        if (allTransactions.length > 0) {
            totalMatchedProjects++;
            allTransactions.sort((a, b) => {
                const da = a.rawDate || (a.dateRoc ? a.dateRoc.replace(/\//g, '') : '');
                const db = b.rawDate || (b.dateRoc ? b.dateRoc.replace(/\//g, '') : '');
                return db.localeCompare(da);
            });

            const residentialTxs = allTransactions.filter(t => !t.isParking);
            const parkingTxs = allTransactions.filter(t => t.isParking);

            // Calculate price stats based strictly on RESIDENTIAL units (exclude pure parking)
            const validPrices = residentialTxs.filter(t => t.pricePerPing > 0).map(t => t.pricePerPing);
            const validTotals = residentialTxs.filter(t => t.totalPriceWan > 0).map(t => t.totalPriceWan);

            const avgPrice = validPrices.length > 0 ? parseFloat((validPrices.reduce((a, b) => a + b, 0) / validPrices.length).toFixed(1)) : 0;
            const minPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0;
            const maxPrice = validPrices.length > 0 ? Math.max(...validPrices) : 0;

            const avgTotal = validTotals.length > 0 ? parseFloat((validTotals.reduce((a, b) => a + b, 0) / validTotals.length).toFixed(1)) : 0;
            const minTotal = validTotals.length > 0 ? Math.min(...validTotals) : 0;
            const maxTotal = validTotals.length > 0 ? Math.max(...validTotals) : 0;

            // Full Lifecycle Sold Units:
            // Combines pre-sale contracts and completed sales for RESIDENTIAL UNITS (excluding pure parking stalls).
            // Capped at planned households to strictly prevent duplicate contract inflation.
            const plannedHouseholds = p.household || residentialTxs.length;
            const effectiveSoldUnits = (p.household > 0) ? Math.min(residentialTxs.length, p.household) : residentialTxs.length;
            const salesRate = plannedHouseholds > 0 ? Math.min(parseFloat(((effectiveSoldUnits / plannedHouseholds) * 100).toFixed(1)), 100) : (residentialTxs.length > 0 ? 100 : 0);
            const isSoldOut = (salesRate >= 100);

            if (isSoldOut) totalSoldOutProjects++;
            totalMatchedUnits += effectiveSoldUnits;

            p.salesStats = {
                hasSalesData: true,
                soldUnits: effectiveSoldUnits,
                rawTxCount: allTransactions.length,
                residentialCount: residentialTxs.length,
                parkingCount: parkingTxs.length,
                presaleCount: allTransactions.filter(t => !t.isParking && (t.source || '').includes('預售')).length,
                completedCount: allTransactions.filter(t => !t.isParking && !(t.source || '').includes('預售')).length,
                totalHouseholds: plannedHouseholds,
                salesRate: salesRate,
                isSoldOut: isSoldOut,
                avgPricePerPing: avgPrice,
                minPricePerPing: minPrice,
                maxPricePerPing: maxPrice,
                avgTotalPrice: avgTotal,
                minTotalPrice: minTotal,
                maxTotalPrice: maxTotal,
                latestTransactionDate: allTransactions[0].dateRoc,
                transactions: allTransactions.map(t => ({
                    source: t.source || '預售屋實登',
                    isParking: !!t.isParking,
                    dateRoc: t.dateRoc,
                    unit: t.unit || t.address || '',
                    floor: t.floor || '',
                    areaPing: t.areaPing || 0,
                    pricePerPing: t.pricePerPing || 0,
                    totalPrice: t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0),
                    layout: t.layout || '',
                    parking: t.parking || ''
                }))
            };
        } else {
            p.salesStats = {
                hasSalesData: false,
                soldUnits: 0,
                rawTxCount: 0,
                residentialCount: 0,
                parkingCount: 0,
                presaleCount: 0,
                completedCount: 0,
                totalHouseholds: p.household || 0,
                salesRate: 0,
                isSoldOut: false,
                avgPricePerPing: 0,
                minPricePerPing: 0,
                maxPricePerPing: 0,
                avgTotalPrice: 0,
                minTotalPrice: 0,
                maxTotalPrice: 0,
                latestTransactionDate: '',
                transactions: []
            };
        }

        // C. Match Land Acquisition
        const candidatesA_Land = txByTownA_Land[pTown] || [];
        const matchedLandTx = [];

        for (const tx of candidatesA_Land) {
            if (pPermitYear > 0 && tx.rocYear > pPermitYear + 1) continue;

            let isMatch = false;
            for (const pl of parsedLands) {
                if (pl.normSec && tx.normAddr.includes(pl.normSec) && pl.num) {
                    const exactNumRegex = new RegExp(`(?:^|[^\\d])${pl.num}(?:地號|號|[^\\d]|$)`);
                    const exactBaseRegex = new RegExp(`(?:^|[^\\d])${pl.numBase}(?:地號|號|[^\\d]|$)`);
                    if (exactNumRegex.test(tx.normAddr) || exactBaseRegex.test(tx.normAddr)) {
                        isMatch = true;
                        break;
                    }
                }
            }

            if (isMatch) {
                matchedLandTx.push(tx);
            }
        }

        // Multiset merge for land transactions
        const newlyMatchedLand = matchedLandTx.map(t => ({
            dateRoc: t.dateRoc,
            rawDate: t.rawDate,
            landParcel: t.address,
            pricePerPing: t.pricePerPing,
            totalPrice: t.totalPriceWan,
            totalPriceWan: t.totalPriceWan,
            areaPing: t.areaPing,
            note: t.note
        }));

        const existingLandTxs = (p.landStats && Array.isArray(p.landStats.transactions)) ? p.landStats.transactions : [];
        const landNewCounts = {};
        const landNewByKey = {};
        newlyMatchedLand.forEach(t => {
            const k = makeLandKey(t);
            landNewCounts[k] = (landNewCounts[k] || 0) + 1;
            if (!landNewByKey[k]) landNewByKey[k] = [];
            landNewByKey[k].push(t);
        });

        const landPriorCounts = {};
        const landPriorByKey = {};
        existingLandTxs.forEach(t => {
            const k = makeLandKey(t);
            landPriorCounts[k] = (landPriorCounts[k] || 0) + 1;
            if (!landPriorByKey[k]) landPriorByKey[k] = [];
            landPriorByKey[k].push(t);
        });

        const allLandTxs = [];
        const allLandKeys = new Set([...Object.keys(landNewCounts), ...Object.keys(landPriorCounts)]);
        allLandKeys.forEach(k => {
            const nList = landNewByKey[k] || [];
            const pList = landPriorByKey[k] || [];
            allLandTxs.push(...nList);
            if (pList.length > nList.length) {
                const extra = pList.slice(nList.length);
                extra.forEach(t => {
                    allLandTxs.push({
                        dateRoc: t.dateRoc,
                        rawDate: t.rawDate || (t.dateRoc ? t.dateRoc.replace(/\//g, '') : ''),
                        landParcel: t.landParcel || t.address || '',
                        pricePerPing: t.pricePerPing || 0,
                        totalPrice: t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0),
                        totalPriceWan: t.totalPriceWan !== undefined ? t.totalPriceWan : (t.totalPrice || 0),
                        areaPing: t.areaPing || 0,
                        note: t.note || ''
                    });
                });
            }
        });

        if (allLandTxs.length > 0) {
            totalProjectsWithLand++;
            allLandTxs.sort((a, b) => {
                const da = a.rawDate || (a.dateRoc ? a.dateRoc.replace(/\//g, '') : '');
                const db = b.rawDate || (b.dateRoc ? b.dateRoc.replace(/\//g, '') : '');
                return db.localeCompare(da);
            });

            const validLandPrices = allLandTxs.filter(t => t.pricePerPing > 0).map(t => t.pricePerPing);
            const validLandTotals = allLandTxs.filter(t => t.totalPriceWan > 0).map(t => t.totalPriceWan);
            const totalLandArea = allLandTxs.reduce((a, b) => a + (b.areaPing || 0), 0);

            const avgLandPrice = validLandPrices.length > 0 ? parseFloat((validLandPrices.reduce((a, b) => a + b, 0) / validLandPrices.length).toFixed(1)) : 0;
            const totalLandCost = validLandTotals.length > 0 ? parseFloat(validLandTotals.reduce((a, b) => a + b, 0).toFixed(1)) : 0;

            p.landStats = {
                hasLandData: true,
                txCount: allLandTxs.length,
                latestLandDate: allLandTxs[0].dateRoc,
                avgLandPricePerPing: avgLandPrice,
                minLandPrice: Math.min(...validLandPrices),
                maxLandPrice: Math.max(...validLandPrices),
                totalLandCostWan: totalLandCost,
                totalLandAreaPing: parseFloat(totalLandArea.toFixed(1)),
                transactions: allLandTxs.map(t => ({
                    dateRoc: t.dateRoc,
                    landParcel: t.landParcel,
                    pricePerPing: t.pricePerPing,
                    totalPrice: t.totalPriceWan,
                    areaPing: t.areaPing,
                    note: t.note
                }))
            };
        } else {
            p.landStats = {
                hasLandData: false,
                txCount: 0,
                latestLandDate: '',
                avgLandPricePerPing: 0,
                minLandPrice: 0,
                maxLandPrice: 0,
                totalLandCostWan: 0,
                totalLandAreaPing: 0,
                transactions: []
            };
        }
    });

    console.log(`\n📊 勾稽統計結果：`);
    console.log(`  - 建案總數: ${projects.length}`);
    console.log(`  - 精準有實登建案: ${totalMatchedProjects} 案 (${((totalMatchedProjects/projects.length)*100).toFixed(1)}%)`);
    console.log(`  - 100% 完銷建案: ${totalSoldOutProjects} 案`);
    console.log(`  - 一手真實售出總戶數: ${totalMatchedUnits.toLocaleString()} 戶`);
    console.log(`  - 勾稽出基地購地地價: ${totalProjectsWithLand} 案 (${((totalProjectsWithLand/projects.length)*100).toFixed(1)}%)`);

    fs.writeFileSync(dataJsonPath, JSON.stringify(projects, null, 2), 'utf-8');

    // Export Excel
    const excelRows = projects.map((p, idx) => {
        const s = p.salesStats;
        const l = p.landStats;

        let statusText = '尚無實登';
        if (s.hasSalesData) {
            statusText = s.isSoldOut ? '完銷 100%' : `${s.salesRate}% (${s.soldUnits}/${s.totalHouseholds}戶)`;
        }
        return {
            '序號': idx + 1,
            '鄉鎮市區': p.town,
            '建案名稱': p.caseName,
            '起造建商': p.builder,
            '申報總戶數': p.household || '未填寫',
            '實登已售戶數': s.hasSalesData ? s.soldUnits : 0,
            '純車位移轉筆數': s.hasSalesData ? (s.parkingCount || 0) : 0,
            '銷售進度狀態': statusText,
            '銷售率(%)': s.hasSalesData ? `${s.salesRate}%` : '尚無實登',
            '建案平均單價(萬/坪)': s.hasSalesData && s.avgPricePerPing ? s.avgPricePerPing : '--',
            '建案單價區間(萬/坪)': s.hasSalesData && s.minPricePerPing ? `${s.minPricePerPing} ~ ${s.maxPricePerPing}` : '--',
            '建案平均總價(萬元)': s.hasSalesData && s.avgTotalPrice ? s.avgTotalPrice : '--',
            '最新成交日期': s.latestTransactionDate || '--',
            '🌱基地購地單價(萬/坪)': l.hasLandData && l.avgLandPricePerPing ? l.avgLandPricePerPing : '--',
            '🌱基地購地總價(萬元)': l.hasLandData && l.totalLandCostWan ? l.totalLandCostWan : '--',
            '🌱購地成交日期': l.latestLandDate || '--',
            '🌱購地移轉面積(坪)': l.hasLandData && l.totalLandAreaPing ? l.totalLandAreaPing : '--',
            '土地規劃分區': p.zoningInfo.category,
            '主要用途': p.normalizedUse,
            '坐落街道': p.location,
            '主要基地地號': p.mainLand,
            '建照核發日期': p.permitDate,
            '建造執照號碼': p.permitNo,
            '申報備查日期': p.declareDate
        };
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelRows);
    XLSX.utils.book_append_sheet(wb, ws, '宜蘭建案實價登錄銷售統計');
    XLSX.writeFile(wb, excelPath);
    console.log(`✓ 已輸出最新 Excel 統計表：${excelPath}`);
}

if (require.main === module) {
    runMatching();
}

module.exports = { runMatching };
