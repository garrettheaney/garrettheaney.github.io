(function(){
var B=document.body,KEY=B.dataset.key||'',TITLE=B.dataset.title||'';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* text size */
var fs=parseFloat(ls('gh-rdr-fs'))||1;
function setFs(v){fs=Math.max(.85,Math.min(1.6,Math.round(v*100)/100));document.documentElement.style.setProperty('--rfs',fs);ls('gh-rdr-fs',String(fs))}
setFs(fs);
var m=document.getElementById('fsm'),p=document.getElementById('fsp');
if(m)m.onclick=function(){setFs(fs-.1)};if(p)p.onclick=function(){setFs(fs+.1)};
/* chapter drawer */
var dlg=document.getElementById('chdlg'),cb=document.getElementById('chbtn'),cx=document.getElementById('chx');
if(dlg&&cb&&dlg.showModal){cb.onclick=function(){dlg.showModal();var c=dlg.querySelector('[aria-current]');c&&c.scrollIntoView({block:'center'})};
cx.onclick=function(){dlg.close()};dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
/* footnote sheet */
var pop=document.createElement('div');pop.id='fnpop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Footnote');
pop.innerHTML='<div class="fh"><span id="fnt"></span><span><a id="fnj" href="#">In notes</a> <button type="button" id="fnx">Close</button></span></div><div id="fnb"></div>';
B.appendChild(pop);
function hide(){pop.hidden=true}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a.fr');
  if(a){var n=a.dataset.n,src=document.querySelector('#n'+n+' .nt');if(!src)return;e.preventDefault();
    document.getElementById('fnt').textContent='Note '+n;document.getElementById('fnb').innerHTML=src.innerHTML;
    document.getElementById('fnj').setAttribute('href','#n'+n);pop.hidden=false;return}
  if(e.target.id==='fnx'){hide();return}
  if(e.target.id==='fnj'){hide();return}
  if(!pop.hidden&&!e.target.closest('#fnpop'))hide();
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape')hide();
  if(e.target.matches&&e.target.matches('input,textarea,select'))return;
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  var l=null;if(e.key==='ArrowLeft')l=document.querySelector('.pager a[rel=prev]');if(e.key==='ArrowRight')l=document.querySelector('.pager a[rel=next]');
  if(l&&!(dlg&&dlg.open))l.click();
});
/* progress + position memory */
var text=document.getElementById('text'),pct=document.getElementById('pct');
if(text){
  var pk='gh-rdr-pos:'+KEY,t=null;
  function ratio(){var r=text.getBoundingClientRect(),vh=innerHeight;var tot=r.height-vh*.5;var done=-r.top+vh*.35;return Math.max(0,Math.min(1,done/Math.max(1,tot)))}
  function upd(){var r=ratio();pct.textContent=Math.round(r*100)+'%';clearTimeout(t);t=setTimeout(function(){ls(pk,String(r));ls('gh-rdr-last',JSON.stringify({href:location.pathname,title:TITLE,r:r}))},500)}
  addEventListener('scroll',upd,{passive:true});upd();
  var saved=parseFloat(ls(pk));
  if(!location.hash&&saved>.03&&saved<.97){
    var b=document.createElement('button');b.className='rpill';b.type='button';b.textContent='Resume where you left off ('+Math.round(saved*100)+'%)';
    b.onclick=function(){var r=text.getBoundingClientRect();scrollTo({top:scrollY+r.top+saved*(r.height-innerHeight*.5)-innerHeight*.35,behavior:'smooth'});b.remove()};
    B.appendChild(b);setTimeout(function(){b.remove()},9000);addEventListener('scroll',function f(){if(scrollY>40&&false)b.remove()},{passive:true});
  }
}
/* contents page: continue reading */
var lr=document.getElementById('lastread');
if(lr){try{var d=JSON.parse(ls('gh-rdr-last'));if(d&&d.href&&d.r>.01&&d.r<.97){var u=d.href.replace(/^.*\/shobogenzo\//,'');lr.innerHTML='<a href="'+u+'" data-k="green" data-n="'+d.title+'">Continue reading: '+d.title+' ('+Math.round(d.r*100)+'%)</a>';lr.hidden=false}}catch(e){}}
})();
