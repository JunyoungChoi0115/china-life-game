#!/usr/bin/env node
'use strict';
/* 구형 교정 저장 → 현대극 변환 회귀 테스트 */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.join(__dirname,'..');
const engine=fs.readFileSync(path.join(root,'public/game/js/engine.js'),'utf8');
const beijing=fs.readFileSync(path.join(root,'public/game/js/eras/beijing.js'),'utf8');
const start=engine.indexOf('function migrateCampusSave(o){');
const end=engine.indexOf('\nfunction readSave()',start);
assert.ok(start>=0&&end>start,'migrateCampusSave 함수가 있어야 함');
const years=[2003,2003,2003,2004,2004,2005,2005,2006,2006,2006,2006,2008,2009,2010];
const modernYears=[2005,2005,2006,2007,2008,2009,2010,2011,2012,2014,2018,2024];
const MODERN={
  scenes:modernYears.map(y=>({y:String(y)})),
  origins:[{id:'sc',n:['쓰촨 청두 예술·교사 가정','四川成都书香世家'],d:['청두 설명','成都说明']}],
  people:['family','guyan','rival','best','wenyan','chuhang','anxi','czhou','cliu','cwang','rm','liang','BJ_debate_sujin','gushan'].map(id=>({id,v:1,met:1})),
  tok(s){return{ko:{gu:s.p.g==='f'?'구옌':'장녠'},zh:{gu:s.p.g==='f'?'顾言':'江念'}};}
};
const context={MODERN};
vm.createContext(context);
vm.runInContext(engine.slice(start,end),context,{filename:'engine.js:migrateCampusSave'});
const migrate=vm.runInContext('migrateCampusSave',context);
const origins=['elite','county','teach','sport'];
const originFlags=['cp_hs_elite','cp_hs_boarding','cp_hs_teacher_family','cp_hs_sports'];
for(let i=0;i<years.length;i++){
  const save={
    g:'campus',i,p:{g:i%2?'m':'f',o:origins[i%origins.length]},
    nm:['위칭','余晴'],cash:1234,
    v:{score:7,dream:5,bond:6,mood:4},
    rel:{desk:{v:2,pt:24,met:true},guyan:{v:1,pt:10,met:true},crm:{v:2,pt:20,met:true},sujin:{v:1,pt:12,met:true}},
    partner:'desk',f:{__set:['hs_top','secret_teach','gradschool','together','breakup_grad','athlete','abroad','band','beijing','tog_desk','dorm_account','dorm_help','dorm_separate','qqspace_suspicion','tutor_parttime','tutor_deferred','tutor_heavy','internship','internship_major','thesis_first']},
    fired:{__set:['cp_mp3','cp_exam','cp_grad','CP_UNI_DORMCOST','c_apple','c_letter']},log:[{y:'2010'}],unknownKeep:{ok:true}
  };
  const out=migrate(save);
  const expectedYear=Math.max(2005,years[i]);
  const target=modernYears.findIndex(y=>y>=expectedYear);
  assert.equal(out.g,'modern','era migration');
  assert.equal(out.p.o,'sc','legacy Chengdu origin migration');
  assert.equal(out.i,target-1,'scene cursor for legacy index '+i);
  assert.equal(out.nm[0],'위칭','name preserved');
  assert.equal(out.cash,1234,'cash preserved');
  assert.equal(out.v.dream,6,'score blended into dream');
  assert.equal(out.v.hp,4,'mood mapped to hp');
  assert.equal('score' in out.v,false,'legacy score removed');
  assert.equal('mood' in out.v,false,'legacy mood removed');
  assert.equal(out.partner,'guyan','partner ID mapped');
  assert.ok(out.rel.guyan.pt>=24,'mapped relationship preserved');
  assert.ok(out.rel.rm,'roommate relationship mapped');
  assert.ok(out.rel.BJ_debate_sujin,'debate leader relationship mapped');
  assert.ok(out.f.__set.includes(originFlags[i%origins.length]),'origin flag preserved');
  for(const f of ['cp_hs_elite','cp_hs_teacher_family','grad','cp_grad_together','cp_grad_breakup','cp_track_team','cp_abroad_departed','cp_grad_band','cp_legacy_beijing','tog_gu'])assert.ok(out.f.__set.includes(f),'mapped flag '+f);
  assert.deepEqual(Array.from(out.fired.__set),['BJ_CP_mp3','BJ_CP_exam','BJ_CP_gradbook','BJ_CP_UNI_DORMCOST','BJ_CP_APPLE','BJ_CP_LETTER'],'fired event IDs remapped');
  for(const f of ['cp_dorm_account','cp_dorm_help','cp_dorm_separate','cp_qqspace_suspicion','cp_tutor_parttime','cp_tutor_deferred','cp_tutor_heavy','cp_uni_internship','cp_uni_internship_major','cp_uni_thesis_first'])assert.ok(out.f.__set.includes(f),'migrated school/campus flag '+f);
  assert.deepEqual(out.unknownKeep,{ok:true},'unknown save fields preserved');
  assert.equal(out.tok.ko.name,'위칭','Korean player token');
  assert.equal(out.tok.zh.name,'余晴','Chinese player token');
  assert.equal(out.tok.ko.home,'쓰촨 청두 예술·교사 가정','origin token refreshed');
}
assert.ok(beijing.includes("s.f.has('study_abroad')||s.f.has('cp_abroad_departed')"),'abroad result accepts the migrated and new modern abroad flag');
assert.ok(beijing.includes("EV('BJ_marriage_registration'"),'wedding is followed by a legal marriage registration event');
assert.ok(beijing.includes("set:['BJ_marriage_registered','married_ok']"),'marriage registration activates the shared spouse state');
assert.ok(beijing.includes("EV('BJ_child_pregnancy'"),'child planning has an explicit pregnancy confirmation event');
assert.ok(beijing.includes("EV('BJ_child_birth'"),'pregnancy has a separate birth event');
assert.ok(beijing.includes("l.childDecision==='yes'&&!l.pregnancyConfirmed&&!l.childBorn"),'pregnancy event is gated by a yes decision and cannot repeat');
assert.ok(beijing.includes("!!s.spouse&&!!l.marriageRegistered"),'pregnancy requires legal marriage registration');
assert.ok(beijing.includes("L.childDecision='yes';L.childDecisionYear=BJY(x)"),'child planning does not mark a child as already born');
assert.ok(beijing.includes("s.modernLife.childBorn&&BJY(s)>(s.modernLife.childBirthYear||0)"),"childcare return requires a prior birth");
const modern={g:'modern',i:2};
assert.equal(migrate(modern),modern,'modern save must be unchanged');
const noEra=migrate(null);
assert.equal(noEra,null,'null input must be safe');
console.log('✓ campus save migration: '+years.length+' legacy cursor cases + gender, origins, relationships, flags and idempotence');
