/* The sounds of the site. Four small files (sfx-1 taps and chimes, 2 the wiping, 3 the rooms, 4 the record player), our own CC0 recordings. The page asks for 1 and 2 in its first line, and all are unpacked before the first touch. A phone allows sound only after the first finger has lifted (its own rule), so a small dot on the speaker button says "tap me" until then; the speaker button switches everything off and is remembered on this device only. */
(function(){
var D=document,AT={"click": [0, 0.1, 0.062], "spray": [0, 0.312, 0.248], "wood": [0, 0.71, 0.245], "creak": [0, 1.105, 1.047], "bell": [0, 2.302, 1.196], "meow1": [0, 3.648, 0.582], "meow3": [0, 4.38, 0.931], "thud": [0, 5.461, 0.247], "shine": [0, 5.858, 1.499], "drop": [0, 7.507, 0.382], "pluck": [0, 8.039, 1.094], "set": [0, 9.283, 0.5], "cloth": [1, 0.1, 1.4], "glass": [1, 1.65, 1.3], "sponge": [1, 3.1, 2.4], "sheet": [1, 5.65, 1.2], "splash": [2, 0.1, 0.99], "mess": [2, 1.24, 0.687], "fabric": [2, 2.077, 0.741], "cup": [2, 2.969, 0.224], "open": [2, 3.342, 0.856], "wash": [2, 4.348, 1.75], "tick": [2, 6.248, 0.192], "duck1": [2, 6.59, 0.321], "duck3": [2, 7.062, 0.358], "cuckoo": [2, 7.57, 1.592], "tune": [3, 0.1, 16.552]},BASE=(D.currentScript&&D.currentScript.src||'/assets/sound.js').replace(/sound\.js.*$/,'sfx-'),AC=window.AudioContext||window.webkitAudioContext;
var on=true,ctx,out,bufs=[],data=[],q=[],lastAt={},loops={};try{on=localStorage.getItem('ohcd-sound')!='off'}catch(e){}
function got(i){var e=window.OHSFX,p=e&&e[i];if(p){e[i]=null;return p}return fetch(BASE+(i+1)+'.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()})}
function load(i){if(!data[i])data[i]=got(i).then(function(b){return new Promise(function(y,n){make();ctx.decodeAudioData(b,y,n)})}).then(function(d){bufs[i]=d;flush()}).catch(function(){data[i]=null});return data[i]}
function all(){load(0).then(function(){return load(1)}).then(function(){return load(2)}).then(function(){if(D.querySelector('.player'))load(3)})}
function live(){return on&&ctx&&ctx.state=='running'}
function ready(n){return live()&&bufs[AT[n][0]]}
/* keeps the phone's sound output awake for a while after each touch, so the next sound does not wait for it: noise 100 dB down, nobody hears it */
var warm,warmT;function keep(){if(!live())return;if(!warm){var b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),x=b.getChannelData(0);for(var i=0;i<x.length;i++)x[i]=(Math.random()-.5)*2e-5;warm=ctx.createBufferSource();warm.buffer=b;warm.loop=true;warm.connect(ctx.destination);warm.start()}clearTimeout(warmT);warmT=setTimeout(function(){try{warm.stop()}catch(e){}warm=null},25000)}
function flush(){dot();if(!live())return;keep();D.dispatchEvent(new Event('ohcd-sound'));var now=performance.now(),a=q.filter(function(x){return now-x[2]<400});q=a.filter(function(x){return !ready(x[0])});a.forEach(function(x){if(ready(x[0]))play(x[0],x[1])})}
function make(){if(ctx)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}ctx=new AC();var c=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.9;out.connect(c);c.connect(ctx.destination);ctx.onstatechange=flush}
var was=false,btn;function dot(){if(btn)btn.classList.toggle('wait',on&&!live()&&matchMedia('(pointer:coarse)').matches)}
function wake(e){if(e&&(e.type=='pointerdown'||e.type=='keydown')){was=!!live();keep()}if(!on||!AC||(e&&e.type=='pointerdown'&&e.pointerType!='mouse'))return;
make();all();
if(ctx.state!='running'&&!D.hidden)ctx.resume().then(flush,function(){})}
/* o: v volume, r speed and pitch, d delay in seconds */
function play(n,o){o=o||{};if(!on||!AT[n])return;if(!ready(n)){load(AT[n][0]);q.push([n,o,performance.now()]);if(q.length>6)q.shift();return}
var t=ctx.currentTime+(o.d||0),r=o.r||1;if(!o.d){if(t-(lastAt[n]||-1)<.05)return;lastAt[n]=t}
var s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=bufs[AT[n][0]];s.playbackRate.value=r;g.gain.value=o.v==null?1:o.v;s.connect(g);g.connect(out);s.start(t,AT[n][1],AT[n][2]+.05)}
/* a sound that goes on: its volume follows v (0 = silent) */
function loop(n,v,r){var l=loops[n];if(!l){if(!v)return;if(!ready(n)){load(AT[n][0]);return}l=loops[n]={s:ctx.createBufferSource(),g:ctx.createGain()};l.s.buffer=bufs[AT[n][0]];l.s.loop=true;l.s.loopStart=AT[n][1];l.s.loopEnd=AT[n][1]+AT[n][2];l.g.gain.value=0;l.s.connect(l.g);l.g.connect(out);l.s.start(0,AT[n][1])}
if(r)l.s.playbackRate.value=r;l.g.gain.cancelScheduledValues(ctx.currentTime);l.g.gain.setTargetAtTime(v,ctx.currentTime,v?.03:.07);
clearTimeout(l.t);if(!v)l.t=setTimeout(function(){try{l.s.stop()}catch(e){}if(loops[n]==l)delete loops[n]},600)}
var rubT;function rub(n,dist,r){if(!live())return;loop(n,Math.min(1,.25+dist/60),r);clearTimeout(rubT);rubT=setTimeout(function(){['cloth','glass','sponge','sheet'].forEach(function(k){if(loops[k])loop(k,0)})},110)}
function quiet(){Object.keys(loops).forEach(function(k){loop(k,0)})}
window.SND={info:function(){return {ctx:ctx,ready:bufs.map(function(b){return b?1:0})}},play:play,loop:loop,rub:rub,on:function(){return on}};
['pointerdown','pointerup','touchend','click','keydown'].forEach(function(k){addEventListener(k,wake,{capture:true,passive:true})});
D.addEventListener('visibilitychange',function(){if(!ctx)return;if(D.hidden)ctx.suspend();else if(on)ctx.resume()});
var c=navigator.connection;if(on&&AC&&!(c&&c.saveData))all();
/* phones: some browsers wait after the finger lifts to see whether a second tap follows, and only then report the click. The things that answer with a sound answer to the finger itself. Links, forms and dragging stay as they are. */
var FAST='.tap,.hcat,.bub,.snd,.again,.ask li button,.wall.soon li,.tilt,.wipe .hero1,.phero .bot img,[data-add],[data-fast]',f0=null;
addEventListener('touchstart',function(e){var t=e.touches[0];f0=e.touches.length==1?[t.clientX,t.clientY,performance.now()]:null},{capture:true,passive:true});
addEventListener('touchend',function(e){var a=f0,t=e.changedTouches[0],g=e.target;f0=null;if(!a||!t||e.touches.length||!e.cancelable||!g.closest||performance.now()-a[2]>600||Math.hypot(t.clientX-a[0],t.clientY-a[1])>10)return;
if(!g.closest(FAST)||g.closest('a,input,select,textarea,label'))return;e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:t.clientX,clientY:t.clientY}))},{capture:true,passive:false});
/* the button */
var L=D.querySelector('.top .lang');if(L&&AC){var b=D.createElement('button');b.type='button';b.className='snd';b.setAttribute('aria-label','Sound · الصوت');
b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 10.500h5l6.500-5.500v18L9 17.500H4z" fill="currentColor"/><path class="w" d="M19 10q3 4 0 8M22 7q5.500 7 0 14"/><path class="x" d="M19.500 10.500l6 7M25.500 10.500l-6 7"/></svg>';
var show=function(){b.setAttribute('aria-pressed',on);dot()};btn=b;show();b.addEventListener('click',function(){on=on&&!was?true:!on;/* the first tap on a phone starts the sound, it must not switch it off */try{localStorage.setItem('ohcd-sound',on?'on':'off')}catch(e){}show();if(on){wake();play('bell');D.dispatchEvent(new Event('ohcd-sound'))}else{q=[];if(ctx)quiet()}});L.parentNode.insertBefore(b,L)}
/* ohcdbyegsn.com/?sound opens a small measuring card, for us only while we test */
if(/[?&]sound\b/.test(location.search)){var m=D.createElement('script');m.src=BASE.replace(/sfx-$/,'sound-test.js');D.head.appendChild(m)}
})();
