// price and time for one set, and the header's solid ground after the scene
(()=>{
  const q=s=>document.querySelector(s),D=document.documentElement;
  const ADD={shape:{square:[0,0],oval:[0,0],almond:[10,5],coffin:[20,12]},finish:{gloss:[0,0],matte:[5,4],chrome:[15,10]}};
  const quote=(s,f)=>[60+ADD.shape[s][0]+ADD.finish[f][0],48+ADD.shape[s][1]+ADD.finish[f][1]];
  console.assert(quote('coffin','chrome').join()=='95,70'&&quote('oval','gloss').join()=='60,48','price sum is wrong');
  const time=m=>{const h=m/60|0,r=m%60;return`${h} hour${h>1?'s':''}${r?` ${r} minutes`:''}`},val=n=>q(`input[name=${n}]:checked`);
  const show=()=>{const s=val('shape').value,f=val('finish').value,c=val('shade'),[m,p]=quote(s,f);q('#sum').textContent=`$${p}, ${time(m)}`;q('#what').textContent=`Gel manicure, ${s}, ${f}, in ${c.dataset.n} ${c.value}.`;q('#say').textContent=`${c.dataset.n} ${c.value}`;D.style.setProperty('--shade',c.dataset.c)};
  addEventListener('change',e=>{if(e.target.type=='radio')show()});show();
  const sec=q('.show'),done=()=>D.classList.toggle('done',sec.getBoundingClientRect().bottom<innerHeight*.9);addEventListener('scroll',done,{passive:true});done();
  // the shade radios are out of sight while the wheel is live, so the name shows their focus
  const kb=e=>D.classList.toggle('kb',e.type=='focusin'&&e.target.name=='shade'&&e.target.matches(':focus-visible'));addEventListener('focusin',kb);addEventListener('focusout',kb);
})();
