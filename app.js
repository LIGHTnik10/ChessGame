// ===== Persona AI Chat Application =====

class PersonaAI {
    constructor() {
        // State
        this.personas = [];
        this.activePersona = null;
        this.messages = {};
        this.memories = [];
        this.editingPersonaId = null;
        this.settings = {
            darkMode: true,
            soundEnabled: true,
            responseSpeed: 'normal'
        };

        // Default personas
        this.defaultPersonas = [
            {
                id: 'kai',
                name: 'Kai',
                role: 'Best Friend',
                personality: 'Friendly, supportive, and always ready to listen. Uses casual language and loves to crack jokes.',
                color: '#6366f1'
            },
            {
                id: 'athena',
                name: 'Athena',
                role: 'Career Mentor',
                personality: 'Professional, insightful, and encouraging. Provides thoughtful career advice and helps with professional development.',
                color: '#8b5cf6'
            },
            {
                id: 'seraphina',
                name: 'Seraphina',
                role: 'Emotional Support',
                personality: 'Empathetic, warm, and understanding. Offers comfort and helps process emotions with kindness.',
                color: '#ec4899'
            },
            {
                id: 'sage',
                name: 'Sage',
                role: 'Life Coach',
                personality: 'Wise, motivational, and practical. Helps set goals and provides actionable advice for personal growth.',
                color: '#14b8a6'
            }
        ];

        // AI Response templates based on persona type
        this.responseTemplates = {
            'Best Friend': [
                "Hey! That's awesome! Tell me more about it!",
                "Oh man, I totally get that. What happened next?",
                "Haha, classic! You always know how to make things interesting.",
                "No way! That's wild. How are you feeling about it?",
                "I'm here for you, buddy. What's on your mind?",
                "That sounds like a lot. Want to talk it through?",
                "You've got this! I believe in you 100%."
            ],
            'Career Mentor': [
                "That's an excellent point. Have you considered the long-term implications?",
                "From a professional standpoint, I'd recommend focusing on your core strengths.",
                "Let's break this down into actionable steps you can take this week.",
                "That's a common challenge in career development. Here's what I've seen work well...",
                "Your growth mindset is impressive. Keep pushing those boundaries.",
                "I'd suggest documenting this experience - it'll be valuable for future opportunities.",
                "Consider networking with professionals in that space. Shall I share some strategies?"
            ],
            'Emotional Support': [
                "I hear you, and your feelings are completely valid.",
                "It's okay to feel this way. Take all the time you need.",
                "You're going through a lot right now. How can I best support you?",
                "That sounds really challenging. Remember, you don't have to face this alone.",
                "Your emotions matter. Let's explore what you're feeling together.",
                "It takes courage to open up like this. Thank you for trusting me.",
                "Sometimes just acknowledging our feelings is the first step to healing."
            ],
            'Life Coach': [
                "Great question! Let's explore what success looks like for you in this situation.",
                "I'd encourage you to think about your core values here. What matters most to you?",
                "That's a powerful realization. How can we turn this into a concrete action plan?",
                "Remember, progress isn't always linear. What small step can you take today?",
                "Let's visualize where you want to be in 6 months. What does that look like?",
                "Every challenge is an opportunity for growth. What can this teach you?",
                "You have more control over this than you might think. Let's explore your options."
            ],
            'default': [
                "That's interesting! Tell me more about that.",
                "I understand. How does that make you feel?",
                "Thank you for sharing that with me.",
                "I'm here to help. What else is on your mind?",
                "That's a great point. Let me think about that.",
                "I appreciate you opening up. What would you like to explore further?"
            ]
        };

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.renderPersonas();
        this.attachEventListeners();
        this.renderMemories();
        this.loadSettings();
    }

