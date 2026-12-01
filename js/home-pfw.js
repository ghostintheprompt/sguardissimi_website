(()=>{
// Confirmed FHCM dates, checked 2026-10-06:
// https://www.fhcm.paris/en/upcoming-seasons-and-previous-editions
// Add announced seasons here; never invent dates after the published calendar ends.
const PFW=[
  ['donna','Moda donna','PE 2027','2026-09-28','2026-10-06','+02:00'],
  ['uomo','Moda uomo','AI 2027–28','2027-01-19','2027-01-24','+01:00'],
  ['couture','Haute Couture','PE 2027','2027-01-25','2027-01-28','+01:00'],
  ['donna','Moda donna','AI 2027–28','2027-03-01','2027-03-09','+01:00'],
  ['uomo','Moda uomo','PE 2028','2027-06-22','2027-06-27','+02:00'],
  ['couture','Haute Couture','AI 2027–28','2027-07-05','2027-07-08','+02:00'],
  ['donna','Moda donna','PE 2028','2027-09-27','2027-10-05','+02:00']
].map(([kind,label,season,a,b,z])=>({kind,label,season,start:new Date(a+'T00:00:00'+z),end:new Date(b+'T23:59:59.999'+z)}));
const SHOW_JOKES=true;
const JOKES=['Nessuno è pronto.','Il backstage non si prenota da solo.','Batteria di scorta. Sempre.','Il primo look passa sempre troppo in fretta.'];
const parisDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const dateLabel=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Paris',day:'numeric',month:'short',year:'numeric'});
function parisDay(date){const parts=Object.fromEntries(parisDate.formatToParts(date).map(p=>[p.type,p.value]));return Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))/864e5}
function dates(ev){return dateLabel.formatRange(ev.start,ev.end)}
function pfwAt(now){
  const ev=PFW.find(e=>now<=e.end);
  if(!ev)return{mode:'pending',n:'PARIGI',l:'Le prossime date, presto.',j:'',event:null};
  const day=parisDay(now);
  if(now>=ev.start)return{mode:'live',n:'ADESSO',l:ev.label+' · '+ev.season,j:SHOW_JOKES?'Ci vediamo lì.':'',event:ev};
  const n=parisDay(ev.start)-day;
  return{mode:'count',n:String(n),l:(n===1?'giorno':'giorni')+' · '+ev.label,j:SHOW_JOKES?JOKES[day%JOKES.length]:'',event:ev};
}
window.sgPfwAt=pfwAt;
const n=document.getElementById('pfw-n'),l=document.getElementById('pfw-l'),j=document.getElementById('pfw-j'),date=document.getElementById('pfw-date'),agenda=document.getElementById('pfw-agenda');
let lastRender='';
function renderPfw(){
  const now=new Date(),r=pfwAt(now),key=parisDay(now)+':'+r.mode+':'+(r.event?.start.toISOString()||'');
  if(key===lastRender)return;
  lastRender=key;
  if(n&&l&&j){n.textContent=r.n;l.textContent=r.l;j.textContent=r.j}
  if(date)date.textContent=r.event?dates(r.event)+(r.mode==='count'?' · '+r.event.season:''):'';
  if(agenda){
    agenda.replaceChildren();
    const upcoming=['donna','uomo','couture'].map(kind=>({kind,event:PFW.find(e=>e.kind===kind&&now<=e.end)})).sort((a,b)=>(a.event?.start.getTime()??Infinity)-(b.event?.start.getTime()??Infinity));
    for(const {kind,event} of upcoming){
      const row=document.createElement('li'),label=document.createElement('span'),detail=document.createElement('span');
      label.textContent=event?.label||{donna:'Moda donna',uomo:'Moda uomo',couture:'Haute Couture'}[kind];
      detail.textContent=event?dates(event)+' · '+event.season:'Prossime date da annunciare';
      if(event&&now>=event.start)label.textContent+=' · in corso';
      row.append(label,detail);agenda.append(row);
    }
  }
}
renderPfw();
setInterval(renderPfw,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPfw()});
})();
