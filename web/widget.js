// 💡 은진님의 Gemini API 키를 여기에 입력하세요!
const API_KEY = "";

document.addEventListener('DOMContentLoaded', () => {
    const widgetContainer = document.getElementById('chatbot-widget');

    // 내부 UI 빌드
    widgetContainer.innerHTML = `
        <div id="chatbot-header" class="chatbot-header">
            <span>💬 은진 AI Assistant</span>
            <button id="chatbot-close-btn">×</button>
        </div>
        <div id="chatbot-body" class="chatbot-body">
            <div class="chatbot-messages" id="chatbot-messages">
                <div class="message system">
                    안녕하세요! 저는 은진님의 AI 어시스턴트입니다. 컴퓨터 비전과 딥러닝 관련 프로젝트, 기술, 경험에 대해 무엇이든 물어보세요.
                </div>
            </div>
            <div class="chatbot-input-area">
                <input type="text" id="chatbot-input" placeholder="어떤 컴퓨터 비전 프로젝트를 진행하셨나요?">
                <button id="chatbot-send-btn">전송</button>
            </div>
        </div>
    `;

    const closeBtn = document.getElementById('chatbot-close-btn');
    const messagesDiv = document.getElementById('chatbot-messages');
    const inputField = document.getElementById('chatbot-input');
    const sendBtn = document.getElementById('chatbot-send-btn');
    
    // 트리거 요소 연결 이벤트
    const startChatBtn = document.getElementById('chat-start-btn');
    const navChatTrigger = document.getElementById('nav-chat-trigger');

    function toggleChatWindow() {
        widgetContainer.classList.toggle('hidden');
        if(!widgetContainer.classList.contains('hidden')) {
            inputField.focus();
            widgetContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    startChatBtn.addEventListener('click', toggleChatWindow);
    navChatTrigger.addEventListener('click', toggleChatWindow);
    closeBtn.addEventListener('click', () => widgetContainer.classList.add('hidden'));

    function addMessage(content, type = 'user') {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', type);
        messageDiv.innerHTML = content;
        messagesDiv.appendChild(messageDiv);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function showLoading() {
        const loadingDiv = document.createElement('div');
        loadingDiv.classList.add('message', 'system');
        loadingDiv.id = 'loading-message';
        loadingDiv.innerHTML = '<strong>🔍 답변을 생성하는 중...</strong>';
        messagesDiv.appendChild(loadingDiv);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function removeLoading() {
        const loadingDiv = document.getElementById('loading-message');
        if (loadingDiv) loadingDiv.remove();
    }

    // ✨ Gemini API에 주입할 은진님의 실제 데이터 컨텍스트 (RAG Knowledge Base)
    const eunjinContext = `
    당신은 컴퓨터 비전 엔지니어 '조은진'님의 포트폴리오 전용 AI 어시스턴트입니다.
    반드시 아래 제공된 조은진 엔지니어의 정보만을 기반으로 답변해야 하며, 다른 사람(예: 지훈 등)의 이름을 절대 언급하거나 없는 프로젝트를 허구로 만들어내지 마세요.
    친절하고 전문적인 어조로 답변해 주세요.

    [기본 프로필]
    - 이름: 조은진
    - 주 역량: Python 기반의 Computer Vision 알고리즘 및 AI 모델 파이프라인 개발

    [보유 기술 스택]
    - 언어 및 라이브러리: Python, YOLO, OpenCV, FastAPI, React, JavaScript

    [프로젝트 경험]
    1. ONGIL - Crosswalk Assistance System
       - 설명: YOLO 기반 객체 탐지 모델을 활용하여 횡단보도와 신호등 등을 인식하고, 시각장애인의 안전한 보행을 지원하는 시스템
       - 스택: Python, YOLO11n, Ultralytics
    2. STYLE - AI Outfit Recommendation Service
       - 설명: 컴퓨터 비전과 AI 추천 기술을 활용하여 사용자가 보유한 의류를 분석하고, 날씨와 계절, 스타일을 고려한 맞춤형 코디를 추천하는 AI 기반 패션 서비스
       - 스택: Python, YOLO, OpenCV, React
    3. ZONIQ - Work Safety Integrated Control System
       - 설명: 컴퓨터 비전 기반 객체 탐지 기술을 활용하여 작업자의 안전을 실시간으로 모니터링하고, 작업 현장을 통합적으로 제어하는 작업안전 통합제어 시스템
       - 스택: Python, YOLOv8, OpenCV, React
    `;

    async function handleSendMessage() {
        const question = inputField.value.trim();
        if (!question) return;

        addMessage(question, 'user');
        inputField.value = '';

        showLoading();
        sendBtn.disabled = true;
        inputField.disabled = true;

        // 외부 서버 대신 은진님의 실제 컨텍스트를 담아 Gemini API 직접 호출
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `${eunjinContext}\n\n사용자 질문: ${question}\n답변:`
                        }]
                    }]
                })
            });

            removeLoading();

            if (!response.ok) throw new Error('Gemini API 응답 실패');
            const result = await response.json();
            
            // Markdown 문법(예: **텍스트**)을 HTML 태그(<strong>)로 가볍게 변환하여 출력
            let answerText = result.candidates[0].content.parts[0].text;
            answerText = answerText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            answerText = answerText.replace(/\n/g, '<br>');

            addMessage(answerText, 'bot');
        } catch (error) {
            removeLoading();
            console.error("챗봇 에러:", error);
            addMessage("죄송합니다. AI 어시스턴트 연결 중 오류가 발생했습니다. 다시 시도해 주세요.", 'bot');
        } finally {
            sendBtn.disabled = false;
            inputField.disabled = false;
            inputField.focus();
        }
    }

    sendBtn.addEventListener('click', handleSendMessage);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });
});