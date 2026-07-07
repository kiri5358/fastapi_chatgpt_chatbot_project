// app/static/app.js
// ------------------------------------------------------------
// 챗봇 화면의 동작을 담당하는 JavaScript 파일입니다.
// 사용자의 입력을 FastAPI /api/chat 엔드포인트로 전송하고 응답을 화면에 출력합니다.
// ------------------------------------------------------------

// 챗봇 열기 버튼 요소를 가져옵니다.
const chatIcon = document.getElementById("chatIcon");

// 챗봇 모달 요소를 가져옵니다.
const chatModal = document.getElementById("chatModal");

// 챗봇 닫기 버튼 요소를 가져옵니다.
const closeChat = document.getElementById("closeChat");

// 메시지 목록이 표시될 영역을 가져옵니다.
const chatMessages = document.getElementById("chatMessages");

// 메시지 입력 폼 요소를 가져옵니다.
const chatForm = document.getElementById("chatForm");

// 사용자가 질문을 입력하는 input 요소를 가져옵니다.
const messageInput = document.getElementById("messageInput");

// 이전 대화 내역을 저장하는 배열입니다.
// 서버에 함께 전달하면 문맥을 이어서 답변할 수 있습니다.
const history = [];

// ------------------------------------------------------------
// 챗봇 설정(System Instruction, model, temperature, top_p, max_output_tokens) 관련 요소입니다.
// ------------------------------------------------------------

// 설정 패널을 여는/닫는 버튼과 패널 요소를 가져옵니다.
const openSettingsButton = document.getElementById("openSettings");
const closeSettingsButton = document.getElementById("closeSettings");
const settingsPanel = document.getElementById("settingsPanel");

// 설정 항목별 입력 요소를 가져옵니다.
const systemInstructionInput = document.getElementById("systemInstructionInput");
const modelSelect = document.getElementById("modelSelect");
const customModelInput = document.getElementById("customModelInput");
const temperatureInput = document.getElementById("temperatureInput");
const temperatureValue = document.getElementById("temperatureValue");
const topPInput = document.getElementById("topPInput");
const topPValue = document.getElementById("topPValue");
const maxTokensInput = document.getElementById("maxTokensInput");
const resetSettingsButton = document.getElementById("resetSettings");
const saveSettingsButton = document.getElementById("saveSettings");

// 브라우저에 설정값을 저장할 때 사용할 localStorage 키입니다.
const SETTINGS_STORAGE_KEY = "fastapi_chatgpt_chatbot_settings";

// 설정값의 기본값입니다. model이 빈 문자열이면 서버 기본 모델을 사용합니다.
const DEFAULT_SETTINGS = {
    systemInstruction: "",
    model: "",
    temperature: 0.7,
    topP: 1.0,
    maxOutputTokens: null,
};

// 현재 적용 중인 설정값을 저장하는 객체입니다.
// 페이지를 새로고침해도 이어서 쓸 수 있도록 localStorage에서 불러옵니다.
let currentSettings = loadSettings();

// localStorage에서 저장된 설정을 불러오는 함수입니다.
// 저장된 값이 없거나 형식이 잘못되었으면 기본값을 사용합니다.
function loadSettings() {
    try {
        const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (!saved) {
            return { ...DEFAULT_SETTINGS };
        }
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (error) {
        // 저장된 값이 손상되었을 경우 기본값으로 대체합니다.
        return { ...DEFAULT_SETTINGS };
    }
}

// 현재 설정값을 localStorage에 저장하는 함수입니다.
function persistSettings() {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(currentSettings));
}

// 저장된 설정값을 설정 패널 화면(입력 요소)에 반영하는 함수입니다.
function renderSettingsToForm() {
    systemInstructionInput.value = currentSettings.systemInstruction || "";

    // 저장된 모델명이 select 목록에 있으면 그대로 선택하고,
    // 목록에 없는 값이면 "직접 입력" 옵션을 선택한 뒤 텍스트 입력창에 값을 채워 넣습니다.
    const knownModelValues = Array.from(modelSelect.options).map((option) => option.value);
    if (!currentSettings.model) {
        modelSelect.value = "";
        customModelInput.classList.add("hidden");
        customModelInput.value = "";
    } else if (knownModelValues.includes(currentSettings.model)) {
        modelSelect.value = currentSettings.model;
        customModelInput.classList.add("hidden");
        customModelInput.value = "";
    } else {
        modelSelect.value = "__custom__";
        customModelInput.classList.remove("hidden");
        customModelInput.value = currentSettings.model;
    }

    temperatureInput.value = currentSettings.temperature;
    temperatureValue.textContent = Number(currentSettings.temperature).toFixed(1);

    topPInput.value = currentSettings.topP;
    topPValue.textContent = Number(currentSettings.topP).toFixed(2);

    maxTokensInput.value =
        currentSettings.maxOutputTokens === null || currentSettings.maxOutputTokens === undefined
            ? ""
            : currentSettings.maxOutputTokens;
}

// 설정 패널을 여는 버튼 클릭 이벤트입니다.
openSettingsButton.addEventListener("click", () => {
    renderSettingsToForm();
    settingsPanel.classList.remove("hidden");
});

// 설정 패널을 닫는 버튼 클릭 이벤트입니다.
closeSettingsButton.addEventListener("click", () => {
    settingsPanel.classList.add("hidden");
});

