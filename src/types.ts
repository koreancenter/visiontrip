export interface ScheduleEvent {
  id: string;
  title: string;          // 사역/일정명
  date: string;           // YYYY-MM-DD
  startTime: string;      // HH:mm
  endTime: string;        // HH:mm
  location: string;       // 장소/사역지명
  contact: string;        // 연락처
  memo: string;           // 사역 내용 및 은혜 나눔 (마크다운 지원)
  category: '사전훈련/기도' | '출입국/이동' | '현지사역(VBS/전도)' | '사역지탐방/교제' | '영적결산/집회' | string;
  status: '준비중' | '진행예정' | '진행중' | '완료';
  order?: number;         // 당일 일정 순서
  assignedStaff?: string; // 담당 사역자/팀원
  venueId?: string;       // 연계 선교지 ID
  vendorId?: string;      // 연계 협력 선교사 ID
  isArchived?: boolean;   // 보관 처리 여부
  archivedAt?: string;    // 보관 일시 (ISO string)
  documentContent?: string; // 원본 문서 입력 텍스트
  qtPassage?: string;     // 큐티/말씀 본문
  prayerTopic?: string;   // 중보기도 제목
}

export interface Attendee {
  id: string;
  name: string;           // 팀원 성명
  englishName?: string;   // 여권 영문 성명
  dateOfBirth?: string;   // 생년월일 (YYYY-MM-DD)
  organization: string;   // 소속 교회/부서 (예: 할렐루야교회 청년부, 대학선교회)
  position: string;       // 직분/역할 (예: 전도사, 청년회장, 조장, 부원)
  role: '인솔목회자/팀장' | '총무/행정' | '회계/재정' | '찬양/예배' | '사역팀(VBS/전도)' | '미디어/기록' | '의료/보건' | '통역/현지소통' | '팀원/청년';
  phone: string;          // 연락처
  email: string;          // 이메일
  status: '참여확정' | '등록대기' | '보류/취소' | '현지합류';
  accommodationId?: string; // 배정 숙소 ID
  roomNumber?: string;    // 배정 호실
  vehicleId?: string;     // 배정 차량 ID
  dietaryReq?: string;    // 식단/알레르기/상비약
  passportNumber?: string; // 여권 번호
  passportExpiry?: string; // 여권 만료일 (YYYY-MM-DD)
  visaStatus?: '해당없음(무비자)' | '발급완료' | '신청진행중' | '미신청' | string; // 비자/입국 상태
  emergencyContact?: string; // 국내 비상연락처 (보호자/가족)
  trainingStatus?: '훈련이수' | '훈련중' | '미이수'; // 선교 사전 훈련 상태
  notes?: string;         // 개인 기도제목 및 특이사항
}

export interface Vehicle {
  id: string;
  name: string;               // 차량명/식별명 (예: 1호차 15인승 선교밴)
  model: string;              // 차종/모델 (예: 현대 스타리아 라운지 / 도요타 하이에이스)
  licensePlate: string;       // 차량 번호
  capacity: number;           // 탑승 정원
  type: '선교버스(45인승)' | '중형버스(25인승)' | '팀 전용밴(11~15인승)' | '현지 렌트/픽업차량' | '화물/사역물품차량' | '기타';
  driverName: string;         // 운전자/현지 기사 성명
  driverContact: string;      // 기사 연락처 (WhatsApp 가능)
  rentalCompany?: string;     // 렌터카/운송업체명 또는 협력교회 차량
  departureLocation?: string; // 출발지 (예: 수완나품 공항 / 선교센터)
  destination?: string;       // 도착지/주요 사역지
  operationDate?: string;     // 운행 일자 (YYYY-MM-DD)
  departureTime?: string;     // 출발 시간 (HH:mm)
  returnTime?: string;        // 복귀/도착 시간 (HH:mm)
  assignedAttendeeIds: string[]; // 탑승 팀원 배정
  cost?: number;              // 임차료 / 유류비 (원)
  status: '운행중' | '배차완료' | '대기중' | '정비중' | '운행종료';
  notes?: string;             // 비고 및 이동 시 주의사항
}

export interface Accommodation {
  id: string;
  name: string;               // 숙소/게스트하우스명
  roomType: string;           // 방 형태 (예: 남팀원실, 여팀원실, 교역자실, 가족실)
  roomNumber: string;         // 호실 번호
  capacity: number;           // 수용 인원
  checkIn: string;            // 체크인 일자
  checkOut: string;           // 체크아웃 일자
  contact: string;            // 숙소 연락처
  address: string;            // 숙소 현지 주소
  assignedAttendeeIds: string[]; // 배정 팀원 목록
  costPerNight: number;       // 1박 비용 / 후원금 (원)
  status: '배정완료' | '배정여유' | '예약대기';
  notes?: string;             // 숙소 이용 안내 (통금, 세탁, 와이파이 등)
}

