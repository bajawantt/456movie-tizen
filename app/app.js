/**
 * 345Movie Tizen Module - Samsung Smart TV Optimized
 * URL: https://345movie.nl/movies
 */

class Movie345App {
    constructor() {
        this.config = {
            baseUrl: 'https://345movie.nl/movies',
            homeUrl: 'https://345movie.nl/movies',
            tvshowsUrl: 'https://345movie.nl/tvshows',
            trendingUrl: 'https://345movie.nl/trending',
            latestUrl: 'https://345movie.nl/latest',
            version: '2.0.0'
        };
        
        this.state = {
            currentUrl: this.config.baseUrl,
            currentSection: 'header', // header, nav, urlbar, webview
            navIndex: 0,
            isFullscreen: false,
            isLoading: false,
            helpOpen: false,
            exitConfirmOpen: false
        };
        
        this.elements = {};
        this.init();
    }

    init() {
        console.log('345Movie Tizen v' + this.config.version + ' initializing...');
        this.cacheElements();
        this.bindEvents();
        this.setupTizenKeys();
        this.setupWebViewHandlers();
        
        // Simulate loading then show main interface
        setTimeout(() => {
            this.hideLoadingScreen();
            this.showMainInterface();
            this.loadUrl(this.config.baseUrl);
            this.updateFocus();
        }, 2000);
    }

    cacheElements() {
        // Screens
        this.elements.loadingScreen = document.getElementById('loadingScreen');
        this.elements.mainInterface = document.getElementById('mainInterface');
        
        // Header
        this.elements.header = document.getElementById('header');
        this.elements.btnFullscreen = document.getElementById('btnFullscreen');
        this.elements.btnHelp = document.getElementById('btnHelp');
        
        // Navigation
        this.elements.navMenu = document.getElementById('navMenu');
        this.elements.navItems = document.querySelectorAll('.nav-item');
        
        // URL Bar
        this.elements.urlBar = document.getElementById('urlBar');
        this.elements.urlInput = document.getElementById('urlInput');
        this.elements.btnGo = document.getElementById('btnGo');
        this.elements.btnRefresh = document.getElementById('btnRefresh');
        
        // WebView
        this.elements.webviewWrapper = document.getElementById('webviewWrapper');
        this.elements.webView = document.getElementById('webView');
        this.elements.pageLoading = document.getElementById('pageLoading');
        this.elements.errorOverlay = document.getElementById('errorOverlay');
        this.elements.btnRetry = document.getElementById('btnRetry');
        this.elements.btnBackError = document.getElementById('btnBackError');
        
        // Status
        this.elements.statusBar = document.getElementById('statusBar');
        this.elements.statusText = document.getElementById('statusText');
        this.elements.loadingIndicator = document.getElementById('loadingIndicator');
        
        // Overlays
        this.elements.helpOverlay = document.getElementById('helpOverlay');
        this.elements.btnCloseHelp = document.getElementById('btnCloseHelp');
        this.elements.exitConfirm = document.getElementById('exitConfirm');
        this.elements.btnExitYes = document.getElementById('btnExitYes');
        this.elements.btnExitNo = document.getElementById('btnExitNo');
    }

