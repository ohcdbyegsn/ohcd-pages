/* The sounds of the site. Three small files (sounds-1.mp3 for the first screen, 2 for the scenes and rooms, 3 for the record player), our own CC0 recordings. They load and are unpacked as soon as the page is read, so the first touch already has its sound. Nothing plays before the visitor's first touch; the speaker button switches everything off and is remembered on this device only. */
(function(){
var D=document,AT={"wood": [0, 0.1, 0.25], "creak": [0, 0.5, 1.121], "bell": [0, 1.771, 1.2], "meow1": [0, 3.121, 0.617], "meow3": [0, 3.889, 0.948], "thud": [0, 4.986, 0.314], "click": [0, 5.451, 0.062], "shine": [0, 5.662, 1.5], "drop": [0, 7.312, 0.382], "pluck": [0, 7.845, 1.1], "set": [0, 9.095, 0.5], "cloth": [1, 0.1, 1.4], "glass": [1, 1.65, 1.3], "sponge": [1, 3.1, 2.4], "sheet": [1, 5.65, 1.2], "spray": [1, 7.0, 0.33], "splash": [1, 7.48, 1.0], "mess": [1, 8.63, 0.687], "fabric": [1, 9.467, 0.8], "cup": [1, 10.417, 0.3], "open": [1, 10.867, 0.935], "wash": [1, 11.952, 1.8], "tick": [1, 13.902, 0.3], "duck1": [1, 14.352, 0.424], "duck3": [1, 14.926, 0.444], "cuckoo": [1, 15.52, 1.64], "tune": [2, 0.1, 16.552]},BASE=(D.currentScript&&D.currentScript.src||'/assets/sound.js').replace(/sound\.js.*$/,'sounds-'),AC=window.AudioContext||window.webkitAudioContext;
var on=true,ctx,out,bufs=[],data=[],q=[],lastAt={},loops={};try{on=localStorage.getItem('ohcd-sound')!='off'}catch(e){}
function load(i){if(!data[i])data[i]=fetch(BASE+(i+1)+'.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Promise(function(y,n){make();ctx.decodeAudioData(b,y,n)})}).then(function(d){bufs[i]=d;flush()}).catch(function(){data[i]=null});return data[i]}
function all(){load(0).then(function(){return load(1)}).then(function(){if(D.querySelector('.player'))load(2)})}
function live(){return on&&ctx&&ctx.state=='running'}
function ready(n){return live()&&bufs[AT[n][0]]}
function flush(){if(!live())return;D.dispatchEvent(new Event('ohcd-sound'));var now=performance.now(),a=q.filter(function(x){return now-x[2]<900});q=a.filter(function(x){return !ready(x[0])});a.forEach(function(x){if(ready(x[0]))play(x[0],x[1])})}
function make(){if(ctx)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}ctx=new AC();var c=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.9;out.connect(c);c.connect(ctx.destination);ctx.onstatechange=flush}
function wake(e){if(!on||!AC||(e&&e.type=='pointerdown'&&e.pointerType!='mouse'))return;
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
window.SND={play:play,loop:loop,rub:rub,on:function(){return on}};
['pointerdown','pointerup','touchend','click','keydown'].forEach(function(k){addEventListener(k,wake,{capture:true,passive:true})});
D.addEventListener('visibilitychange',function(){if(!ctx)return;if(D.hidden)ctx.suspend();else if(on)ctx.resume()});
var c=navigator.connection;if(on&&AC&&!(c&&c.saveData))all();
/* the button */
var L=D.querySelector('.top .lang');if(L&&AC){var b=D.createElement('button');b.type='button';b.className='snd';b.setAttribute('aria-label','Sound · الصوت');
b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 10.500h5l6.500-5.500v18L9 17.500H4z" fill="currentColor"/><path class="w" d="M19 10q3 4 0 8M22 7q5.500 7 0 14"/><path class="x" d="M19.500 10.500l6 7M25.500 10.500l-6 7"/></svg>';
var show=function(){b.setAttribute('aria-pressed',on)};show();b.addEventListener('click',function(){on=!on;try{localStorage.setItem('ohcd-sound',on?'on':'off')}catch(e){}show();if(on){wake();play('bell');D.dispatchEvent(new Event('ohcd-sound'))}else{q=[];if(ctx)quiet()}});L.parentNode.insertBefore(b,L)}
})();
