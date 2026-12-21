(function (root) {
  'use strict';
  const MIN = 5, MAX = 30, FORCE_MIN = 10, FORCE_MAX = 200;
  const defaultState = () => ({left:20,right:10,forceL:50,forceR:100});
  const valid = s => Number.isInteger(s.left) && Number.isInteger(s.right) &&
    s.left >= MIN && s.left <= MAX && s.right >= MIN && s.right <= MAX &&
    Number.isInteger(s.forceL) && Number.isInteger(s.forceR) &&
    s.forceL >= FORCE_MIN && s.forceL <= FORCE_MAX && s.forceR >= FORCE_MIN && s.forceR <= FORCE_MAX;
  function measure(s) {
    if (!valid(s)) throw new RangeError('力和力臂须在允许范围内。');
    const left = s.forceL * s.left;
    const right = s.forceR * s.right;
    const delta = left - right;
    return {left,right,delta,direction:delta === 0 ? 'even' : delta > 0 ? 'left' : 'right',
      leftNm:(left/10).toFixed(1),rightNm:(right/10).toFixed(1)};
  }
  function setArm(s, side, value) {
    const key=side==='left'?'left':'right';
    if (!Number.isInteger(value)||value<MIN||value>MAX) return false;
    const other=s[key==='left'?'right':'left'];
    if (other<MIN||other>MAX) return false;
    s[key]=value;return true;
  }
  function adjustPivot(s, ratio) {
    if (!Number.isFinite(ratio)) return false;
    const total=s.left+s.right;
    const target=Math.max(MIN,Math.min(MAX,total-MIN,Math.round(total*Math.max(.2,Math.min(.8,ratio)))));
    return setPivotArm(s,target);
  }
  function pivotLimits(s) {
    const total=s.left+s.right;
    return {min:Math.max(MIN,total-MAX),max:Math.min(MAX,total-MIN),total};
  }
  function setPivotArm(s,left) {
    if (!Number.isFinite(left)) return false;
    const limits=pivotLimits(s);
    const target=Math.max(limits.min,Math.min(limits.max,Math.round(left)));
    const changed=target!==s.left;s.left=target;s.right=limits.total-target;return changed;
  }
  function parseInput(value,integer=false) {
    if (typeof value!=='string'||!value.trim()) return {valid:false,reason:'请输入数值。'};
    const number=Number(value);
    if (!Number.isFinite(number)) return {valid:false,reason:'请输入有限数值。'};
    if (integer&&!Number.isInteger(number)) return {valid:false,reason:'力值须为整数牛顿。'};
    const units=Math.round(number*10);
    if (Math.abs(number-units/10)>1e-9) return {valid:false,reason:'力臂请用 0.1 m 刻度。'};
    if (units<MIN||units>MAX) return {valid:false,reason:'力臂须在 0.5 至 3.0 m。'};
    return {valid:true,value:units};
  }
  const api={MIN,MAX,FORCE_MIN,FORCE_MAX,defaultState,measure,setArm,adjustPivot,pivotLimits,setPivotArm,parseInput};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KVLeverModel=api;
})(globalThis);
