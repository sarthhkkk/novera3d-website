const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeNavigation(){
  navigation.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
  menuToggle.setAttribute('aria-label','Open navigation');
}
menuToggle.addEventListener('click',()=>{
  const open=menuToggle.getAttribute('aria-expanded')!=='true';
  navigation.classList.toggle('open',open);
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeNavigation));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){closeNavigation();menuToggle.focus();}});
document.querySelector('#year').textContent=new Date().getFullYear();

// Let the brand signature appear once, as the visitor reaches its story.
const formationArt=document.querySelector('.formation-art');
if(formationArt&&'IntersectionObserver' in window){
 const formationObserver=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){formationArt.classList.add('is-visible');formationObserver.disconnect();}
 },{threshold:.25});
 formationObserver.observe(formationArt);
}
