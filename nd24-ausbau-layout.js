/* Presentation only. No Supabase calls, credentials, data writes or storage. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const customer=$('account'), partner=$('dashboardView'), root=customer||partner;
 if(!root)return;
 const opened=new Map(), seenByList=new Map();
 let frame=0, wasVisible=false;
 const visible=()=>customer?!root.hidden:!root.classList.contains('hidden');
 function count(id,n,attention=false){
  const node=$(id);if(!node)return;
  const text=String(n);
  if(node.textContent!==text)node.textContent=text;
  if(node.hidden!==(n===0))node.hidden=n===0;
  if(node.classList.contains('nd24-attention')!==(attention&&n>0))node.classList.toggle('nd24-attention',attention&&n>0);
 }
 function cards(id){
  const box=$(id);return box?Array.from(box.querySelectorAll('.job')):[];
 }
 function fold(card,list,defaultOpen){
  if(card.classList.contains('nd24-folded'))return;
  const title=card.querySelector('.job-head h3')||Array.from(card.children).find(n=>n.tagName==='H3');
  if(!title)return;
  const key=card.dataset.jobId||card.dataset.nd24Key;
  const scope=key?list+':'+key:null;
  const head=card.querySelector('.job-head');
  const status=head?.querySelector('.pill')||Array.from(card.children).find(n=>n.classList.contains('order-badge'));
  const problem=Array.from(card.children).find(n=>n.tagName==='P'&&/^Problem\s*:/i.test(n.textContent.trim()));
  const detail=document.createElement('details');detail.className='nd24-job-fold';
  detail.open=scope&&opened.has(scope)?opened.get(scope):defaultOpen;
  const summary=document.createElement('summary');
  if(status){
   const label=document.createElement('span');label.className=status.className+' nd24-summary-status';label.textContent=status.textContent;summary.append(label);
  }
  const heading=document.createElement('span');heading.className='nd24-summary-title';heading.textContent=title.textContent;summary.append(heading);
  if(problem){
   const text=problem.textContent.trim().replace(/^Problem\s*:\s*/i,'');
   const p=document.createElement('span');p.className='nd24-summary-problem';p.textContent=text.length>120?text.slice(0,117)+'…':text;summary.append(p);
  }
  const body=document.createElement('div');body.className='nd24-job-body';
  if(head)head.classList.add('nd24-summary-source');
  else{title.classList.add('nd24-summary-source');status?.classList.add('nd24-summary-source');}
  // Move, never clone, forms and controls: original listeners and values stay intact.
  body.append(...Array.from(card.childNodes));detail.append(summary,body);card.append(detail);card.classList.add('nd24-folded');
  if(scope)detail.addEventListener('toggle',()=>{if(card.isConnected&&visible())opened.set(scope,detail.open);});
 }
 const customerNames=['Active','History','Personal'];
 function customerTab(name,focus=false){
  for(const item of customerNames){
   const tab=$('nd24'+item+'Tab'),panel=$('nd24'+item+'Panel'),active=item===name;
   tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;panel.hidden=!active;
  }
  if(focus)$('nd24'+name+'Tab').focus();
 }
 function customerSetup(){
  for(const name of customerNames){
   const tab=$('nd24'+name+'Tab');
   tab.addEventListener('click',()=>customerTab(name));
   tab.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();const i=customerNames.indexOf(name);
    customerTab(e.key==='Home'?'Active':e.key==='End'?'Personal':customerNames[(i+(e.key==='ArrowRight'?1:-1)+3)%3],true);
   });
  }
  $('checkoutFinished').querySelector('a')?.addEventListener('click',e=>{e.preventDefault();customerTab('History',true);});
  // Preserve the original manual refresh in Persönliches, with the same handler.
  // Optional mobile gesture triggers that handler only; no new API/timer.
  let start=null,last=0;
  root.addEventListener('touchstart',e=>{
   start=null;if(!visible()||e.touches.length!==1||window.scrollY>1||e.target.closest('input,textarea,select,button,label,a,summary,[contenteditable],dialog'))return;
   const t=e.touches[0];if(t.clientX<24||t.clientX>innerWidth-24)return;start={x:t.clientX,y:t.clientY,dy:0};
  },{passive:true});
  root.addEventListener('touchmove',e=>{
   if(!start)return;if(e.touches.length!==1||window.scrollY>1){start=null;return;}
   const t=e.touches[0],dy=t.clientY-start.y;if(dy<0||Math.abs(t.clientX-start.x)>Math.max(10,dy*.7)){start=null;return;}
   start.dy=dy;if(dy>12&&e.cancelable)e.preventDefault();
  },{passive:false});
  root.addEventListener('touchcancel',()=>{start=null;});
  root.addEventListener('touchend',e=>{
   const go=start?.dy>=80&&e.touches.length===0&&visible()&&Date.now()-last>4000;
   start=null;if(go&&!$('refresh').disabled){last=Date.now();$('refresh').click();}
  });
 }
 function group(id,list,n){
  const node=$(id);if(!node)return;
  const keys=new Set(list.map(c=>c.dataset.nd24Key||c.dataset.jobId).filter(Boolean));
  const previous=seenByList.get(id);
  if(n>0&&(!previous||previous.n<n||[...keys].some(k=>!previous.keys.has(k))))node.open=true;
  seenByList.set(id,{n,keys});
 }
 function update(){
  frame=0;
  if(!visible()){
   if(wasVisible){opened.clear();seenByList.clear();if(customer)customerTab('Active');}
   wasVisible=false;return;
  }
  wasVisible=true;
  if(customer){
   const a=cards('jobs'),h=cards('pastJobs');
   a.forEach(c=>fold(c,'jobs',true));h.forEach(c=>fold(c,'pastJobs',false));
   count('nd24ActiveCount',a.length+Number(!$('checkoutPanel').hidden));
   count('nd24HistoryCount',h.length);
   const guest=$('nd24GuestRequest'),useProfile=!$('accountRequest').hidden;
   if(guest.hidden!==useProfile)guest.hidden=useProfile;
  }else{
   const fresh=cards('offerJobs'),sent=cards('offerSent'),legacy=cards('jobs'),running=cards('history'),closed=cards('nd24ClosedOffers');
   const pending=sent; // only nonterminal offers are in this list
   const complaints=cards('complaintOrders');
   const complaintPanel=$('nd24ComplaintPanel');
   const reportCount=complaintPanel&&!complaintPanel.hidden?complaintPanel.querySelectorAll('.nd24-c-card').length:0;
   const complaintCount=Math.max(complaints.length,reportCount);
   for(const [list,arr,defaultOpen] of [['offerJobs',fresh,true],['offerSent',sent,false],['jobs',legacy,true],['history',running,true],['complaintOrders',complaints,false],['completedHistory',cards('completedHistory'),false],['nd24ClosedOffers',closed,false]]){
    arr.forEach(c=>fold(c,list,defaultOpen));
   }
   count('nd24NewCount',fresh.length,true);count('nd24SentCount',sent.length,pending.length>0);count('nd24ClosedCount',closed.length);
   count('nd24LegacyCount',legacy.length,true);count('nd24RunningCount',running.length,true);
   count('nd24RequestsCount',fresh.length+legacy.length+pending.length,true);count('nd24OrdersCount',running.length+complaintCount,true);count('nd24ComplaintCount',complaintCount,true);
   if(complaintCount>0&&!seenByList.get('nd24ComplaintGroupCount'))$('nd24ComplaintGroup').open=true;seenByList.set('nd24ComplaintGroupCount',complaintCount);
   group('nd24NewGroup',fresh,fresh.length);group('nd24SentGroup',sent,sent.length);group('nd24LegacyGroup',legacy,legacy.length);group('nd24OrdersGroup',running,running.length);
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 if(customer)customerSetup();
 new MutationObserver(schedule).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','data-nd24-key','data-job-id']});
 schedule();
 // Only transient success notices. Errors, warnings and account/security
 // messages outside these two nodes are never hidden by the layout.
 const notice=customer?$('accountMsg'):$('notice');
 let timer=0;
 function transient(){
  clearTimeout(timer);
  if(!notice||notice.hidden||!visible()||!notice.classList.contains(customer?'ok':'success'))return;
  const message=notice.textContent;
  timer=setTimeout(()=>{if(visible()&&!notice.hidden&&notice.textContent===message&&notice.classList.contains(customer?'ok':'success'))notice.hidden=true;},8000);
 }
 if(notice){
  new MutationObserver(transient).observe(notice,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
  transient();
 }
})();
