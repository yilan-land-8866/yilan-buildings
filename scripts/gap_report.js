// 產生「剩餘資料缺漏」清單 reports/data_gaps.csv（UTF-8 含 BOM，可直接用 Excel 開）
const fs = require('fs');
const path = require('path');
const rootDir = path.resolve(__dirname, '..');

function csvCell(v) { const s = String(v == null ? '' : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }

function buildGapReport() {
    const projects = JSON.parse(fs.readFileSync(path.join(rootDir, 'data.json'), 'utf-8'));
    let builders = [];
    try { builders = JSON.parse(fs.readFileSync(path.join(rootDir, 'builders_database.json'), 'utf-8')); } catch (e) {}
    const rows = [];
    const add = (cat, p, field, value, note) => rows.push([cat, p ? p.id : '', p ? p.town : '', p ? p.caseName : '', field, value, note]);
    const ymd = s => { const m = String(s || '').match(/^(\d+)\/(\d+)\/(\d+)$/); return m ? new Date(+m[1] + 1911, +m[2] - 1, +m[3]) : null; };
    const now = new Date();

    for (const p of projects) {
        if (!p.household) add('戶數空白', p, '戶數', '', '內政部清冊未提供戶數');
        if (!p.firstRegDate) add('第1次登記日期空白', p, '第1次登記日期', '', '尚未建物第一次登記，或內政部清冊尚未更新（屬正常情形，非錯誤）');
        if (!/號$/.test(p.permitNo || '')) add('建照字號格式', p, '建照字號', p.permitNo, '內政部原值缺「號」字，未更動');
        const s = p.salesStats || {};
        const d = ymd(p.declareDate);
        if (!(s.soldUnits > 0)) {
            const old = d && (now - d) / 86400000 > 180;
            add(old ? '無實價登錄銷售（備查超過半年）' : '無實價登錄銷售（新案）', p, '實登成交', '', old ? '備查已逾半年仍無預售實登，可能尚未成交、未申報，或名稱／地號無法勾稽' : '備查未滿半年，尚無實登屬正常');
        }
        if (!(p.landStats && p.landStats.hasLandData)) add('無基地購地價', p, '基地購地成本', '', '實價登錄查無與基地地號吻合的土地買賣（可能為祖傳地、合建或地號不一致）');
        if (p.household && s.rawTxCount > p.household && s.residentialCount > p.household * 1.25) add('疑似歸戶過多（待決定）', p, '實登筆數 vs 戶數', `${s.residentialCount} 筆 / ${p.household} 戶`, '勾稽到的筆數遠多於申報戶數，可能混入同地段其他案或成屋轉手；顯示戶數已封頂，但價格統計可能受影響');
    }
    for (const b of builders) {
        const st = b.status || '';
        if (b.isCompany !== false && !/^\d{8}$/.test(String(b.unifiedNo || '').split('/')[0].trim()) && b.caseCount) add('建商缺統編', null, '建商', b.builderName, `商工登記查無對應公司（${st}），負責人僅沿用原記載「${b.representative || ''}」，未另查證`);
        if (/解散|廢止|撤銷|停業|歇業/.test(st) && b.caseCount) add('建商已解散／停業', null, '建商', b.builderName, `商工登記狀態：${st}；名下 ${b.caseCount} 案`);
        if (b.matchedName && b.matchedName !== b.builderName && b.isCompany && /公司$/.test(b.matchedName)) add('建商已更名', null, '建商', b.builderName, `商工登記現名：${b.matchedName}（案件仍保留原起造人名稱）`);
    }
    for (const n of ['惠鉅股份有限公司', '金神有限公司', '京澐開發建設股份有限公司']) {
        const b = builders.find(x => x.builderName === n);
        if (b) add('建商商工登記查無（未刷新）', null, '建商', n, `以統編 ${b.unifiedNo} 查公司登記查無資料（可能為商號／行或已註銷），沿用原記載，未編造`);
    }
    for (const p of projects) if (p.caseName === '鳳凰愛買19期') add('已不在內政部清冊', p, '備查清冊', '', '內政部最新備查清冊已無此案，保留原資料');
    // 人工待決定項目
    add('未歸戶實登候選（待決定）', null, '宜蘭市宜興路三段', '', '114/02–114/12 共 10 筆預售實登未歸任何建案；同街道僅「上喬雙褔城」(編號427) 備查在先，推測屬該案，但僅憑街道與時間，未套用');
    add('未歸戶實登候選（待決定）', null, '宜蘭市宜中路', '', '115/07/28 一筆 3080 萬（全棟）未歸任何建案；可能為「喜堂」(編號362)，僅為推測，未套用');
    const header = ['類別', '編號', '鄉鎮', '建案', '欄位', '目前值', '說明'];
    const out = '\ufeff' + [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
    fs.mkdirSync(path.join(rootDir, 'reports'), { recursive: true });
    fs.writeFileSync(path.join(rootDir, 'reports', 'data_gaps.csv'), out, 'utf-8');
    const by = {}; rows.forEach(r => by[r[0]] = (by[r[0]] || 0) + 1);
    console.log(`📋 資料缺漏清單：reports/data_gaps.csv（${rows.length} 筆）`, by);
    return by;
}

if (require.main === module) buildGapReport();
module.exports = { buildGapReport };
