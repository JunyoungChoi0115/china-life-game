#!/usr/bin/env python3
from pathlib import Path
import sys

TARGET = Path("public/game/js/eras/beijing.js")
SOURCE_MARKER = "  EV('BJ_CP_star'"
END_MARKER = "\n);\n\nMODERN.inter.unshift("
NEW_IDS = ("BJ_CP_yuandan", "BJ_CP_train")

REPLACEMENT = r"""
  // 유리병 속의 별: 한 명에게 고정하지 않고 현재 인연 후보 최대 두 명에게 선택지를 제공
  EV('BJ_CP_star',2005,2006,s=>after(s,'책상 위의 38선'),s=>{
    const ids=romCands(s).slice(0,2);
    const romance=ids.map(id=>{
      const N=NM(s,id);
      return {
        rom:1,
        t:[`${N[0]}에게 행운의 별 병을 선물한다`,`送给${N[1]}一瓶幸运星`],
        fx:{hp:-1,bond:1},
        rel:{[id]:2},
        r:[`${N[0]}가 병을 두 손으로 받았다. 한참 동안 뚜껑을 열지 않았다.`,`对方双手接过玻璃瓶，许久没有打开瓶盖。`]
      };
    });
    return {
      k:'event',
      t:['유리병 속의 별','玻璃瓶里的星星'],
      h:[
        '2000년대 중국 학생들 사이에서는 색종이로 행운의 별(幸运星)이나 종이학(千纸鹤)을 접어 유리병에 가득 채워 선물하는 것이 유행이었다.',
        '2000年代，中国学生流行用彩纸折幸运星、千纸鹤，装满一玻璃瓶送人。'
      ],
      x:[[
        '문구점 앞에서 색종이 묶음을 들었다 놓았다 한다. 누구에게 어떤 마음을 전할지 쉽게 정하지 못했다.',
        '你在文具店门口拿起又放下一沓彩纸，迟迟决定不了要把心意送给谁。'
      ]],
      c:[
        ...romance,
        {norom:1,t:['친구들과 행운의 별을 접어 교실을 장식한다','和朋友们一起折幸运星装饰教室'],fx:{bond:2},rel:{best:1},r:['교실 창가에 별이 매달렸다. 시험 기간 내내 그 별을 보며 웃었다.','教室窗边挂满了星星。整个考试季，大家看到它都会笑。']},
        {norom:1,t:['카드와 초콜릿을 사서 마음을 대신 전한다','买张卡片和巧克力，把心意写在上面'],fx:{money:-1,bond:1},r:['짧은 카드 한 장이면 충분했다.','一张简短的卡片，就已经足够。']}
      ]
    };
  }),

  // 졸업 앨범: 2010년 엑스포 이후, 2011년 졸업·첫 직장 장면에 맞춰 배치
  EV('BJ_CP_gradbook',2011,2011,s=>after(s,'엑스포의 여름')&&isM(s,'guyan'),s=>{
    const ids=romCands(s).slice(0,2);
    const romance=ids.map(id=>{
      const N=NM(s,id);
      return {
        rom:1,
        t:[`${N[0]}에게 다음 봄에도 만나자고 적는다`,`在纪念册上写给${N[1]}：“明年春天再见。”`],
        fx:{bond:1},
        rel:{[id]:2},
        r:[`${N[0]}는 그 문장을 손가락으로 짚고 고개를 끄덕였다.`,`对方用手指轻轻点着那句话，点了点头。`]
      };
    });
    return {
      k:'event',
      t:['졸업 앨범의 마지막 장','毕业纪念册的最后一页'],
      h:[
        '중국 학생들은 졸업할 때 동기부(同学录)나 졸업 앨범에 서로의 연락처와 한마디를 적어 주곤 했다.',
        '中国学生毕业时，会在同学录、毕业纪念册上互相留下联系方式和寄语。'
      ],
      x:[[
        '졸업을 앞두고 앨범의 마지막 빈 장이 돌아왔다. 누군가에게는 연락처를, 누군가에게는 오래 기억할 말을 남길 수 있다.',
        '临近毕业，纪念册最后一页空白传到了你手里。你可以留下联系方式，也可以写下一句值得长久记住的话。'
      ]],
      c:[
        ...romance,
        {norom:1,t:['단짝들과 단체 사진을 붙이고 연락처를 교환한다','贴上和好友们的合照，互留联系方式'],fx:{bond:2},rel:{best:1},r:['사진 뒷면에 모두의 새 주소와 전화번호를 적었다.','照片背面写满了大家新的住址和电话号码。']},
        {norom:1,t:['마지막 장을 비워 두고 미래의 나에게 편지를 쓴다','把最后一页留白，给未来的自己写封信'],fx:{dream:2},r:['언젠가 이 앨범을 다시 펼칠 날을 생각하며 봉투를 접었다.','想到某天还会重新翻开这本纪念册，你把信封仔细折好。']}
      ]
    };
  }),

  // 원단 문예 공연: 2005년 학기 종료 뒤, 2006년 새해 첫 장면에 배치
  EV('BJ_CP_yuandan',2006,2006,s=>after(s,'문과냐 이과냐'),s=>{
    const ids=romCands(s).slice(0,2);
    const romance=ids.map(id=>{
      const N=NM(s,id);
      return {
        rom:1,
        t:[`${N[0]}와 듀엣을 부른다`,`和${N[1]}一起合唱`],
        fx:{bond:1},
        rel:{[id]:2},
        r:[`공연이 끝난 뒤 ${N[0]}가 이어폰 한쪽을 건넸다. 같은 노래를 들으며 운동장을 한 바퀴 걸었다.`,`演出结束后，对方递来一只耳机。你们听着同一首歌，在操场上走了一圈。`]
      };
    });
    return {
      k:'event',
      meet:['wenyan','anxi'],
      t:['원단 문예 공연','元旦文艺汇演'],
      h:[
        '중국 학교에서는 양력 설(元旦)을 앞두고 반별 장기자랑과 문예 공연을 연다. 학생들은 노래와 춤, 진행을 맡으며 한 해를 마무리했다.',
        '中国学校常在元旦前举办文艺汇演，学生通过歌舞和主持节目，为这一年收尾。'
      ],
      x:[[
        '새해 공연을 앞두고 방송부 원옌 선배가 대본을 정리한다. 전학생 안시는 무대 뒤에서 순서를 기다리고 있다. 반 대표 공연의 파트너를 정해야 한다.',
        '新年汇演即将开始，广播站的温言学姐正在整理主持稿。转学生安溪独自站在后台，等待上场。班级节目还缺一位搭档。'
      ]],
      c:[
        ...romance,
        {norom:1,t:['안시에게 무대에 함께 서자고 먼저 말을 건다','主动邀请安溪一起上台'],fx:{bond:1},rel:{anxi:2},r:['안시는 잠시 망설이다가 고개를 끄덕였다. 무대 위에서는 생각보다 환하게 웃었다.','安溪犹豫了一下，还是点了头。站上舞台后，她笑得比想象中灿烂。']},
        {norom:1,t:['원옌 선배의 방송 원고와 진행을 돕는다','帮温言学姐修改主持稿并负责串场'],fx:{dream:1},rel:{wenyan:2},r:['선배가 마지막 인사에 당신의 이름을 넣었다.','学姐把你的名字加进了最后的谢幕词。']}
      ]
    };
  }),

  // 하늘길 열차: 고3의 여름을 마친 뒤 대학 진학 전 첫 여름에 발생
  EV('BJ_CP_train',2007,2007,s=>after(s,'고3의 여름'),s=>{
    const ids=romCands(s).slice(0,2);
    const romance=ids.map(id=>{
      const N=NM(s,id);
      return {
        rom:1,
        t:[`${N[0]}를 만나러 간다`,`去见${N[1]}`],
        fx:{bond:2,dream:1},
        rel:{[id]:2},
        r:[`역 플랫폼에서 ${N[0]}가 먼저 손을 흔들었다. 시험이 끝난 뒤에야 할 수 있는 이야기가 남아 있었다.`,`站台上，对方先向你挥了挥手。考试结束后，还有许多话终于可以慢慢说了。`]
      };
    });
    return {
      k:'event',
      meet:['best'],
      t:['하늘길 열차','天路列车'],
      h:[
        '2006년 7월 1일 칭하이 거얼무와 티베트 라싸를 잇는 칭짱(青藏)철도가 개통되었다. 고도가 높은 지역을 달리는 이 노선은 새로운 여행의 상징이 되었다.',
        '2006年7月1日，连接青海格尔木与西藏拉萨的青藏铁路全线通车，成为高原旅行的新象征。'
      ],
      x:[[
        '고고를 마친 첫 여름. 단짝이 기차표 두 장을 흔들며 묻는다. “라싸에 갈래, 아니면 집에서 쉴래?” 휴대전화에는 누군가의 메시지도 와 있다.',
        '高考结束后的第一个夏天。好友晃着两张火车票问：“去拉萨，还是回家休息？”与此同时，手机里也收到了一条消息。'
      ]],
      c:[
        ...romance,
        {norom:1,t:['단짝과 칭짱열차를 타고 라싸로 떠난다','和好友搭乘青藏铁路前往拉萨'],fx:{dream:2,bond:2},rel:{best:2},set:['tibet'],r:['해발 5천 미터에서 둘은 숨이 차서 웃기만 했다.','在海拔五千米的高原上，你们喘得只能相视而笑。']},
        {norom:1,t:['혼자 집에서 쉬며 다음 학기를 준비한다','独自在家休息，为新学期做准备'],fx:{hp:2},r:['3년 만에 처음으로 알람 없이 잤다.','三年来第一次没有设闹钟，一觉睡到天亮。']}
      ]
    };
  })
"""