    bindEvents() {
        // Navigation items
        this.elements.navItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                const url = item.dataset.url;
                this.loadUrl(url);
                this.state.navIndex = index;
                this.updateFocus();
            });
        });

        // Header buttons
        this.elements.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
        this.elements.btnHelp.addEventListener('click', () => this.showHelp());

        // URL bar
        this.elements.btnGo.addEventListener('click', () => this.handleGo());
        this.elements.btnRefresh.addEventListener('click', () => this.refreshPage());
        this.elements.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleGo();
        });

        // Error overlay
        this.elements.btnRetry.addEventListener('click', () => this.retryLoad());
        this.elements.btnBackError.addEventListener('click', () => this.hideError());

        // Help overlay
        this.elements.btnCloseHelp.addEventListener('click', () => this.hideHelp());

        // Exit confirmation
        this.elements.btnExitYes.addEventListener('click', () => this.exitApp());
        this.elements.btnExitNo.addEventListener('click', () => this.hideExitConfirm());

        // WebView load events
        this.elements.webView.addEventListener('load', () => this.onPageLoad());
        this.elements.webView.addEventListener('error', () => this.onPageError());
    }

    setupTizenKeys() {
        document.addEventListener('keydown', (e) => {
            console.log('Key pressed:', e.keyCode, 'Key:', e.key);
            
            // Handle based on current state
            if (this.state.helpOpen) {
                if (e.keyCode === 10009 || e.keyCode === 27) { // BACK
                    this.hideHelp();
                }
                return;
            }

            if (this.state.exitConfirmOpen) {
                this.handleExitKeys(e.keyCode);
                return;
            }

            if (!this.elements.errorOverlay.classList.contains('hidden')) {
                if (e.keyCode === 13) this.retryLoad();
                if (e.keyCode === 10009 || e.keyCode === 27) this.hideError();
                return;
            }

            // Main navigation
            switch(e.keyCode) {
                case 37: // LEFT
                    e.preventDefault();
                    this.navigate('left');
                    break;
                case 38: // UP
                    e.preventDefault();
                    this.navigate('up');
                    break;
                case 39: // RIGHT
                    e.preventDefault();
                    this.navigate('right');
                    break;
                case 40: // DOWN
                    e.preventDefault();
                    this.navigate('down');
                    break;
                case 13: // ENTER/OK
                    e.preventDefault();
                    this.handleEnter();
                    break;
                case 10009: // BACK/RETURN
                case 27: // ESC
                    e.preventDefault();
                    this.handleBack();
                    break;
                case 403: // RED - Refresh
                    e.preventDefault();
                    this.refreshPage();
                    break;
                case 404: // GREEN - Focus URL
                    e.preventDefault();
                    this.focusUrlBar();
                    break;
                case 405: // YELLOW - Fullscreen
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;
                case 406: // BLUE - Help
                    e.preventDefault();
                    this.showHelp();
                    break;
                case 415: // PLAY
                    e.preventDefault();
                    this.sendKeyToWebView('play');
                    break;
                case 19: // PAUSE
                    e.preventDefault();
                    this.sendKeyToWebView('pause');
                    break;
                case 417: // FAST FORWARD
                    e.preventDefault();
                    this.sendKeyToWebView('forward');
                    break;
                case 412: // REWIND
                    e.preventDefault();
                    this.sendKeyToWebView('rewind');
                    break;
            }
        });
    }

    setupWebViewHandlers() {
        // Inject script untuk handle remote di dalam iframe (jika same-origin)
        // Note: Cross-origin membatasi akses ke content iframe
    }

    sendKeyToWebView(action) {
        // Coba kirim message ke iframe untuk kontrol video
        try {
            this.elements.webView.contentWindow.postMessage({
                action: action,
                source: 'tizen-remote'
            }, '*');
        } catch (e) {
            console.log('Cannot send message to webview:', e);
        }
    }

    navigate(direction) {
        const sections = ['header', 'nav', 'urlbar', 'webview'];
        let currentIdx = sections.indexOf(this.state.currentSection);
        
        switch(direction) {
            case 'up':
                if (currentIdx > 0) {
                    this.state.currentSection = sections[currentIdx - 1];
                    if (this.state.currentSection === 'nav') {
                        this.state.navIndex = 0;
                    }
                }
                break;
            case 'down':
                if (currentIdx < sections.length - 1) {
                    this.state.currentSection = sections[currentIdx + 1];
                }
                break;
            case 'left':
                if (this.state.currentSection === 'header') {
                    // Toggle between header buttons
                    // Already handled by focus
                } else if (this.state.currentSection === 'nav') {
                    this.state.navIndex = Math.max(0, this.state.navIndex - 1);
                }
                break;
            case 'right':
                if (this.state.currentSection === 'nav') {
                    this.state.navIndex = Math.min(this.elements.navItems.length - 1, this.state.navIndex + 1);
                }
                break;
        }
        
        this.updateFocus();
    }

    handleEnter() {
        switch(this.state.currentSection) {
            case 'header':
                if (this.elements.btnFullscreen.classList.contains('focused')) {
                    this.toggleFullscreen();
                } else if (this.elements.btnHelp.classList.contains('focused')) {
                    this.showHelp();
                }
                break;
            case 'nav':
                const item = this.elements.navItems[this.state.navIndex];
                if (item) {
                    const url = item.dataset.url;
                    this.loadUrl(url);
                }
                break;
            case 'urlbar':
                this.handleGo();
                break;
            case 'webview':
                // Focus ke iframe untuk navigasi internal
                this.elements.webView.focus();
                break;
        }
    }

    handleBack() {
        if (this.state.isFullscreen) {
            this.toggleFullscreen();
            return;
        }
        
        // Show exit confirmation
        this.showExitConfirm();
    }

    handleExitKeys(keyCode) {
        const buttons = [this.elements.btnExitYes, this.elements.btnExitNo];
        let focusedIdx = buttons.findIndex(b => b.classList.contains('focused'));
        if (focusedIdx === -1) focusedIdx = 0;

        switch(keyCode) {
            case 37: // LEFT
                focusedIdx = Math.max(0, focusedIdx - 1);
                break;
            case 39: // RIGHT
                focusedIdx = Math.min(buttons.length - 1, focusedIdx + 1);
                break;
            case 13: // ENTER
                if (focusedIdx === 0) this.exitApp();
                else this.hideExitConfirm();
                return;
            case 10009: // BACK
            case 27:
                this.hideExitConfirm();
                return;
        }

        buttons.forEach(b => b.classList.remove('focused'));
        buttons[focusedIdx].classList.add('focused');
    }

    updateFocus() {
        // Clear all focus
        document.querySelectorAll('.focused').forEach(el => el.classList.remove('focused'));

        switch(this.state.currentSection) {
            case 'header':
                this.elements.btnFullscreen.classList.add('focused');
                break;
            case 'nav':
                this.elements.navItems.forEach((item, idx) => {
                    if (idx === this.state.navIndex) {
                        item.classList.add('focused');
                        item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                    }
                });
                break;
            case 'urlbar':
                this.elements.urlInput.classList.add('focused');
                this.elements.urlInput.focus();
                break;
            case 'webview':
                // Webview doesn't show visual focus, but receives keys
                break;
        }
    }

    loadUrl(url) {
        if (!url) return;
        
        this.state.currentUrl = url;
        this.elements.urlInput.value = url;
        this.showPageLoading();
        this.setStatus('Loading: ' + url);
        
        try {
            this.elements.webView.src = url;
        } catch (e) {
            console.error('Error loading URL:', e);
            this.onPageError();
        }
    }

    refreshPage() {
        this.showPageLoading();
        this.elements.webView.src = this.elements.webView.src;
        this.setStatus('Refreshing...');
    }

    retryLoad() {
        this.hideError();
        this.loadUrl(this.state.currentUrl);
    }

    handleGo() {
        let url = this.elements.urlInput.value.trim();
        if (!url) return;
        
        // Add https if missing
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        
        this.loadUrl(url);
        this.state.currentSection = 'webview';
        this.updateFocus();
    }

    focusUrlBar() {
        this.state.currentSection = 'urlbar';
        this.updateFocus();
    }

    toggleFullscreen() {
        this.state.isFullscreen = !this.state.isFullscreen;
        
        if (this.state.isFullscreen) {
            this.elements.header.style.display = 'none';
            this.elements.navMenu.style.display = 'none';
            this.elements.urlBar.style.display = 'none';
            this.elements.statusBar.style.display = 'none';
            this.elements.webviewWrapper.style.height = '100vh';
            this.elements.webviewWrapper.style.position = 'fixed';
            this.elements.webviewWrapper.style.top = '0';
            this.elements.webviewWrapper.style.left = '0';
            this.elements.webviewWrapper.style.zIndex = '9999';
        } else {
            this.elements.header.style.display = 'flex';
            this.elements.navMenu.style.display = 'flex';
            this.elements.urlBar.style.display = 'flex';
            this.elements.statusBar.style.display = 'flex';
            this.elements.webviewWrapper.style.height = '';
            this.elements.webviewWrapper.style.position = '';
            this.elements.webviewWrapper.style.top = '';
            this.elements.webviewWrapper.style.left = '';
            this.elements.webviewWrapper.style.zIndex = '';
        }
    }

    onPageLoad() {
        this.hidePageLoading();
        this.setStatus('Ready - ' + this.state.currentUrl);
        console.log('Page loaded:', this.state.currentUrl);
    }

    onPageError() {
        this.hidePageLoading();
        this.showError();
        this.setStatus('Error loading page');
    }

    showLoadingScreen() {
        this.elements.loadingScreen.classList.remove('hidden');
    }

    hideLoadingScreen() {
        this.elements.loadingScreen.classList.add('hidden');
    }

    showMainInterface() {
        this.elements.mainInterface.classList.remove('hidden');
    }

    showPageLoading() {
        this.elements.pageLoading.classList.remove('hidden');
        this.elements.loadingIndicator.classList.remove('hidden');
        this.state.isLoading = true;
    }

    hidePageLoading() {
        this.elements.pageLoading.classList.add('hidden');
        this.elements.loadingIndicator.classList.add('hidden');
        this.state.isLoading = false;
    }

    showError() {
        this.elements.errorOverlay.classList.remove('hidden');
    }

    hideError() {
        this.elements.errorOverlay.classList.add('hidden');
    }

    showHelp() {
        this.state.helpOpen = true;
        this.elements.helpOverlay.classList.remove('hidden');
    }

    hideHelp() {
        this.state.helpOpen = false;
        this.elements.helpOverlay.classList.add('hidden');
        this.updateFocus();
    }

    showExitConfirm() {
        this.state.exitConfirmOpen = true;
        this.elements.exitConfirm.classList.remove('hidden');
        this.elements.btnExitYes.classList.add('focused');
    }

    hideExitConfirm() {
        this.state.exitConfirmOpen = false;
        this.elements.exitConfirm.classList.add('hidden');
        this.updateFocus();
    }

    setStatus(text) {
        this.elements.statusText.textContent = text;
    }

    exitApp() {
        console.log('Exiting app...');
        if (window.tizen) {
            try {
                window.tizen.application.getCurrentApplication().exit();
            } catch (e) {
                console.log('Tizen exit failed:', e);
                window.close();
            }
        } else {
            window.close();
        }
    }
}

// Initialize app when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new Movie345App();
});
