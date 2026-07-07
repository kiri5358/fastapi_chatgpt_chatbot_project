# FastAPI ChatGPT 챗봇 앱 프로젝트

제공된 React 챗봇 예제를 참고하여 FastAPI 백엔드와 순수 HTML/CSS/JavaScript 화면으로 다시 작성한 ChatGPT 챗봇 프로젝트입니다.

## 1. 프로젝트 특징

- FastAPI로 백엔드 API 구현
- `/api/chat` 엔드포인트로 ChatGPT 응답 처리
- API 키를 프론트엔드 코드에 직접 넣지 않도록 `.env` 사용
- HTML/CSS/JavaScript 기반 floating chatbot UI 구현
- API 키가 없을 때도 화면 테스트가 가능한 데모 모드 제공
- Swagger 문서 자동 제공
- **이전 대화 기록을 포함한 문맥 유지**: 매 요청마다 지금까지의 대화 내역을 함께 전달하여 이어지는 문맥으로 답변
- **System Instruction 설정 기능**: 챗봇의 역할/말투/규칙을 GUI 설정 패널에서 직접 지정 가능
- **model / temperature / top_p / max_output_tokens 설정 기능**: GUI 설정 패널(⚙ 버튼)에서 세부 생성 옵션 조정 가능 (브라우저에 저장되어 다음 접속 시에도 유지)

## 2. 프로젝트 구조

```text
fastapi_chatgpt_chatbot_project/
├─ app/
│  ├─ main.py                         # FastAPI 실행 파일
│  ├─ schemas.py                      # 요청/응답 데이터 모델
│  ├─ services/
│  │  └─ openai_service.py            # OpenAI API 호출 서비스
│  └─ static/
│     ├─ index.html                   # 챗봇 메인 화면
│     ├─ style.css                    # 챗봇 UI 스타일
│     └─ app.js                       # 챗봇 프론트엔드 동작
├─ .env.example                       # 환경 변수 예시
├─ .gitignore                         # Git 제외 파일 목록
├─ requirements.txt                   # 설치 패키지 목록
├─ run.bat                            # Windows 실행 스크립트
└─ README.md                          # 프로젝트 설명서
```

## 3. 실행 방법

### 3-1. 프로젝트 폴더로 이동

```bash
cd fastapi_chatgpt_chatbot_project
```

### 3-2. 가상환경 생성

```bash
python -m venv .venv
```

### 3-3. 가상환경 활성화

Windows CMD:

```bash
.venv\Scripts\activate
```

PowerShell:

```bash
.venv\Scripts\Activate.ps1
```

### 3-4. 패키지 설치

```bash
python -m pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
```

### 3-5. 환경 변수 파일 생성

`.env.example` 파일을 복사하여 `.env` 파일을 만듭니다.

```bash
copy .env.example .env
```

`.env` 파일을 열고 OpenAI API 키를 입력합니다.

```env
OPENAI_API_KEY=sk-본인의_API_키
OPENAI_MODEL=gpt-4o-mini
OPENAI_SYSTEM_INSTRUCTION=너는 한국어로 친절하고 정확하게 답변하는 FastAPI 기반 ChatGPT 챗봇이다.
OPENAI_TEMPERATURE=0.7
OPENAI_TOP_P=1.0
OPENAI_MAX_OUTPUT_TOKENS=
```

위 5개 값은 모두 서버의 "기본값"입니다. 챗봇 화면의 설정(⚙) 패널에서 값을 지정하면 그 요청에서는 서버 기본값 대신 화면에서 지정한 값이 사용됩니다.

API 키를 입력하지 않으면 데모 모드로 실행됩니다.

### 3-6. 서버 실행

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

또는 Windows에서 다음 파일을 실행합니다.

```bash
run.bat
```

## 4. 접속 주소

챗봇 화면:

```text
http://127.0.0.1:8000
```

Swagger API 문서:

```text
http://127.0.0.1:8000/docs
```

서버 상태 확인:

```text
http://127.0.0.1:8000/api/health
```

## 5. Swagger 테스트 방법

1. 브라우저에서 `http://127.0.0.1:8000/docs` 접속
2. `POST /api/chat` 클릭
3. `Try it out` 클릭
4. Request body에 아래 예시 입력

```json
{
  "message": "FastAPI가 무엇인지 설명해줘",
  "history": [],
  "system_instruction": "너는 친절한 파이썬 튜터야. 항상 예제 코드를 함께 보여줘.",
  "model": "gpt-4o-mini",
  "temperature": 0.7,
  "top_p": 1.0,
  "max_output_tokens": 1024
}
```

`system_instruction`, `model`, `temperature`, `top_p`, `max_output_tokens`는 모두 선택 항목입니다. 생략하거나 `null`을 넣으면 서버 기본값(`.env` 설정)이 사용됩니다.

5. `Execute` 클릭
6. `reply` 값으로 챗봇 답변 확인, `used_model` 값으로 실제 사용된 모델명 확인

## 6. GUI 설정 패널 (⚙ 버튼)

챗봇 창 오른쪽 위의 ⚙ 버튼을 누르면 아래 항목을 화면에서 직접 설정할 수 있습니다.

- **System Instruction**: 챗봇의 역할/말투/규칙을 자유롭게 입력
- **Model**: 목록에서 선택하거나 "직접 입력..."으로 원하는 모델명 입력
- **Temperature**: 슬라이더로 0.0 ~ 2.0 사이 값 조절
- **Top P**: 슬라이더로 0.0 ~ 1.0 사이 값 조절
- **Max Output Tokens**: 숫자 입력, 비워두면 서버 기본값(모델 기본 한도) 사용

설정값은 브라우저의 `localStorage`에 저장되므로, 같은 브라우저로 다시 접속해도 마지막으로 저장한 설정이 그대로 유지됩니다. "기본값으로 초기화" 버튼을 누르면 모든 값을 처음 상태로 되돌릴 수 있습니다.

## 6. 중요한 보안 수정 사항

제공된 기존 React 코드에는 OpenAI API 키가 프론트엔드 JavaScript 안에 직접 작성되어 있었습니다. 프론트엔드 코드는 브라우저에서 누구나 확인할 수 있으므로 API 키를 넣으면 안 됩니다.

이 프로젝트에서는 API 키를 `.env` 파일에 저장하고, FastAPI 서버에서만 읽도록 수정했습니다. `.env` 파일은 `.gitignore`에 포함되어 GitHub에 올라가지 않도록 설정했습니다.

## 7. GitHub 업로드 명령

```bash
git init
git add .
git commit -m "Initial FastAPI ChatGPT chatbot project"
git branch -M main
git remote add origin 본인_깃허브_저장소_URL
git push -u origin main
```
