(()=>{'use strict';
const $=id=>document.getElementById(id);
const DB='fxm-trade-journal-v1',STORE='trades';
const money=n=>'$'+Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const readNum=id=>Math.max(0,Number($(id).value)||0);
let trades=[];
function loadTrades(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains(STORE)){resolve([]);return}const tx=db.transaction(STORE,'readonly'),get=tx.objectStore(STORE).getAll();get.onsuccess=()=>resolve(get.result||[]);get.onerror=()=>reject(get.error)};req.onerror=()=>reject(req.error)})}
function refresh(){const day=today(),closed=trades.filter(t=>t.outcome!=='Open'&&String(t.date||'').slice(0,10)===day),pnl=closed.reduce((a,t)=>a+(Number(t.pnl)||0),0),limit=Number(localStorage.getItem('fxm-daily-loss-limit')||0),start=Number(localStorage.getItem('fxm-starting-balance')||0),net=trades.filter(t=>t.outcome!=='Open').reduce((a,t)=>a+(Number(t.pnl)||0),0),remaining=limit>0?Math.max(0,limit+pnl):0;
$('rmTodayPnl').textContent=money(pnl);$('rmTodayPnl').className=pnl>0?'positive':pnl<0?'negative':'';
$('rmTodayCount').textContent=closed.length+' closed trade'+(closed.length===1?'':'s')+' today';
$('rmRemaining').textContent=limit>0?money(remaining):'Not set';
$('rmBalance').textContent=money(start+net);
const alert=$('rmAlert');if(limit<=0){alert.className='risk-alert';alert.textContent='Set a daily loss limit to monitor your realised result.'}else if(pnl<=-limit){alert.className='risk-alert warning';alert.textContent='Daily loss limit reached or exceeded. Consider stopping for today.'}else{alert.className='risk-alert safe';alert.textContent='Within your daily loss limit. Remaining allowance: '+money(remaining)}
}
function positionCalc(){const balance=readNum('rmCalcBalance'),risk=readNum('rmCalcRisk'),stop=readNum('rmStopPips'),pip=readNum('rmPipValue'),cash=balance*risk/100,raw=stop>0&&pip>0?cash/(stop*pip):0;$('rmLots').textContent=(Number.isFinite(raw)?raw:0).toFixed(2)+' lots';$('rmRiskCash').textContent='Risk amount: '+money(cash);const max=Number(localStorage.getItem('fxm-max-risk-percent')||0);if(max>0&&risk>max)$('rmRiskCash').textContent+=' · Above your '+max+'% risk limit'}
function rrCalc(){const e=Number($('rmEntry').value),s=Number($('rmSL').value),t=Number($('rmTP').value),risk=Math.abs(e-s),reward=Math.abs(t-e);if(!Number.isFinite(e)||!Number.isFinite(s)||!Number.isFinite(t)||risk<=0||reward<=0){$('rmRR').textContent='—';$('rmRRDetail').textContent='Enter valid entry, stop loss and take profit prices.';return}$('rmRR').textContent='1 : '+(reward/risk).toFixed(2);$('rmRRDetail').textContent='Price risk: '+risk.toFixed(5)+' · Potential reward: '+reward.toFixed(5)}
$('rmDailyLimit').value=localStorage.getItem('fxm-daily-loss-limit')||'';
$('rmMaxRisk').value=localStorage.getItem('fxm-max-risk-percent')||'';
$('rmCalcBalance').value=Number(localStorage.getItem('fxm-starting-balance')||0)||'';
$('rmSave').addEventListener('click',()=>{const daily=readNum('rmDailyLimit'),risk=readNum('rmMaxRisk');localStorage.setItem('fxm-daily-loss-limit',String(daily));localStorage.setItem('fxm-max-risk-percent',String(risk));refresh();if(window.alert)alert('Risk limits saved on this browser.')});
['rmCalcBalance','rmCalcRisk','rmStopPips','rmPipValue'].forEach(id=>$(id).addEventListener('input',positionCalc));
['rmEntry','rmSL','rmTP'].forEach(id=>$(id).addEventListener('input',rrCalc));
document.querySelectorAll('.nav-link[data-page="risk"]').forEach(b=>b.addEventListener('click',()=>{refresh();positionCalc();rrCalc()}));
loadTrades().then(data=>{trades=data;refresh()}).catch(()=>{$('rmAlert').textContent='Could not read saved trade history in this browser.'});
window.addEventListener('focus',()=>loadTrades().then(data=>{trades=data;refresh()}).catch(()=>{}));
positionCalc();rrCalc();
})();