/* The sounds of the site. One file (sounds.mp3), our own CC0 recordings. Nothing plays before the visitor's first touch; the speaker button switches everything off and is remembered on this device only. */
(function(){
var D=document,AT={"cloth": [0.1, 1.4], "glass": [1.65, 1.3], "sponge": [3.1, 2.4], "sheet": [5.65, 1.2], "tune": [7.0, 16.552], "spray": [23.702, 0.33], "shine": [24.182, 1.5], "click": [25.832, 0.062], "drop": [26.043, 0.382], "splash": [26.576, 1.0], "swish": [27.726, 0.25], "mess": [28.126, 0.687], "fabric": [28.963, 0.8], "cup": [29.913, 0.3], "thud": [30.363, 0.314], "set": [30.827, 0.5], "open": [31.477, 0.935], "creak": [32.562, 1.121], "wash": [33.834, 1.8], "tick": [35.784, 0.3], "wood": [36.234, 0.25], "stamp": [36.634, 0.55], "bell": [37.334, 1.2], "pluck": [38.684, 1.1], "meow1": [39.934, 0.617], "meow3": [40.701, 0.948]},FILE=(D.currentScript&&D.currentScript.src||'/assets/sound.js').replace(/sound\.js.*$/,'sounds.mp3'),AC=window.AudioContext||window.webkitAudioContext;
var on=true,ctx,out,buf,data,q=[],lastAt={},loops={};try{on=localStorage.getItem('ohcd-sound')!='off'}catch(e){}
function load(){if(!data)data=fetch(FILE).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).catch(function(){data=null});return data}
function ready(){return on&&ctx&&buf&&ctx.state=='running'}
function flush(){if(!ready())return;D.dispatchEvent(new Event('ohcd-sound'));var a=q;q=[];a.forEach(function(x){if(performance.now()-x[2]<900)play(x[0],x[1])})}
function wake(e){if(!on||!AC||(e&&e.type=='pointerdown'&&e.pointerType!='mouse'))return;
if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}ctx=new AC();var c=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.9;out.connect(c);c.connect(ctx.destination);ctx.onstatechange=flush;
load().then(function(b){if(b)return new Promise(function(y,n){ctx.decodeAudioData(b,y,n)}).then(function(d){buf=d;flush()})}).catch(function(){})}
if(ctx.state!='running'&&!D.hidden)ctx.resume().then(flush,function(){})}
/* o: v volume, r speed and pitch, d delay in seconds */
function play(n,o){o=o||{};if(!on||!AT[n])return;if(!ready()){q.push([n,o,performance.now()]);if(q.length>6)q.shift();return}
var t=ctx.currentTime+(o.d||0),r=o.r||1;if(!o.d){if(t-(lastAt[n]||-1)<.05)return;lastAt[n]=t}
var s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.playbackRate.value=r;g.gain.value=o.v==null?1:o.v;s.connect(g);g.connect(out);s.start(t,AT[n][0],AT[n][1]+.05)}
/* a sound that goes on: its volume follows v (0 = silent) */
function loop(n,v,r){var l=loops[n];if(!l){if(!v||!ready())return;l=loops[n]={s:ctx.createBufferSource(),g:ctx.createGain()};l.s.buffer=buf;l.s.loop=true;l.s.loopStart=AT[n][0];l.s.loopEnd=AT[n][0]+AT[n][1];l.g.gain.value=0;l.s.connect(l.g);l.g.connect(out);l.s.start(0,AT[n][0])}
if(r)l.s.playbackRate.value=r;l.g.gain.cancelScheduledValues(ctx.currentTime);l.g.gain.setTargetAtTime(v,ctx.currentTime,v?.03:.07);
clearTimeout(l.t);if(!v)l.t=setTimeout(function(){try{l.s.stop()}catch(e){}if(loops[n]==l)delete loops[n]},600)}
var rubT;function rub(n,dist,r){if(!ready())return;loop(n,Math.min(1,.25+dist/60),r);clearTimeout(rubT);rubT=setTimeout(function(){['cloth','glass','sponge','sheet'].forEach(function(k){if(loops[k])loop(k,0)})},110)}
function quiet(){Object.keys(loops).forEach(function(k){loop(k,0)})}
window.SND={play:play,loop:loop,rub:rub,on:function(){return on}};
['pointerdown','pointerup','touchend','click','keydown'].forEach(function(k){addEventListener(k,wake,{capture:true,passive:true})});
D.addEventListener('visibilitychange',function(){if(!ctx)return;if(D.hidden)ctx.suspend();else if(on)ctx.resume()});
var c=navigator.connection;if(on&&AC&&!(c&&c.saveData))addEventListener('load',function(){setTimeout(load,1200)});
/* the button */
var L=D.querySelector('.top .lang');if(L&&AC){var b=D.createElement('button');b.type='button';b.className='snd';b.setAttribute('aria-label','Sound · الصوت');
b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 10.500h5l6.500-5.500v18L9 17.500H4z" fill="currentColor"/><path class="w" d="M19 10q3 4 0 8M22 7q5.500 7 0 14"/><path class="x" d="M19.500 10.500l6 7M25.500 10.500l-6 7"/></svg>';
var show=function(){b.setAttribute('aria-pressed',on)};show();b.addEventListener('click',function(){on=!on;try{localStorage.setItem('ohcd-sound',on?'on':'off')}catch(e){}show();if(on){wake();play('bell');D.dispatchEvent(new Event('ohcd-sound'))}else{q=[];if(ctx)quiet()}});L.parentNode.insertBefore(b,L)}
})();
