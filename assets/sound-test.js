/* A measuring card for the sound on phones, opened only by ?sound. It shows numbers on the screen, sends nothing and stores nothing. Remove it before the shop opens. */
(function(){
var D=document,c=D.createElement('div'),up=0,rows=[],n=0;c.dir='rtl';c.lang='ar';
c.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;background:#FFFAEF;color:#111;border:3px solid #111;padding:14px;font:15px/1.6 Ar,system-ui,sans-serif;max-height:70vh;overflow:auto';
c.innerHTML='<b>قياس الصوت · نسخة 14</b><p style="margin:4px 0 10px">دوس على كل زرار 3 مرات، وابعت صورة للشاشة.</p><div style="display:flex;gap:10px"><button type="button" data-k="عادي" style="flex:1;padding:16px;background:#97BBD3;border:2px solid #111;touch-action:auto">1 · عادي</button><button type="button" data-fast data-k="سريع" style="flex:1;padding:16px;background:#DFC22E;border:2px solid #111">2 · سريع</button></div><div class="o" dir="ltr" style="margin-top:10px;font:13px/1.55 ui-monospace,Menlo,monospace;white-space:pre-wrap;text-align:left"></div>';
D.body.appendChild(c);var o=c.querySelector('.o');
var br=/CriOS\/(\d+)/.test(navigator.userAgent)?'Chrome iPhone '+RegExp.$1:/Android/.test(navigator.userAgent)?'Android '+((navigator.userAgent.match(/Chrome\/(\d+)/)||[])[1]||''):/iPhone/.test(navigator.userAgent)?'Safari iPhone '+((navigator.userAgent.match(/Version\/([\d.]+)/)||[])[1]||''):'computer';
function draw(){var i=SND.info(),x=i.ctx,f=performance.getEntriesByType('resource').filter(function(e){return /sfx-\d/.test(e.name)}).map(function(e){return Math.round(e.responseEnd)}).join(' ');
o.textContent=br+' · on '+(SND.on()?1:0)+' · '+(x?x.state+' '+x.sampleRate:'no audio')+'\nfiles ready '+i.ready.join('')+' at ms '+f+'\nlatency base '+(x&&x.baseLatency!=null?Math.round(x.baseLatency*1000):'?')+' out '+(x&&x.outputLatency!=null?Math.round(x.outputLatency*1000):'?')+' ms\n'+rows.join('\n')}
addEventListener('pointerup',function(){up=performance.now()},true);/* comes just before the finger's own event, on every phone */
var S=AudioBufferSourceNode.prototype.start,at=0;AudioBufferSourceNode.prototype.start=function(){if(!this.loop&&!at)at=performance.now();return S.apply(this,arguments)};
c.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;e.stopPropagation();var t=performance.now(),u=up;at=0;SND.play('drop');setTimeout(function(){rows.unshift((b.dataset.fast!=null?'2 fast  ':'1 normal')+'  finger>click '+Math.round(t-u)+'  click>sound '+(at?Math.round(at-t):'none')+' ms');rows=rows.slice(0,8);draw()},700)});
draw();setInterval(draw,1500);
})();
