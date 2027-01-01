'use strict';
// Static partner prompt only. No session, account, network or approval logic.
(()=>{
 const button=document.getElementById('nd24-ki-copy-partner');
 const prompt=document.getElementById('nd24-ki-prompt-partner');
 const status=document.getElementById('nd24-ki-status-partner');
 if(!button||!prompt||!status)return;
 button.addEventListener('click',async()=>{
  try{
   if(!navigator.clipboard||typeof navigator.clipboard.writeText!=='function')throw Error('unavailable');
   await navigator.clipboard.writeText(prompt.value);
   status.textContent='Prompt kopiert.';
  }catch{
   prompt.focus();prompt.select();
   status.textContent='Text markiert. Cmd+C (Mac) oder Ctrl+C zum Kopieren.';
  }
 });
})();
