// 全站表格與詳細視窗的響應式排版
const css = `
.rt-nowrap,.rt-phrase{white-space:nowrap!important;word-break:keep-all!important}
.rt-phrase{display:inline-block;max-width:100%}
table.rt-table > thead th, table.rt-table > thead th *{white-space:nowrap!important;word-break:keep-all!important;overflow-wrap:normal!important}
table.rt-table > thead th{vertical-align:middle;line-height:1.35}
.rt-unit{font-size:10.5px;font-weight:500;line-height:1.25;opacity:.85}
.rt-unit::before{content:"(";}.rt-unit::after{content:")";}
#detailModal .rt-unit{display:block;margin-top:1px}
#detailModal .rt-unit::before,#detailModal .rt-unit::after{content:none}
.rt-wrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scroll-padding-inline:8px}
.rt-hint{display:none;text-align:right;color:#756b5d;font-size:11px;line-height:1.4;padding:4px 2px 0;font-weight:400;white-space:normal}
.rt-hint.rt-show{display:block}
.rt-empty-text{display:block;position:sticky;left:0;box-sizing:border-box;padding:0 10px;text-align:center;white-space:normal;line-height:1.6}
span.rounded-full,.badge,#detailModal [id$="Badge"],.nlsc-remap-tag,#modalMapLink,#modalTownBadge,#modalPlanBadge{white-space:nowrap;flex-shrink:0}
main h2,main h3,#detailModal .rt-title{word-break:normal;overflow-wrap:normal;line-break:strict;text-wrap:balance}
main h2 svg,main h3 svg,#detailModal .rt-title svg{flex-shrink:0}
#detailModal > div > :first-child{flex-shrink:0;padding-top:18px;padding-bottom:16px;gap:8px}
#detailModal > div > :first-child > div{min-width:0;flex:1}
#detailModal > div > :last-child{flex-shrink:0}
#detailModal > div > :nth-child(2){min-height:0}
#modalNumberCode{white-space:nowrap}
#detailModal .rt-title{min-width:0;flex-wrap:wrap;line-height:1.45}
#detailModal .rt-title-row{flex-wrap:wrap;align-items:center}
#modalLandSummaryGrid > div > span:last-child{font-size:13px;font-weight:700;line-height:1.5;font-family:inherit;font-variant-numeric:tabular-nums}
#modalAvgLandPrice{color:#2C4A24}
.nlsc-lot-link{max-width:100%;box-sizing:border-box}
.nlsc-lot-link > span{min-width:0}
.nlsc-lot-link > span:first-child{flex-shrink:0}
#modalNlscLotsSection > div:first-child > span:last-child{white-space:nowrap}
.rt-land-sub{font-size:12px;font-weight:500;color:#756b5d}
#detailModal table.rt-table{width:100%;table-layout:auto;min-width:var(--rt-min)!important}
#detailModal table.rt-table > tbody > tr > td{vertical-align:middle;white-space:nowrap;word-break:normal;overflow-wrap:normal;line-height:1.5}
#detailModal table.rt-table > tbody > tr > td.rt-text{white-space:normal!important;min-width:var(--rt-col,100px);max-width:none!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:break-word}
#detailModal table.rt-table > tbody > tr > td[colspan]{white-space:normal!important;min-width:0!important;padding-left:0;padding-right:0}
#detailModal #modalLandTableContainer{max-height:280px}
#detailModal #modalTransactionsTableBody td:last-child,#detailModal #modalLandTableBody td:last-child{font-size:11.5px}
#modalSalesCountText,#modalHouseholdSoldSub{line-height:1.55}
#modalBuilderAddr{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere}
#modalBuilderUni,#modalBuilderRep,#modalMainLand{overflow-wrap:anywhere}
@media(min-width:640px){
 #detailModal > div > :first-child{padding-top:20px;padding-bottom:20px}
 #detailModal #modalLandTableContainer{max-height:300px}
}
@media(max-width:1023px){
 main table.rt-table{width:100%;table-layout:auto;min-width:var(--rt-min)!important}
 main table.rt-table > tbody > tr > td{white-space:nowrap;vertical-align:middle;word-break:normal}
 main table.rt-table > tbody > tr > td.rt-text{white-space:normal!important;min-width:var(--rt-col,120px);max-width:none!important;overflow:visible!important;text-overflow:clip!important;line-height:1.5;overflow-wrap:break-word}
 main table.rt-table > tbody > tr > td.rt-text .truncate{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;min-width:0}
 main table.rt-table > tbody > tr > td[colspan]{white-space:normal!important;min-width:0!important}
 main table.rt-table td [class*="bg-"][class*="border"]{white-space:nowrap}
}
@media(max-width:639px){
 .rt-unit{display:block;margin-top:1px}
 .rt-unit::before,.rt-unit::after{content:none}
 .rt-legacy-hint{display:none!important}
 #detailModal{padding:8px}
 #detailModal > div{border-radius:16px}
 #detailModal > div > :first-child{padding:12px 14px 12px!important}
 #detailModal > div > :nth-child(2){padding:10px}
 #detailModal > div > :last-child{padding:10px 14px}
 #detailModal > div > :nth-child(2) > div{padding:12px!important;min-width:0}
 #detailModal .rt-title{letter-spacing:.01em}
 #detailModal .rt-land-title{display:block}
 #detailModal .rt-land-title .rt-phrase{display:block}
 #detailModal .rt-land-title .rt-land-sub{margin-top:1px;line-height:1.4}
 #detailModal #modalLandTxCountBadge{margin-left:auto}
 table.rt-table > thead th{padding-left:8px;padding-right:8px;padding-top:8px;padding-bottom:8px}
 table.rt-table > tbody > tr > td:not([colspan]){padding-left:8px;padding-right:8px;padding-top:8px;padding-bottom:8px}
 #updateView > div,#statsView > div.bg-gradient-to-r{padding:14px}
 .rt-builder-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
 .rt-builder-grid > div{padding:9px 10px!important;min-width:0}
 .rt-builder-grid > div:last-child{grid-column:1/-1}
 .rt-stats-meta{flex-wrap:wrap;gap:6px 8px}
 .rt-stats-formula{letter-spacing:.02em!important;line-height:1.45}
 .rt-table-footer{flex-wrap:wrap;gap:4px;align-items:flex-start}
 #modalNlscLotsSection > div:first-child > span:last-child{white-space:normal}
 .rt-lots-summary{display:inline-block;white-space:nowrap}
 footer{padding-left:14px;padding-right:14px;line-height:1.7}
 footer .rt-footer-part{display:inline-block}
}
@media print{
 .rt-hint{display:none!important}
 table.rt-table{min-width:0!important}
}


@media(min-width:640px){
 .rt-unit.rt-custom::before{content:" (";}
}
 
.rt-mobile-head{display:none}
#modalCancelSummary{white-space:nowrap}
#detailModal table.rt-table td.rt-text{text-wrap:pretty}
@media(max-width:1023px){
 main .rt-cell{width:var(--rt-col,150px);white-space:normal;overflow-wrap:break-word}
 main table.rt-table td .rt-cell > span[class*="border"]{display:inline-block;max-width:100%;box-sizing:border-box;white-space:normal;margin-left:0;margin-top:2px;line-height:1.4}
}
@media(max-width:639px){
 .rt-original{display:none}
 .rt-mobile-head{display:block}
 #detailModal table.rt-table > thead th,
 #detailModal table.rt-table > tbody > tr > td:not([colspan]){padding-left:6px;padding-right:6px}
 #detailModal table.rt-table.rt-is-empty{min-width:0!important;width:100%}
 #detailModal table.rt-table.rt-is-empty > thead{display:none}
 #detailModal table.rt-table.rt-is-empty .rt-empty-text{width:100%!important}
 .rt-builder-grid > div:nth-child(1){order:1}
 .rt-builder-grid > div:nth-child(3){order:2}
 .rt-builder-grid > div:nth-child(2){order:3;grid-column:1/-1}
 .rt-builder-grid > div:nth-child(4){order:4;grid-column:1/-1}
 #detailModal > div > :first-child > div > div:first-child{row-gap:3px}
 #modalNumberCode{flex-basis:100%;font-size:10.5px;line-height:1.3}
 #modalNlscLotsSection .nlsc-lot-link > span:nth-child(2){overflow-wrap:break-word}
 #modalNlscLotsSection .nlsc-lot-unresolved{width:100%;box-sizing:border-box;display:flex;justify-content:space-between;gap:4px 8px;padding:6px 8px;line-height:1.5}
 .nlsc-fallback-link{white-space:nowrap}
 #statsView h2{font-size:19px;line-height:1.4}
 main table.rt-table tbody > tr > td .rt-cell > span:first-child:not(:last-child){display:block}
 footer p{text-wrap:pretty}
}

@media(min-width:1024px){
 main .rt-cell{display:contents}
}
@media all {
 #detailModal #modalLandTableBody > tr > td:last-child,
 #detailModal table.rt-table:has(> #modalLandTableBody) > thead th:last-child{padding-left:20px!important}
}
@media(max-width:1023px){
 main tbody[id^="update"] > tr > td:nth-child(4) > .rt-cell{width:145px}
 main tbody[id^="update"] > tr > td:nth-child(4){min-width:145px}
 main tbody[id^="update"] > tr > td:nth-child(4) > .rt-cell > span + span{display:inline-block;margin-left:0}
}
`;
const js = `
(function(){
 // 欄位以 1 起算；描述性文字可自然換行，其餘日期與數值一律不拆行。
 var specs={
  tableBody:[940,{3:170,8:160}],
  buildersTableBody:[920,{1:190,2:100,6:130,7:210}],
  researchTownMatrixBody:[760,{7:200}],
  researchDataTableBody:[1180,{2:125,4:150}],
  updateTopHotProjectsTableBody:[940,{4:180}],
  updateTopCancelProjectsTableBody:[850,{4:180}],
  updateTopPriceProjectsTableBody:[1100,{4:180}],
  updateNewProjectsTableBody:[1120,{4:180,9:140}],
  updateNewTxTableBody:[1120,{4:180,5:130,9:150}],
  modalTransactionsTableBody:[660,{3:150,9:88}],
  modalCancelTableBody:[510,{4:116}],
  modalLandTableBody:[490,{2:100,6:92}]
 };
 var headers={
  '單價(萬/坪)':['單價','萬/坪'],
  '總價(萬元)':['總價','萬元'],
  '土地單價(萬/坪)':['土地單價','萬/坪'],
  '面積 (坪)':['面積','坪']
 };
 var splitHeaders={
  '近6個月新增實登':['新增實登','近6個月'],
  '近6個月解約':['解約戶數','近6個月'],
  '單價中位數 (排名)':['單價中位數','排名'],
  '成交單價':['成交單價','萬/坪'],
  '成交總價':['成交總價','萬元'],
  '實登成交均價':['實登成交均價','萬/坪'],
  '🌱 基地購地地價':['🌱 基地購地','萬/坪']
 };
 var re=/土地\\d+建物\\d+車位\\d+|(?:\\d{2,4}\\/\\d{1,2}\\/\\d{1,2})|(?:[+-]?\\d[\\d,]*(?:\\.\\d+)?(?:[ \\t]*(?:\\/|~|～)[ \\t]*\\d[\\d,]*(?:\\.\\d+)?)*[ \\t]*(?:萬\\/坪|萬元|萬|坪|戶|筆|元|%|個月|倍|案|號|樓))/g;
 function bindUnits(root){
  if(!root)return;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  var nodes=[],n;
  while((n=walker.nextNode())){
   if(!/\\d/.test(n.nodeValue))continue;
   var p=n.parentElement;
   if(!p||p.closest('script,style,svg,textarea,input,select,option,thead,.rt-nowrap,.rt-hint'))continue;
   nodes.push(n);
  }
  nodes.forEach(function(node){
   var s=node.nodeValue,last=0,m,frag=null;
   re.lastIndex=0;
   while((m=re.exec(s))){
    if(!frag)frag=document.createDocumentFragment();
    if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));
    var sp=document.createElement('span');sp.className='rt-nowrap';sp.textContent=m[0];frag.appendChild(sp);
    last=m.index+m[0].length;
   }
   if(frag){
    if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));
    node.parentNode.replaceChild(frag,node);
   }
  });
 }
 var entries=[];
 function processBody(entry,row){
  var rows=row?[row]:Array.from(entry.body.rows);
  rows.forEach(function(tr){
   var cells=Array.from(tr.cells);
   cells.forEach(function(td){
    if(td.hasAttribute('colspan')){
     td.classList.remove('rt-text');
     if(!td.querySelector('.rt-empty-text')&&!td.children.length&&entry.modal){
       var e=document.createElement('span');e.className='rt-empty-text';e.textContent=td.textContent;td.textContent='';td.appendChild(e);
     }
     return;
    }
    var width=entry.cols[td.cellIndex+1];
    // 主表格的起造人原本就維持單行，保留桌機與手機的既有呈現。
    if(width&&!(entry.id==='tableBody'&&td.cellIndex===2)){
      td.classList.add('rt-text');td.style.setProperty('--rt-col',width+'px');
      bindUnits(td);
      if(entry.id==='buildersTableBody'||(entry.id.indexOf('update')===0&&td.cellIndex===3)){
       if(!td.querySelector(':scope > .rt-cell')){
        var box=document.createElement('div');box.className='rt-cell';
        while(td.firstChild)box.appendChild(td.firstChild);
        td.appendChild(box);
       }
      }
    }
   });
  });
 }
 function update(entry){
  var w=entry.wrap;
  if(entry.modal){
   var empty=entry.body.rows.length===1&&entry.body.rows[0].cells.length===1&&entry.body.rows[0].cells[0].hasAttribute('colspan');
   entry.table.classList.toggle('rt-is-empty',empty);
  }
  var visible=w.getClientRects().length>0;
  var overflow=visible&&w.scrollWidth>w.clientWidth+2;
  entry.hint.classList.toggle('rt-show',!!overflow);
  entry.hint.textContent='左右滑動可查看完整表格 ↔';
  if(entry.modal&&visible){
    w.querySelectorAll('.rt-empty-text').forEach(function(e){e.style.width=Math.max(0,w.clientWidth)+'px';});
  }
 }
 function init(){
  Object.keys(specs).forEach(function(id){
   var body=document.getElementById(id);if(!body)return;
   var table=body.closest('table'),wrap=table.parentElement;
   var entry={id:id,body:body,table:table,wrap:wrap,cols:specs[id][1],modal:!!table.closest('#detailModal')};
   table.classList.add('rt-table');table.style.setProperty('--rt-min',specs[id][0]+'px');
   wrap.classList.add('rt-wrap');
   table.querySelectorAll('thead th').forEach(function(th){
     if(th.children.length)return;
     var text=th.textContent.trim(),pair=headers[text]||(id.indexOf('update')===0?splitHeaders[text]:null);
     if(pair){
       th.textContent='';
       var a=document.createElement('span');a.textContent=pair[0];
       var b=document.createElement('span');b.className='rt-unit';b.textContent=pair[1];
       if(id.indexOf('update')===0&&!headers[text]){
        var original=document.createElement('span');original.className='rt-original';original.textContent=text;
        var mobile=document.createElement('span');mobile.className='rt-mobile-head';
        mobile.appendChild(a);mobile.appendChild(b);
        th.appendChild(original);th.appendChild(mobile);
       }else{th.appendChild(a);th.appendChild(b);}
     }
   });
   var hint=document.createElement('div');hint.className='rt-hint';hint.setAttribute('aria-hidden','true');
   wrap.insertAdjacentElement('afterend',hint);entry.hint=hint;
   entries.push(entry);processBody(entry);
  });
  document.querySelectorAll('span').forEach(function(s){
    if(!s.children.length&&s.textContent.indexOf('左右滑動表格')!==-1)s.classList.add('rt-legacy-hint');
  });
  var modalBody=document.querySelector('#detailModal > div > div:nth-child(2)');
  function modalUnits(){
   if(!modalBody)return;
   ['modalSalesCountText','modalPriceRangePing','modalAvgPricePing','modalAvgTotalPrice','modalAvgLandPrice','modalTotalLandCost','modalTotalLandArea','modalHousehold','modalHouseholdSoldSub','modalBuilderCap','modalCancelSummary'].forEach(function(id){bindUnits(document.getElementById(id));});
  }
  function pageUnits(root){
    if(!root||root.nodeType!==1)return;
    var sel='#kpiMetricsSection,#statsView,.fluid-grid,.builders-grid,#updateView p,#clBody';
    if(root.closest(sel))bindUnits(root);
    else root.querySelectorAll(sel).forEach(bindUnits);
  }
  modalUnits();pageUnits(document.body);

  var queued=false;
  function refresh(){
   if(queued)return;queued=true;
   requestAnimationFrame(function(){queued=false;entries.forEach(update);});
  }
  var byBody=new Map();entries.forEach(function(e){byBody.set(e.body,e);});
  var observer=new MutationObserver(function(records){
   observer.disconnect();
   try{
    var dirty=new Map(),needModal=false,pageRoots=new Set();
    records.forEach(function(r){
      var t=r.target.nodeType===1?r.target:r.target.parentElement;
      if(!t)return;
      var body=t.closest('tbody'),entry=body&&byBody.get(body);
      if(entry){
        if(!dirty.has(entry))dirty.set(entry,new Set());
        var tr=t.closest('tr');
        if(tr&&tr.parentElement===body)dirty.get(entry).add(tr);
        else r.addedNodes.forEach(function(n){if(n.nodeType===1&&n.tagName==='TR')dirty.get(entry).add(n);});
      }else if(t.closest('#detailModal')){
        needModal=true;
      }else if(r.addedNodes.length){
        pageRoots.add(t);
      }
    });
    dirty.forEach(function(rows,e){rows.forEach(function(tr){if(tr.parentElement===e.body)processBody(e,tr);});});
    if(needModal)modalUnits();
    pageRoots.forEach(function(root){if(root.isConnected)pageUnits(root);});
   }finally{observe();}
   refresh();
  });
  function observe(){observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});}
  observe();
  if(window.ResizeObserver){
   var ro=new ResizeObserver(refresh);
   entries.forEach(function(e){ro.observe(e.wrap);ro.observe(e.table);});
  }
  window.addEventListener('resize',refresh);
  document.addEventListener('click',refresh);
  refresh();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
`;
module.exports = {
 responsiveCss: '<style id="responsiveTablesCss">' + css + '</style>',
 responsiveJs: '<script id="responsiveTablesJs">' + js + '<\/script>'
};
