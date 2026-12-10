/* 파이썬 — 실험실 목록(공유)
 * 허브의 장 목록과, 각 문서 아래의 이전·홈·다음 이동줄, 좌측 차례가 모두 이 목록 하나를 봅니다.
 * 새 문서는 tools/doc_register.py 로 한 줄 추가합니다. 이전·다음 순서 = 이 배열의 순서(0001(0장 인트로) → 0002(1장) → … → 0017(16장)).
 * order: '0장' 또는 'N장'(N = 1~16, 허브의 장 행에 대응).
 */
window.ADP_LABS = [
  { no:'0001', href:'labs/0001-py00-intro.html', part:'파이썬', type:'시작', order:'0장',
    title:'파이썬 — 코드를 한 줄씩 따라가며 배웁니다', sub:'0장 · 코드 한 줄씩 따라가기',
    desc:'파이썬이 어디서 왔는지 영상으로 보고, 코드가 한 줄씩 실행될 때 이름표와 값이 바뀌는 모습을 따라가 본 뒤, 영상 속 코드 두 줄(반복과 리스트)을 읽고, 왜 하필 파이썬인지와 열여섯 장의 길을 봅니다.',
    done:true },
  { no:'0002', href:'labs/0002-py01-variables-types.html', part:'파이썬', type:'기초', order:'1장',
    title:'변수와 값 — 이름표, 계산, 글자, 입력', sub:'1장 · 변수·연산·문자열·입력',
    desc:'값에는 종류(타입)가 있다는 것에서 출발해 정수 나눗셈과 나머지, 소수 계산의 마지막 자리 어긋남, 문자열 자르기, 입력과 형변환을 코드 한 줄씩 따라가고 구구단 첫 프로그램을 완성합니다.',
    done:true },
  { no:'0003', href:'labs/0003-py02-collections.html', part:'파이썬', type:'기초', order:'2장',
    title:'리스트·튜플·집합·딕셔너리', sub:'여러 값을 담는 상자',
    desc:'별칭과 복사, 중복 없애기, 키로 찾기, 컴프리헨션, 견준 횟수로 자료구조 고르기를 코드 한 줄씩 따라갑니다.',
    done:true },
  { no:'0004', href:'labs/0004-py03-control-functions.html', part:'파이썬', type:'기초', order:'3장',
    title:'조건·반복·함수·람다', sub:'스스로 고르고 되풀이하고 이름을 붙입니다',
    desc:'if·elif·else, for와 while, break·continue, 함수와 호출 상자, 지역·전역 이름과 기본값 함정, 람다와 map·filter·sorted를 코드 한 줄씩 따라갑니다.',
    done:true },
  { no:'0005', href:'labs/0005-py04-classes-modules.html', part:'파이썬', type:'기초', order:'4장',
    title:'클래스·상속·매직 메서드·모듈', sub:'값의 종류를 직접 만들고 코드를 파일로 나눕니다',
    desc:'클래스와 객체, self, 상속과 super, 매직 메서드, 모듈·import, 패키지·pip·가상환경을 코드 한 줄씩 따라가며 배웁니다',
    done:true },
  { no:'0006', href:'labs/0006-py05-modern-python.html', part:'파이썬', type:'문법', order:'5장',
    title:'현대 파이썬 문법', sub:'f-string·타입 힌트·데이터클래스·match·예외·제너레이터',
    desc:'f-string 서식, 타입 힌트, 데이터클래스, match 문, try·except·finally 와 with, 제너레이터를 코드 한 줄씩 따라가며 배웁니다',
    done:true },
  { no:'0007', href:'labs/0007-py06-numpy.html', part:'파이썬', type:'라이브러리', order:'6장',
    title:'NumPy 배열 — 만들기·고르기·브로드캐스팅·벡터화·축', sub:'숫자 묶음을 한 번에 계산합니다',
    desc:'ndarray 의 shape·dtype, 슬라이스·마스크와 뷰·복사, 브로드캐스팅 규칙, 벡터화와 시간 비교, axis 를 코드 한 줄씩 따라가며 배웁니다',
    done:true },
  { no:'0008', href:'labs/0008-py07-linear-algebra.html', part:'파이썬', type:'라이브러리', order:'7장',
    title:'선형대수 — 행렬곱·전치·내적·역행렬·고유값', sub:'NumPy 로 곱하고 풀고 방향 찾기',
    desc:'행렬곱 @ 의 한 칸, 전치와 reshape, 내적과 노름, 역행렬과 solve, 고유값과 고유벡터를 코드 한 줄씩과 직접 만지는 실험으로 배웁니다',
    done:true },
  { no:'0009', href:'labs/0009-py08-pandas.html', part:'파이썬', type:'라이브러리', order:'8장',
    title:'pandas — 표를 다루는 그릇', sub:'DataFrame·Series · 선택·필터 · groupby · 결측치 · 모델 입력',
    desc:'이름 붙은 표를 만들고, 조건으로 거르고, 묶어 계산하고, 빈칸을 손봐서 모델에 넘기는 과정을 코드 한 문장씩 따라갑니다',
    done:true }
];