export interface Venue {
  id: string;
  name: string;               // 선교지/사역지명 (예: 발리 케이웨이브 미션 선교센터)
  facilityType: '현지협력교회' | '선교센터' | '현지학교/교육원' | '마을/사역현장' | '게스트하우스/수양관' | '기타';
  capacity: number;           // 수용 가능 인원
  address: string;            // 현지 주소 및 지역
  managerName: string;        // 현지 담당 사역자 성명
  managerContact: string;     // 현지 연락처 (WhatsApp)
  equipment: string[];        // 현지 사용 가능 장비 (음향, 빔프로젝터, 악기 등)
  rentalFee: number;          // 사역지 후원금 / 시설 감사헌금 (원)
  status: '사역확정' | '일정조율중' | '답사예정';
  notes?: string;             // 사역 내용 및 현지 문화적 주의사항
}

export interface Vendor {
  id: string;
  name: string;               // 협력 선교사 / 협력 단체명
  category: '파송선교사' | '현지인목회자' | '선교단체/센터' | '현지코디네이터' | '현지통역/스태프' | '기타';
  contactPerson: string;      // 선교사/사역자 성명
  phone: string;              // 비상 연락망 (WhatsApp)
  email: string;              // 이메일
  contractStatus: '사역협력확정' | '요청서검토' | '사역지원완료' | '후원조율중';
  contractAmount: number;     // 사역 지원금 / 감사 후원금 (원)
  deliverables: string;       // 협력 사역 지원 항목 (VBS 지원, 통역, 차량 섭외 등)
  memo?: string;              // 선교사 기도제목 및 협조 사항
}

export interface Task {
  id: string;
  title: string;              // 과제/준비물 제목
  dueDate: string;            // 마감일 (YYYY-MM-DD)
  dueTime?: string;           // 마감 시간 (HH:mm)
  priority: '긴급' | '높음' | '보통' | '낮음';
  status: '대기' | '진행중' | '완료';
  category: '영적훈련/기도' | '사역준비/대본' | '행정/여권비자' | '물품/패킹' | '미디어/보고' | '기타';
  assignee?: string;          // 담당 팀원
  relatedEventId?: string;    // 연계 사역 일정 ID
  description?: string;       // 세부 준비 내용 / 패킹 물품 명세
  completedAt?: string;
  createdAt?: string;
}

export interface OfficialDocument {
  id: string;
  docNumber: string;          // 문서번호 (예: VT-2026-CH01)
  title: string;              // 문서 제목
  category: '파견확인서' | '선교협조공문' | '부모동의서' | '여행자보험' | '비자/입국서류' | '기타';
  targetType: '현지교회/사역지' | '파송교단/선교회' | '재외공관/대사관' | '전체팀원/학부모' | '항공/협력기관';
  recipientName: string;      // 수신처 (예: 발리 케이웨이브 선교센터 김동혁 선교사 귀하 / 주인도네시아 대한민국 대사관)
  recipientEmail: string;     // 수신 이메일
  recipientPhone?: string;    // 수신처 연락처 (WhatsApp 등)
  senderName: string;         // 발신 명의 (예: 비전교회 청년선교위원회 / 단기선교단 인솔단장)
  senderContact: string;      // 발신 담당자 연락처
  dispatchDate: string;       // 시행일자 (YYYY-MM-DD)
  status: '초안' | '결재완료' | '발송완료' | '회신완료';
  content: string;            // 문서 본문
  attachments: string[];      // 첨부 서류 (팀원 명단, 사역 계획서 등)
  linkedEventIds?: string[];  // 연계 사역 일정 ID
  sentAt?: string;            // 발송 일시
  sentChannels?: ('email' | 'whatsapp' | 'kakaotalk')[];
  lastEmailLogs?: {
    sentTo: string;
    timestamp: string;
    status: 'success' | 'failed';
    subject?: string;
  }[];
  notes?: string;             // 비고 및 특이사항
  via?: string;               // 경유 (예: 대외협력처 / 선교위원회 사무국)
  senderAddress?: string;     // 발신 주소
  showSeal?: boolean;         // 직인 표시 여부 (기본값: true)
  sealText?: string;          // 직인 중앙 문구 (기본값: '공 식')
  showLetterhead?: boolean;   // 상단 영문 기관 레터헤드 표시 여부 (기본값: true)
  docFontFamily?: 'sans' | 'serif';
  docFontSize?: 'sm' | 'md' | 'lg';
  docLineHeight?: 'compact' | 'normal' | 'relaxed';
  docMarginPreset?: 'narrow' | 'normal' | 'wide';
}

