/* ═══ expansions/wordbook.js · 단어장 ═══
 * 플레이 화면에 실제로 나온 중국어 표현을 병음·뜻·나온 문장과 함께 모은다. 저장 키는 cnlife_words_v1 하나이며 새 인생을 시작해도 남는다.
 * 단어를 늘리려면 WORDS 에 [중국어, 병음, 뜻, 시대('m'|'h')] 를 더한다. STUDY.GLOSS 의 용어도 병음이 있으면 함께 쓴다. */
(()=>{
  const KEY='cnlife_words_v1';
  const WORDS=[
    ['面子','miànzi','체면. 남 앞에서 지키고 싶은 자존심과 평판','m'],['高考','gāokǎo','중국의 대학 입학시험','m'],['早恋','zǎoliàn','이른 연애. 학교가 단속하던 학생의 연애','m'],
    ['考研','kǎoyán','대학원 입학시험을 치르다','m'],['考公','kǎogōng','공무원 시험을 치르다','m'],['网吧','wǎngbā','PC방','m'],['相亲','xiāngqīn','맞선을 보다','m'],
    ['利是','lìshì','광둥에서 부르는 홍바오. 적은 돈에 좋은 뜻을 담는다','m'],['摇号','yáohào','번호판·주택 등을 추첨으로 배정하다','m'],['老赖','lǎolài','갚을 능력이 있는데도 빚을 갚지 않는 사람','m'],
    ['年会','niánhuì','회사의 연말 행사','m'],['领证','lǐngzhèng','혼인 신고를 하고 결혼증을 받다','m'],['社保','shèbǎo','사회보험(社会保险)의 줄임말','m'],['暧昧','àimèi','썸. 분명하지 않은 남녀 사이','m'],
    ['绿帽子','lǜmàozi','초록 모자. 연인이나 배우자가 바람난 처지를 빗댄 말','m'],['团圆','tuányuán','흩어진 가족이 한자리에 모이다','m'],['双减','shuāngjiǎn','숙제와 학원 부담을 함께 줄인 2021년 교육 정책','m'],
    ['偷菜','tōucài','채소 훔치기. 2009년 무렵 유행한 온라인 농장 게임','m'],['保证书','bǎozhèngshū','다짐을 적은 글. 각서','m'],['黑车','hēichē','허가 없이 영업하는 차','m'],['饭局','fànjú','식사를 겸한 모임 자리','m'],
    ['长寿面','chángshòumiàn','생일에 오래 살라고 먹는 국수','m'],['豆汁','dòuzhī','녹두를 발효한 베이징의 시큼한 음료','m'],['表白','biǎobái','마음을 고백하다','m'],['网红','wǎnghóng','인터넷에서 인기를 얻은 사람이나 장소','m'],
    ['校园贷','xiàoyuándài','대학생을 상대로 한 온라인 대출','m'],['月子中心','yuèzi zhōngxīn','산후조리원','m'],['支付宝','Zhīfùbǎo','알리페이. 모바일 결제 서비스','m'],['微信','Wēixìn','위챗. 중국의 대표 메신저','m'],
    ['摆龙门阵','bǎi lóngménzhèn','쓰촨 말로 수다를 떨다','m'],['摆七娘','bǎi qīniáng','칠석에 공예품과 과일을 차리는 광저우 풍습','m'],['微辣','wēilà','약간 매운맛','m'],['异地恋','yìdìliàn','장거리 연애','m'],
    ['年终奖','niánzhōngjiǎng','연말 상여금','m'],['年夜饭','niányèfàn','섣달그믐 밤에 온 가족이 먹는 저녁','m'],['平安夜','Píng’ānyè','크리스마스이브','m'],['居住证','jūzhùzhèng','호적이 없는 도시에 사는 사람의 거주증','m'],
    ['大头贴','dàtóutiē','스티커 사진','m'],['大厂','dàchǎng','규모가 큰 인터넷 기업','m'],['七夕','Qīxī','칠석. 음력 7월 7일','m'],['冷战','lěngzhàn','냉전. 다툰 뒤 서로 말을 하지 않는 상태','m'],['加班','jiābān','초과 근무를 하다','m'],
    ['跳槽','tiàocáo','회사를 옮기다','m'],['实习','shíxí','인턴으로 일하다','m'],['首付','shǒufù','집을 살 때 처음 내는 계약금','m'],['房产证','fángchǎnzhèng','부동산 소유권 증서','m'],['北漂','běipiāo','베이징으로 올라와 떠도는 청년','m'],
    ['留守儿童','liúshǒu értóng','부모가 도시로 일하러 가 고향에 남은 아이','m'],['独生子女','dúshēng zǐnǚ','외동 자녀','m'],['光棍节','Guānggùnjié','11월 11일 솔로의 날','m'],['余额宝','Yú’ébǎo','알리페이의 소액 투자 상품','m'],
    ['学区房','xuéqūfáng','좋은 학교에 배정되는 지역의 집','m'],['催婚','cuīhūn','결혼을 재촉하다','m'],['耙耳朵','pā’ěrduo','쓰촨 말로 아내 말을 잘 듣는 남편','m'],['铁锅炖','tiěguōdùn','무쇠솥에 끓이는 동북식 찜','m'],
    ['红烧肉','hóngshāoròu','간장과 설탕에 조린 삼겹살','m'],['过云雨','guòyúnyǔ','갑자기 쏟아졌다 금세 그치는 비','m'],['乞巧','qǐqiǎo','칠석에 손재주를 빌던 풍습','m'],['闺蜜','guīmì','여자들 사이의 가장 친한 친구','m'],
    ['同桌','tóngzhuō','짝꿍','m'],['情书','qíngshū','연애편지','m'],['军训','jūnxùn','신입생이 받는 군사훈련','m'],['合租','hézū','함께 세 들어 살다','m'],['丈母娘','zhàngmǔniáng','장모','m'],['辞职','cízhí','사직하다','m'],
    ['失业','shīyè','실직하다','m'],['外卖','wàimài','배달 음식','m'],['直播','zhíbō','생방송을 하다','m'],['内卷','nèijuǎn','성과 없이 경쟁만 심해지는 상태','m'],['躺平','tǎngpíng','드러눕기. 경쟁을 내려놓고 최소한으로 사는 태도','m'],
    ['啃老','kěnlǎo','다 커서도 부모에게 얹혀살다','m'],['斗地主','dòu dìzhǔ','세 사람이 하는 중국 카드놀이','m'],['押金','yājīn','보증금','m'],['工资','gōngzī','월급. 임금','m'],['创业','chuàngyè','창업하다','m'],
    ['巫蛊','wūgǔ','인형이나 주술로 남을 저주하는 일','h'],['子贵母死','zǐ guì mǔ sǐ','아들이 태자가 되면 생모를 죽이던 북위의 제도','h'],['口蜜腹剑','kǒu mì fù jiàn','입에는 꿀, 배에는 칼. 겉과 속이 다름','h'],
    ['胡饼','húbǐng','서역에서 전해진 화덕 빵','h'],['教坊','jiàofāng','궁중 음악과 춤을 맡은 관청','h'],['雁塔题名','Yàntǎ tímíng','급제자가 대안탑에 이름을 남기던 일','h'],['监国','jiānguó','황제 대신 태자가 나라를 돌보다','h'],
    ['状元','zhuàngyuan','과거의 장원 급제자','h'],['宵禁','xiāojìn','밤에 다니지 못하게 하는 통행금지','h'],['折柳','zhéliǔ','버들가지를 꺾어 주며 이별하다','h'],['西市','Xīshì','장안의 서쪽 시장. 서역 상인이 모이던 곳','h'],
    ['知音','zhīyīn','속마음을 알아주는 벗','h'],['琵琶','pípa','비파. 네 줄 현악기','h'],['茱萸','zhūyú','수유. 중양절에 액막이로 꽂던 향이 강한 열매','h'],['登高','dēnggāo','중양절에 높은 곳에 오르다','h'],['修禊','xiūxì','물가에서 몸을 씻어 액을 막던 봄 풍습','h'],
    ['同心结','tóngxīnjié','사랑의 증표로 맺는 매듭','h'],['荔枝','lìzhī','여지. 양귀비가 좋아했다는 과일','h'],['译语人','yìyǔrén','당나라의 통역관','h'],['婚书','hūnshū','혼인을 약속하는 문서','h']
  ];
  /* 기존 용어 풀이에서 '(병음)' 이 분명한 것만 가져온다 */
  const PY=/\(([A-Za-zÀ-ʯḀ-ỿāēīōūǖǎěǐǒǔǚÀ-ž\s,'’-]+)\)/;
  const DICT=new Map(WORDS.map(([z,p,k,e])=>[z,{z,p,k,e}]));
  (window.STUDY?STUDY.GLOSS:[]).forEach((g,i)=>{const m=PY.exec(g.d[0]);if(!m||g.z.length>1||DICT.has(g.z[0])||!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(m[1]))return;
    const k=g.k[0]+'. '+g.d[0].replace(/\([^()]*[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]{2,}[^()]*\)/g,'').replace(/성뉘,\s*/,'').replace(/\s+\./g,'.').trim();
    DICT.set(g.z[0],{z:g.z[0],p:m[1].trim(),k:k.replace(/\.$/,''),e:i<16?'m':'h'})});
  const RE=new RegExp([...DICT.keys()].sort((a,b)=>b.length-a.length).join('|'),'g');

  const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(e){return{}}};
  const write=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=id=>document.getElementById(id);

  /* ── 모으기: 화면에 그려진 중국어 문장에서 찾는다 ── */
  const cut=(t,w)=>{if(t.length<=70)return t;const s=t.split(/(?<=[。！？])/).find(x=>x.includes(w))||t;return s.length<=90?s:s.slice(0,88)+'…'};
  const scan=root=>{
    if(!root||!S)return[];const book=read(),fresh=[];S.words=S.words||[];let dirty=false;
    const year=(root.querySelector('.hero .year')||{}).textContent||'',title=root.querySelector('.hero h2 .ko');
    root.querySelectorAll('.zh[lang="zh"]').forEach(el=>{const t=el.textContent;
      for(const m of t.matchAll(RE)){const w=m[0];if(!S.words.includes(w)){S.words.push(w);dirty=true}
        if(book[w])continue;const sib=[el.nextElementSibling,el.previousElementSibling].find(x=>x&&x.classList.contains('ko')),one=t.length<=70;
        book[w]={t:Date.now(),y:year.trim(),e:title?title.textContent:'',s:t===w?'':cut(t,w),k:one&&t!==w&&sib?sib.textContent:''};fresh.push(w)}});
    if(fresh.length){write(book);toast(fresh);badge()}
    return fresh;
  };
  let timer=0;
  const toast=ws=>{let t=$('wbtoast');if(!t){t=document.createElement('button');t.id='wbtoast';t.type='button';t.onclick=()=>{t.classList.remove('on');open()};document.body.appendChild(t)}
    const d=DICT.get(ws[0]);t.innerHTML=`📒 <b lang="zh">${d.z}</b> ${d.p}${ws.length>1?` 외 ${ws.length-1}개`:''}<span>단어장에 담겼어요</span>`;t.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('on'),3200)};
  const badge=()=>{const b=$('wbbtn');if(b)b.textContent=`生词本 · 단어장 ${Object.keys(read()).length||''}`.trim()};
  const col=()=>document.querySelector('#app .game>.col');
  const baseShow=show;show=c=>{const r=baseShow(c);try{scan(col())}catch(e){console.warn(e)}return r};
  const baseChoose=choose;choose=(c,o)=>{const r=baseChoose(c,o);try{if(scan(col()).length&&S)saveGame()}catch(e){console.warn(e)}return r};

  /* ── 보기 ── */
  const view={q:'',f:'all',hide:false};
  const say=w=>{if(!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);u.lang='zh-CN';u.rate=.85;const v=speechSynthesis.getVoices().find(x=>/^zh[-_]CN/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)};
  const plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f’'\s]/g,'').toLowerCase();
  const rows=()=>{const b=read(),q=plain(view.q.trim());
    return Object.keys(b).filter(w=>DICT.has(w)).map(w=>({...DICT.get(w),...{m:b[w]}})).filter(x=>(view.f==='all'||(view.f==='todo'?!x.m.ok:view.f==='ok'?x.m.ok:x.e===view.f))&&(!q||x.z.includes(view.q.trim())||plain(x.p).includes(q)||x.k.includes(view.q.trim()))).sort((a,c)=>(c.m.t||0)-(a.m.t||0))};
  const list=()=>{const R=rows(),b=read(),n=Object.keys(b).length;
    $('wb_n').textContent=`${n}개 모음 · 외운 단어 ${Object.values(b).filter(x=>x.ok).length}개 · 전체 ${DICT.size}개`;
    $('wb_list').innerHTML=R.length?R.map(x=>`<li class="${x.m.ok?'ok':''}"><div class="wb-h"><b lang="zh">${x.z}</b><i>${esc(x.p)}</i>${'speechSynthesis'in window?`<button type="button" data-say="${x.z}" aria-label="${x.z} 발음 듣기">🔊</button>`:''}<button type="button" class="wb-ok" data-ok="${x.z}" aria-pressed="${!!x.m.ok}">${x.m.ok?'✓ 외웠어요':'외움 표시'}</button></div>
      ${view.hide?`<button type="button" class="wb-peek" data-peek>뜻 보기</button>`:''}<div class="wb-d"${view.hide?' hidden':''}><p>${esc(x.k)}</p>${x.m.s?`<p class="wb-s" lang="zh">${esc(x.m.s).replaceAll(x.z,`<mark>${x.z}</mark>`)}</p>${x.m.k?`<p class="wb-k">${esc(x.m.k)}</p>`:''}`:''}${x.m.e?`<small>${esc([x.m.y,x.m.e].filter(Boolean).join(' · '))}</small>`:''}</div></li>`).join('')
      :`<li class="wb-0">${n?'조건에 맞는 단어가 없어요.':'아직 모은 단어가 없어요. 플레이하면서 만난 중국어 표현이 여기에 자동으로 담겨요.'}</li>`;
  };
  const csv=()=>{const q=t=>{t=String(t??'');if(/^[=+\-@\t]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'};
    const R=rows(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[['중국어','병음','뜻','예문','예문 뜻','나온 장면'],...R.map(x=>[x.z,x.p,x.k,x.m.s,x.m.k,[x.m.y,x.m.e].filter(Boolean).join(' · ')])].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));
    a.download='중국인생게임_단어장.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
  let back=null;
  const open=()=>{let m=$('wbmask');
    if(!m){m=document.createElement('div');m.id='wbmask';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','단어장');
      m.innerHTML=`<div id="wbbox"><div class="wb-top"><h3>단어장 <span lang="zh">生词本</span></h3><button type="button" id="wb_x" aria-label="닫기">✕</button></div><p id="wb_n"></p>
        <input id="wb_q" type="search" placeholder="중국어·병음·뜻 검색" aria-label="단어 검색"><div class="wb-f" role="group" aria-label="보기">${[['all','전체'],['todo','외울 단어'],['ok','외운 단어'],['m','현대극'],['h','시대극']].map(([k,t])=>`<button type="button" data-f="${k}">${t}</button>`).join('')}</div>
        <div class="wb-f"><button type="button" id="wb_hide" aria-pressed="false">뜻 가리기</button><button type="button" id="wb_csv">표 파일(CSV)로 저장</button></div><ul id="wb_list"></ul></div>`;
      document.body.appendChild(m);
      m.addEventListener('click',e=>{const t=e.target.closest('button');if(e.target===m||(t&&t.id==='wb_x'))return close();if(!t)return;const d=t.dataset;
        if(d.say)say(d.say);else if(d.ok){const b=read();if(b[d.ok]){b[d.ok].ok=b[d.ok].ok?0:1;write(b)}list();const n=m.querySelector(`[data-ok="${d.ok}"]`);if(n)n.focus({preventScroll:true})}
        else if(d.f){view.f=d.f;sync()}else if(t.id==='wb_hide'){view.hide=!view.hide;sync()}else if(t.id==='wb_csv')csv();
        else if('peek'in d){t.nextElementSibling.hidden=false;t.remove()}});
      $('wb_q').oninput=e=>{view.q=e.target.value;list()};
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('on'))close()})}
    back=document.activeElement;sync();m.classList.add('on');$('wb_x').focus()};
  const sync=()=>{document.querySelectorAll('#wbmask [data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===view.f));$('wb_hide').setAttribute('aria-pressed',view.hide);list()};
  const close=()=>{$('wbmask').classList.remove('on');if(back&&back.isConnected)back.focus()};
  const b=$('wbbtn');if(b){b.onclick=open;badge()}
  window.WORDBOOK={open,scan,DICT,read,endHTML:()=>{const n=(S.words||[]).length;return n?`<button class="btn ghost" id="wbend" type="button">📒 ${L([`이번 인생에서 만난 단어 ${n}개 보기`,`查看这一生遇到的${n}个词`],1)}</button>`:''}};
})();
