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
 main #updateView tbody[id^="update"] > tr > td.rk-builder > .rt-cell{width:145px}
 main #updateView tbody[id^="update"] > tr > td.rk-builder{min-width:145px}
 main #updateView tbody[id^="update"] > tr > td.rk-builder > .rt-cell > span + span{display:inline-block;margin-left:0}
}

#updateView table.rk-table th.rk-metric,
#updateView table.rk-table td.rk-metric{text-align:center;background-color:rgba(165,42,32,.055)}
#updateView table.rk-table th.rk-metric{color:#A52A20;font-weight:800}
.rk-name{display:inline}
.rk-sub{display:none}
#updateView .rk-number{font-weight:900;color:#A52A20!important;font-size:18px;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums}
#updateView .rk-unit{font-size:11px;font-weight:700;color:#A52A20!important;margin-left:2px;white-space:nowrap}
#updateView .rk-value{display:inline-block;white-space:nowrap;color:#A52A20;line-height:1.2}
#updateView td.rk-metric .rk-detail{font-size:10.5px;line-height:1.35;margin-top:3px;color:#6E675B;white-space:nowrap}
#updateView td.rk-date{font-size:14px}
@media(max-width:639px){
 #updateView > div{padding:12px 8px}
 #updateView table.rk-table .rk-secondary{display:none!important}
 #updateView table.rk-table > thead th.rk-rank,
 #updateView table.rk-table > tbody > tr > td.rk-rank{padding-left:3px!important;padding-right:3px!important;width:32px}
 #updateView table.rk-table > thead th.rk-case,
 #updateView table.rk-table > tbody > tr > td.rk-case,
 #updateView table.rk-table > thead th.rk-metric,
 #updateView table.rk-table > tbody > tr > td.rk-metric{padding-left:6px!important;padding-right:6px!important}
 #updateView .rk-case-inner{width:calc(100vw - 190px);min-width:105px}
 #updateView table.rk-date-table .rk-case-inner{width:calc(100vw - 182px)}
 #updateView table.rk-date-only .rk-case-inner{width:calc(100vw - 150px)}
 #updateView table.rk-table > tbody > tr > td.rk-case{white-space:normal!important;min-width:0!important;max-width:none;font-size:13px;line-height:1.4}
 #updateView .rk-name{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal;overflow-wrap:break-word;line-height:1.4}
 #updateView .rk-name > a{display:inline!important}
 #updateView .rk-sub{display:block;margin-top:3px;font-family:'Noto Sans TC',sans-serif;font-size:10.5px;font-weight:500;line-height:1.4;letter-spacing:0;color:#756b5d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #updateView table.rk-table > thead th.rk-metric{font-size:11.5px}
 #updateView td.rk-metric .rk-metric-inner{width:78px;text-align:center}
 #updateView table.rk-date-table td.rk-metric .rk-metric-inner{width:70px}
 #updateView .rk-value{display:block}
 #updateView .rk-number{display:block;font-size:18px}
 #updateView .rk-unit{display:block;margin:1px 0 0;font-size:10.5px}
 #updateView td.rk-date .rk-value{font-size:12.5px;font-weight:800;line-height:1.3}
 #updateView td.rk-metric .rk-detail{white-space:normal;font-size:10px}
 #updateView table.rk-table > thead th.rk-rank{font-size:11px}
}
@media(max-width:374px){
 #updateView .rk-case-inner{width:calc(100vw - 184px)}
 #updateView table.rk-date-table .rk-case-inner{width:calc(100vw - 178px)}
 #updateView table.rk-date-only .rk-case-inner{width:calc(100vw - 146px)}
}

@media(max-width:639px){
 #updateView table.rk-table{table-layout:fixed!important;width:100%;}
 #updateView table.rk-table > thead > tr > th{width:var(--rk-w,115px);box-sizing:border-box;}
 #updateView table.rk-table > thead > tr > th.rk-rank{width:34px!important}
 #updateView table.rk-table > thead > tr > th.rk-metric{width:94px!important}
 #updateView table.rk-table > thead > tr > th.rk-case{width:calc(100vw - 168px)!important}
 #updateView table.rk-date-table > thead > tr > th.rk-metric,
 #updateView table.rk-date-only > thead > tr > th.rk-metric{width:88px!important}
 #updateView table.rk-date-table > thead > tr > th.rk-case{width:calc(100vw - 162px)!important}
 #updateView table.rk-date-only > thead > tr > th.rk-case{width:calc(100vw - 128px)!important}
 #updateView .rk-case-inner,
 #updateView table.rk-date-table .rk-case-inner,
 #updateView table.rk-date-only .rk-case-inner{width:auto;min-width:0;max-width:100%}
 #updateView td.rk-metric .rk-metric-inner,
 #updateView table.rk-date-table td.rk-metric .rk-metric-inner{width:auto}
 #updateView table.rk-table > tbody > tr > td{min-width:0!important;box-sizing:border-box}
 #updateView table.rk-table td .rt-cell{width:auto!important}
}

