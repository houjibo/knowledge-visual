(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorAdditionLaws=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const tasks=Object.freeze({
 commutative:{title:'加法：交换顺序',left:'a + b',right:'b + a',law:true,reason:'parallelogram'},
 associative:{title:'加法：改变括号',left:'(a + b) + c',right:'a + (b + c)',law:true,reason:'polygon'},
 subtractOrder:{title:'减法：能否交换？',left:'a − b',right:'b − a',law:false,reason:'opposite'},
 subtractGrouping:{title:'减法：能否改括号？',left:'(a − b) − c',right:'a − (b − c)',law:false,reason:'sign'}
});
const origins=Object.freeze({zero:Object.freeze({x:0,y:0}),shift:Object.freeze({x:1.5,y:-.5})});
const reasons=Object.freeze({
 parallelogram:'自由向量平移不变；同起点的两条邻边交换后，合向量仍到平行四边形同一对角顶点（退化时也成立）。',
 polygon:'自由向量平移不变；a、b、c按原顺序首尾相接，分组快捷段只合并中间两段，不改变共同起终点。',
 opposite:'a−b与b−a互为相反向量；相等只在a=b时发生，特殊相等不能推出减法交换律。',
 sign:'展开后左侧是a−b−c，右侧是a−b+c；相等只在c=0时发生，特殊相等不能推出减法结合律。',
 length:'两图合向量的长度相等，所以向量相等，也就证明了一般规律。',
 example:'只要当前一组数值相等，这个等式就对所有平面向量成立。',
 endpoint:'无论起点是否相同，只比较终点位置就能判断自由向量相等。'
});
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y}),neg=a=>({x:a.x===0?0:-a.x,y:a.y===0?0:-a.y}),sub=(a,b)=>add(a,neg(b)),eq=(a,b)=>a.x===b.x&&a.y===b.y;
function finite(raw){return(typeof raw==='number'||typeof raw==='string'&&raw.trim()!=='')&&Number.isFinite(Number(raw));}
function parse(raw){
 if(!raw||!Object.hasOwn(tasks,raw.task))return{ok:false,field:'task',message:'请选择已有任务。'};
 if(!Object.hasOwn(origins,raw.origin))return{ok:false,field:'origin',message:'请选择两个公共起点之一。'};
 const values={};for(const name of ['ax','ay','bx','by','cx','cy']){
  const v=raw[name];if(!finite(v)||!Number.isInteger(Number(v))||Number(v)<-3||Number(v)>3)return{ok:false,field:name,message:name+'须为−3至3的整数；空白不是零。'};
  values[name]=Number(v);
 }
 return{ok:true,config:{task:raw.task,origin:raw.origin,...values}};
}
function path(origin,pairs){let p={...origin};return pairs.map(([name,v])=>{const a=p;p=add(p,v);return{name,a,b:p,v:{...v},zero:eq(v,{x:0,y:0})};});}
function snapshot(raw){
 const parsed=parse(raw);if(!parsed.ok)return parsed;
 const config=parsed.config,{task,origin}=config,t=tasks[task],o={...origins[origin]},a={x:config.ax,y:config.ay},b={x:config.bx,y:config.by},c={x:config.cx,y:config.cy};
 let left,right,skeleton=[];
 if(task==='commutative'){left=path(o,[['a',a],['b',b]]);right=path(o,[['b',b],['a',a]]);}
 if(task==='associative'){skeleton=path(o,[['a',a],['b',b],['c',c]]);left=path(o,[['a+b',add(a,b)],['c',c]]);right=path(o,[['a',a],['b+c',add(b,c)]]);}
 if(task==='subtractOrder'){left=path(o,[['a',a],['−b',neg(b)]]);right=path(o,[['b',b],['−a',neg(a)]]);}
 if(task==='subtractGrouping'){skeleton=path(o,[['a',a],['−b',neg(b)],['−c',neg(c)]]);left=path(o,[['a−b',sub(a,b)],['−c',neg(c)]]);right=path(o,[['a',a],['−(b−c)',neg(sub(b,c))]]);}
 const l=sub(left.at(-1).b,o),r=sub(right.at(-1).b,o);
 // One union bounds and one unit for both diagrams, including the coordinate origin.
 const points=[{x:0,y:0},o,...[...left,...right,...skeleton].flatMap(s=>[s.a,s.b])];
 const minX=Math.min(...points.map(p=>p.x))-1,maxX=Math.max(...points.map(p=>p.x))+1,minY=Math.min(...points.map(p=>p.y))-1,maxY=Math.max(...points.map(p=>p.y))+1;
 const scale=Math.min(280/(maxX-minX),220/(maxY-minY)),center={x:(minX+maxX)/2,y:(minY+maxY)/2};
 return{ok:true,config,task:t,o,a,b,c,left,right,skeleton,l,r,equal:eq(l,r),bounds:{minX,maxX,minY,maxY,scale,center}};
}
function grade(scene,answers){
 if(!scene||!scene.ok)return{ok:false,field:'task',message:'先应用有效几何输入。'};
 const fields=[['lx',scene.l.x],['ly',scene.l.y],['rx',scene.r.x],['ry',scene.r.y]];
 for(const [key,value]of fields){if(!finite(answers[key]))return{ok:false,field:key,message:'请分别填写两侧合向量的有限数值；空白不是零。'};if(Number(answers[key])!==value)return{ok:false,field:key,message:'结果分量需从路径终点减公共起点；减法先换成加相反向量，再核对这一分量。'};}
 if(!['yes','no'].includes(answers.equal))return{ok:false,field:'equal',message:'请选择当前两侧结果是否相等。'};
 if((answers.equal==='yes')!==scene.equal)return{ok:false,field:'equal',message:'请核对两个结果的全部分量。共起点时同终点才表示同一合向量；减法也可能特殊相等。'};
 if(!['yes','no'].includes(answers.law))return{ok:false,field:'law',message:'请选择这个等式是否对所有平面向量成立。'};
 if((answers.law==='yes')!==scene.task.law)return{ok:false,field:'law',message:scene.task.law?'加法的交换律、结合律对任意平面自由向量成立，零向量和共线不例外。':'某次相等不能推出一般减法律；试a≠b或c≠0的反例。'};
 if(answers.reason!==scene.task.reason)return{ok:false,field:'reason',message:answers.reason?'理由未支持本任务的一般结论。只比长度、单个实例或不同起点的终点均不足；请检查平移、首尾相接及分组/负号。':'请选择支持一般结论的几何或代数理由。'};
 return{ok:true,message:'本次预测、两层判断与理由核对通过。有限实例用于观察；一般加法律的依据是任意自由向量的构造关系。尚未完成数乘性质或自主证明。'};
}
return Object.freeze({tasks,origins,reasons,parse,snapshot,grade});
});
