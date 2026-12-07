(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVStatisticsSources=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
const sources=freeze({
 yearbook:{title:'中国统计年鉴2025 · 人口篇',issuer:'国家统计局人口和就业统计司整理',publication:'2025（文献年）',channel:'给定官方网页/数字年鉴',checked:'2026-12-07',links:[['目录','https://www.stats.gov.cn/sj/ndsj/2025/left.htm'],['表2-1原表（图片）','https://www.stats.gov.cn/sj/ndsj/2025/html/C02-01.jpg'],['人口篇简要说明','https://www.stats.gov.cn/sj/ndsj/2025/html/sm02.htm']],note:'以下为已核事实的简短摘记，不是整表复制。表2-1总人口按年末统计，单位万人；人口篇未含港澳台人口，总人口含现役军人。原表显示到万人，换算为人不增加原有统计精度。不同年份产生方法不同，不能由文献年猜数据年。',rows:[['表2-1，2024行','2024年末','140828 万人','年度人口抽样调查推算'],['表2-1，2020行','2020年末','141212 万人','当年人口普查数据推算']]},
 census:{title:'第七次全国人口普查公报（第二号）',issuer:'国家统计局、国务院第七次全国人口普查领导小组办公室',publication:'2021-05-11（正文发布日期）',channel:'给定官方网页/统计公报',checked:'2026-12-07',links:[['公报正文与脚注','https://www.stats.gov.cn/sj/tjgb/rkpcgb/qgrkpcgb/202302/t20230206_1902002.html']],note:'本题取“一、总人口”中大陆31省区市和现役军人的普查登记人口，结合脚注[6]，按该脚注对在31省区市居住的港澳台及外籍人员作相应排除；不要与公报另列含港澳台的全国总人口混用。本公报为初步汇总数据，仍以其范围和说明为准。URL中202302不是正文发布日期或数据时点。',rows:[['一、总人口中的普查登记人口；脚注[6]核范围','2020-11-01零时','1411778724 人','第七次人口普查登记']]}
});
const questions=freeze({
 yearbook2024:{name:'年鉴：2024年末人口',kind:'official',source:'yearbook',prompt:'按给定数字年鉴，查2024年末表2-1总人口及该篇说明的范围，记录出处，再换算为人；不要把2025文献年当数据年。',raw:'140828',people:'1408280000',year:'2025',time:'end2024',locator:'row2024',scope:'yearbookScope',generation:'annualEstimate',unit:'tenThousand'},
 yearbook2020:{name:'年鉴：2020年末人口',kind:'official',source:'yearbook',prompt:'按给定数字年鉴，查2020年末表2-1总人口及该篇说明的范围。它是否能直接替代2020-11-01零时的普查登记数？',raw:'141212',people:'1412120000',year:'2025',time:'end2020',locator:'row2020',scope:'yearbookScope',generation:'censusEstimate',unit:'tenThousand'},
 census2020:{name:'公报：普查标准时点人口',kind:'official',source:'census',prompt:'查询2020-11-01零时，大陆31省区市和现役军人的普查登记人口，结合脚注[6]核范围；记录正文发布日期，不能从URL猜时间。',raw:'1411778724',people:'1411778724',year:'2021',time:'censusMoment',locator:'censusMainland',scope:'censusScope',generation:'censusRegistration',unit:'person'},
 events:{name:'虚构采集：20分钟借还次数',kind:'events',prompt:'虚构书架在09:00（含）至09:20（不含）的借还事件次数。可逐件观察，也有下方完整带时刻的虚构对照记录。选择获取途径和配套步骤，再核对该记录的事件数；同一本书重复借还仍是不同事件。'},
 preference:{name:'虚构采集：自述阅读偏好',kind:'preference',prompt:'虚构班级有24名成员，要记录每人的主要自述阅读偏好类别，尚无回答数据。设计同一中性问题，可访谈或匿名填写；本任务没有实际收集任何人的回答。'},
 boats:{name:'虚构采集：比较纸船折法',kind:'boats',prompt:'比较A/B两种纸船折法的最大承载垫片枚数。给20艘新船、同规格纸和垫片、固定水深，计划每法测10艘；按同一逐枚加载与首次进水前计数规则。制定控制与重复/顺序计划，不声称已做真实试验。'}
});
const eventLog=freeze([['08:59','B01','归还'],['09:00','B02','借出'],['09:03','B02','归还'],['09:05','B01','借出'],['09:05','B03','借出'],['09:19','B01','归还'],['09:20','B04','借出']]);
function parse(raw){
 if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim();if(s.length>24||!/^\+?(?:\d{1,10}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s))return null;
 const a=s.replace(/^\+/,'').split('.'),d=10n**BigInt((a[1]||'').length),n=BigInt((a[0]||'0')+(a[1]||''));return n<=2000000000n*d?{n,d}:null;
}
const equals=(r,integer)=>!!r&&r.n===BigInt(integer)*r.d;
function population(raw,unit){const r=parse(raw);return r&&['person','tenThousand'].includes(unit)?{n:r.n*(unit==='tenThousand'?10000n:1n),d:r.d}:null;}
function snapshot(raw){if(!raw||typeof raw!=='object'||!own(questions,raw.task))return{ok:false,field:'task',message:'请选择有效问题。'};return{ok:true,id:raw.task,...questions[raw.task]};}
const sourceOptions={yearbook:'给定数字年鉴',census:'给定普查公报',observe:'在指定时间窗逐件观察记录',eventLog:'读取覆盖该窗口的完整既有事件记录',survey:'设计自述偏好调查（尚未实施）',experiment:'设计同条件纸船试验（尚未实施）',random:'用程序随机生成，直接称为真实调查',guess:'凭印象猜测'};
const scopes={yearbookScope:'该人口篇范围：未含港澳台人口，总人口含现役军人',censusScope:'大陆31省区市和现役军人；按公报脚注[6]排除相应人员',allRegions:'公报另口径全国总人口（含港澳台）',classOnly:'仅本虚构班级24人',anyone:'任意人群，不用限定范围'};
function fields(s,phase){
 if(!s||!s.ok)return[];const number=(id,label,n)=>({id,label,n:String(n)}),choice=(id,label,choices,...expect)=>({id,label,choices,expect}),literal=(id,label,value)=>({id,label,literal:value});let a=[];
 if(phase==='record'){
  a.push(choice('source','本题采用哪份资料 / 首要获取途径？',sourceOptions,...(s.kind==='official'?[s.source]:s.kind==='events'?['observe','eventLog']:s.kind==='preference'?['survey']:['experiment'])));
  if(s.kind==='official'){
   a.push(choice('channel','本次所给材料的获取渠道',{internet:'官方网页 / 互联网',interview:'直接现场访谈',simulation:'程序生成模拟值'},'internet'),choice('document','本次所用文献类型',{yearbook:'统计年鉴',bulletin:'人口普查统计公报',random:'程序模拟数据表'},s.source==='yearbook'?'yearbook':'bulletin'),choice('issuer','数据发布 / 整理机构',{nbs:'国家统计局（公报另含七普领导小组办公室）',anonymous:'无出处的匿名转发',self:'我刚刚现场采集'},'nbs'),number('publicationYear','文献年 / 正文发布年份',s.year));
   if(s.source==='census')a.push(literal('releaseDate','正文发布日期（YYYY-MM-DD）','2021-05-11'));
   a.push(choice('time','本题数据时点',{end2024:'2024年末',end2020:'2020年末',censusMoment:'2020-11-01零时',url2023:'2023年（从URL猜测）',edition2025:'2025年（从文献年猜测）'},s.time),choice('locator','在材料中定位哪一行 / 段？',{row2024:'表2-1，2024行，总人口列',row2020:'表2-1，2020行，总人口列',censusMainland:'公报一、总人口中的普查登记人口；脚注[6]核范围',censusOther:'公报另口径含港澳台的全国总人口',title:'只看标题，不定位数据'},s.locator),choice('scope','所取数对应的对象范围',scopes,s.scope),choice('generation','这条数据如何产生？',{annualEstimate:'年度人口抽样调查推算',censusEstimate:'当年人口普查数据推算的年末数',censusRegistration:'第七次人口普查登记',everyYearCensus:'所有年份都是逐个登记普查',software:'程序随机模拟'},s.generation),choice('rawUnit','原材料所列单位',{person:'人',tenThousand:'万人',percent:'百分比（%）'},s.unit),number('rawValue','原材料该行数值（按原单位记录）',s.raw));
  }else{
   a.push(choice('object','调查 / 记录对象',{events:'该书架指定窗口的每一次借还事件',members:'题设班级的每名成员',boats:'本题各次使用的新纸船',population:'全国人口'},s.kind==='events'?'events':s.kind==='preference'?'members':'boats'),choice('variable','需要记录的变量',{events:'借还事件次数',preference:'每人的主要自述阅读偏好类别',capacity:'按同一加载规则测得的最大承载枚数',minutes:'阅读分钟数',uniqueBooks:'只统计不同书号数'},s.kind==='events'?'events':s.kind==='preference'?'preference':'capacity'),choice('unit','记录单位 / 格式',{events:'次（事件计数）',category:'类别（如小说、科普、其他）',washers:'枚（同规格垫片）',people:'人',percent:'百分比（%）'},s.kind==='events'?'events':s.kind==='preference'?'category':'washers'));
   if(s.kind==='events')a.push(choice('window','记录时窗与边界',{twenty:'09:00含、09:20不含，完整20分钟',day:'只看20分钟，直接称全天',closed:'09:20也计入本题窗口'},'twenty'),choice('protocol','与首要途径配套的记录步骤',{perEvent:'逐件记时，每次借/还各记一次，覆盖完整窗口',completeTimeLog:'核对完整带时刻记录，只计入本窗口的每个事件',unique:'同一本书最多计一次',random:'按随机数补齐缺失事件'},'perEvent','completeTimeLog'));
   else if(s.kind==='preference')a.push(number('size','本题拟询问的全部成员数',24),choice('protocol','调查提问与记录方式',{neutralInterview:'用同一中性问题逐人访谈，按类别记自述答案',anonymousForm:'匿名填写同一中性分类问题，按类别整理答案',leading:'诱导大家回答都喜欢小说',borrowed:'把借阅次数直接当每人的自述偏好',yesNoMinutes:'只问喜不喜欢，再求总阅读分钟'},'neutralInterview','anonymousForm'));
   else a.push(choice('paper','两法使用的纸张',{same:'相同规格纸张',different:'纸张也不同，还只归因折法'},'same'),choice('washers','加载垫片与计数规则',{same:'垫片同规格、逐枚加载、同一停止规则',different:'不同垫片，规则也各自不同'},'same'),choice('water','试验水深',{same:'保持同一水深条件',different:'两法水深也不同'},'same'),choice('boat','每次试验的船',{fresh:'每次用新船，避免浸水状态沿用',reuse:'同一艘浸湿的船反复当独立新船'},'fresh'),number('repetitions','本题每法计划测试的新船数',10),choice('protocol','试验顺序',{randomOrder:'将两法试验次序随机安排，各10次',balancedOrder:'两法均衡交替安排，各10次',one:'每法只做一次，就宣称普遍规律'},'randomOrder','balancedOrder'));
  }
 }else if(phase==='use'){
  if(s.kind==='official')a.push(number('value','按原表数值换算为人（不增加统计精度）',s.people));
  if(s.kind==='events')a.push(number('value','给定虚构对照记录中，属于本窗口的事件数',5));
  if(s.id==='yearbook2020')a.push(choice('substitution','这条年末年鉴数能直接替代11月1日零时普查登记数吗？',{no:'不能，时点与生成说明不同，须核相应普查口径',yes:'能，都是2020年人口，直接互换'},'no'));
  a.push(choice('nationalFits',s.kind==='official'?'所取官方资料能回答本题限定时点/对象吗？':'这两份全国历史人口资料能回答当前虚构问题吗？',{yes:'能，对象/变量/时点相符',no:'不能，对象、变量或时段不符'},s.kind==='official'?'yes':'no'),choice('evidence','当前证据是什么？',{officialRecord:'已核官方历史资料摘记，不是我刚做的调查',fictionalLog:'给定自编虚构事件记录，不是真实调查数据',planOnly:'虚构采集计划，尚未取得真实回答/试验结果',real:'已完成真实调查/试验并代表总体'},s.kind==='official'?'officialRecord':s.kind==='events'?'fictionalLog':'planOnly'),choice('limitation','怎样解释可用范围？',{historical:'限定文献口径、精度与时点，单位换算不提高统计准确性，不能自动回答今天或别的对象',window:'这20分钟的事件数，不是不同书数或全天次数',selfReport:'自述偏好类别不是实际阅读分钟，也不保证回答完全准确',controlled:'这是同条件重复试验计划，单次或有限结果不直接证明普遍因果',universal:'资料数字正确，就可推广任何人群、时间和问题'},s.kind==='official'?'historical':s.kind==='events'?'window':s.kind==='preference'?'selfReport':'controlled'));
 }
 return a;
}
function check(s,a,phase){
 if(!s||!s.ok||!a||typeof a!=='object')return{ok:false,phase,field:'source',message:'请先应用有效问题，再主动记录。'};
 for(const f of fields(s,phase)){
  let ok;if(f.choices)ok=f.expect.includes(a[f.id]);else if(f.literal)ok=typeof a[f.id]==='string'&&a[f.id].trim()===f.literal;else ok=equals(parse(a[f.id]),f.n);
  if(!ok)return{ok:false,phase,field:f.id,message:'请核“'+f.label+'”：回看对象、时间/定位、单位或步骤；空白不是零，正确的最终数字不能掩盖错误出处/条件。原输入保留，不自动改答案。'};
 }
 if(phase==='record'&&s.kind==='events'&&a.protocol!==(a.source==='observe'?'perEvent':'completeTimeLog'))return{ok:false,phase,field:'protocol',message:'观察和读取完整记录都可用，但所选步骤须与首要获取途径配套；不是其他方法普遍错误。'};
 return{ok:true,phase,message:phase==='record'?'本题来源/采集条件记录已核对；请继续解释可用信息。':'本次有限记录与解释已核对；未据此完成真实采集、开放检索或主题掌握，不写进度。'};
}
function gradeUse(s,record,a){const r=check(s,record,'record');if(!r.ok)return r;const u=check(s,a,'use');if(!u.ok)return u;if(s.kind==='official'){const x=population(record.rawValue,record.rawUnit),y=parse(a.value);if(!x||!y||x.n*y.d!==y.n*x.d)return{ok:false,phase:'use',field:'value',message:'换算须与已核原记录及单位一致；换单位不提高原数据的统计精度。'};}return u;}
function reference(s){
 if(!s||!s.ok)return'';const rows=phase=>fields(s,phase).map(f=>f.label+'：'+(f.choices?f.expect.map(k=>f.choices[k]).join(' / 或 '):f.literal||f.n)).join('\n');
 return'来源 / 采集条件参考（不填答）\n'+rows('record')+'\n\n求用与解释参考\n'+rows('use')+'\n\n'+(s.kind==='events'?'途径配套：逐件观察→逐件记录；完整记录→按时窗核记录。两个09:05事件分别计数，09:20不在窗口。':s.kind==='official'?'网络是获取渠道，年鉴/公报是文献类型，抽样推算/普查是生成方法；不能混成互斥类别。':s.kind==='preference'?'访谈与匿名填写均须用同一中性分类问题。还没有实际回答，不造分类统计。':'随机安排或均衡交替均可；纸/垫片/水深/新船和加载规则应受控。尚未做真实试验，不造测量结果。');
}
return Object.freeze({sources,questions,eventLog,snapshot,fields,gradeRecord:(s,a)=>check(s,a,'record'),gradeUse,parse,population,equals,reference});
});
