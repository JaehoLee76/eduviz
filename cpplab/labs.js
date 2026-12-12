/* C++ — 실험실 목록(공유)
 * 허브의 장 목록과, 각 문서 아래의 이전·홈·다음 이동줄, 좌측 차례가 모두 이 목록 하나를 봅니다.
 * 새 문서는 tools/doc_register.py 로 한 줄 추가합니다. 이전·다음 순서 = 이 배열의 순서(0001(0장 인트로) → 0002(1장) → … → 0018(17장)).
 * order: '0장' 또는 'N장'(N = 1~17, 허브의 장 행에 대응).
 */
window.ADP_LABS = [
  { no:'0001', href:'labs/0001-cpp00-intro.html', part:'C++', type:'시작', order:'0장',
    title:'C++ — 코드 한 줄이 메모리에서 하는 일을 봅니다', sub:'0장 · 컴파일 · 메모리의 칸 · 왜 C++ 인가',
    desc:'코드가 번역을 거쳐 실행 파일이 되는 과정, 변수가 메모리의 칸이라는 것, for 문이 벡터를 채워 가는 모습을 코드 한 줄씩 따라가고, 쓰는 만큼만 비용을 내는 설계와 열일곱 장의 길을 봅니다',
    done:true },
  { no:'0002', href:'labs/0002-cpp01-io-overloading.html', part:'C++', type:'기초', order:'1장',
    title:'입출력·오버로딩·기본 인자·inline·이름공간 — 컴파일러가 고르고 채우고 찾습니다', sub:'1장 · cout·cin · 함수 오버로딩 · 기본 인자 · 매크로와 inline · namespace',
    desc:'cin 이 값을 읽는 과정, 같은 이름의 함수 중 컴파일러가 하나를 고르는 규칙, 기본 인자가 채워지는 때, 매크로의 함정과 inline, 이름공간이 이름 충돌을 막는 방법을 직접 바꿔 가며 확인합니다',
    done:true },
  { no:'0003', href:'labs/0003-cpp02-references-heap.html', part:'C++', type:'기초', order:'2장',
    title:'참조자와 힙 — 같은 칸에 이름을 하나 더 붙이고, 빌린 칸을 돌려줍니다', sub:'2장 · bool · 참조자 · new/delete · const 참조',
    desc:'같은 칸의 다른 이름인 참조자, 값 전달과 참조 전달(swap), 힙에서 빌리고 돌려주는 new/delete, const 참조와 참조자·포인터 비교를 코드 한 줄씩 따라갑니다',
    done:true },
  { no:'0004', href:'labs/0004-cpp03-classes-encapsulation.html', part:'C++', type:'기초', order:'3장',
    title:'구조체에서 클래스로 — 데이터와 함수를 한 덩어리로 묶고, 문을 달아 지킵니다', sub:'3장 · 구조체 · 클래스 · 접근 제어 · 캡슐화',
    desc:'구조체와 클래스, 객체의 메모리 모양과 패딩, 멤버함수와 점 연산자, private 와 public 접근 제어, 규칙을 검사하는 함수로 값을 지키는 캡슐화를 코드 한 줄씩 따라갑니다',
    done:true },
  { no:'0005', href:'labs/0005-cpp04-ctor-dtor.html', part:'C++', type:'기초', order:'4장',
    title:'생성자와 소멸자 — 객체가 태어나는 순간과 사라지는 순간을 코드가 맡습니다', sub:'4장 · 생성자 · 소멸자 · 이니셜라이저 리스트 · this',
    desc:'객체가 만들어질 때 불리는 생성자, 사라질 때 불리는 소멸자와 수명, 객체 배열의 생성과 역순 소멸, 이니셜라이저 리스트와 초기화 순서의 함정, this 와 메서드 연쇄를 호출 기록으로 따라갑니다',
    done:true },
  { no:'0006', href:'labs/0006-cpp05-copy.html', part:'C++', type:'기초', order:'5장',
    title:'복사 — 객체를 베낄 때 무슨 일이 일어나고, 어떻게 두 번 지워지지 않게 하는가', sub:'5장 · 복사 생성자 · 얕은·깊은 복사 · 대입 연산자 · copy-and-swap · 3의 법칙',
    desc:'복사 생성자, 포인터 멤버가 있을 때 주소만 베끼는 얕은 복사와 가리키는 곳까지 베끼는 깊은 복사, 대입 연산자와 자기 대입, 복사가 일어나는 시점, copy-and-swap, 3의 법칙을 메모리 그림으로 따라갑니다',
    done:true },
  { no:'0007', href:'labs/0007-cpp06-static-const.html', part:'C++', type:'기초', order:'6장',
    title:'클래스에 딸린 규칙 — 하나뿐인 칸, 읽기만 하는 함수, 속을 보여 주는 친구', sub:'6장 · static 멤버 · const 멤버함수 · const 오버로딩 · mutable · friend · 정적 초기화 순서',
    desc:'static 멤버변수와 멤버함수, const 멤버함수와 const 오버로딩, mutable, friend, 정적 초기화 순서 문제를 메모리 그림과 실제 번역 결과로 따라갑니다',
    done:true },
  { no:'0008', href:'labs/0008-cpp07-inheritance.html', part:'C++', type:'객체지향', order:'7장',
    title:'상속 — 부모 부분·protected·생성과 소멸 순서·이름 가림·is-a', sub:'7장 · 상속 · protected · 생성/소멸 순서 · 이름 가림 · is-a',
    desc:'자식 객체 안의 부모 부분, protected 와 상속 방식, 부모부터 채우는 생성 순서와 역순 소멸, 값으로 넘길 때의 객체 잘림, 이름 가림과 using, 포인터 타입에 따라 갈리는 비가상 호출, 정사각형-직사각형 상속이 깨지는 모습과 합성 대안을 메모리 그림과 실제 번역 결과로 따라갑니다',
    done:true },
  { no:'0009', href:'labs/0009-cpp08-virtual.html', part:'C++', type:'객체지향', order:'8장',
    title:'가상 함수 — 포인터에 적힌 타입이 아니라 진짜 객체가 대답합니다', sub:'8장 · virtual · 가상 함수 표 · override·final · 추상 클래스 · 가상 소멸자 · 다형성 · NVI',
    desc:'virtual 과 동적 바인딩, 가상 함수 표, override 와 final, 순수 가상함수와 추상 클래스, 가상 소멸자, 다형성과 unique_ptr 모음, NVI, 가상 함수의 기본 인자 함정을 메모리 그림과 실제 번역 결과로 따라갑니다',
    done:true }
];
