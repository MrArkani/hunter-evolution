const $=s=>document.querySelector(s);
const popup=$('dialog');
for(const [file,title] of [['34-1','Le pont de bois'],['riviere','La rivière'],['canal','Le canal aux lanternes'],['31-1','La forêt'],['32-1','Les plaines enneigées'],['33-1','Les terres de feu']]){
 const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="art/'+file+'.jpg" alt=""><span>'+title+'</span>';
 b.onclick=()=>{popup.querySelector('img').src=b.firstChild.src;popup.querySelector('img').alt=title;popup.querySelector('p').textContent=title+' · Capture en jeu';popup.showModal()};$('#gallery').append(b)
}
popup.onclick=e=>{if(e.target===popup||e.target.closest('button'))popup.close()};
for(let i=0;i<60;i++){
 const dot=document.createElement('b'),size=1+Math.random()*2.5;
 Object.assign(dot.style,{width:size+'px',height:size+'px',left:Math.random()*100+'%',animationDuration:(6+Math.random()*11)+'s',animationDelay:-Math.random()*19+'s'});$('#ash').append(dot)
}
function scene(){
 const cold=$('#accueil').classList.toggle('cold');
 $('#realm').textContent=cold?'Les plaines enneigées':'Le pont de bois';$('#number').textContent='Vue　0'+(cold?2:1)+' / 02'
}
$('#forward').onclick=$('#back').onclick=scene;
$('#motion').onclick=()=>{
 const stop=document.documentElement.classList.toggle('paused');
 $('#motion path').setAttribute('d',stop?'M6 4l13 8-13 8Z':'M9 5v14M15 5v14');$('#motion').setAttribute('aria-pressed',stop);$('#motion').setAttribute('aria-label',stop?'Reprendre les animations':'Suspendre les animations')
};
function menu(open){$('#links').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>menu(false));
function platform(){
 const keys=['windows','android','iphone'],id=location.hash.slice(1);
 const current=keys.includes(id)?id:(/android/i.test(navigator.userAgent)?'android':/iphone|ipad/i.test(navigator.userAgent)?'iphone':'windows');
 keys.forEach(k=>{$('#'+k).hidden=k!==current;const a=$('.platforms a[href="#'+k+'"]');a.classList.toggle('on',k===current);a.setAttribute('aria-current',k===current?'true':'false')})
}
platform();window.addEventListener('hashchange',platform);
document.querySelectorAll('.platforms a').forEach(a=>a.onclick=e=>{e.preventDefault();if(location.protocol==='file:'){location.hash=a.hash}else{history.replaceState(null,'',a.hash)}platform()});
