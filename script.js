(function(){
 var root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var nav=document.getElementById('nav'),prog=document.getElementById('prog');
 var cur=document.getElementById('cur'),spot=document.getElementById('spot');
 var hero=document.getElementById('top'),orbit=document.getElementById('orbit'),copy=document.getElementById('copy');
 var art=null;

 /* split headline into words */
 var h1=document.getElementById('title');
 var words=h1.textContent.trim().split(/\s+/);
 h1.innerHTML=words.map(function(w,i){return '<span class="w"><span style="--i:'+i+'">'+w+'</span></span>'}).join(' ');

 /* starfield with constellation lines */
 var cv=document.getElementById('stars'),cx=cv.getContext('2d'),W=0,H=0,DPR=1,P=[],inView=true,mx=-999,my=-999;
 function size(){
  DPR=Math.min(window.devicePixelRatio||1,2);W=hero.clientWidth;H=hero.clientHeight;
  cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  var n=Math.round(Math.min(90,W*H/16000));P=[];
  for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:Math.random()*1.4+.3,a:Math.random()*.6+.2});
 }
 function draw(){
  if(inView&&!reduce){
   cx.clearRect(0,0,W,H);
   for(var i=0;i<P.length;i++){
    var p=P[i];p.x+=p.vx;p.y+=p.vy;
    if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
    var dx=p.x-mx,dy=p.y-my,d=Math.sqrt(dx*dx+dy*dy);
    if(d<140&&d>0){p.x+=dx/d*.6;p.y+=dy/d*.6}
    cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fillStyle='rgba(255,255,255,'+p.a+')';cx.fill();
    for(var j=i+1;j<P.length;j++){
     var q=P[j],ex=p.x-q.x,ey=p.y-q.y,dist=ex*ex+ey*ey;
     if(dist<12000){cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);cx.strokeStyle='rgba(255,255,255,'+(0.13*(1-dist/12000))+')';cx.lineWidth=.6;cx.stroke()}
    }
   }
  }
  requestAnimationFrame(draw);
 }
 new IntersectionObserver(function(e){inView=e[0].isIntersecting}).observe(hero);
 addEventListener('resize',size);size();draw();

 /* cursor, spotlight and hero parallax */
 addEventListener('mousemove',function(e){
  var hr=hero.getBoundingClientRect();mx=e.clientX-hr.left;my=e.clientY-hr.top;
  var fx=e.clientX/innerWidth-.5,fy=e.clientY/innerHeight-.5;
  root.style.setProperty('--px',(fx*2).toFixed(3));root.style.setProperty('--py',(fy*2).toFixed(3));
  cur.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
  spot.style.setProperty('--mx',e.clientX+'px');spot.style.setProperty('--my',e.clientY+'px');
  if(hr.bottom>0){
   orbit.style.transform='translate3d('+(fx*-22)+'px,'+(fy*-16)+'px,0)';
   copy.style.transform='translate3d('+(fx*10)+'px,'+(fy*8)+'px,0)';
  }
 });
 [].forEach.call(document.querySelectorAll('a,button'),function(a){
  a.addEventListener('mouseenter',function(){cur.classList.add('big')});
  a.addEventListener('mouseleave',function(){cur.classList.remove('big')});
 });

 /* magnetic buttons */
 [].forEach.call(document.querySelectorAll('.mag'),function(el){
  el.addEventListener('mousemove',function(e){
   var r=el.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
   el.style.transform='translate('+(dx*.25)+'px,'+(dy*.25)+'px)';
  });
  el.addEventListener('mouseleave',function(){el.style.transform=''});
 });

 /* 3D tilt and glow on cards */
 [].forEach.call(document.querySelectorAll('.tilt'),function(el){
  el.addEventListener('mousemove',function(e){
   var r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   var rx=(y/r.height-.5)*-8,ry=(x/r.width-.5)*8;
   el.style.transform='perspective(900px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-4px)';
   el.style.setProperty('--mx',x+'px');el.style.setProperty('--my',y+'px');
  });
  el.addEventListener('mouseleave',function(){el.style.transform=''});
 });

 /* stagger the course chips and steps */
 [].forEach.call(document.querySelectorAll('.step'),function(el,i){el.style.transitionDelay=(i*.08)+'s'});

 /* counters */
 function count(el){
  var to=+el.getAttribute('data-to'),t0=null,dur=1600;
  if(reduce){el.textContent=to;return}
  el.textContent='0';
  function step(t){if(!t0)t0=t;var k=Math.min((t-t0)/dur,1),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
 }

 /* reveal on scroll */
 var io=new IntersectionObserver(function(es){
  es.forEach(function(en){
   if(en.isIntersecting){
    en.target.classList.add('on');
    [].forEach.call(en.target.querySelectorAll('[data-to]'),count);
    io.unobserve(en.target);
   }
  });
 },{threshold:.15});
 [].forEach.call(document.querySelectorAll('.rv'),function(el){io.observe(el)});

 /* steps lighting up with the scroll, and typewriter code */
 var stepsWrap=document.getElementById('steps'),steps=[].slice.call(document.querySelectorAll('.step')),fill=document.getElementById('trackfill');
 var typed=document.getElementById('typed'),started=false,code='for i in range(3):\n    print("Hello")\n\ndef score(points):\n    return points * 10';
 function startType(){
  if(started||reduce){typed.textContent=code;return}
  started=true;typed.classList.add('typing');
  var i=0;(function tick(){typed.textContent=code.slice(0,i);i++;if(i<=code.length)setTimeout(tick,32);else typed.classList.remove('typing')})();
 }
 function clamp(v){return Math.max(0,Math.min(1,v))}
 function onScroll(){
  var h=document.documentElement.scrollHeight-innerHeight;
  prog.style.width=(scrollY/h*100)+'%';
  nav.classList.toggle('sc',scrollY>40);
  var r=stepsWrap.getBoundingClientRect(),p=clamp((innerHeight*.78-r.top)/(r.height+innerHeight*.2));
  fill.style.width=(p*100)+'%';
  steps.forEach(function(s,i){s.classList.toggle('lit',p>(i/steps.length)+.02)});
  if(p>.45)startType();
 }
 addEventListener('scroll',onScroll,{passive:true});onScroll();
})();