export interface BudgetItem {
  id: string;
  date: string;               // 날짜 (YYYY-MM-DD)
  description: string;        // 수입/지출 내역
  income: number;             // 수입 (원) - 참가비, 후원금, 선교지원금
  expense: number;            // 지출 (원) - 항공, 숙식, 사역비, 감사헌금
  balance?: number;           // 선교 재정 잔액
  remarks?: string;           // 비고 (USD 환율, 영수증, 후원자 명기)
  category?: string;          // 계정과목 (참가회비, 선교지원금, 항공료, 사역물품, 감사헌금 등)
  createdAt?: string;
}

export interface VisionTripProject {
  id: string;
  name: string;               // 비전트립 프로젝트명 (예: 2026 필리핀 세부 비전트립)
  destination: string;        // 사역지 (예: 필리핀 세부 막탄 선교센터)
  country: string;            // 파견 국가 (예: 필리핀, 인도네시아, 태국, 캄보디아 등)
  startDate: string;          // 파견 시작일 (YYYY-MM-DD)
  endDate: string;            // 파견 종료일 (YYYY-MM-DD)
  theme: string;              // 주제 말씀/표어 (예: 땅 끝까지 이르러 내 증인이 되리라 - 행 1:8)
  targetGroup: string;        // 파견 부서/대상 (예: 청년선교부 & 대학부 연합)
  leaderName: string;         // 인솔 단장 / 책임 교역자
  leaderContact: string;      // 인솔자 비상 연락처
  status: '계획단계' | '준비중' | '진행중' | '완료';
  targetAttendeesCount: number; // 목표 파견 팀원 수
  estimatedBudget: number;    // 목표/책정 총 예산 (원)
  description: string;        // 사역 비전 및 개요
  inviteCode: string;         // 6자리 프로젝트 참여 초대 코드 (예: CEBU26)
  createdAt: string;
  isDefault?: boolean;
}

export type UserRole = 'SUPER_ADMIN' | 'USER';

export type ProjectRole = 'PROJECT_ADMIN' | 'MEMBER';

export type EffectiveProjectRole = 'SUPER_ADMIN' | 'PROJECT_ADMIN' | 'MEMBER' | 'GUEST';

export interface ProjectMembership {
  id: string;
  userId: string;
  projectId: string;
  projectRole: ProjectRole;
  duty: string;               // 사역 직책 (예: 단장, 총무, 찬양팀장)
  joinedAt: string;           // ISO timestamp
}

export interface UserPermissions {
  canManageProjects: boolean;       // 비전트립 프로젝트 등록/수정/삭제
  canManageSchedules: boolean;      // 사역 일정 등록/수정/삭제
  canManageMembers: boolean;        // 팀원 등록/정보 수정 및 직책 편집
  canManageAccommodations: boolean; // 숙소 및 선교관 방 배정
  canManageVehicles: boolean;       // 이동 수송 차량 및 탑승자 배정
  canManageVenues: boolean;         // 선교지/사역지 등록 및 수정
  canManageVendors: boolean;        // 협력 선교사 및 동역자 관리
  canManageTasks: boolean;          // 준비 과제 및 패킹 물품 관리
  canManageDocuments: boolean;      // 선교 공문 및 서류 작성/발송
  canManageFinances: boolean;       // 선교 재정 수입/지출 관리
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  password?: string;                // 로그인 비밀번호 또는 PIN (기본: 1234)
  role: UserRole;
  permissions: UserPermissions;
  attendeeId?: string;              // 연계된 팀원 ID (Attendee)
  organization: string;             // 소속 교회/부서
  phone: string;                    // 비상 연락처
  isSuperAdmin?: boolean;           // 관리자 여부
  managedProjectIds?: string[];     // 팀 리더(PROJECT_ADMIN) 소속 프로젝트 ID 목록
  projectRoles?: Record<string, ProjectRole>; // 프로젝트별 부여 역할 매핑
  createdAt: string;
}

export interface MultiProjectCalendarEntry {
  project: VisionTripProject & {
    isActive?: boolean;
    stats?: {
      totalEvents: number;
      totalAttendees: number;
      confirmedAttendees: number;
      totalTasks: number;
      completedTasks: number;
      totalBudgetIncome: number;
      totalBudgetExpense: number;
      currentBudgetBalance: number;
    };
  };
  events: ScheduleEvent[];
}

export type MainTabType = 'dashboard' | 'schedule' | 'documents' | 'attendees' | 'accommodations' | 'vehicles' | 'venues' | 'vendors' | 'tasks' | 'budget' | 'mypage' | 'permissions';

export type AppStage = 'portal' | 'login' | 'app';

export type DemoPersonaRole = 'SUPER_ADMIN' | 'PROJECT_ADMIN' | 'MEMBER';

