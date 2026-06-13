// AI Chat Widget
(function () {
    const API_BASE_URL = (window.location.port && window.location.port !== '3000')
        ? `${window.location.protocol}//${window.location.hostname}:3000/api`
        : '/api';

    let history = [];
    let isOpen = false;

    // Build widget HTML
    function init() {
        const html = `
        <button class="chat-toggle" id="chatToggle" title="AI ჩატი">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
        </button>
        <div class="chat-panel" id="chatPanel">
            <div class="chat-header">
                <div class="chat-header-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                </div>
                <div class="chat-header-text">
                    <h4>AI ასისტენტი</h4>
                    <p>დასვი ნებისმიერი კითხვა</p>
                </div>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="chat-msg bot">გამარჯობა! მე ვარ AI ასისტენტი. რით შემიძლია დაგეხმარო?</div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chatInput" placeholder="დაწერე შეტყობინება..." autocomplete="off">
                <button class="chat-send-btn" id="chatSendBtn" title="გაგზავნა">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"/>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                </button>
            </div>
        </div>`;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = html;
        while (wrapper.firstChild) {
            document.body.appendChild(wrapper.firstChild);
        }

        // Event listeners
        document.getElementById('chatToggle').addEventListener('click', toggle);
        document.getElementById('chatSendBtn').addEventListener('click', send);
        document.getElementById('chatInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
            }
        });
    }

    function toggle() {
        isOpen = !isOpen;
        document.getElementById('chatPanel').classList.toggle('visible', isOpen);
        document.getElementById('chatToggle').classList.toggle('open', isOpen);
        if (isOpen) {
            document.getElementById('chatInput').focus();
        }
    }

    function addMessage(text, type) {
        const messages = document.getElementById('chatMessages');
        const div = document.createElement('div');
        div.className = 'chat-msg ' + type;
        div.textContent = text;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
        return div;
    }

    function showTyping() {
        const messages = document.getElementById('chatMessages');
        const div = document.createElement('div');
        div.className = 'chat-typing';
        div.id = 'chatTyping';
        div.innerHTML = '<span></span><span></span><span></span>';
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function removeTyping() {
        const el = document.getElementById('chatTyping');
        if (el) el.remove();
    }

    async function send() {
        const input = document.getElementById('chatInput');
        const btn = document.getElementById('chatSendBtn');
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        btn.disabled = true;
        showTyping();

        try {
            const res = await fetch(API_BASE_URL + '/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, history: history })
            });

            const data = await res.json();
            removeTyping();

            if (data.success) {
                history.push({ role: 'user', text: text });
                history.push({ role: 'assistant', text: data.data.reply });
                addMessage(data.data.reply, 'bot');
            } else {
                addMessage(data.message || 'შეცდომა მოხდა', 'bot error');
            }
        } catch (err) {
            removeTyping();
            addMessage('კავშირის შეცდომა. სცადეთ თავიდან.', 'bot error');
        }

        btn.disabled = false;
        input.focus();
    }

    // Init when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
