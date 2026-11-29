
(function(){
var html=document.documentElement, body=document.body;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var P=body.dataset;
var PAGE=(P.name||'HOME').toUpperCase(), LINE=(P.lineName||'').toUpperCase();
var NEXT=(P.next||'').toUpperCase();
var COL={orange:'#ED8B00',red:'#DA291C',blue:'#003DA5',green:'#00843D',ink:'#14171a'};
var HZ={orange:587.33,red:523.25,blue:659.25,green:783.99,ink:440};

/* ---------- sound ---------- */
var AC=null, on=true;
try{on=localStorage.getItem('gh-sound')!=='off'}catch(e){}
function ctx(){
  if(!on)return null;
  try{
    if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}
    if(AC.state==='suspended')AC.resume();
    return AC;
  }catch(e){return null}
}
function beep(f,t,d,v,type){
  var c=ctx();if(!c)return;
  var o=c.createOscillator(),g=c.createGain(),t0=c.currentTime+t;
  o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(v,t0+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+0.03);
}
var snd={
  hover:function(k){beep(HZ[k]||440,0,.11,.035)},
  close:function(){beep(1046,0,.07,.04,'triangle');beep(1046,.13,.07,.04,'triangle');beep(1046,.26,.07,.04,'triangle');beep(698,.42,.3,.05)},
  open:function(){beep(659,0,.22,.045);beep(880,.18,.34,.045)},
  tick:function(){beep(1500,0,.02,.012,'square')}
};
var sb=document.querySelector('.snd');
function paintSnd(){if(!sb)return;sb.setAttribute('aria-pressed',on?'true':'false');sb.setAttribute('aria-label',on?'Sound on. Turn sound off':'Sound off. Turn sound on')}
if(sb){paintSnd();sb.addEventListener('click',function(){
  on=!on;try{localStorage.setItem('gh-sound',on?'on':'off')}catch(e){}
  paintSnd();if(on)snd.hover('ink');
})}

/* ---------- LCD ---------- */
var lcd=document.querySelector('.top .lcd'),lt=lcd&&lcd.querySelector('.lt'),timer=null,typer=null,idx=0,hold=false;
function type(el,txt,cb){
  if(!el)return;clearInterval(typer);
  if(reduce){el.textContent=txt;return}
  var i=0;el.textContent='';
  typer=setInterval(function(){i++;el.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(typer);cb&&cb()}},32);
}
var msgs=[PAGE+(LINE?'  '+LINE:''),NEXT?'NEXT STOP  '+NEXT:'ALL LINES  MENU'];
function cycle(){
  if(hold||!lt)return;
  type(lt,msgs[idx%msgs.length]);idx++;
}
if(lt){cycle();timer=setInterval(cycle,4200)}
function hover(el){
  var c=COL[el.dataset.k]||COL.ink;
  html.style.setProperty('--hover',c);
  if(lt){hold=true;type(lt,'NEXT STOP  '+(el.dataset.n||'').toUpperCase())}
  snd.hover(el.dataset.k);
}
function unhover(){
  html.style.removeProperty('--hover');hold=false;
}
document.addEventListener('mouseover',function(e){var el=e.target.closest&&e.target.closest('[data-k]');if(el&&!el.contains(e.relatedTarget))hover(el)});
document.addEventListener('mouseout',function(e){var el=e.target.closest&&e.target.closest('[data-k]');if(el&&!el.contains(e.relatedTarget))unhover()});
document.addEventListener('focusin',function(e){var el=e.target.closest&&e.target.closest('[data-k]');if(el)hover(el)});
document.addEventListener('focusout',function(e){var el=e.target.closest&&e.target.closest('[data-k]');if(el)unhover()});

/* ---------- doors ---------- */
var dl=document.querySelector('#dlcd .t');
function dtext(t){if(dl)dl.textContent=t}
var arrive=PAGE==='HOME'?'NOW ARRIVING  HOME':'NOW ARRIVING  '+PAGE;
dtext(arrive);
if(!reduce)setTimeout(function(){snd.open()},350);
function closeDoors(color,label,cb){
  if(reduce){cb();return}
  html.style.setProperty('--door-line',color||COL.ink);
  dtext(label);
  html.classList.remove('d-open');html.classList.add('d-close');
  snd.close();
  setTimeout(cb,760);
}
function openDoors(){
  html.classList.remove('d-close');html.classList.add('d-open');
  snd.open();
}
window.addEventListener('pageshow',function(e){
  if(e.persisted){html.classList.remove('d-close');html.classList.remove('d-open');if(menu)menu.hidden=true;html.style.overflow='';mb&&mb.setAttribute('aria-expanded','false')}
});

/* ---------- navigation through the doors ---------- */
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
  if(a.origin!==location.origin)return;
  var same=a.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'');
  if(same)return;
  if(reduce)return;
  e.preventDefault();
  closeDoors(COL[a.dataset.k]||COL.ink,'DOORS CLOSING',function(){location.href=a.href});
});

/* ---------- menu ---------- */
var menu=document.getElementById('menu'),mb=document.getElementById('mbtn'),mc=document.getElementById('mclose');
function focusables(){return[].slice.call(menu.querySelectorAll('a[href],button'))}
function openMenu(){
  closeDoors(COL.ink,'ALL LINES',function(){
    menu.hidden=false;html.style.overflow='hidden';mb.setAttribute('aria-expanded','true');
    var f=focusables();f[1]&&f[1].focus();
    if(!reduce)setTimeout(openDoors,60);
  });
}
function closeMenu(){
  closeDoors(COL.ink,'DOORS CLOSING',function(){
    menu.hidden=true;html.style.overflow='';mb.setAttribute('aria-expanded','false');mb.focus();
    if(!reduce)setTimeout(openDoors,60);
  });
}
if(menu&&mb){
  mb.addEventListener('click',openMenu);
  mc.addEventListener('click',closeMenu);
  document.addEventListener('keydown',function(e){
    if(menu.hidden)return;
    if(e.key==='Escape'){e.preventDefault();closeMenu()}
    if(e.key==='Tab'){
      var f=focusables(),first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
}

/* ---------- route rail + stations ---------- */
var main=document.querySelector('main.route'),fill=document.querySelector('.rail-fill');
var stops=[].slice.call(document.querySelectorAll('.stop,.job'));
var tick=false;
function upd(){
  tick=false;
  var vh=window.innerHeight,line=vh*.55;
  if(main&&fill){
    var r=main.getBoundingClientRect();
    var p=Math.max(0,Math.min(1,(line-r.top)/r.height));
    fill.style.height=(p*100)+'%';
  }
  stops.forEach(function(s){
    var t=s.getBoundingClientRect().top;
    s.classList.toggle('passed',t<line);
  });
}
function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);upd();

/* map draw-in */
var map=document.querySelector('.map');
if(map&&!reduce){[].forEach.call(map.querySelectorAll('path.route'),function(p){p.setAttribute('pathLength','1')});map.classList.add('go')}

/* section strip highlight (practice) */
var links=[].slice.call(document.querySelectorAll('.strip a')),m={};
links.forEach(function(a){m[a.getAttribute('href').slice(1)]=a});
if(links.length&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.isIntersecting&&m[en.target.id]){links.forEach(function(a){a.classList.remove('on')});m[en.target.id].classList.add('on');
      var st=m[en.target.id].parentNode;st.scrollLeft=m[en.target.id].offsetLeft-60}
  })},{rootMargin:'-20% 0px -70% 0px'});
  document.querySelectorAll('section[id]').forEach(function(s){io.observe(s)});
}
})();

