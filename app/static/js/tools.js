
(()=>{
"use strict";
const $=s=>document.querySelector(s);
const money=n=>"₹"+new Intl.NumberFormat("en-IN",{maximumFractionDigits:0}).format(Math.round(n||0));
const number=n=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:0}).format(Math.round(n||0));
const f=$("#feasibility-form"),out=$("#feasibility-result");
if(f)f.addEventListener("submit",e=>{
 e.preventDefault();
 const area=Number($("#f-area").value),rain=Number($("#f-rain").value),coef=Number($("#f-roof").value),storage=Number($("#f-storage").value||0),demand=Number($("#f-demand").value||0);
 if(!(area>0&&rain>0&&area<=1e6&&rain<=10000)){out.innerHTML='<div class="rw-empty"><h3>Check your inputs</h3><p>Enter a roof area above zero and annual rainfall between 1 and 10,000 mm.</p></div>';return;}
 const gross=area*rain,harvest=gross*coef,storeRatio=storage>0?Math.min(1,storage/harvest):null,demandRatio=demand>0?harvest/demand:null;
 let label="Potentially suitable",tone="",advice=["Install a suitable leaf screen and first-flush diverter.","Plan safe overflow drainage and accessible filter maintenance."];
 if(area<20||harvest<5000){label="Limited collection potential";tone="low";advice.push("Consider whether the expected yield justifies the installation cost.");}
 else if((storeRatio!==null&&storeRatio<.1)||(demandRatio!==null&&demandRatio<.2)){label="Needs careful planning";tone="caution";advice.push("Review storage capacity and intended non-potable uses against seasonal rainfall.");}
 if(storage===0)advice.push("Identify a safe, covered storage tank or a professionally assessed recharge option.");
 if($("#f-roof").value===".6")advice.push("Rough or porous surfaces may have greater losses; inspect the roof and use a conservative estimate.");
 const loc=$("#f-location").value.trim();
 out.innerHTML='<span class="rw-status '+tone+'">'+label+'</span><div class="rw-big-result">'+number(harvest)+' L</div><div class="rw-result-sub">Estimated gross annual harvest potential · '+(loc?loc.replace(/[<>]/g,""):"your building")+'</div><div class="rw-result-grid"><div>Roof area<strong>'+number(area)+' m²</strong></div><div>Annual rainfall<strong>'+number(rain)+' mm</strong></div><div>Runoff factor<strong>'+coef.toFixed(2)+'</strong></div><div>Gross roof runoff<strong>'+number(gross)+' L</strong></div>'+(storage?'<div>Storage capacity<strong>'+number(storage)+' L</strong></div>':'')+(demand?'<div>Potential vs demand<strong>'+(demandRatio*100).toFixed(1)+'%</strong></div>':'')+'</div><div class="rw-advice"><h4>Recommendations</h4><ul>'+advice.map(x=>'<li>'+x+'</li>').join("")+'</ul></div><p class="rw-note">This is a screening estimate, not a structural inspection, water-quality test, tank-sizing calculation or guarantee of supply. Rainfall seasonality, first-flush losses, overflow, roof condition, local rules and recharge-soil conditions need separate assessment.</p>';
});
const rows=[...document.querySelectorAll("#cost-rows tr")];
function calcCost(){let subtotal=0;rows.forEach(r=>{const q=Number(r.cells[1].querySelector("input").value)||0,p=Number(r.cells[3].querySelector("input").value)||0,t=q*p;subtotal+=t;r.querySelector(".rw-line-total").textContent=money(t);});const contingency=subtotal*.1;$("#cost-subtotal").textContent=money(subtotal);$("#cost-contingency").textContent=money(contingency);$("#cost-total").textContent=money(subtotal+contingency);return {subtotal,contingency,total:subtotal+contingency};}
rows.forEach(r=>r.querySelectorAll("input").forEach(i=>i.addEventListener("input",calcCost)));
const defaults=[["20","250"],["1","2500"],["1","12000"],["1","1200"],["1","5000"],["1","2000"]];
$("#cost-reset")?.addEventListener("click",()=>{rows.forEach((r,i)=>r.querySelectorAll("input").forEach((el,j)=>el.value=defaults[i][j]));calcCost();});
$("#cost-download")?.addEventListener("click",()=>{const data=[["Component","Quantity","Unit","Unit price INR","Line total INR"]];rows.forEach(r=>data.push([r.cells[0].textContent,r.cells[1].querySelector("input").value,r.cells[2].textContent,r.cells[3].querySelector("input").value,(Number(r.cells[1].querySelector("input").value)||0)*(Number(r.cells[3].querySelector("input").value)||0)]));const c=calcCost();data.push(["Subtotal","","","",c.subtotal],["Contingency 10%","","","",c.contingency],["Estimated total","","","",c.total]);const csv=data.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="rainwise-cost-estimate.csv";a.click();URL.revokeObjectURL(a.href);});
calcCost();
const KEY="rainwise.maintenance.reminders.v1";
const defaultTasks=[["Clean roof and gutters",30],["Inspect first-flush diverter",30],["Clean filter / leaf screen",30],["Inspect pipes and joints",90],["Inspect storage tank and lid",180],["Annual system review",365]];
let tasks=[];
try{const saved=localStorage.getItem(KEY);tasks=saved?JSON.parse(saved):defaultTasks.map(([name,days],i)=>({id:"starter-"+i,name,date:addDays(iso(new Date()),days),repeat:days,notifiedForToday:""}));if(!Array.isArray(tasks))tasks=[];}catch{tasks=[];}
const iso=d=>{const x=new Date(d);return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10);};
function addDays(date,days){const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+days);return iso(d);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks));}catch{alert("Could not save reminders in this browser. Check available storage.");}}
function status(date){const today=iso(new Date()),delta=Math.round((new Date(date+"T00:00:00")-new Date(today+"T00:00:00"))/86400000);return delta<0?{text:Math.abs(delta)+" day(s) overdue",over:true}:delta===0?{text:"Due today",over:false}:{text:"Due in "+delta+" day(s)",over:false};}
function render(){const list=$("#reminder-list");if(!list)return;if(!tasks.length){list.innerHTML='<div class="rw-reminder-empty">No reminders yet. Add your first maintenance task above.</div>';return;}tasks.sort((a,b)=>a.date.localeCompare(b.date));list.innerHTML=tasks.map(t=>{const s=status(t.date);return '<div class="rw-reminder-item '+(s.over?"overdue":"")+'" data-id="'+t.id+'"><div><b>'+escapeHtml(t.name)+'</b><small>'+t.date+(t.repeat?' · repeats every '+t.repeat+' days':'')+'</small></div><span class="rw-due">'+s.text+'</span><button type="button" data-done="'+t.id+'" aria-label="Mark completed" title="Mark completed">✓</button><button type="button" data-delete="'+t.id+'" aria-label="Delete reminder" title="Delete reminder">×</button></div>';}).join("");}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function notifyDue(){if(!("Notification"in window)||Notification.permission!=="granted")return;const today=iso(new Date());tasks.filter(t=>t.date<=today&&!t.notifiedForToday).forEach(t=>{try{new Notification("Rainwise maintenance reminder",{body:t.name+(t.date<today?" is overdue.":" is due today.")});t.notifiedForToday=today;save();}catch{}});}
$("#reminder-form")?.addEventListener("submit",e=>{e.preventDefault();const name=$("#reminder-task").value.trim(),date=$("#reminder-date").value;if(!name||!date)return;tasks.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,date,repeat:Number($("#reminder-repeat").value),notifiedForToday:""});save();render();e.target.reset();});
$("#reminder-date")&&( $("#reminder-date").value=iso(new Date()) );
$("#reminder-list")?.addEventListener("click",e=>{const done=e.target.closest("[data-done]")?.dataset.done,del=e.target.closest("[data-delete]")?.dataset.delete;if(done){const t=tasks.find(x=>x.id===done);if(t){if(t.repeat>0){t.date=addDays(iso(new Date()),t.repeat);t.notifiedForToday="";}else tasks=tasks.filter(x=>x.id!==done);save();render();}}if(del){tasks=tasks.filter(x=>x.id!==del);save();render();}});
const CHECK_KEY="rainwise.maintenance.checklist.v1";
let checked={};try{checked=JSON.parse(localStorage.getItem(CHECK_KEY)||"{}")||{};}catch{checked={};}
document.querySelectorAll("[data-maintenance-check]").forEach(box=>{box.checked=!!checked[box.dataset.maintenanceCheck];box.addEventListener("change",()=>{checked[box.dataset.maintenanceCheck]=box.checked;try{localStorage.setItem(CHECK_KEY,JSON.stringify(checked));}catch{}});});
$("#maintenance-reset")?.addEventListener("click",()=>{if(!confirm("Restore the suggested reminder schedule and clear checklist ticks?"))return;const start=iso(new Date());tasks=defaultTasks.map(([name,days],i)=>({id:"starter-"+i,name,date:addDays(start,days),repeat:days,notifiedForToday:""}));checked={};try{localStorage.setItem(CHECK_KEY,"{}");}catch{}document.querySelectorAll("[data-maintenance-check]").forEach(box=>box.checked=false);save();render();});
function updatePermission(){const el=$("#notification-status"),btn=$("#enable-notifications");if(!("Notification"in window)){el.textContent="Notifications are not supported in this browser";btn.disabled=true;return;}el.textContent=Notification.permission==="granted"?"Notifications enabled":Notification.permission==="denied"?"Notifications blocked in browser settings":"Permission not requested";}
$("#enable-notifications")?.addEventListener("click",async()=>{if(!("Notification"in window)){updatePermission();return;}try{await Notification.requestPermission();updatePermission();notifyDue();}catch{updatePermission();}});
render();updatePermission();notifyDue();setInterval(()=>{notifyDue();render();},60000);
})();
