(function () {
  'use strict';
  const model=window.KVLeverModel, root=document.getElementById('leverExperience');
  if(!model||!root)return;
  const el=id=>document.getElementById(id);
  const task=el('leverTaskPanel'), diagram=el('leverDiagram');
  const choices=[5,10,15,20,25,30];
  const start=()=>({step:'guess',guess:null,left:20,right:10,forceL:40,forceR:60,
    transferLeft:15,transferRight:15,transferForceL:60,transferForceR:40,
    transferPosition:null,reason:null,answer:null,attempts:0,first:null});
  let guided=start();
  let free=model.defaultState();
  let isFree=false, dragging=null;
  const prizes=new Set();
  const quizAnswered=new WeakSet();
  let quizCorrectFirst=0;
  const posX=(side,value)=>360+(side==='left'?-1:1)*280*value/30;
  const fmt=value=>(value/10).toFixed(1);
  const setHidden=(node,hidden)=>node.toggleAttribute('hidden',hidden);
  const announce=text=>{el('leverLive').textContent=text;};
  function svgSlots(){
    el('leverTicks').innerHTML=[...'left right'.split(' ')].map(side=>
      choices.map(value=>{
        const x=posX(side,value), show=Math.floor(value/5)/2;
        return '<g class="lv-tick" data-side="'+side+'" data-value="'+value+'" transform="translate('+x+' 209)" tabindex="-1" aria-hidden="true">'+
          '<circle cx="0" cy="0" r="20" fill="transparent"></circle><text y="5">'+show.toFixed(1)+'</text></g>';
      }).join('')).join('');
  }
  function current(){
    return isFree?free:{left:guided.left,right:guided.right,forceL:guided.forceL,forceR:guided.forceR};
  }
  function angle(m){return m.direction==='even'?0:m.direction==='left'?-6:6;}
  function draw(){
    const s=current(), m=model.measure(s), a=angle(m);
    const pivotX=360, pivotY=209;
    const bar=el('leverBar');
    bar.setAttribute('transform','rotate('+a+' '+pivotX+' '+pivotY+')');
    for(const [side,value,force] of [['left',s.left,s.forceL],['right',s.right,s.forceR]]){
      const node=el(side==='left'?'leverLeftWeight':'leverRightWeight');
      const x=posX(side,value), y=209+(x-360)*Math.sin(a*Math.PI/180);
      node.setAttribute('transform','translate('+x+' '+y+') rotate('+(-a)+')');
      const label=el(side==='left'?'leverLeftForceLabel':'leverRightForceLabel');
      label.textContent=force+' N';
      const active=isFree||(!isFree&&guided.step==='balance'&&side==='left');
      node.style.cursor=active?'grab':'default';
      node.style.touchAction='';
      node.setAttribute('aria-hidden','true');
    }
    const left=el('leverLeftReading'),right=el('leverRightReading'),status=el('leverFreeStatus');
    left.textContent='左 '+s.forceL+' N · '+fmt(s.left)+' m';
    right.textContent='右 '+s.forceR+' N · '+fmt(s.right)+' m';
    status.textContent=isFree?({left:'左端下沉',right:'右端下沉',even:'平衡'})[m.direction]:
      guided.step==='guess'?'尚未松手':guided.step==='balance'?(m.direction==='even'?'平衡啦':m.direction==='left'?'左端下沉':'右端下沉'):
      guided.step==='transfer'&&!guided.answer?'尚未松手':m.direction==='even'?'平衡啦':m.direction==='left'?'左端下沉':'右端下沉';
    status.dataset.side=guided.step==='guess'&&!isFree?'':m.direction;
    if(!isFree&&guided.step==='balance'){
      const feedback=el('leverFeedback');
      if(feedback)feedback.textContent=m.direction==='even'?'平衡啦。':m.direction==='left'?'左端下沉。':'右端下沉。';
    }
    diagram.setAttribute('aria-label','左侧 '+s.forceL+' 牛，距支点 '+fmt(s.left)+' 米。右侧 '+s.forceR+' 牛，距支点 '+fmt(s.right)+' 米。'+status.textContent+'。');
    if(!isFree){
      const visible=guided.step!=='guess';
      el('leverReason').open=false;
      setHidden(el('leverReason'),!visible);
      if(visible){
        const max=Math.max(m.left,m.right);
        el('leverMomentBars').innerHTML=
          '<div><span>左　'+s.forceL+' N × '+fmt(s.left)+' m = '+m.leftNm+' N·m</span><i style="width:'+(m.left/max*100)+'%"></i></div>'+
          '<div><span>右　'+s.forceR+' N × '+fmt(s.right)+' m = '+m.rightNm+' N·m</span><i class="lv-red" style="width:'+(m.right/max*100)+'%"></i></div>';
      }
    }else{
      const max=Math.max(m.left,m.right);
      el('leverFreeMomentLeft').textContent=m.leftNm;
      el('leverFreeMomentRight').textContent=m.rightNm;
      el('leverMomentBars').innerHTML='';
    }
  }
  const miniature=rotation=>'<svg viewBox="0 0 76 48" aria-hidden="true"><path d="m38 25-9 15h18Z" fill="#f7b447" stroke="#aa6925" stroke-width="1.7"/><g transform="rotate('+rotation+' 38 25)"><path d="M9 25H67" stroke="#29475c" stroke-width="5" stroke-linecap="round"/><rect x="10" y="10" width="14" height="14" rx="4" fill="#50d0b5" stroke="#116b60" stroke-width="1.6"/><circle cx="59" cy="16.5" r="7.5" fill="#ff9564" stroke="#b84b30" stroke-width="1.6"/></g><circle cx="38" cy="25" r="3.5" fill="#ffdc82" stroke="#29475c" stroke-width="1.5"/></svg>';
  function slots(selected,kind){
    return '<div class="lv-positions" role="group" aria-label="距支点的刻度">'+choices.map(value=>
      '<button type="button" data-'+kind+'-position="'+value+'" aria-pressed="'+(selected===value)+'">'+fmt(value)+'</button>').join('')+'</div>';
  }
  function render(focus=true){
    el('leverModeGuided').setAttribute('aria-pressed',String(!isFree));
    el('leverModeFree').setAttribute('aria-pressed',String(isFree));
    el('leverSteps').hidden=isFree;
    el('leverContinuous').hidden=!isFree;
    el('leverContinuous').open=isFree;
    const names=['guess','balance','transfer','complete'];
    for(const [i,li] of [...el('leverSteps').children].entries()){
      li.toggleAttribute('aria-current',!isFree&&guided.step===names[i]);
      if(!li.hasAttribute('aria-current'))li.removeAttribute('aria-current');
      li.classList.toggle('lv-done',!isFree&&i<names.indexOf(guided.step));
    }
    if(isFree){
      task.innerHTML='<h2 tabindex="-1">收集三种平衡</h2><p>改改重量和距离。找到平衡，收集一颗星。</p>'+
        '<div id="leverFreePrizes" class="lv-prizes" role="status" aria-label="已收集的平衡组合"></div>'+
        '<p id="leverFreeFeedback" class="lv-feedback"></p><button id="leverFreeReset" type="button" class="lv-continue">重置自由实验</button>';
    }else if(guided.step==='guess'){
      task.innerHTML='<h2 tabindex="-1">松手后，哪边会下沉？</h2><p>选一幅图，看看会发生什么。</p>'+
        '<div class="lv-choices">'+[['left','左端下沉',16],['even','保持平衡',0],['right','右端下沉',-16]].map(x=>
          '<button class="lv-choice" type="button" data-guess="'+x[0]+'">'+miniature(x[2])+x[1]+'</button>').join('')+'</div>';
    }else if(guided.step==='balance'){
      task.innerHTML='<h2 tabindex="-1">把轻的一边调平</h2><p id="leverFirstGuess"></p><p id="leverFeedback" class="lv-feedback" role="status">还没调平。</p><div class="lv-answer-row"><span>把左边移到</span><span>每格 0.1 m</span></div>'+
        slots(guided.left,'lever')+
        '<button id="leverBalanceNext" class="lv-continue" type="button">换一个重量</button>';
      task.querySelector('#leverFirstGuess').textContent='你猜了'+({left:'左端下沉',right:'右端下沉',even:'保持平衡'})[guided.guess]+'。刚才左端先沉，轻的一边可以放远些。';
    }else if(guided.step==='transfer'){
      task.innerHTML='<h2 tabindex="-1">这次右边更轻</h2><p>右侧 4 N 在 1.5 m。左侧 6 N 放哪格能平衡？</p>'+
        slots(guided.transferPosition,'transfer')+'<div class="lv-reason" id="leverReasonOptions" role="group" aria-label="判断依据"><b>你怎么判断？</b>'+
        '<button type="button" data-reason="distance" aria-pressed="'+(guided.reason==='distance')+'">两边离支点一样远</button>'+
        '<button type="button" data-reason="moments" aria-pressed="'+(guided.reason==='moments')+'">两边的力 × 力臂相等</button>'+
        '<button type="button" data-reason="force" aria-pressed="'+(guided.reason==='force')+'">两边一样重</button></div>'+
        '<p id="leverTransferFeedback" class="lv-feedback" role="status" hidden></p><button class="lv-submit" id="leverTransferCheck" type="button">松手验证</button>';
    }else{
      task.innerHTML='<h2 id="leverComplete" tabindex="-1">挑战完成！</h2><p class="lv-feedback lv-good">让重的一边靠近支点，两边的力矩就可能相等。</p>'+
        '<div class="lv-completion"><p>首猜　'+({left:'左端下沉',right:'右端下沉',even:'保持平衡'})[guided.guess]+'</p><p>调平　40 N 在 '+fmt(guided.left)+' m</p>'+
        '<p>换题　'+guided.attempts+' 次尝试'+(guided.first?'，首答位置 '+fmt(guided.first.position)+' m，依据“'+({distance:'两边一样远',moments:'两边力矩相等',force:'两边一样重'})[guided.first.reason]+'”':'')+'</p></div>'+
        '<button class="lv-continue" type="button" data-again>再闯一次</button>';
    }
    if(isFree)renderFreePrizes();
    wireTask();
    updateFreeControls();
    updateFreeStatus();
    draw();
    if(focus){
      const heading=task.querySelector('h2');
      if(heading){heading.focus({preventScroll:true});if(heading.getBoundingClientRect().bottom>innerHeight&&innerWidth<821)heading.scrollIntoView({block:'center'});}
    }
    announce(isFree?'已进入自由探索。':task.querySelector('h2')?.textContent||'');
  }
  function updateFreeControls(){
    if(!isFree)return;
    const total=free.left+free.right;
    const pivot=el('leverFreePivot'),left=el('leverFreeArmLeft'),right=el('leverFreeArmRight');
    if(!pivot)return;
    const limits=model.pivotLimits(free);
    pivot.min=String(limits.min);pivot.max=String(limits.max);pivot.value=String(free.left);pivot.disabled=limits.min===limits.max;
    el('leverFreePivotValue').textContent=fmt(free.left)+' m / '+fmt(total)+' m';
    el('leverFreePivotHelp').textContent=limits.min===limits.max?'两侧重物间距过小，支点不能移动。先增大任一力臂。':'按 0.1 m 移动支点。两力臂之和固定，可达左臂 '+fmt(limits.min)+'–'+fmt(limits.max)+' m。';
    el('leverFreeForceLeft').value=String(free.forceL);
    el('leverFreeForceRight').value=String(free.forceR);
    left.value=fmt(free.left);right.value=fmt(free.right);
    draw();
  }
  function clearTransferFeedback(){
    guided.answer=null;
    const feedback=el('leverTransferFeedback'), check=el('leverTransferCheck');
    if(feedback)setHidden(feedback,true);
    if(check)check.disabled=!guided.transferPosition||!guided.reason;
  }
  function wireTask(){
    for(const button of task.querySelectorAll('[data-guess]'))button.addEventListener('click',()=>{
      guided.guess=button.dataset.guess; guided.step='balance';render();
    });
    for(const button of task.querySelectorAll('[data-lever-position]'))button.addEventListener('click',()=>{
      const value=Number(button.dataset.leverPosition);guided.left=value;render(false);task.querySelector('[data-lever-position="'+value+'"]')?.focus();
    });
    const next=el('leverBalanceNext');
    if(next){next.disabled=model.measure(current()).direction!=='even';next.addEventListener('click',()=>{guided.step='transfer';guided.left=15;guided.right=15;guided.forceL=60;guided.forceR=40;guided.transferPosition=null;guided.reason=null;guided.answer=null;render();});}
    for(const button of task.querySelectorAll('[data-transfer-position]'))button.addEventListener('click',()=>{
      const nextValue=Number(button.dataset.transferPosition);
      if(guided.transferPosition===nextValue)return;
      guided.transferPosition=nextValue;clearTransferFeedback();render(false);task.querySelector('[data-transfer-position="'+nextValue+'"]')?.focus();
    });
    for(const button of task.querySelectorAll('[data-reason]'))button.addEventListener('click',()=>{
      if(guided.reason===button.dataset.reason)return;
      guided.reason=button.dataset.reason;clearTransferFeedback();
      task.querySelectorAll('[data-reason]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      el('leverTransferCheck').disabled=!guided.transferPosition||!guided.reason;
    });
    const check=el('leverTransferCheck');
    if(check){check.disabled=!guided.transferPosition||!guided.reason;check.addEventListener('click',()=>{
      guided.attempts++;const right=guided.transferPosition===10&&guided.reason==='moments';
      if(!guided.first)guided.first={position:guided.transferPosition,reason:guided.reason,correct:right};
      guided.answer=right?'correct':guided.transferPosition!==10?'position':'reason';
      const feedback=el('leverTransferFeedback');setHidden(feedback,false);
      feedback.textContent=right?'平衡！6 × 1.0 和 4 × 1.5 一样大。':guided.answer==='position'?'位置再试试。重的一边应该靠近支点。':'位置对了。要让两边的力和距离共同起作用。';
      feedback.classList.toggle('lv-good',right);check.disabled=true;
      announce(feedback.textContent);
      if(right){guided.left=10;guided.right=15;guided.forceL=60;guided.forceR=40;guided.step='complete';render();}
      else{const focus=guided.answer==='position'?task.querySelector('[data-transfer-position="'+guided.transferPosition+'"]'):task.querySelector('[data-reason="'+guided.reason+'"]');focus?.focus();}
    });}
    const again=task.querySelector('[data-again]');
    if(again)again.addEventListener('click',()=>{guided=start();render();});
    const freeReset=el('leverFreeReset');
    if(freeReset)freeReset.addEventListener('click',()=>{free=model.defaultState();prizes.clear();renderFreePrizes();updateFreeControls();updateFreeStatus();});
  }
  function isBalancedInFree(){return model.measure(free).direction==='even';}
  function updateFreeStatus(message=''){
    const status=el('leverFreeFeedback');
    if(status)status.textContent=message||(isBalancedInFree()?'平衡啦！松手收集一颗星。':
      model.measure(free).direction==='left'?'左端下沉。试试让小猫靠近支点。':'右端下沉。试试让左边远一点。');
    const boardStatus=el('leverFreeStatus');
    if(boardStatus&&isFree)boardStatus.textContent=model.measure(free).direction==='even'?'平衡啦':model.measure(free).direction==='left'?'左端下沉':'右端下沉';
  }
  function renderFreePrizes(){
    const count=Math.min(3,prizes.size),box=el('leverFreePrizes');
    if(box)box.innerHTML=[1,2,3].map(i=>'<span class="lv-star" aria-hidden="true">'+(i<=count?'★':'☆')+'</span>').join('')+'<span class="lv-sr">已收集 '+count+' 种</span>';
  }
  function collectFree(){
    if(!isFree||!isBalancedInFree())return;
    const key=[free.left,free.right,free.forceL,free.forceR].join('/'),previous=prizes.size;
    prizes.add(key);const count=Math.min(3,prizes.size);
    renderFreePrizes();
    updateFreeStatus(prizes.size===previous?'这组已经收过，换个条件试试。':'第 '+count+' 颗星！再试一种摆法。');
  }
  function setupContinuous(){
    const rootDetails=el('leverContinuous'), freeMode=el('leverModeFree'),guidedMode=el('leverModeGuided');
    rootDetails.hidden=true;
    freeMode.addEventListener('click',()=>{if(isFree)return;isFree=true;render();});
    guidedMode.addEventListener('click',()=>{if(!isFree)return;isFree=false;render();});
    rootDetails.addEventListener('input',event=>{
      const target=event.target;
      if(target.id==='leverFreePivot'){model.setPivotArm(free,Number(target.value));}
      else if(target.id==='leverFreeForceLeft')free.forceL=Number(target.value);
      else if(target.id==='leverFreeForceRight')free.forceR=Number(target.value);
      else if(target.id==='leverFreeArmLeft'||target.id==='leverFreeArmRight'){
        const side=target.id.endsWith('Left')?'left':'right';
        const parsed=model.parseInput(target.value);
        target.setAttribute('aria-invalid',String(!parsed.valid));
        if(!parsed.valid){target.setCustomValidity(parsed.reason);updateFreeStatus(parsed.reason);announce(parsed.reason);return;}
        target.setCustomValidity('');model.setArm(free,side,parsed.value);
      }
      updateFreeControls();updateFreeStatus();
    });
    rootDetails.addEventListener('change',event=>{if(event.target.matches('input')&&!rootDetails.querySelector('[aria-invalid="true"]'))collectFree();});
    root.addEventListener('click',event=>{
      const tick=event.target.closest('.lv-tick');
      if(!tick||!isFree&&!(guided.step==='balance'&&tick.dataset.side==='left'))return;
      const value=Number(tick.dataset.value);
      if(isFree){model.setArm(free,tick.dataset.side,value);render(false);collectFree();}else{guided.left=value;render(false);}
    });
    const left=el('leverFreeArmLeft'),right=el('leverFreeArmRight');
    for(const input of [left,right])input?.addEventListener('blur',()=>{if(input.getAttribute('aria-invalid')==='true'){input.value=fmt(free[input.id.endsWith('Left')?'left':'right']);input.setAttribute('aria-invalid','false');input.setCustomValidity('');}});
    root.addEventListener('keydown',event=>{
      if(!event.target.matches('[data-lever-position]'))return;
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();const current=Number(event.target.dataset.leverPosition);
      const index=choices.indexOf(current),next=event.key==='Home'?choices[0]:event.key==='End'?choices.at(-1):choices[Math.max(0,Math.min(choices.length-1,index+(event.key==='ArrowRight'?1:-1)))];
      guided.left=next;render(false);task.querySelector('[data-lever-position="'+next+'"]')?.focus();
    });
  }
  function dragStart(event){
    if(!event.isPrimary||event.button!==0||dragging)return;
    const node=event.target.closest('#leverLeftWeight,#leverRightWeight');
    if(!node)return;
    const side=node.id==='leverLeftWeight'?'left':'right';
    if(!isFree&&!(guided.step==='balance'&&side==='left'))return;
    dragging={pointer:event.pointerId,side,before:isFree?free[side]:guided[side]};
    node.setPointerCapture(event.pointerId);node.style.cursor='grabbing';
  }
  function dragMove(event){
    if(!dragging||dragging.pointer!==event.pointerId)return;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(diagram.getScreenCTM().inverse());
    const distance=Math.round(Math.abs(p.x-360)/280*30/5)*5;
    const value=Math.max(5,Math.min(30,distance));
    if(isFree)model.setArm(free,dragging.side,value);else guided.left=value;
    draw();
    if(!isFree){const next=el('leverBalanceNext');if(next)next.disabled=model.measure(current()).direction!=='even';const feedback=el('leverFeedback');if(feedback)feedback.textContent=model.measure(current()).direction==='even'?'平衡啦。':'松开后检查平衡。';}
  }
  function dragEnd(event){
    if(!dragging||dragging.pointer!==event.pointerId)return;
    const side=dragging.side,before=dragging.before;
    if(event.type!=='pointerup'){if(isFree)free[side]=before;else guided.left=before;}
    dragging=null;draw();
    const next=el('leverBalanceNext');if(next)next.disabled=model.measure(current()).direction!=='even';
    if(isFree)collectFree();else updateFreeStatus();
    announce(isFree?'松开。'+el('leverFreeFeedback').textContent:'调节完成。'+el('leverFreeStatus').textContent);
  }
  function setQuizSemantics(){
    for(const quiz of document.querySelectorAll('#panel .quiz')){
      const options=[...quiz.querySelectorAll('.quiz-opt')];
      if(!options.length)continue;
      let selected=options.find(option=>option.classList.contains('wrong'));
      if(!selected)selected=options.find(option=>option.classList.contains('correct')&&option.dataset.correct==='true');
      for(const [index,option] of options.entries()){
        option.setAttribute('role','radio');
        option.setAttribute('aria-checked',String(option===selected));
        option.tabIndex=option===selected||(!selected&&index===0)?0:-1;
      }
      quiz.setAttribute('role','radiogroup');
      if(!quiz.hasAttribute('aria-label'))quiz.setAttribute('aria-label',quiz.querySelector('.quiz-q')?.textContent.trim()||'简单机械练习');
      const feedback=quiz.querySelector('.quiz-fb');
      if(feedback){feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.setAttribute('aria-atomic','true');}
    }
  }
  function quizStorageSaved(){
    try{
      const value=localStorage.getItem('kv-physics-middle-progress');
      if(!value)return false;
      const data=JSON.parse(value);
      return !!data?.['simple-machines'];
    }catch{return false;}
  }
  function handleQuizAnswer(event){
    const option=event.target.closest('#panel .quiz-opt');
    if(!option)return;
    const quiz=option.closest('.quiz');
    if(!quizAnswered.has(quiz)){
      quizAnswered.add(quiz);
      if(option.dataset.correct==='true')quizCorrectFirst++;
    }
    for(const sibling of quiz.querySelectorAll('.quiz-opt')){
      sibling.setAttribute('aria-checked',String(sibling===option));
      sibling.tabIndex=sibling===option?0:-1;
    }
    requestAnimationFrame(()=>{
      const feedback=quiz.querySelector('.quiz-fb');
      const total=document.querySelectorAll('#panel .quiz').length;
      if(!feedback||quizCorrectFirst<Math.ceil(total*.6))return;
      if(quizStorageSaved()){
        feedback.textContent='本次已达标。完成记录已保存。';
        feedback.style.color='#06745d';
        return;
      }
      feedback.textContent='本次已达标，未保存。可以重试保存。';
      feedback.style.color='#9a4d1b';
      const retry=document.createElement('button');
      retry.type='button';retry.className='quiz-save-retry';retry.textContent='重试保存';
      feedback.append(' ',retry);
      retry.scrollIntoView({block:'nearest'});
    });
  }
  function retryQuizStorage(event){
    if(!event.target.closest('.quiz-save-retry'))return;
    const feedback=event.target.closest('.quiz-fb');
    try{
      const saved=typeof PageProgress!=='undefined'&&PageProgress.markDone('simple-machines')&&quizStorageSaved();
      feedback.textContent=saved?'完成记录已保存。':'本次达标，仍未保存。可以稍后重试。';
      feedback.style.color=saved?'#06745d':'#9a4d1b';
      if(!saved){const retry=document.createElement('button');retry.type='button';retry.className='quiz-save-retry';retry.textContent='重试保存';feedback.append(' ',retry);retry.scrollIntoView({block:'nearest'});}
    }catch{
      feedback.textContent='本次达标，仍未保存。可以稍后重试。';
      const retry=document.createElement('button');retry.type='button';retry.className='quiz-save-retry';retry.textContent='重试保存';feedback.append(' ',retry);
    }
  }
  function mount(){
    el('leverFallback').hidden=true;
    svgSlots();setupContinuous();render(false);setQuizSemantics();
    const observer=new MutationObserver(setQuizSemantics);
    observer.observe(el('panel'),{childList:true,subtree:true});
    el('panel').addEventListener('click',handleQuizAnswer);
    el('panel').addEventListener('click',retryQuizStorage);
    el('panel').addEventListener('keydown',event=>{
      const option=event.target.closest('.quiz-opt[role=radio]');
      if(!option)return;
      if([' ','Spacebar','Enter'].includes(event.key)){
        event.preventDefault();option.click();return;
      }
      const options=[...option.closest('.quiz').querySelectorAll('.quiz-opt')];
      if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key)){
        event.preventDefault();
        const delta=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
        const next=options[(options.indexOf(option)+delta+options.length)%options.length];
        next.focus();next.click();
      }
    });
    diagram.addEventListener('pointerdown',dragStart);
    diagram.addEventListener('pointermove',dragMove);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])diagram.addEventListener(event,dragEnd);
    document.body.classList.add('lever-experience-active');root.hidden=false;
  }
  function activate(){
    const button=document.querySelector('.tabs button.tab[aria-pressed=true]');
    const active=button?.dataset.mode==='lever';
    root.hidden=!active;
    document.body.classList.toggle('lever-experience-active',active);
    if(active)render(false);
    else dragging=null;
  }
  mount();
  document.querySelector('.tabs')?.addEventListener('click',event=>{
    if(!event.target.closest('button.tab'))return;
    requestAnimationFrame(activate);
  });
  window.addEventListener('pagehide',()=>{diagram.replaceWith(diagram.cloneNode(true));document.body.classList.remove('lever-experience-active');},{once:true});
})();
