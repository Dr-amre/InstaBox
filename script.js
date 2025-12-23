/**
 * InstaBox v2.0 - Premium Temporary Email Service
 * Features: Multi-API, Bilingual, QR Code, Themes, Sound, History
 */

class InstaBox {
    constructor() {
        // Translations
        this.translations = {
            ar: {
                tagline: 'بريدك المؤقت الفوري • احصل على بريد إلكتروني في ثانية واحدة',
                selectService: 'اختر الخدمة:',
                yourEmail: 'بريدك الإلكتروني المؤقت',
                customName: 'اسم مخصص (اختياري)',
                apply: 'تطبيق',
                copied: 'تم النسخ!',
                scanQR: 'امسح للحصول على البريد',
                newEmail: 'بريد جديد',
                refresh: 'تحديث',
                autoRefresh: 'تحديث تلقائي',
                shareVia: 'مشاركة عبر:',
                recentEmails: 'آخر العناوين:',
                clearAll: 'مسح الكل',
                inbox: 'صندوق الوارد',
                connected: 'متصل',
                disconnected: 'غير متصل',
                waitingMessages: 'في انتظار الرسائل...',
                sendToAddress: 'أرسل بريداً إلى العنوان أعلاه وسيظهر هنا فوراً',
                features: 'المميزات',
                feature1: 'بريد فوري بدون تسجيل',
                feature2: 'خصوصية تامة',
                feature3: 'دومينات متعددة',
                feature4: 'QR Code للمشاركة',
                feature5: 'مجاني 100%',
                stats: 'إحصائياتك',
                totalReceived: 'إجمالي المستلم:',
                emailsGenerated: 'عناوين تم إنشاؤها:',
                from: 'من:',
                date: 'التاريخ:',
                download: 'تحميل',
                footerDesc: 'بريدك المؤقت الفوري والآمن',
                allRights: 'جميع الحقوق محفوظة',
                ad: 'إعلان',
                newMessage: 'رسالة جديدة!',
                emailCreated: 'تم إنشاء بريد جديد',
                emailCopied: 'تم نسخ البريد',
                refreshing: 'جاري التحديث...',
                errorOccurred: 'حدث خطأ',
                noSubject: '(بدون عنوان)',
                now: 'الآن',
                minutesAgo: 'منذ {n} دقيقة',
                hoursAgo: 'منذ {n} ساعة'
            },
            en: {
                tagline: 'Your Instant Temporary Inbox • Get an email in one second',
                selectService: 'Select Service:',
                yourEmail: 'Your Temporary Email',
                customName: 'Custom name (optional)',
                apply: 'Apply',
                copied: 'Copied!',
                scanQR: 'Scan to get email',
                newEmail: 'New Email',
                refresh: 'Refresh',
                autoRefresh: 'Auto Refresh',
                shareVia: 'Share via:',
                recentEmails: 'Recent Emails:',
                clearAll: 'Clear All',
                inbox: 'Inbox',
                connected: 'Connected',
                disconnected: 'Disconnected',
                waitingMessages: 'Waiting for messages...',
                sendToAddress: 'Send an email to the address above and it will appear here',
                features: 'Features',
                feature1: 'Instant email, no signup',
                feature2: 'Complete privacy',
                feature3: 'Multiple domains',
                feature4: 'QR Code sharing',
                feature5: '100% Free',
                stats: 'Your Stats',
                totalReceived: 'Total Received:',
                emailsGenerated: 'Emails Generated:',
                from: 'From:',
                date: 'Date:',
                download: 'Download',
                footerDesc: 'Your instant and secure temporary inbox',
                allRights: 'All rights reserved',
                ad: 'Advertisement',
                newMessage: 'New message!',
                emailCreated: 'New email created',
                emailCopied: 'Email copied',
                refreshing: 'Refreshing...',
                errorOccurred: 'An error occurred',
                noSubject: '(No subject)',
                now: 'Now',
                minutesAgo: '{n} min ago',
                hoursAgo: '{n} hours ago'
            }
        };

        // State
        this.currentLang = localStorage.getItem('instabox-lang') || 'ar';
        this.currentTheme = localStorage.getItem('instabox-theme') || 'dark';
        this.soundEnabled = localStorage.getItem('instabox-sound') !== 'false';
        this.currentService = '1secmail';
        this.currentEmail = { login: '', domain: '' };
        this.domains = [];
        this.messages = [];
        this.emailHistory = JSON.parse(localStorage.getItem('instabox-history') || '[]');
        this.stats = JSON.parse(localStorage.getItem('instabox-stats') || '{"received":0,"generated":0}');
        this.autoRefreshInterval = null;
        this.countdown = 5;
        this.expiryTime = 600; // 10 minutes

        // API URLs
        this.apis = {
            '1secmail': {
                domains: 'https://www.1secmail.com/api/v1/?action=getDomainList',
                messages: (l, d) => `https://www.1secmail.com/api/v1/?action=getMessages&login=${l}&domain=${d}`,
                read: (l, d, id) => `https://www.1secmail.com/api/v1/?action=readMessage&login=${l}&domain=${d}&id=${id}`
            },
            'mailtm': {
                base: 'https://api.mail.tm'
            }
        };

        this.init();
    }

