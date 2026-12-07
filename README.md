# 비전트립 ViTA (Vision Trip Assistant)

**끊김 없는 여정과 팀워크를 위한 현장 운영 플랫폼**  
선교 담당 교역자, 프로젝트 관리자(PM), 현지 선교사가 비전트립(단기선교)의 준비부터 현지 사역, 복귀 정산까지 모든 행정·재정·물류 데이터를 하나의 워크스페이스에서 통제할 수 있도록 설계된 올인원 운영 플랫폼입니다.

---

## ✨ 핵심 기능 (Core Capabilities)

### 1. 현장 특화 기술 아키텍처
* **오프라인 퍼스트 & 자동 동기화 (`Offline-First`)**: 인터넷 연결이 불안정한 해외 선교지에서도 로컬 스토리지(`IndexedDB`/`localStorage`)를 통해 일정, 팀원 비상연락망, 숙소·차량 배정 정보를 즉시 조회·수정하고, 네트워크 복구 시 서버와 자동으로 동기화합니다.
* **보안 위장 모드 (`Security Camouflage Mode`, `Alt + C`)**: 보안이 필요한 민감 지역 입국 및 사역 시, 단축키 또는 헤더 토글 한 번으로 화면 전체를 일반 여행/문화 탐방 일정표 형태로 즉시 위장하여 팀원과 현지 협력자의 안전을 보호합니다.
* **역할 기반 권한 제어 (`RBAC`)**: 최고 관리자(`SUPER_ADMIN`), 프로젝트 관리자(`PROJECT_ADMIN`), 스태프/조장(`STAFF`), 일반 팀원(`MEMBER`) 등 역할에 따라 열람 및 편집 권한(여권 정보, 재정 내역, 공문 발송 등)을 세밀하게 제어합니다.
* **PWA & 현장 절전 모드 (`Field Power Mode`)**: 모바일 홈 화면 설치를 지원하며, 야외 사역 시 배터리 소모를 줄이는 절전 UI 모드를 제공합니다.

### 2. 5대 핵심 운영 도메인 (IA)
1. **대시보드 & 총괄 콘솔 (`ProjectDashboardView`, `SuperAdminView`)**: 다중 비전트립 프로젝트 통합 관리, D-Day 카운트다운, 긴급 체크리스트, 재정 집행률, 현장 인프라 현황 요약.
2. **사역 일정 & 묵상 (`ScheduleView`, `ViTAMultiProjectCalendar`)**: 월간/주간 2단 분할 타임라인, 프로젝트 간 일정 통합 캘린더, 사역 브리핑 및 묵상 노트 관리.
3. **선교 팀원 관리 (`AttendeesView`)**: 3단계 탭(기본 인적사항 / 출입국·여권 / 배정·특이사항) 기반 팀원 등록, 조 편성, 알레르기·지병 등 케어 노트 관리.
4. **선교 재정 관리 (`BudgetView`)**: 수입/지출 내역 실시간 집계, 예산 집행률 모니터링, 빠른 전표 입력 및 내역 임포트.
5. **선교 문서 & 현장 지원 (`DocumentsView`, `AccommodationsView`, `VehiclesView`, `VenuesView`, `VendorsView`, `TasksView`)**:
   * 대사관 비자 협조 공문, 파송 증명서, 참가 서약서 등 표준 템플릿 에디터 및 이메일 발송
   * 숙소/선교관 배정, 이동·수송 차량 배차, 사역지/협력 선교사 정보, 준비 과제 및 사역 물품 체크리스트

---

## 🛠 기술 스택 (Tech Stack)

* **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons
* **Backend**: Node.js, Express (`server.ts`), RESTful API (`server/routes/*`)
* **State & Storage**: Custom React Hooks (`useVisionTripData`, `useOfflineSync`, `useAuthSession`), Client-side Offline Storage
* **PWA**: Web App Manifest (`public/manifest.webmanifest`), Service Worker (`public/sw.js`)

---

