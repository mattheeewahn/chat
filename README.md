# 욕설 AI 챗봇 (Profanity AI Chatbot)

욕설/비속어 페르소나를 가진 AI 채팅봇 웹 애플리케이션. 거친 말투로 대화하면서도 정확하고 유용한 답변을 제공한다.

## 기술 스택

- **프레임워크**: Next.js 14 (App Router, Standalone 출력)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **LLM**: Ollama (로컬 서버, localhost:11434)
- **이미지 분석**: LLaVA (Ollama Vision 모델)
- **테스트**: Vitest + fast-check (Property-Based Testing)
- **배포**: PM2 + Cloudflare Tunnel (라즈베리파이 셀프호스팅)

## 설치 방법

### 사전 요구 사항

- Node.js 18+
- Ollama (https://ollama.ai)
- PM2 (`npm install -g pm2`)
- Cloudflare Tunnel (`cloudflared`)

### 프로젝트 설치

```bash
git clone <repository-url>
cd profanity-chatbot
npm install
```

## 환경 변수 설정

`.env.local.example`을 복사하여 `.env.local`을 생성한다:

```bash
cp .env.local.example .env.local
```

| 변수명 | 설명 | 기본값 |
|--------|------|--------|
| `OLLAMA_BASE_URL` | Ollama 서버 URL | `http://localhost:11434` |

## 빌드 및 실행

### 개발 모드

```bash
npm run dev
```

### 프로덕션 빌드

```bash
npm run build
```

### 프로덕션 실행 (standalone)

```bash
node .next/standalone/server.js
```

## PM2로 실행

PM2를 사용하여 프로세스를 관리한다. 크래시 시 자동 재시작되며 최대 10회까지 재시도한다.

```bash
# 빌드
npm run build

# static 파일 복사 (standalone에 필요)
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public 2>/dev/null || true

# PM2 시작
pm2 start ecosystem.config.js

# PM2 상태 확인
pm2 status

# 로그 확인
pm2 logs profanity-chatbot

# 재시작
pm2 restart profanity-chatbot

# 시스템 부팅 시 자동 시작
pm2 startup
pm2 save
```

## Cloudflare Tunnel 설정

Cloudflare Tunnel을 사용하여 라즈베리파이의 Next.js 앱을 외부에 HTTPS로 노출한다.

### 설치 (ARM64 - 라즈베리파이)

```bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64.deb -o cloudflared.deb
sudo dpkg -i cloudflared.deb
```

### 터널 설정

```bash
# Cloudflare 계정 로그인
cloudflared tunnel login

# 터널 생성
cloudflared tunnel create profanity-chatbot

# DNS 라우팅 설정
cloudflared tunnel route dns profanity-chatbot horizonatlas.org

# config.yml 작성 (cloudflare-tunnel-config.yml 참고)
nano ~/.cloudflared/config.yml

# 서비스로 등록 (부팅 시 자동 시작)
sudo cloudflared service install
sudo systemctl enable cloudflared
sudo systemctl start cloudflared
```

`cloudflare-tunnel-config.yml` 파일을 참고하여 `~/.cloudflared/config.yml`을 작성한다.

## Ollama 설정

### 설치 (라즈베리파이)

```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### 모델 다운로드

```bash
# 텍스트 대화용 모델
ollama pull llama3.2

# 이미지 분석용 모델 (Vision)
ollama pull llava
```

### Ollama 서비스 확인

```bash
# 상태 확인
systemctl status ollama

# 시작
sudo systemctl start ollama

# 부팅 시 자동 시작
sudo systemctl enable ollama
```

Ollama는 기본적으로 `http://localhost:11434`에서 실행된다.

## 테스트

```bash
# 전체 테스트 실행
npm test

# 감시 모드
npm run test:watch
```

## 라이선스

Private