    async init() {
        this.cacheElements();
        this.applyTheme();
        this.applyLanguage();
        this.setupEventListeners();
        this.updateStats();
        this.renderHistory();

        if (!this.soundEnabled) document.body.classList.add('sound-off');

        try {
            await this.loadDomains();
            await this.generateNewEmail();
            this.startAutoRefresh();
            this.startExpiryTimer();
            this.setOnline(true);
        } catch (error) {
            console.error('Init error:', error);
            this.setOnline(false);
        }
    }

    cacheElements() {
        this.el = {
            emailInput: document.getElementById('email-address'),
            customName: document.getElementById('custom-name'),
            domainSelect: document.getElementById('domain-select'),
            applyCustomBtn: document.getElementById('apply-custom-btn'),
            copyBtn: document.getElementById('copy-btn'),
            newEmailBtn: document.getElementById('new-email-btn'),
            refreshBtn: document.getElementById('refresh-btn'),
            autoRefreshToggle: document.getElementById('auto-refresh-toggle'),
            countdownEl: document.getElementById('countdown'),
            qrCode: document.getElementById('qr-code'),
            historyList: document.getElementById('history-list'),
            clearHistoryBtn: document.getElementById('clear-history'),
            inboxContent: document.getElementById('inbox-content'),
            emptyInbox: document.getElementById('empty-inbox'),
            messagesList: document.getElementById('messages-list'),
            messageCount: document.getElementById('message-count'),
            statusDot: document.getElementById('status-dot'),
            statusText: document.getElementById('status-text'),
            expiryTimer: document.getElementById('expiry-timer'),
            totalReceived: document.getElementById('total-received'),
            emailsGenerated: document.getElementById('emails-generated'),
            modal: document.getElementById('message-modal'),
            modalClose: document.getElementById('modal-close'),
            modalSubject: document.getElementById('modal-subject'),
            modalFrom: document.getElementById('modal-from'),
            modalDate: document.getElementById('modal-date'),
            modalBody: document.getElementById('modal-body'),
            modalDownload: document.getElementById('modal-download'),
            toastContainer: document.getElementById('toast-container'),
            themeToggle: document.getElementById('theme-toggle'),
            langToggle: document.getElementById('lang-toggle'),
            currentLangEl: document.getElementById('current-lang'),
            soundToggle: document.getElementById('sound-toggle'),
            notificationSound: document.getElementById('notification-sound'),
            serviceTabs: document.querySelectorAll('.service-tab'),
            shareWhatsapp: document.getElementById('share-whatsapp'),
            shareTelegram: document.getElementById('share-telegram'),
            shareTwitter: document.getElementById('share-twitter'),
            shareCopy: document.getElementById('share-copy')
        };
    }

