export const pieces=[
 {slug:'korea',pose:[-.37,.47,1.56],light:1.08,accent:'#ffda93'},
 {slug:'east-asia',pose:[-.36,.22,1.58],light:1.08,accent:'#ffb58f'},
 {slug:'islam',pose:[-.32,.04,1.56],light:1.12,accent:'#a0efdb'},
 {slug:'india',pose:[-.55,.4,1.30],light:1.03,accent:'#ffbe79'},
 {slug:'orient',pose:[-.38,.16,1.58],light:.95,accent:'#ffdb95'},
 {slug:'africa',pose:[-.5,.78,1.62],light:1.08,accent:'#ffb561'},
 {slug:'americas',pose:[-.48,.24,1.23],light:.94,accent:'#b6e8ab'},
 {slug:'silk-road',pose:[-.98,.11,1.49],light:1.02,accent:'#ffd59a'}
];

const labels=[
 // gallery / work / short title / guide / link to the original interactive exhibit
 ['한국관','Korea','해시계','Bowl sundial','그림자로 읽는 시간','Time in a shadow',
  '그릇 안쪽의 곡면을 따라 시선을 옮겨 보세요. 해가 높이 뜨면 땅 위의 그림자는 어떻게 달라질까요?',
  'Look inside the bowl. As the sun rises higher in the sky what happens to the shadow on the ground?',
  '세종의 하늘','The sky of King Sejong',2,2,'#071a30','#6abce5','앙부일구에서 착안한 조형물입니다. 원리 실험에서는 평지에 세운 막대를 사용합니다.','Inspired by the Angbu-ilgu. The experiment uses a vertical rod on level ground.'],
 ['동아시아관','East Asia','주판','Abacus','구슬 한 알의 값','The value of a bead',
  '구슬의 값은 자리에 따라 달라집니다. 같은 구슬을 한 칸 왼쪽으로 옮기면 값이 몇 배가 될까요?',
  'The same bead can have very different values. What changes when you shift it one column to the left?',
  '와산과 산가쿠','Wasan and sangaku',4,4,'#261019','#f87658','주판을 재해석한 조형물입니다. 윗알과 아랫알의 쓰임은 원리 실험에서 확인할 수 있습니다.','A sculptural abacus. Use the diagram to see the upper and lower beads of a soroban.'],
 ['이슬람과 아랍관','Islamic world','별의 관측기','Star dial','지평선에서 별까지','A star above the horizon',
  '관측 기구의 고리와 둥근 판을 찾아보세요. 별이 얼마나 높이 떠 있는지 각도로 나타낼 수 있습니다.',
  'Find the ring and the circular dial. An angle can tell us how high a star appears in the sky.',
  '빛과 하늘','Light and sky',3,3,'#041f24','#30d5c2','아스트롤라베에서 착안한 조형물입니다. 눈금과 장식은 실제 관측에 쓸 수 없습니다.','Inspired by the astrolabe. Its markings are decorative.'],
 ['인도관','India','제단','Altar','줄로 세운 직각','A right angle in a rope',
  '돌을 쌓기 전에 네 모서리부터 잡아야 합니다. 길이를 표시한 줄 하나로 직각을 만들 수 있을까요?',
  'Before placing the stones you need the corners. Can a single marked rope give you a right angle?',
  '줄로 그린 제단','Altars drawn with rope',1,2,'#301120','#fa8948','제단을 쌓는 장면을 상상한 건축 모형입니다. 세 변의 길이와 각도의 관계를 탐구해 보세요.','An imagined altar. Explore how the side lengths determine the angle.'],
 ['고대 오리엔트관','Ancient Near East','점토판','Clay tablet','흙에 남긴 수','Numbers in clay',
  '진흙이 굳기 전에 작은 자국을 눌러 남겼습니다. 60개를 한 묶음으로 세면 73은 어떻게 나뉠까요?',
  'Marks were pressed into soft clay. How would you group 73 objects if you counted in sixties?',
  '점토판의 교실','A classroom in clay',1,3,'#26180f','#efa64e','점토판 표면의 무늬는 장식입니다. 원리 실험은 자리값을 보여 주는 현대식 도해입니다.','The marks are decorative. The experiment uses a modern place-value diagram.'],
 ['아프리카관','Africa','씨앗 셈판','Seed board','한 알씩 옮기는 셈','Counting seed by seed',
  '한 칸에 담긴 씨앗을 집어 다음 칸부터 하나씩 놓습니다. 달라지는 수와 그대로인 수를 찾아보세요.',
  'Take the seeds from one pit and sow them one by one. Which numbers change and which stay the same?',
  '만칼라와 씨앗의 셈','Mancala and seeds',5,1,'#26130d','#e87c37','만칼라에서 착안한 네 칸 모형입니다. 실험에서는 씨앗을 나누는 동작만 다룹니다.','A four-pit study inspired by mancala. The experiment isolates the act of sowing.'],
 ['고대 아메리카관','Ancient Americas','계단식 신전','Stepped temple','하늘을 향한 계단','Steps to the sky',
  '계단을 따라 시선을 한 층씩 올려 보세요. 마야 숫자도 아래에서 위로 자리를 쌓아 큰 수를 나타냅니다.',
  'Follow the steps upward. Maya numerals also stack positions from bottom to top to express larger numbers.',
  '점과 막대와 0','Dots and bars and zero',1,2,'#06231f','#77de91','마야 신전을 떠올리며 만든 모형입니다. 원리 실험에서는 일반적인 20진법을 다룹니다.','An imagined Maya temple. The numeral activity uses ordinary base twenty.'],
 ['지식의 길','Silk Road','대상 행렬의 낙타','Caravan camel','셈법이 건너온 길','How numbers travelled',
  '등에 실린 짐꾸러미를 살펴보세요. 한 권의 셈책이 여러 도시를 거쳐 전해지는 길은 몇 갈래일까요?',
  'Look at the bundles on the saddle. How many paths might a mathematics book take through a network of towns?',
  '길의 그물','A network of roads',1,1,'#14112f','#b29dfa','교역로를 상상한 조형물입니다. 실험 속 도시는 경로를 세기 위해 만든 가상의 지점입니다.','An imagined caravan. The experiment uses a fictional network of waypoints.']
];
const spot=[
 [[3,'막대 몇 개로 세 자리 수를 나타낼 수 있을까요?'],[2,'오목한 면에 그림자가 남긴 자취를 따라가 보세요.'],[1,'두 방진을 포개면 같은 짝이 몇 번 나타날까요?'],[5,'조합론의 문제에 기하학을 쓰면 무엇이 보일까요?']],
 [[2,'산가지로 나타낸 두 조건을 함께 만족하는 값은 얼마일까요?'],[1,'변의 수를 두 배로 늘리면 원과의 틈은 어떻게 될까요?'],[2,'삼각형의 한 줄에서 양 끝의 수는 왜 같을까요?'],[4,'같은 구슬을 다른 자리에 놓아 보세요.'],[3,'무작위로 움직이는 점에도 규칙이 있을까요?']],
 [[4,'두 수가 서로의 진약수의 합이 되는지 살펴보세요.'],[2,'빈 모서리에는 어떤 정사각형이 필요할까요?'],[3,'지평선과 시선이 이루는 각을 찾아보세요.'],[1,'두 곡선의 교점은 방정식과 어떻게 이어질까요?'],[1,'원주율의 자릿수를 늘리려면 무엇을 더 잘게 나눠야 할까요?'],[1,'팔각별을 돌리면 처음과 겹치는 순간이 몇 번일까요?']],
 [[2,'세 변의 길이로 직각을 확인해 보세요.'],[2,'수를 적을 때 빈자리를 어떻게 표시할까요?'],[3,'현의 절반을 그리면 어떤 직각삼각형이 생길까요?'],[1,'빚에서 빚을 빼면 어떤 수가 남을까요?'],[4,'마지막 음절의 길이에 따라 경우를 나눠 보세요.'],[1,'항을 하나씩 더할 때 합은 어느 쪽으로 움직일까요?'],[3,'1729를 두 세제곱수의 합으로 두 번 만들어 보세요.']],
 [[3,'점토에 찍힌 같은 모양의 흔적을 찾아보세요.'],[1,'60을 넘을 때 어떤 자리가 바뀌나요?'],[1,'한 변과 대각선의 비를 근삿값으로 읽어 보세요.'],[3,'두 배로 만든 줄 가운데 어느 줄을 더해야 할까요?'],[1,'분자가 1인 서로 다른 분수로 같은 양을 만들어 보세요.'],[1,'높이가 같을 때 밑면이 넓어지면 경사는 어떻게 될까요?']],
 [[3,'같은 시각에 잰 두 그림자는 무엇을 알려 줄까요?'],[2,'새김 자국을 어떤 기준으로 묶어 읽을 수 있을까요?'],[4,'가로와 세로의 합을 비교해 보세요.'],[3,'연필을 떼지 않고 지날 수 있는 길을 찾아보세요.'],[2,'씨앗이 움직여도 그대로인 수는 무엇일까요?'],[2,'띠를 밀거나 뒤집어도 같은 무늬가 남을까요?']],
 [[2,'맨 아래 칸의 수가 19에서 20이 되면 어느 칸에 점을 찍을까요?'],[1,'20 대신 18을 곱하는 자리를 찾아보세요.'],[3,'260일과 365일이 다시 겹치는 날은 언제일까요?'],[2,'584일과 365일이 만나는 가장 짧은 주기를 찾아보세요.'],[2,'매듭의 모양과 높이는 각각 무엇을 나타낼까요?'],[3,'둥근 계단밭의 반지름과 둘레를 비교해 보세요.']],
 [[1,'한 도시를 거치지 않으면 어떤 길이 남을까요?'],[3,'수열에서 앞선 두 수와 다음 수의 관계를 찾아보세요.'],[4,'기하학의 용어는 언어가 바뀌며 어떻게 달라졌을까요?'],[2,'9로 나눈 나머지가 같아도 틀린 답이 있을까요?'],[1,'다른 곳의 천문 기록을 옮길 때 무엇을 바꿔야 할까요?']]
];
// A second viewing angle is chosen to make the important feature legible.
const views=[
 ['그릇 안쪽 보기','Inside the bowl',0,1.05,1.04],
 ['구슬 정면 보기','Face the beads',0,.01,1.07],
 ['둥근 판 정면 보기','Face the dial',0,0,1.1],
 ['제단 위에서 보기','Look down on the altar',0,1.48,1.04],
 ['점토판 정면 보기','Face the tablet',0,0,1.05],
 ['씨앗 칸 내려다보기','Look into the pits',0,1.47,1.03],
 ['계단 정면 보기','Face the steps',0,.16,1.03],
 ['짐꾸러미 옆에서 보기','See the saddle in profile',-1.57,.19,1.02]
];
pieces.forEach((p,i)=>{
 const [hall,enHall,object,enObject,title,enTitle,intro,enIntro,stop,enStop,room,ex,ink,tint,note,enNote]=labels[i];
 Object.assign(p,{i,hall,enHall,object,enObject,title,enTitle,intro,enIntro,stop,enStop,room,ex,ink,tint,note,enNote,spot:spot[i],view:views[i],size:[1,1.15,1,1.05,1.09,1.23,1.02,1.08][i],foot:[.86,.78,.95,.84,.77,.72,.91,.8][i]});
});
