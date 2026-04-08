import { GoogleGenAI } from '@google/genai';

// --- 1. Floating Tech Icons ---
const icons = ['fa-react', 'fa-node-js', 'fa-js-square', 'fa-css3-alt', 'fa-html5', 'fa-python', 'fa-git-alt', 'fa-docker', 'fa-aws'];
const container = document.getElementById('floating-icons');
if (container) {
    for (let i = 0; i < 20; i++) {
        const icon = document.createElement('i');
        icon.className = `fab ${icons[Math.floor(Math.random() * icons.length)]} floating-icon`;
        icon.style.left = `${Math.random() * 100}vw`;
        icon.style.animationDuration = `${Math.random() * 15 + 15}s`;
        icon.style.animationDelay = `${Math.random() * 10}s`;
        icon.style.fontSize = `${Math.random() * 3 + 1.5}rem`;
        container.appendChild(icon);
    }
}

// --- 2. Gemini AI Chat ---
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const chatBtn = document.getElementById('chat-btn');
const chatWindow = document.getElementById('chat-window');
const closeChat = document.getElementById('close-chat');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input') as HTMLInputElement;
const sendBtn = document.getElementById('send-btn');

let chatSession: any = null;

async function initChat() {
    if (!chatSession) {
        chatSession = await ai.chats.create({
            model: 'gemini-3.1-pro-preview',
            config: {
                systemInstruction: "You are Biruk's AI assistant. Answer questions about his portfolio, skills (React, Node, Firebase, AI), and experience. Be concise, friendly, and professional.",
                thinkingConfig: { thinkingLevel: 'HIGH' }
            }
        });
        appendMessage('ai', "Hi! I'm Biruk's AI Assistant. Ask me anything about his skills, projects, or experience!");
    }
}

chatBtn?.addEventListener('click', () => {
    chatWindow?.classList.toggle('hidden');
    if (!chatWindow?.classList.contains('hidden')) {
        initChat();
    }
});

closeChat?.addEventListener('click', () => {
    chatWindow?.classList.add('hidden');
});

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text || !chatSession) return;

    appendMessage('user', text);
    chatInput.value = '';

    const thinkingId = appendMessage('ai', '<i class="fas fa-circle-notch fa-spin"></i> Thinking...', true);

    try {
        const response = await chatSession.sendMessage({ message: text });
        updateMessage(thinkingId, response.text);
    } catch (e) {
        updateMessage(thinkingId, 'Sorry, I encountered an error connecting to the AI.');
    }
}

sendBtn?.addEventListener('click', sendMessage);
chatInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function appendMessage(sender: 'user' | 'ai', text: string, isThinking = false) {
    const id = 'msg-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = `message ${sender} ${isThinking ? 'thinking' : ''}`;
    
    // Simple markdown parsing for bold and links
    let formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color: var(--accent-1); text-decoration: underline;">$1</a>');
        
    div.innerHTML = `<div class="bubble">${formattedText}</div>`;
    chatMessages?.appendChild(div);
    chatMessages!.scrollTop = chatMessages!.scrollHeight;
    return id;
}

function updateMessage(id: string, text: string) {
    const div = document.getElementById(id);
    if (div) {
        div.classList.remove('thinking');
        let formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color: var(--accent-1); text-decoration: underline;">$1</a>');
        div.querySelector('.bubble')!.innerHTML = formattedText;
        chatMessages!.scrollTop = chatMessages!.scrollHeight;
    }
}

// --- 3. Scroll Reveal ---
const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
