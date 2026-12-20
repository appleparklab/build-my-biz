// Test-only inputs to exercise arithmetic and save/load. No customer or sales data.
const base=require('../skills/build-my-biz/assets/template.json');
module.exports=function fixture(){
 const d=JSON.parse(JSON.stringify(base));
 const o=d.options[0];
 const entry=(name,economics,availableHours=20)=>({...o,name,economics,availableHours,message:'{price}',test:'{price}'});
 const e={price:30000,hours:3,rate:4000,extra:3000,units:10,fixed:60000};
 d.options=[entry('A',e),entry('B',{...e,price:20000,hours:1,extra:2000,units:8}),entry('C',null)];
 d.strategy={diagnosis:'D',market:'M',edge:'E',tradeoff:'T',channel:'C'};
 d.options[0].experiment={hypothesis:'H',baseline:'B',metric:'K',budget:'L',accept:'YES',stop:'NO',artifact:'A',steps:['S1','S2']};
 return d;
};