## 🚀 로컬 실행 방법 (Getting Started)

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env.example` 파일을 복사하여 `.env` 파일을 생성하고 필요한 값을 설정합니다.
```bash
cp .env.example .env
```

### 3. 개발 서버 실행
프론트엔드(Vite)와 백엔드(Express)가 통합된 개발 서버를 실행합니다.
```bash
npm run dev
```
* 기본 접속 주소: `http://localhost:3000`
* 로그인 화면에서 **데모 체험 모드**를 통해 샘플 프로젝트(인도네시아 발리, 태국 치앙마이, 캄보디아 프놈펜 비전트립) 데이터를 즉시 탐색할 수 있습니다.

---

## 📁 프로젝트 구조 (Directory Structure)

```text
├── public/                 # PWA 매니페스트, 서비스 워커, 앱 아이콘
├── server/                 # Express 백엔드 API 및 인메모리/시드 데이터 스토어
│   ├── data/seed.ts        # 비전트립 샘플 프로젝트 초기 데이터
│   ├── middleware/         # 인증 및 권한 검증 미들웨어
│   └── routes/             # 도메인별 REST API 라우터
├── src/
│   ├── components/         # 주요 뷰, 모달, 에디터, 스켈레톤 UI 컴포넌트
│   │   ├── budget/         # 재정 통계, 빠른 입력, 테이블 컴포넌트
│   │   ├── documents/      # 공문 에디터, 템플릿, 미리보기, 메일 모달
│   │   ├── mobile/         # 현장 팀원용 모바일 컨시어지 뷰
│   │   └── schedule/       # 월간/주간 분할 캘린더 컴포넌트
│   ├── context/            # ThemeContext(6종 테마), SecurityCamouflageContext, FieldPowerContext
│   ├── hooks/              # 데이터 페칭, 오프라인 동기화, 멘션(@) 파서 훅
│   ├── services/           # API 클라이언트 및 오프라인 스토리지 어댑터
│   ├── utils/              # RBAC 권한 유틸리티, 포맷터, 쇼케이스 헬퍼
│   └── index.css           # 디자인 토큰(CSS Variables) 및 글로벌 스타일
└── server.ts               # 애플리케이션 엔트리 서버
```

---

## 📄 오픈소스 라이선스 (Open Source & Infrastructure Licenses)

### 1. 애플리케이션 라이선스: MIT License
**비전트립 ViTA (Vision Trip Assistant)** 소스 코드는 [MIT License](./LICENSE) 하에 배포되며, 원저작권 표시 및 라이선스 고지를 유지하는 조건으로 자유로운 사용, 수정, 배포가 허용됩니다.

### 2. 사용 인프라 및 기술 스택 라이선스
| 영역 | 구성 요소 / 패키지 | 라이선스 |
| :--- | :--- | :--- |
| 런타임 & 서버 | Node.js, Express (`express`, `@types/node`, `@types/express`) | MIT |
| 클라우드 & 웹 표준 | Google Cloud Run / Linux Container, Web App Manifest, Service Worker, IndexedDB | Apache-2.0 / GPL-2.0 / W3C Royalty-Free |
| 웹폰트 | Google Fonts (Noto Sans KR, Noto Serif KR, Plus Jakarta Sans, Cormorant Garamond, JetBrains Mono) | SIL Open Font License 1.1 |
| 프론트엔드 코어 | React, React DOM (`19.x`) | MIT |
| 언어 & 오프라인 저장 | TypeScript (`5.8.x`), `idb-keyval` (`6.3.x`) | Apache-2.0 |
| 스타일 & 모션 | Tailwind CSS (`@tailwindcss/vite`, `autoprefixer`), Motion (`motion`) | MIT |
| UI 아이콘 & 차트 | Lucide React (`lucide-react`) / Recharts (`recharts`) | ISC / MIT |
| 리치 문서 에디터 | TipTap (`@tiptap/react`, `starter-kit`, `bubble-menu`, `placeholder`, `tiptap-markdown`) | MIT |
| 빌드 & 개발 툴링 | Vite, `@vitejs/plugin-react`, `esbuild`, `tsx` / `dotenv` | MIT / BSD-2-Clause |