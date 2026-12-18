/* '계약 만료를 앞둔 방'(2022): 자가·가족 집에 사는 사람에게는 집주인이 없다.
   그런 경우에는 연인(없으면 가까운 친구)이 사는 집의 임대 갱신 이야기로 바꿔 보여 준다. */
(()=>{
  const sc=(typeof MODERN!=='undefined'&&MODERN.scenes||[]).find(e=>e.id==='BJ_scene_2022_housing_choice');
  if(!sc)return;
  const noLandlord=s=>{const l=s.modernLife||{};return !!l.homeOwned||['owned','family'].includes(l.housing)||(s.f&&s.f.has('house'))};
  const who=s=>{const P=typeof curP==='function'?curP(s):null;const id=P&&s.rel[P]&&!s.rel[P].gone?P:'best';return{id,partner:id===P}};
  const orig=sc.c.map(o=>({...o,if:s=>!noLandlord(s)&&(o.if?o.if(s):true)}));
  const X0=sc.x[0];
  sc.x=[s=>{
    if(!noLandlord(s))return X0;
    const{id,partner}=who(s),N=NM(s,id);
    return[`${partner?'연인 ':'가까운 친구 '}${N[0]+josa(N[0],'가')} 사는 집의 집주인이 계약 갱신 때 월세를 올리겠다고 했다. 내 집이 있는 만큼 나는 걱정이 없지만, ${N[0]+josa(N[0],'는')} 보증금과 이사 비용을 따져 보며 한숨을 쉰다.`,
      `${partner?'恋人':'好朋友'}${N[1]}租住的房子，房东说续租时要涨房租。你自己有房住不用愁，但${N[1]}正掂量着押金和搬家费，叹着气。`]}];
  const mk=(t,fx,run,r)=>({t,fx,run,if:noLandlord,r});
  sc.c=[...orig,
    mk(['월세 인상분을 일부 보태 준다 · 현금 −600','帮忙承担一部分涨租 · 现金-600'],{cash:-600,bond:1},x=>{const{id}=who(x);if(x.rel[id])addRelPts(x,id,1)},['"갚을게." "괜찮아." 짧은 대화였지만, 부담을 같이 나눈다는 느낌이 남았다.','“我会还你的。”“不用。”对话很短，却留下了一起分担的感觉。']),
    mk(['"우리 집에서 같이 살자"고 제안한다','提议“搬来我家一起住吧”'],{bond:2,money:1},x=>{const{id,partner}=who(x);if(x.rel[id])addRelPts(x,id,2);if(partner)x.modernLife.cohabitation='together'},['짐을 옮기는 날, 상자가 생각보다 많았다. 월세는 사라졌지만 함께 쓰는 공간의 규칙은 새로 정해야 한다.','搬家那天，箱子比想象中多。房租省了，但共用空间的规矩得重新商定。']),
    mk(['더 저렴하고 가까운 집을 함께 알아봐 준다','陪着一起找更便宜、离得近的房子'],{dream:1,hp:-1},x=>{const{id}=who(x);if(x.rel[id])addRelPts(x,id,1)},['주말 내내 매물을 보러 다녔다. 힘들었지만 마음에 드는 방을 하나 찾았고, 계약서는 둘이 같이 읽었다.','整个周末都在看房。很累，但找到了一间满意的，合同也是两人一起读的。']),
    mk(['스스로 정하도록 응원만 하고 지켜본다','只在一旁鼓励，让对方自己决定'],{hp:1},x=>{},['도움을 청하면 언제든 나서겠다고 말해 두었다. 결정은 본인의 몫이라는 걸 서로 알고 있었다.','你说有需要随时开口。两人都清楚，决定终究是对方自己的事。'])
  ];
})();