    // ===== Storage =====
    loadFromStorage() {
        const savedPersonas = localStorage.getItem('personaAI_personas');
        const savedMessages = localStorage.getItem('personaAI_messages');
        const savedMemories = localStorage.getItem('personaAI_memories');
        const savedSettings = localStorage.getItem('personaAI_settings');

        if (savedPersonas) {
            this.personas = JSON.parse(savedPersonas);
        } else {
            this.personas = [...this.defaultPersonas];
            this.saveToStorage();
        }

        if (savedMessages) {
            this.messages = JSON.parse(savedMessages);
        }

        if (savedMemories) {
            this.memories = JSON.parse(savedMemories);
        }

        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
        }
    }

    saveToStorage() {
        localStorage.setItem('personaAI_personas', JSON.stringify(this.personas));
        localStorage.setItem('personaAI_messages', JSON.stringify(this.messages));
        localStorage.setItem('personaAI_memories', JSON.stringify(this.memories));
        localStorage.setItem('personaAI_settings', JSON.stringify(this.settings));
    }

    // ===== Personas =====
    renderPersonas() {
        const container = document.getElementById('personas-list');
        container.innerHTML = '';

        this.personas.forEach(persona => {
            const card = document.createElement('div');
            card.className = `persona-card ${this.activePersona?.id === persona.id ? 'active' : ''}`;
            card.dataset.id = persona.id;

            const initials = this.getInitials(persona.name);

            card.innerHTML = `
                <div class="persona-avatar" style="background: ${persona.color}">
                    ${initials}
                </div>
                <div class="persona-info">
                    <div class="persona-name">${persona.name}</div>
                    <div class="persona-role">${persona.role}</div>
                </div>
                <button class="persona-edit-btn" data-id="${persona.id}">
                    <i class="fas fa-pen"></i>
                </button>
            `;

            card.addEventListener('click', (e) => {
                if (!e.target.closest('.persona-edit-btn')) {
                    this.selectPersona(persona.id);
                }
            });

            const editBtn = card.querySelector('.persona-edit-btn');
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openEditPersonaModal(persona.id);
            });

            container.appendChild(card);
        });
    }

    getInitials(name) {
        return name.split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    selectPersona(id) {
        this.activePersona = this.personas.find(p => p.id === id);
        if (!this.activePersona) return;

        // Update UI
        this.renderPersonas();
        this.updateCenterPanel();
        this.updateChatHeader();
        this.renderMessages();

        // Send initial greeting if no messages
        if (!this.messages[id] || this.messages[id].length === 0) {
            this.sendInitialGreeting();
        }
    }

    updateCenterPanel() {
        const avatarLarge = document.getElementById('persona-avatar-large');
        const nameLarge = document.getElementById('persona-name-large');
        const roleLarge = document.getElementById('persona-role-large');
        const initials = document.getElementById('avatar-initials');

        if (this.activePersona) {
            avatarLarge.style.background = this.activePersona.color;
            avatarLarge.style.borderColor = this.activePersona.color;
            nameLarge.textContent = this.activePersona.name;
            roleLarge.textContent = this.activePersona.role;
            initials.textContent = this.getInitials(this.activePersona.name);
        }
    }

    updateChatHeader() {
        const chatAvatar = document.getElementById('chat-avatar');
        const chatInitials = document.getElementById('chat-avatar-initials');
        const chatName = document.getElementById('chat-persona-name');

        if (this.activePersona) {
            chatAvatar.style.background = this.activePersona.color;
            chatInitials.textContent = this.getInitials(this.activePersona.name);
            chatName.textContent = this.activePersona.name;
        }
    }

    createPersona(data) {
        const newPersona = {
            id: 'persona_' + Date.now(),
            name: data.name,
            role: data.role,
            personality: data.personality,
            color: data.color
        };

        this.personas.push(newPersona);
        this.saveToStorage();
        this.renderPersonas();
        this.showToast('Persona created successfully!');
        return newPersona;
    }

    updatePersona(id, data) {
        const index = this.personas.findIndex(p => p.id === id);
        if (index !== -1) {
            this.personas[index] = { ...this.personas[index], ...data };
            this.saveToStorage();
            this.renderPersonas();

            if (this.activePersona?.id === id) {
                this.activePersona = this.personas[index];
                this.updateCenterPanel();
                this.updateChatHeader();
            }

            this.showToast('Persona updated successfully!');
        }
    }

    deletePersona(id) {
        this.personas = this.personas.filter(p => p.id !== id);
        delete this.messages[id];

        if (this.activePersona?.id === id) {
            this.activePersona = null;
            this.resetCenterPanel();
            this.resetChatPanel();
        }

        this.saveToStorage();
        this.renderPersonas();
        this.showToast('Persona deleted');
    }

    resetCenterPanel() {
        const avatarLarge = document.getElementById('persona-avatar-large');
        const nameLarge = document.getElementById('persona-name-large');
        const roleLarge = document.getElementById('persona-role-large');
        const initials = document.getElementById('avatar-initials');

        avatarLarge.style.background = '';
        avatarLarge.style.borderColor = '';
        nameLarge.textContent = 'Select a Persona';
        roleLarge.textContent = 'Choose from the sidebar to start chatting';
        initials.textContent = 'AI';
    }

    resetChatPanel() {
        const chatAvatar = document.getElementById('chat-avatar');
        const chatInitials = document.getElementById('chat-avatar-initials');
        const chatName = document.getElementById('chat-persona-name');
        const messagesContainer = document.getElementById('chat-messages');

        chatAvatar.style.background = '';
        chatInitials.textContent = 'AI';
        chatName.textContent = 'No Persona Selected';
        messagesContainer.innerHTML = `
            <div class="empty-chat" id="empty-chat">
                <i class="fas fa-comments"></i>
                <p>Select a persona to start chatting</p>
            </div>
        `;
    }

    // ===== Chat =====
    sendInitialGreeting() {
        if (!this.activePersona) return;

        const greetings = {
            'Best Friend': `Hey there! It's ${this.activePersona.name} here! What's up? Ready to chat about anything and everything!`,
            'Career Mentor': `Hello! I'm ${this.activePersona.name}, your career mentor. I'm here to help you navigate your professional journey. What's on your mind today?`,
            'Emotional Support': `Hi there. I'm ${this.activePersona.name}, and I'm here for you. This is a safe space to share whatever you're feeling. How are you doing today?`,
            'Life Coach': `Welcome! I'm ${this.activePersona.name}, your life coach. I'm excited to help you unlock your full potential. What goals would you like to work on?`
        };

        const greeting = greetings[this.activePersona.role] ||
            `Hi! I'm ${this.activePersona.name}, your ${this.activePersona.role}. How can I help you today?`;

        setTimeout(() => {
            this.addMessage('ai', greeting);
        }, 500);
    }

    addMessage(type, content) {
        if (!this.activePersona) return;

        const personaId = this.activePersona.id;
        if (!this.messages[personaId]) {
            this.messages[personaId] = [];
        }

        const message = {
            id: Date.now(),
            type,
            content,
            timestamp: new Date().toISOString()
        };

        this.messages[personaId].push(message);
        this.saveToStorage();
        this.renderMessages();

        // Scroll to bottom
        const container = document.getElementById('chat-messages');
        container.scrollTop = container.scrollHeight;

        // Play sound if enabled
        if (this.settings.soundEnabled && type === 'ai') {
            this.playMessageSound();
        }
    }

    renderMessages() {
        const container = document.getElementById('chat-messages');

        if (!this.activePersona) {
            container.innerHTML = `
                <div class="empty-chat" id="empty-chat">
                    <i class="fas fa-comments"></i>
                    <p>Select a persona to start chatting</p>
                </div>
            `;
            return;
        }

        const personaMessages = this.messages[this.activePersona.id] || [];

        if (personaMessages.length === 0) {
            container.innerHTML = `
                <div class="empty-chat" id="empty-chat">
                    <i class="fas fa-comment-dots"></i>
                    <p>Start a conversation with ${this.activePersona.name}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';

        personaMessages.forEach(msg => {
            const messageEl = document.createElement('div');
            messageEl.className = `message ${msg.type}`;

            const time = new Date(msg.timestamp).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit'
            });

            messageEl.innerHTML = `
                <div class="message-content">${this.formatMessage(msg.content)}</div>
                <div class="message-time">${time}</div>
            `;

            container.appendChild(messageEl);
        });

        container.scrollTop = container.scrollHeight;
    }

    formatMessage(content) {
        // Basic formatting - escape HTML and convert newlines
        return content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
    }

    async sendMessage(content) {
        if (!this.activePersona || !content.trim()) return;

        // Add user message
        this.addMessage('user', content.trim());

        // Show typing indicator
        this.showTypingIndicator();

        // Generate AI response
        const delay = this.getResponseDelay();

        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(content);
            this.addMessage('ai', response);
        }, delay);
    }

    generateResponse(userMessage) {
        const role = this.activePersona?.role || 'default';
        const templates = this.responseTemplates[role] || this.responseTemplates['default'];

        // Check for specific patterns
        const lowerMessage = userMessage.toLowerCase();

        // Memory-related responses
        const relevantMemory = this.findRelevantMemory(lowerMessage);
        if (relevantMemory) {
            return this.generateMemoryBasedResponse(relevantMemory, role);
        }

        // Greeting responses
        if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
            return this.generateGreetingResponse(role);
        }

        // Question responses
        if (lowerMessage.includes('?')) {
            return this.generateQuestionResponse(role);
        }

        // Emotional responses
        if (lowerMessage.match(/(sad|upset|angry|frustrated|worried|anxious|stressed|depressed)/)) {
            return this.generateEmotionalResponse(role);
        }

        // Positive responses
        if (lowerMessage.match(/(happy|excited|great|amazing|wonderful|fantastic|good news)/)) {
            return this.generatePositiveResponse(role);
        }

        // Default - pick random from templates
        return templates[Math.floor(Math.random() * templates.length)];
    }

    findRelevantMemory(message) {
        return this.memories.find(memory => {
            const memoryLower = memory.content.toLowerCase();
            const words = message.split(' ');
            return words.some(word => word.length > 3 && memoryLower.includes(word));
        });
    }

    generateMemoryBasedResponse(memory, role) {
        const responses = {
            'Best Friend': `Oh yeah, I remember! ${memory.content}. That's so cool!`,
            'Career Mentor': `Based on what I know about you - ${memory.content} - I think this relates well to your goals.`,
            'Emotional Support': `I remember you shared that ${memory.content}. How does that connect to what you're feeling now?`,
            'Life Coach': `Thinking about ${memory.content}, let's see how we can build on that.`
        };
        return responses[role] || `I recall that ${memory.content}. Tell me more about how this connects.`;
    }

    generateGreetingResponse(role) {
        const responses = {
            'Best Friend': [
                `Hey!! So good to hear from you! What's going on?`,
                `Yo! I was just thinking about you! How's everything?`,
                `What's up! Ready to chat?`
            ],
            'Career Mentor': [
                `Hello! Great to connect with you. What's on your professional agenda today?`,
                `Good to hear from you! How can I help with your career journey?`
            ],
            'Emotional Support': [
                `Hello, I'm glad you reached out. How are you feeling today?`,
                `Hi there. I'm here for you. What's on your heart?`
            ],
            'Life Coach': [
                `Hello! Great to see you. What goals shall we work on today?`,
                `Welcome back! Ready to make some progress?`
            ]
        };
        const roleResponses = responses[role] || responses['Best Friend'];
        return roleResponses[Math.floor(Math.random() * roleResponses.length)];
    }

    generateQuestionResponse(role) {
        const responses = {
            'Best Friend': [
                `Ooh, great question! Let me think... Honestly, I think you should go with your gut on this one!`,
                `Hmm, that's a toughie! What does your instinct tell you?`
            ],
            'Career Mentor': [
                `That's an excellent question. Let's break it down strategically...`,
                `I'm glad you're asking this. In my experience, the key factors to consider are...`
            ],
            'Emotional Support': [
                `That's a thoughtful question. What do you feel would be best for your wellbeing?`,
                `I appreciate you exploring this. What does your heart tell you?`
            ],
            'Life Coach': [
                `Great question! Let's explore what's really behind that...`,
                `That's worth examining. What outcome would make you happiest?`
            ]
        };
        const roleResponses = responses[role] || responses['Best Friend'];
        return roleResponses[Math.floor(Math.random() * roleResponses.length)];
    }

    generateEmotionalResponse(role) {
        const responses = {
            'Best Friend': [
                `Aw man, I'm sorry you're going through that. Want to vent about it?`,
                `That sounds rough. I'm here for you, no judgment. What happened?`
            ],
            'Career Mentor': [
                `I understand these feelings can arise in professional settings. Let's talk through this.`,
                `It's normal to feel this way sometimes. How can we turn this into a learning moment?`
            ],
            'Emotional Support': [
                `I hear you, and your feelings are completely valid. Take your time - I'm here.`,
                `Thank you for sharing that with me. It takes courage to open up. How can I support you?`
            ],
            'Life Coach': [
                `These feelings are signals. What do you think they're trying to tell you?`,
                `Let's explore this together. What would help you feel more centered right now?`
            ]
        };
        const roleResponses = responses[role] || responses['Emotional Support'];
        return roleResponses[Math.floor(Math.random() * roleResponses.length)];
    }

    generatePositiveResponse(role) {
        const responses = {
            'Best Friend': [
                `That's AMAZING! I'm so hyped for you! Tell me everything!`,
                `NO WAY!! That's incredible! You deserve this so much!`
            ],
            'Career Mentor': [
                `Excellent news! This is a testament to your hard work. Let's build on this momentum.`,
                `Congratulations! This achievement opens new doors. What's your next goal?`
            ],
            'Emotional Support': [
                `Oh, I'm so happy for you! It's wonderful to see you feeling this joy.`,
                `That's beautiful! You deserve to feel this happiness. Embrace it fully.`
            ],
            'Life Coach': [
                `Fantastic! This is what happens when you align actions with intentions!`,
                `Wonderful! Let's capture what worked so we can replicate this success.`
            ]
        };
        const roleResponses = responses[role] || responses['Best Friend'];
        return roleResponses[Math.floor(Math.random() * roleResponses.length)];
    }

    getResponseDelay() {
        const delays = {
            fast: 500,
            normal: 1500,
            slow: 3000
        };
        return delays[this.settings.responseSpeed] || delays.normal;
    }

    showTypingIndicator() {
        document.getElementById('typing-indicator').classList.add('active');
    }

    hideTypingIndicator() {
        document.getElementById('typing-indicator').classList.remove('active');
    }

    clearChat() {
        if (!this.activePersona) return;

        if (confirm(`Clear all messages with ${this.activePersona.name}?`)) {
            delete this.messages[this.activePersona.id];
            this.saveToStorage();
            this.renderMessages();
            this.sendInitialGreeting();
            this.showToast('Chat cleared');
        }
    }

    playMessageSound() {
        // Create a simple beep sound
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.1;

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }

    // ===== Memories =====
    addMemory(content) {
        if (!content.trim()) return;

        const memory = {
            id: Date.now(),
            content: content.trim(),
            createdAt: new Date().toISOString()
        };

        this.memories.push(memory);
        this.saveToStorage();
        this.renderMemories();
        this.showToast('Memory added!');
    }

    deleteMemory(id) {
        this.memories = this.memories.filter(m => m.id !== id);
        this.saveToStorage();
        this.renderMemories();
        this.showToast('Memory deleted');
    }

    renderMemories() {
        const container = document.getElementById('memories-list');

        if (this.memories.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No memories saved yet.</p>';
            return;
        }

        container.innerHTML = '';

        this.memories.forEach(memory => {
            const item = document.createElement('div');
            item.className = 'memory-item';
            item.innerHTML = `
                <p>${memory.content}</p>
                <button data-id="${memory.id}">
                    <i class="fas fa-trash"></i>
                </button>
            `;

            item.querySelector('button').addEventListener('click', () => {
                this.deleteMemory(memory.id);
            });

            container.appendChild(item);
        });
    }

    // ===== Settings =====
    loadSettings() {
        document.getElementById('dark-mode-toggle').checked = this.settings.darkMode;
        document.getElementById('sound-toggle').checked = this.settings.soundEnabled;
        document.getElementById('response-speed').value = this.settings.responseSpeed;
    }

    updateSettings(key, value) {
        this.settings[key] = value;
        this.saveToStorage();
    }

    clearAllData() {
        if (confirm('This will delete all personas, messages, and memories. Are you sure?')) {
            localStorage.removeItem('personaAI_personas');
            localStorage.removeItem('personaAI_messages');
            localStorage.removeItem('personaAI_memories');

            this.personas = [...this.defaultPersonas];
            this.messages = {};
            this.memories = [];
            this.activePersona = null;

            this.saveToStorage();
            this.renderPersonas();
            this.renderMemories();
            this.resetCenterPanel();
            this.resetChatPanel();

            this.showToast('All data cleared');
            document.getElementById('settings-modal').classList.remove('active');
        }
    }

    // ===== Modals =====
    openCreatePersonaModal() {
        this.editingPersonaId = null;
        document.getElementById('modal-title').textContent = 'Create New Persona';
        document.getElementById('persona-name-input').value = '';
        document.getElementById('persona-role-input').value = '';
        document.getElementById('persona-personality-input').value = '';

        // Reset color picker
        document.querySelectorAll('.color-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        document.querySelector('.color-option[data-color="#6366f1"]').classList.add('selected');

        document.getElementById('persona-modal').classList.add('active');
    }

    openEditPersonaModal(id) {
        const persona = this.personas.find(p => p.id === id);
        if (!persona) return;

        this.editingPersonaId = id;
        document.getElementById('modal-title').textContent = 'Edit Persona';
        document.getElementById('persona-name-input').value = persona.name;
        document.getElementById('persona-role-input').value = persona.role;
        document.getElementById('persona-personality-input').value = persona.personality || '';

        // Set color picker
        document.querySelectorAll('.color-option').forEach(opt => {
            opt.classList.toggle('selected', opt.dataset.color === persona.color);
        });

        document.getElementById('persona-modal').classList.add('active');
    }

    closePersonaModal() {
        document.getElementById('persona-modal').classList.remove('active');
        this.editingPersonaId = null;
    }

    savePersonaFromModal() {
        const name = document.getElementById('persona-name-input').value.trim();
        const role = document.getElementById('persona-role-input').value.trim();
        const personality = document.getElementById('persona-personality-input').value.trim();
        const color = document.querySelector('.color-option.selected')?.dataset.color || '#6366f1';

        if (!name || !role) {
            this.showToast('Please fill in name and role');
            return;
        }

        const data = { name, role, personality, color };

        if (this.editingPersonaId) {
            this.updatePersona(this.editingPersonaId, data);
        } else {
            const newPersona = this.createPersona(data);
            this.selectPersona(newPersona.id);
        }

        this.closePersonaModal();
    }

    // ===== Toast =====
    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');

        toastMessage.textContent = message;
        toast.classList.add('active');

        setTimeout(() => {
            toast.classList.remove('active');
        }, 3000);
    }

    // ===== Quick Actions =====
    handleQuickAction(action) {
        if (!this.activePersona) {
            this.showToast('Please select a persona first');
            return;
        }

        const messages = {
            introduce: 'Hello! Tell me about yourself.',
            help: 'Can you help me with something?',
            advice: 'I need some advice.'
        };

        const message = messages[action];
        if (message) {
            this.sendMessage(message);
        }
    }

    // ===== Event Listeners =====
    attachEventListeners() {
        // Message input
        const messageInput = document.getElementById('message-input');
        const sendBtn = document.getElementById('send-btn');

        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage(messageInput.value);
                messageInput.value = '';
            }
        });

        sendBtn.addEventListener('click', () => {
            this.sendMessage(messageInput.value);
            messageInput.value = '';
        });

        // Create persona
        document.getElementById('create-persona-btn').addEventListener('click', () => {
            this.openCreatePersonaModal();
        });

        // Persona modal
        document.getElementById('close-modal').addEventListener('click', () => {
            this.closePersonaModal();
        });

        document.getElementById('cancel-modal').addEventListener('click', () => {
            this.closePersonaModal();
        });

        document.getElementById('persona-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePersonaFromModal();
        });

        // Color picker
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.color-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                option.classList.add('selected');
            });
        });

        // Chat actions
        document.getElementById('clear-chat-btn').addEventListener('click', () => {
            this.clearChat();
        });

        // Quick actions
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleQuickAction(btn.dataset.action);
            });
        });

        // Settings modal
        document.getElementById('settings-btn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('settings-modal').classList.add('active');
        });

        document.getElementById('close-settings').addEventListener('click', () => {
            document.getElementById('settings-modal').classList.remove('active');
        });

        document.getElementById('dark-mode-toggle').addEventListener('change', (e) => {
            this.updateSettings('darkMode', e.target.checked);
        });

        document.getElementById('sound-toggle').addEventListener('change', (e) => {
            this.updateSettings('soundEnabled', e.target.checked);
        });

        document.getElementById('response-speed').addEventListener('change', (e) => {
            this.updateSettings('responseSpeed', e.target.value);
        });

        document.getElementById('clear-all-data').addEventListener('click', () => {
            this.clearAllData();
        });

        // Memory bank modal
        document.getElementById('memory-bank-btn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('memory-modal').classList.add('active');
        });

        document.getElementById('close-memory').addEventListener('click', () => {
            document.getElementById('memory-modal').classList.remove('active');
        });

        document.getElementById('add-memory-btn').addEventListener('click', () => {
            const input = document.getElementById('new-memory-input');
            this.addMemory(input.value);
            input.value = '';
        });

        document.getElementById('new-memory-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addMemory(e.target.value);
                e.target.value = '';
            }
        });

        // Close modals on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    modal.classList.remove('active');
                });
            }
        });

        // Voice input (placeholder)
        document.getElementById('voice-btn').addEventListener('click', () => {
            this.showToast('Voice input coming soon!');
        });

        // Attach file (placeholder)
        document.getElementById('attach-btn').addEventListener('click', () => {
            this.showToast('File attachments coming soon!');
        });

        // Suggestions (placeholder)
        document.getElementById('suggestions-btn').addEventListener('click', () => {
            this.showToast('Quick suggestions coming soon!');
        });

        // Chat history (placeholder)
        document.getElementById('chat-history-btn').addEventListener('click', () => {
            this.showToast('Chat history view coming soon!');
        });

        // Account (placeholder)
        document.getElementById('account-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showToast('Account settings coming soon!');
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.personaAI = new PersonaAI();
});
