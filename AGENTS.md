# AGENTS.md — Repository Engineering & Privacy Guardrails

이 문서는 본 저장소(`AETHER-AI-AGENT`)에서 작업하는 모든 AI 에이전트와 개발자가 반드시 준수해야 하는 보안·개인정보 보호·배포 규칙을 정의합니다.

---

## 1. 개인정보 및 민감정보(PII / Secrets) 절대 금지 규칙

### 1.1 소스 코드·문서·Git 커밋 내 하드코딩 금지
- **실제 이메일 주소, 실명, 전화번호, 계정 ID, 비밀번호, API 키, 내부 배포 URL**을 어떠한 코드(`src/`, `backend/`, `api/`), 설정(`.env.example`, `vercel.json`), 문서(`README.md`, `docs/`)에도 하드코딩하지 않습니다.
- 예시나 기본 플레이스홀더가 필요한 경우 반드시 아래 표준 데모 값만 사용합니다:
  - 수신 이메일 예시: `demo@example.com`
  - 발신 이메일 예시: `sender-demo@example.com`
  - GitHub 계정 예시: `your-username`
  - 시크릿 예시: `your_gemini_api_key`, `your_16_char_app_password`, `your_random_cron_secret`
- 실제 `.env` 파일, `public/assets/aistudio/` 등 개인 스크린샷이나 로컬 캐시(`__pycache__/`, `node_modules/`, `dist/`)는 절대 저장소에 커밋하지 않습니다.

### 1.2 공개 API 응답 및 웹 UI에서 환경변수 개인정보 노출 금지
- 서버 환경변수(`RECIPIENT_EMAIL`, `SMTP_USER`, `SMTP_APP_PASSWORD`, `GEMINI_API_KEY`, `CRON_SECRET`, `RESEND_API_KEY`)는 **오직 서버 내부 로직에서만 사용**합니다.
- `/api/health`, `/api/comhwal/generate`, `/api/comhwal/send` 등 브라우저가 호출하는 모든 API 응답에는 **원본 이메일 주소(`RECIPIENT_EMAIL` 등)를 절대 평문으로 반환하지 않습니다.**
  - 반드시 `mask_email()` / `maskEmail()` 함수를 통해 마스킹(`si***@domain.com`)하거나 설정 여부(`boolean`)만 반환해야 합니다.
- 프론트엔드(`src/components/*`)는 수신자 이메일 원문을 화면에 렌더링하거나 요청 바디에 담아 재전송하지 않습니다.

### 1.3 오픈 릴레이 및 무단 실행 방지
- 메일 발송 기능(`send_email_message`)은 서버 환경변수 `RECIPIENT_EMAIL`이 데모 값(`demo@example.com`)이 아닌 실제 주소로 설정된 경우에만 발송을 허용하며, 등록된 수신자 외 임의의 외부 주소로 발송하려는 요청은 `403 Forbidden`으로 차단합니다.
- `/api/cron/daily-comhwal` 엔드포인트는 `CRON_SECRET` 설정 시 `Authorization: Bearer <CRON_SECRET>` 상수 시간 검증(`hmac.compare_digest` / `crypto.timingSafeEqual`)을 통과해야만 실행합니다.

---

## 2. 배포 및 경로 규칙 (Vercel + Relative Paths)

- **상대경로 원칙**: 프론트엔드(`index.html`, `vite.config.ts`, `src/**`) 및 문서(`README.md`, `docs/**`)의 정적 에셋·API 호출·문서 링크는 이식성을 위해 상대경로(`./src/...`, `./api/...`, `./docs/...`, `base: './'`)를 사용합니다.
- **Vercel 풀스택 구조 유지**:
  - `vercel.json`의 `"framework": "vite"`를 유지해 프론트엔드(`vite build` → `dist/`)를 빌드하고, `/api/(.*)` 요청을 `api/index.py` (Python FastAPI)로 라우팅합니다.
  - `api/index.py`는 Vercel 서버리스 격리 환경에서 `backend.*` 임포트가 실패하지 않도록 루트 디렉토리를 `sys.path`에 포함합니다.

---

## 3. 커밋 및 배포 전 필수 검증 체크리스트

코드를 수정한 뒤 커밋/배포하기 전에 반드시 아래 검증을 모두 통과해야 합니다:

1. **개인정보 잔여 스캔**: 소스·문서에 실제 개인 이메일이나 API 키 패턴이 남아 있지 않은지 `grep`으로 확인
2. **프론트엔드 타입 & 빌드 검증**: `npm run lint` (`tsc --noEmit`) 및 `npm run build` 성공 확인
3. **Python FastAPI 문법 검증**: `python3 -B -m py_compile api/index.py backend/**/*.py` 성공 확인