def fail(msg):
    print(f"오류: {msg}", file=sys.stderr)
    raise SystemExit(1)

if not TARGET.exists():
    fail(f"{TARGET} 파일을 찾지 못했습니다. 저장소 루트에서 실행하세요.")

src = TARGET.read_text(encoding="utf-8")

if any(event_id in src for event_id in NEW_IDS):
    fail("신규 이벤트 ID가 이미 있습니다. 중복 적용을 막기 위해 중단했습니다.")

if src.count(SOURCE_MARKER) != 1:
    fail("BJ_CP_star 시작 위치를 정확히 하나 찾지 못했습니다. 현재 파일 버전이 예상과 다릅니다.")

start = src.index(SOURCE_MARKER)
end = src.find(END_MARKER, start)
if end < 0:
    fail("MODERN.inter.push 종료 위치를 찾지 못했습니다. 현재 파일을 덮어쓰지 않았습니다.")

updated = src[:start] + REPLACEMENT.rstrip() + src[end:]

# 기존 핵심 이벤트와 엔진 구조가 보존됐는지 확인
for required in ("BJ_CP_apple", "BJ_CP_letter", "BJ_CP_steal", "MODERN.inter.unshift"):
    if required not in updated:
        fail(f"필수 기존 항목 {required}이 사라졌습니다.")

if updated.count("BJ_CP_star") != 1 or updated.count("BJ_CP_gradbook") != 1:
    fail("기존 이벤트 ID가 중복되거나 누락되었습니다.")

TARGET.write_text(updated, encoding="utf-8")
print("완료: beijing.js에 캠퍼스 고유 이벤트 2개를 추가하고 기존 이벤트 2개의 후보·시점을 보완했습니다.")
print("변경 파일: public/game/js/eras/beijing.js")
print("보존 확인: BJ_CP_apple / BJ_CP_letter / BJ_CP_steal")
print("추가: BJ_CP_yuandan / BJ_CP_train")
print("보완: BJ_CP_star(후보 동적화) / BJ_CP_gradbook(2011년 이동·후보 동적화)")
