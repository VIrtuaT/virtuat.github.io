'use strict';
{
  const nav = document.getElementById('main-nav');
  const menu = document.querySelector('.menu');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open?'Close menu':'Open menu');
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>{
    const opening=menu.getAttribute('aria-expanded')!=='true';
    setMenu(opening);
    if(opening && menu.matches(':focus-visible'))nav.querySelector('a').focus();
  });
  document.addEventListener('click',e=>{ if(!menu.contains(e.target))setMenu(false) });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus()}
  });
  document.addEventListener('focusin',e=>{ if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false) });
  matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));
  const theme = document.querySelector('.theme');
  const root = document.documentElement;
  function labelTheme(){
    const next=root.hasAttribute('data-light')?'dark':'light';
    theme.title='Switch to '+next+' theme';
    theme.setAttribute('aria-label',theme.title);
  }
  if(theme) {
    labelTheme();
    theme.addEventListener('click',()=>{
      const light = root.toggleAttribute('data-light');
      try{ localStorage.setItem('theme',light?'light':'dark') }catch{}
      labelTheme()
    })
  }
}
const copyEmail = document.getElementById('copy-email');
if (copyEmail) {
  const address = document.getElementById('email-address');
  const status = document.getElementById('email-status');
  let reset;
  copyEmail.addEventListener('click', async () => {
    clearTimeout(reset);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(address.value);
    } catch {
      // Some embedded browsers only allow copying selected text.
      address.hidden = false;
      address.focus({preventScroll:true});
      address.select();
      let copied = false;
      try { copied = document.execCommand('copy') } catch {}
      if (!copied) {
        status.textContent = 'Copy manually';
        return;
      }
      copyEmail.focus({preventScroll:true});
    }
    address.hidden = true;
    status.textContent = 'Email copied';
    reset = setTimeout(() => { status.textContent = '' }, 2200);
  });
}
function drawGraph(){
  const slider = document.getElementById('increment');
  const step = document.getElementById('step');
  const slope = document.getElementById('slope');
  const graph = document.querySelector('.graph');
  const toggle = document.getElementById('limit');
  const x = t=>65+t*168;
  const y = t=>264-t*56;
  function update(){
    const h=Number(slider.value), m=2+h, x2=1+h;
    step.textContent=h.toFixed(2);
    slope.textContent=m.toFixed(2);
    document.getElementById('slope-label').textContent=h>0?'Secant slope':'Tangent slope';
    toggle.textContent=h>0?'Show tangent':'Show secant';
    graph.setAttribute('aria-label',h>0?`A secant through the parabola at x = 1 and x = ${x2.toFixed(2)}. Its slope is ${m.toFixed(2)}.`:'A tangent through (1, 1) with slope 2.');
    graph.innerHTML=`<defs><clipPath id="frame"><rect x="10" width="460" y="12" height="273"/></clipPath></defs>
    <g clip-path="url(#frame)" fill="none">
      <path d="M65 6V298M4 264H474" stroke="var(--muted)" stroke-width="1"/>
      <path d="M233 260V268M401 260V268M61 208H69M61 40H69" stroke="var(--muted)"/>
      <path d="M${x(-.4)} ${y(.16)} Q${x(.9)} ${y(-.88)} ${x(2.2)} ${y(4.84)}" stroke="var(--plain)" stroke-width="2.1"/>
      <path d="M${x(0)} ${y(1-m)} L${x(2.45)} ${y(1+1.45*m)}" stroke="var(--accent)" stroke-width="2.6"/>
      <path d="M233 264V208H65 M${x(x2)} 264V${y(x2*x2)}" stroke="var(--muted)" stroke-dasharray="4 5"/>
      <circle cx="233" cy="208" r="6.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>
      ${h>0?`<circle cx="${x(x2)}" cy="${y(x2*x2)}" r="6.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>`:''}
    </g>
    <g font-size="18" fill="var(--plain)" text-anchor="middle" font-family="DM, sans-serif">
      <text x="233" y="289">1</text><text x="401" y="289">2</text><text x="45" y="214">1</text><text x="45" y="46">4</text>
      <text x="225" y="42" font-size="23" font-family="Georgia, serif" font-style="italic">y = x²</text>
    </g>`;
  }
  let previous=.8;
  slider.addEventListener('input',update);
  toggle.addEventListener('click',()=>{
    if(+slider.value>0){previous=slider.value;slider.value=0}
    else slider.value=previous;
    update();
  });
  update();
}
if (document.getElementById('increment'))drawGraph();
function drawHarmonics(){
  const canvas=document.querySelector('.harmonics'),ctx=canvas.getContext('2d');
  const button=document.getElementById('motion');
  const pi=Math.PI;
  let playing=false,phase=.38,prev,frame;
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,unit=Math.min(w/1.35,h);
    const ratio=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.scale(ratio,ratio);ctx.translate(w/2,h/2);
    ctx.strokeStyle='#15210d';ctx.lineWidth=Math.max(.54,unit*.0023);
    const sizeX=unit*.53,sizeY=unit*.335;
    for(let i=0;i<36;i++){
      const u=i/35;
      ctx.save();
      ctx.rotate((u-.5)*.83-.18);
      ctx.beginPath();
      for(let j=0;j<=540;j++){
        const t=2*pi*j/540;
        const x=sizeX*Math.sin(2*t+phase+u*.71);
        const y=sizeY*Math.cos(3*t-.42*u);
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();ctx.restore()
    }
  }
  function animate(now){
    if(!playing)return;
    const delta=now-prev;
    if(delta>=32){phase+=Math.min(delta,80)*.0004;draw();prev=now}
    frame=requestAnimationFrame(animate)
  }
  button.addEventListener('click',()=>{
    playing=!playing;
    button.textContent=playing?'Pause':'Play';
    button.setAttribute('aria-pressed',String(playing));
    if(playing){prev=performance.now();frame=requestAnimationFrame(animate)}else cancelAnimationFrame(frame);
  });
  new ResizeObserver(draw).observe(canvas);draw();
}
if(document.querySelector('.harmonics'))drawHarmonics()