// 모델 select에서 "직접 입력..."을 고르면 커스텀 모델명 입력창을 보여줍니다.
modelSelect.addEventListener("change", () => {
    if (modelSelect.value === "__custom__") {
        customModelInput.classList.remove("hidden");
        customModelInput.focus();
    } else {
        customModelInput.classList.add("hidden");
        customModelInput.value = "";
    }
});

// temperature 슬라이더를 움직이면 옆에 표시되는 숫자를 실시간으로 갱신합니다.
temperatureInput.addEventListener("input", () => {
    temperatureValue.textContent = Number(temperatureInput.value).toFixed(1);
});

// top_p 슬라이더를 움직이면 옆에 표시되는 숫자를 실시간으로 갱신합니다.
topPInput.addEventListener("input", () => {
    topPValue.textContent = Number(topPInput.value).toFixed(2);
});

// "기본값으로 초기화" 버튼을 누르면 모든 설정을 기본값으로 되돌립니다.
resetSettingsButton.addEventListener("click", () => {
    currentSettings = { ...DEFAULT_SETTINGS };
    renderSettingsToForm();
});

// "저장" 버튼을 누르면 화면의 입력값을 읽어 currentSettings에 반영하고 localStorage에 저장합니다.
saveSettingsButton.addEventListener("click", () => {
    // 모델은 select 값이 "__custom__"이면 텍스트 입력창의 값을 사용합니다.
    const selectedModel =
        modelSelect.value === "__custom__" ? customModelInput.value.trim() : modelSelect.value;

    // max output tokens는 빈 값이면 null(서버 기본값 사용)로 처리합니다.
    const maxTokensRaw = maxTokensInput.value.trim();

    currentSettings = {
        systemInstruction: systemInstructionInput.value.trim(),
        model: selectedModel,
        temperature: Number(temperatureInput.value),
        topP: Number(topPInput.value),
        maxOutputTokens: maxTokensRaw === "" ? null : Number(maxTokensRaw),
    };

    persistSettings();
    settingsPanel.classList.add("hidden");
});

// 챗봇 버튼을 클릭하면 모달의 hidden 클래스를 제거하여 화면에 표시합니다.
chatIcon.addEventListener("click", () => {
    chatModal.classList.remove("hidden");
    messageInput.focus();
});

// 닫기 버튼을 클릭하면 모달에 hidden 클래스를 추가하여 화면에서 숨깁니다.
closeChat.addEventListener("click", () => {
    chatModal.classList.add("hidden");
});

// 화면에 메시지 말풍선을 추가하는 함수입니다.
function addMessage(role, content) {
    // div 요소를 새로 생성합니다.
    const messageElement = document.createElement("div");

    // role에 따라 user 또는 assistant 스타일이 적용되도록 클래스를 지정합니다.
    messageElement.className = `message ${role}`;

    // textContent를 사용하여 사용자가 입력한 HTML이 실행되지 않도록 안전하게 출력합니다.
    messageElement.textContent = content;

    // 생성한 메시지 요소를 메시지 목록 영역에 추가합니다.
    chatMessages.appendChild(messageElement);

    // 새 메시지가 추가되면 스크롤을 가장 아래로 이동합니다.
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 메시지 전송 폼이 제출될 때 실행되는 이벤트입니다.
chatForm.addEventListener("submit", async (event) => {
    // form의 기본 동작인 페이지 새로고침을 막습니다.
    event.preventDefault();

    // 입력값 앞뒤 공백을 제거합니다.
    const message = messageInput.value.trim();

    // 빈 문자열이면 서버로 전송하지 않습니다.
    if (!message) {
        return;
    }

    // 사용자 메시지를 화면에 먼저 출력합니다.
    addMessage("user", message);

    // 대화 기록에도 사용자 메시지를 저장합니다.
    history.push({ role: "user", content: message });

    // 입력창을 비워 다음 질문을 입력할 수 있게 합니다.
    messageInput.value = "";

    // 응답 대기 중임을 사용자에게 알려줍니다.
    addMessage("assistant", "답변을 생성하는 중입니다...");

    // 방금 추가한 대기 메시지 요소를 기억합니다.
    const loadingMessage = chatMessages.lastElementChild;

    // try 블록에서 서버 API를 호출합니다.
    try {
        // FastAPI의 /api/chat 엔드포인트에 POST 요청을 보냅니다.
        // history에는 방금 push한 사용자 메시지 이전까지의 대화 내역만 담아,
        // 서버가 이전 문맥 + 새 질문 순서로 이어서 이해할 수 있게 합니다.
        // 설정 패널에서 저장한 System Instruction/model/temperature/top_p/max_output_tokens도 함께 전달합니다.
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: message,
                history: history.slice(0, -1),
                system_instruction: currentSettings.systemInstruction || null,
                model: currentSettings.model || null,
                temperature: currentSettings.temperature,
                top_p: currentSettings.topP,
                max_output_tokens: currentSettings.maxOutputTokens,
            }),
        });

        // HTTP 응답이 실패 상태이면 오류를 발생시킵니다.
        if (!response.ok) {
            throw new Error(`서버 오류: ${response.status}`);
        }

        // 서버에서 받은 JSON 응답을 파싱합니다.
        const data = await response.json();

        // 대기 메시지 내용을 실제 답변으로 교체합니다.
        loadingMessage.textContent = data.reply;

        // 대화 기록에도 챗봇 답변을 저장합니다.
        history.push({ role: "assistant", content: data.reply });
    } catch (error) {
        // 오류가 발생하면 화면에 오류 안내를 표시합니다.
        loadingMessage.textContent = `오류가 발생했습니다. ${error.message}`;
    }
});
