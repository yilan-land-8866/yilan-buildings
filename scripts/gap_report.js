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
        if (p.household && s.residentialCount > p.household) add('實登筆數高於備查戶數（建案名稱完全相同，待確認）', p, '實登筆數 vs 戶數', `${s.residentialCount} 筆 / ${p.household} 戶`, '歸戶已改為名稱完全相同或道路相符才計入、整筆解約已排除；仍高於戶數，同棟別／樓層／面積的重複成交（換約、轉售）已併為一戶；其餘多數案件未標示戶別，建照戶數也與備查相同，無法再由資料判斷；顯示已售戶數已封頂在總戶數');
    }
    // 逐案比對建照開放資料後，仍與備查戶數不同、但未更動者（建照未定案或範圍不明）
    try {
        const rv = JSON.parse(fs.readFileSync(path.join(__dirname, 'permit_review.json'), 'utf-8')).items || [];
        for (const it of rv) {
            const p = projects.find(x => x.caseName === it.caseName && `${x.town}|${(x.permitNo || '').trim()}|${x.permitDate || ''}` === it.permitKey);
            if (p && p.household === it.household) add('建照戶數與備查不同（未更動）', p, '戶數', `備查 ${it.household} 戶 / 建照 ${it.permitHH} 戶`, it.reason);
        }
    } catch (e) { /* 無清單則略過 */ }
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
