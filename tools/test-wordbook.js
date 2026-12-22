/* 단어장: 모든 단어에 병음 성조·뜻이 있고, 게임 문장에 실제로 나오는지 확인한다. 사용법: node tools/test-wordbook.js */
const fs=require('fs'),path=require('path'),vm=require('vm');const {ctx}=require('./lib-game-vm.js')();
const D=vm.runInContext('[...WORDBOOK.DICT.values()]',ctx),root=path.join(__dirname,'../public/game/js'),bad=[];let src='';
(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory())walk(p);else if(f.endsWith('.js')&&!/wordbook|ex2_9_study/.test(f))src+=fs.readFileSync(p,'utf8')}})(root);
for(const x of D){if(!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(x.p))bad.push(x.z+': 병음 없음');if(!x.k||/[()]\s*$/.test(x.k)&&!/\)$/.test(x.k))bad.push(x.z+': 뜻 없음');if(!src.includes(x.z))bad.push(x.z+': 게임에 나오지 않는 단어')}
if(D.length<100)bad.push('단어 수가 너무 적음 '+D.length);
if(bad.length){console.error(bad.map(b=>'오류 '+b).join('\n'));process.exit(1)}
console.log(`✓ 단어장: ${D.length}개 단어의 병음·뜻·출현 확인`);