    setupEventListeners() {
        // Theme toggle
        this.el.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Language toggle
        this.el.langToggle.addEventListener('click', () => this.toggleLanguage());

        // Sound toggle
        this.el.soundToggle.addEventListener('click', () => this.toggleSound());

        // Service tabs
        this.el.serviceTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchService(tab.dataset.service));
        });

        // Copy button
        this.el.copyBtn.addEventListener('click', () => this.copyEmail());

        // New email button
        this.el.newEmailBtn.addEventListener('click', () => this.generateNewEmail());

        // Refresh button
        this.el.refreshBtn.addEventListener('click', () => {
            this.checkInbox();
            this.showToast(this.t('refreshing'), 'info');
        });

        // Apply custom email
        this.el.applyCustomBtn.addEventListener('click', () => this.applyCustomEmail());
        this.el.customName.addEventListener('keypress', e => {
            if (e.key === 'Enter') this.applyCustomEmail();
        });

        // Auto-refresh toggle
        this.el.autoRefreshToggle.addEventListener('change', e => {
            e.target.checked ? this.startAutoRefresh() : this.stopAutoRefresh();
        });

        // Clear history
        this.el.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Modal
        this.el.modalClose.addEventListener('click', () => this.closeModal());
        this.el.modal.addEventListener('click', e => {
            if (e.target === this.el.modal) this.closeModal();
        });
        this.el.modalDownload.addEventListener('click', () => this.downloadMessage());

        // Share buttons
        this.el.shareWhatsapp.addEventListener('click', () => this.shareVia('whatsapp'));
        this.el.shareTelegram.addEventListener('click', () => this.shareVia('telegram'));
        this.el.shareTwitter.addEventListener('click', () => this.shareVia('twitter'));
        this.el.shareCopy.addEventListener('click', () => this.copyEmail());

        // Email input select on focus
        this.el.emailInput.addEventListener('focus', () => this.el.emailInput.select());

        // Keyboard shortcuts
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') this.closeModal();
        });
    }

    // Theme
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        localStorage.setItem('instabox-theme', this.currentTheme);
    }

    applyTheme() {
        document.body.dataset.theme = this.currentTheme;
    }

    // Language
    toggleLanguage() {
        this.currentLang = this.currentLang === 'ar' ? 'en' : 'ar';
        this.applyLanguage();
        localStorage.setItem('instabox-lang', this.currentLang);
    }

    applyLanguage() {
        const isArabic = this.currentLang === 'ar';
        document.documentElement.lang = this.currentLang;
        document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
        this.el.currentLangEl.textContent = isArabic ? 'EN' : 'ع';

        // Update all translatable elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (this.translations[this.currentLang][key]) {
                el.textContent = this.translations[this.currentLang][key];
            }
        });

        // Update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.dataset.i18nPlaceholder;
            if (this.translations[this.currentLang][key]) {
                el.placeholder = this.translations[this.currentLang][key];
            }
        });
    }

    t(key, vars = {}) {
        let text = this.translations[this.currentLang][key] || key;
        Object.keys(vars).forEach(k => {
            text = text.replace(`{${k}}`, vars[k]);
        });
        return text;
    }

    // Sound
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        document.body.classList.toggle('sound-off', !this.soundEnabled);
        localStorage.setItem('instabox-sound', this.soundEnabled);
    }

    playNotificationSound() {
        if (this.soundEnabled && this.el.notificationSound) {
            this.el.notificationSound.currentTime = 0;
            this.el.notificationSound.play().catch(() => { });
        }
    }

    // Service
    async switchService(service) {
        this.currentService = service;
        this.el.serviceTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.service === service);
        });
        await this.loadDomains();
        await this.generateNewEmail();
    }

    // Domains
    async loadDomains() {
        try {
            if (this.currentService === '1secmail') {
                const res = await fetch(this.apis['1secmail'].domains);
                this.domains = await res.json();
            } else {
                // mail.tm domains
                const res = await fetch(`${this.apis.mailtm.base}/domains`);
                const data = await res.json();
                this.domains = data['hydra:member'].map(d => d.domain);
            }
        } catch {
            this.domains = ['1secmail.com', '1secmail.org', '1secmail.net'];
        }
        this.renderDomainSelect();
    }

    renderDomainSelect() {
        this.el.domainSelect.innerHTML = this.domains.map(d =>
            `<option value="${d}">@${d}</option>`
        ).join('');
    }

    // Email Generation
    async generateNewEmail(customLogin = null) {
        const login = customLogin || this.generateRandomLogin();
        const domain = this.el.domainSelect.value || this.domains[0];

        this.currentEmail = { login, domain };
        const email = `${login}@${domain}`;
        this.el.emailInput.value = email;

        // Save to history
        this.addToHistory(email);

        // Update stats
        this.stats.generated++;
        this.saveStats();
        this.updateStats();

        // Reset
        this.messages = [];
        this.renderMessages();
        this.expiryTime = 600;
        this.generateQR(email);

        await this.checkInbox();
        this.showToast(this.t('emailCreated'), 'success');
    }

    generateRandomLogin() {
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        let login = '';
        for (let i = 0; i < 10; i++) {
            login += chars[Math.floor(Math.random() * chars.length)];
        }
        return login;
    }

    applyCustomEmail() {
        const customName = this.el.customName.value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if (customName.length < 3) {
            this.showToast('Minimum 3 characters', 'error');
            return;
        }
        this.generateNewEmail(customName);
        this.el.customName.value = '';
    }

    // QR Code
    generateQR(email) {
        this.el.qrCode.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            QRCode.toCanvas(email, { width: 130, margin: 0, color: { dark: '#000', light: '#fff' } }, (err, canvas) => {
                if (!err) this.el.qrCode.appendChild(canvas);
            });
        }
    }

    // Inbox
    async checkInbox() {
        try {
            const { login, domain } = this.currentEmail;
            if (!login || !domain) return;

            let messages = [];

            if (this.currentService === '1secmail') {
                const res = await fetch(this.apis['1secmail'].messages(login, domain));
                messages = await res.json();
            } else {
                // For mail.tm we'd need auth token - simplified here
                messages = [];
            }

            const prevCount = this.messages.length;
            this.messages = messages;

            if (messages.length > prevCount) {
                const newCount = messages.length - prevCount;
                this.showToast(`${this.t('newMessage')} (${newCount})`, 'success');
                this.playNotificationSound();
                this.stats.received += newCount;
                this.saveStats();
                this.updateStats();
            }

            this.renderMessages();
            this.setOnline(true);
        } catch (error) {
            console.error('Inbox error:', error);
            this.setOnline(false);
        }
    }

    renderMessages() {
        this.el.messageCount.textContent = this.messages.length;

        if (this.messages.length === 0) {
            this.el.emptyInbox.style.display = 'flex';
            this.el.messagesList.classList.remove('has-messages');
            return;
        }

        this.el.emptyInbox.style.display = 'none';
        this.el.messagesList.classList.add('has-messages');

        this.el.messagesList.innerHTML = this.messages.map(msg => `
            <div class="message-item unread" data-id="${msg.id}">
                <div class="message-avatar">${this.getInitial(msg.from)}</div>
                <div class="message-content">
                    <div class="message-from">${this.escapeHtml(msg.from)}</div>
                    <div class="message-subject">${this.escapeHtml(msg.subject) || this.t('noSubject')}</div>
                </div>
                <div class="message-time">${this.formatDate(msg.date)}</div>
            </div>
        `).join('');

        this.el.messagesList.querySelectorAll('.message-item').forEach(item => {
            item.addEventListener('click', () => this.openMessage(item.dataset.id));
        });
    }

    async openMessage(id) {
        try {
            const { login, domain } = this.currentEmail;
            const res = await fetch(this.apis['1secmail'].read(login, domain, id));
            const msg = await res.json();

            document.querySelector(`[data-id="${id}"]`)?.classList.remove('unread');

            this.el.modalSubject.textContent = msg.subject || this.t('noSubject');
            this.el.modalFrom.textContent = msg.from;
            this.el.modalDate.textContent = this.formatDate(msg.date);

            if (msg.htmlBody) {
                const iframe = document.createElement('iframe');
                iframe.sandbox = 'allow-same-origin';
                iframe.srcdoc = msg.htmlBody;
                this.el.modalBody.innerHTML = '';
                this.el.modalBody.appendChild(iframe);
            } else {
                this.el.modalBody.innerHTML = `<div class="text-content">${this.escapeHtml(msg.textBody || msg.body || '')}</div>`;
            }

            this.currentMessage = msg;
            this.el.modal.classList.add('active');
        } catch (error) {
            this.showToast(this.t('errorOccurred'), 'error');
        }
    }

    closeModal() {
        this.el.modal.classList.remove('active');
    }

    downloadMessage() {
        if (!this.currentMessage) return;
        const content = this.currentMessage.htmlBody || this.currentMessage.textBody || '';
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `message_${this.currentMessage.id}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // History
    addToHistory(email) {
        this.emailHistory = this.emailHistory.filter(e => e !== email);
        this.emailHistory.unshift(email);
        if (this.emailHistory.length > 10) this.emailHistory.pop();
        localStorage.setItem('instabox-history', JSON.stringify(this.emailHistory));
        this.renderHistory();
    }

    renderHistory() {
        if (this.emailHistory.length === 0) {
            this.el.historyList.innerHTML = '<span style="color:var(--text-muted);font-size:0.85rem">-</span>';
            return;
        }
        this.el.historyList.innerHTML = this.emailHistory.map(email =>
            `<span class="history-item" data-email="${email}">${email}</span>`
        ).join('');

        this.el.historyList.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const [login, domain] = item.dataset.email.split('@');
                this.currentEmail = { login, domain };
                this.el.emailInput.value = item.dataset.email;
                this.el.domainSelect.value = domain;
                this.generateQR(item.dataset.email);
                this.checkInbox();
            });
        });
    }

    clearHistory() {
        this.emailHistory = [];
        localStorage.removeItem('instabox-history');
        this.renderHistory();
    }

    // Stats
    updateStats() {
        this.el.totalReceived.textContent = this.stats.received;
        this.el.emailsGenerated.textContent = this.stats.generated;
    }

    saveStats() {
        localStorage.setItem('instabox-stats', JSON.stringify(this.stats));
    }

    // Copy
    copyEmail() {
        const email = this.el.emailInput.value;
        navigator.clipboard?.writeText(email).then(() => {
            this.el.copyBtn.classList.add('copied');
            setTimeout(() => this.el.copyBtn.classList.remove('copied'), 2000);
            this.showToast(this.t('emailCopied'), 'success');
        });
    }

    // Share
    shareVia(platform) {
        const email = this.el.emailInput.value;
        const text = `My temporary email: ${email}`;
        const urls = {
            whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
            telegram: `https://t.me/share/url?url=${encodeURIComponent(email)}&text=${encodeURIComponent('Temporary Email')}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
        };
        if (urls[platform]) window.open(urls[platform], '_blank');
    }

    // Auto Refresh
    startAutoRefresh() {
        this.stopAutoRefresh();
        this.countdown = 5;
        this.el.countdownEl.textContent = this.countdown;

        this.autoRefreshInterval = setInterval(() => {
            if (!this.el.autoRefreshToggle.checked) return;
            this.countdown--;
            this.el.countdownEl.textContent = this.countdown;
            if (this.countdown <= 0) {
                this.countdown = 5;
                this.checkInbox();
            }
        }, 1000);
    }

    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    // Expiry Timer
    startExpiryTimer() {
        setInterval(() => {
            if (this.expiryTime > 0) {
                this.expiryTime--;
                const mins = Math.floor(this.expiryTime / 60);
                const secs = this.expiryTime % 60;
                this.el.expiryTimer.textContent = `⏱️ ${mins}:${secs.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    // Status
    setOnline(online) {
        this.el.statusDot.classList.toggle('offline', !online);
        this.el.statusText.textContent = this.t(online ? 'connected' : 'disconnected');
    }

    // Toast
    showToast(message, type = 'info') {
        const icons = { success: '✅', error: '❌', info: 'ℹ️' };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-message">${message}</span>`;
        this.el.toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // Utilities
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getInitial(email) {
        if (!email) return '?';
        return email.split('@')[0].charAt(0).toUpperCase();
    }

    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const diff = Date.now() - date;
        if (diff < 60000) return this.t('now');
        if (diff < 3600000) return this.t('minutesAgo', { n: Math.floor(diff / 60000) });
        if (diff < 86400000) return this.t('hoursAgo', { n: Math.floor(diff / 3600000) });
        return date.toLocaleDateString(this.currentLang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.instaBox = new InstaBox();
});

// PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
}