#updateView table.rk-table td.rk-date .rk-value{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
@media(max-width:639px){
 #updateView table.rk-date-only td.rk-date .rk-value{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;font-weight:800;letter-spacing:-.02em}
 #updateView table.rk-date-only > thead th.rk-metric{font-size:11px}
 #updateView table.rk-date-only > thead > tr > th.rk-metric{width:82px!important}
 #updateView table.rk-date-only > thead > tr > th.rk-case{width:calc(100vw - 122px)!important}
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
 var rankBoards={};
 var prepareRankRow=function(){};
 function processBody(entry,row){
  var rows=row?[row]:Array.from(entry.body.rows);
  rows.forEach(function(tr){
   prepareRankRow(entry,tr);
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
      if(entry.id==='buildersTableBody'||(entry.id.indexOf('update')===0&&td.cellIndex===(rankBoards[entry.id]&&rankBoards[entry.id].builder!==undefined?rankBoards[entry.id].builder:3))){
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
 function layoutRank(entry){
  if(!rankBoards[entry.id])return;
  var table=entry.table,wrap=entry.wrap;
  var heads=Array.from(table.tHead.rows[0].cells);
  if(!window.matchMedia('(max-width:639px)').matches){
   if(table.hasAttribute('data-rk-sized')){
    table.removeAttribute('data-rk-sized');
    table.style.removeProperty('width');table.style.removeProperty('min-width');
    heads.forEach(function(h){h.style.removeProperty('width');});
   }
   return;
  }
  var cw=wrap.clientWidth;if(!cw)return;
  var cfg=rankBoards[entry.id];
  var rank=cfg.rank>=0&&!cfg.date?34:0;
  var metric=cfg.date?82:92;
  var caseWidth=Math.max(110,cw-rank-metric);
  var total=0;
  heads.forEach(function(h){
   if(h.classList.contains('rk-secondary'))return;
   var width;
   if(h.classList.contains('rk-rank'))width=rank;
   else if(h.classList.contains('rk-case'))width=caseWidth;
   else if(h.classList.contains('rk-metric'))width=metric;
   else width=parseFloat(h.style.getPropertyValue('--rk-w'))||115;
   var v=width+'px';
   if(h.style.width!==v)h.style.setProperty('width',v,'important');
   total+=width;
  });
  table.setAttribute('data-rk-sized','1');
  var tv=total+'px';
  if(table.style.width!==tv)table.style.setProperty('width',tv,'important');
  if(table.style.minWidth!==tv)table.style.setProperty('min-width',tv,'important');
 }

 function update(entry){
  layoutRank(entry);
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
 rankBoards={
  updateTopHotProjectsTableBody:{rank:0,metric:5,top:'新增實登',sub:'近6個月'},
  updateTopCancelProjectsTableBody:{rank:0,metric:5,top:'解約戶數',sub:'近6個月'},
  updateTopPriceProjectsTableBody:{rank:0,metric:5,top:'單價中位數',sub:'排名依據'},
  updateNewProjectsTableBody:{rank:0,metric:4,top:'申報備查日',sub:'最新在前',date:true},
  updateNewTxTableBody:{rank:-1,metric:0,top:'成交日期',sub:'最新在前',date:true}
 };
 Object.keys(rankBoards).forEach(function(id){
  var cfg=rankBoards[id],body=document.getElementById(id);if(!body)return;
  var table=body.closest('table'),hr=table.tHead.rows[0],heads=Array.from(hr.cells);
  var first=(cfg.date?[cfg.metric,2]:[cfg.rank,2,cfg.metric]).filter(function(i){return i>=0;});
  cfg.order=first.concat(heads.map(function(_,i){return i;}).filter(function(i){return first.indexOf(i)<0;}));
  cfg.count=heads.length;
  cfg.order.forEach(function(i){hr.appendChild(heads[i]);});
  if(cfg.rank>=0)heads[cfg.rank].classList.add('rk-rank');
  heads[2].classList.add('rk-case');
  heads[1].classList.add('rk-secondary');
  heads[3].classList.add('rk-secondary','rk-builder-head');
  var mh=heads[cfg.metric];mh.classList.add('rk-metric');
  cfg.originalHeader=mh.textContent.trim();
  // 最新備查只依日期排序，移除不具排名意義的序號欄。
  if(cfg.date&&cfg.rank>=0){heads[cfg.rank].remove();cfg.order=cfg.order.filter(function(i){return i!==cfg.rank;});}
  var old=specs[id][1],mapped={};
  cfg.order.forEach(function(orig,idx){if(old[orig+1])mapped[idx+1]=old[orig+1];});
  specs[id][1]=mapped;
  cfg.builder=cfg.order.indexOf(3);
  table.classList.add('rk-table');
  if(cfg.date){
   table.classList.add('rk-date-only');
  }
 });

 prepareRankRow=function(entry,tr){
  var cfg=rankBoards[entry.id];
  if(!cfg||tr.hasAttribute('data-rk-ready'))return;
  if(tr.cells.length!==cfg.count)return;
  tr.setAttribute('data-rk-ready','1');
  var cells=Array.from(tr.cells);
  var town=cells[1].textContent.trim();
  var builderEl=cells[3].querySelector('span');
  var builder=(builderEl?builderEl.textContent:cells[3].textContent).trim();

  var caseCell=cells[2];caseCell.classList.add('rk-case');
  var fullName=caseCell.textContent.trim();caseCell.title=fullName;
  var inner=document.createElement('div');inner.className='rk-case-inner';
  var name=document.createElement('span');name.className='rk-name';
  while(caseCell.firstChild)name.appendChild(caseCell.firstChild);
  var sub=document.createElement('span');sub.className='rk-sub';
  sub.textContent=town+' · '+builder;
  var allBuilder=cells[3].textContent.trim().replace(/\\s+/g,' ');
  sub.title=town+' · '+allBuilder;
  inner.appendChild(name);inner.appendChild(sub);caseCell.appendChild(inner);

  if(cfg.rank>=0){
   if(cfg.date)cells[cfg.rank].remove();
   else cells[cfg.rank].classList.add('rk-rank');
  }
  cells[1].classList.add('rk-secondary');
  cells[3].classList.add('rk-secondary','rk-builder');

  var metric=cells[cfg.metric];metric.classList.add('rk-metric');
  var mi=document.createElement('div');mi.className='rk-metric-inner';
  var value=document.createElement('span');value.className='rk-value';
  var first=metric.firstElementChild;
  var text=(cfg.date||!first?metric.textContent:first.textContent).trim();
  var rest=[];
  if(!cfg.date&&first){
   Array.from(metric.childNodes).forEach(function(n){if(n!==first&&n.textContent.trim())rest.push(n.textContent.trim());});
  }
  var match=!cfg.date&&text.match(/^([+-]?[\\d,.]+)\\s*(.*)$/);
  if(match){
   var num=document.createElement('span');num.className='rk-number';num.textContent=match[1];
   var unit=document.createElement('span');unit.className='rk-unit';unit.textContent=match[2];
   value.appendChild(num);value.appendChild(unit);
  }else{
   value.textContent=text;
   if(cfg.date)metric.classList.add('rk-date');
  }
  mi.appendChild(value);
  rest.forEach(function(t){
   var detail=document.createElement('span');detail.className='rk-detail';detail.style.display='block';detail.textContent=t;mi.appendChild(detail);
  });
  metric.textContent='';metric.appendChild(mi);
  cfg.order.forEach(function(i){tr.appendChild(cells[i]);});
 };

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
   if(rankBoards[id]){
     var rcfg=rankBoards[id],rh=table.querySelector('thead th.rk-metric');
     rh.textContent='';
     var ro=document.createElement('span');ro.className='rt-original';ro.textContent=rcfg.originalHeader;
     var rm=document.createElement('span');rm.className='rt-mobile-head';
     var rt=document.createElement('span');rt.textContent=rcfg.top;
     var rs=document.createElement('span');rs.className='rt-unit';rs.textContent=rcfg.sub;
     // 單價中位數 needs to split on mobile to save width.
     if(id==='updateTopPriceProjectsTableBody'){rt.textContent='單價';rs.textContent='中位數';}
     rm.appendChild(rt);rm.appendChild(rs);
     rh.appendChild(ro);rh.appendChild(rm);
     if(id==='updateNewProjectsTableBody'||id==='updateNewTxTableBody'){
       rm.textContent=rcfg.top;
     }
   }
   if(rankBoards[id]){
     table.querySelectorAll('thead th').forEach(function(th,idx){
       var label=th.textContent;
       var width=115;
       if(th.classList.contains('rk-builder-head'))width=180;
       else if(entry.cols[idx+1])width=Math.max(140,entry.cols[idx+1]+16);
       else if(/區間|累計|進度|建造執照/.test(label))width=140;
       else if(idx===table.tHead.rows[0].cells.length-1)width=76;
       th.style.setProperty('--rk-w',width+'px');
     });
   }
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
