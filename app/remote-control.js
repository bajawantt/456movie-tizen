/**
 * Samsung Tizen TV Remote Control Handler
 * Optimized for 345Movie Module
 */

class TizenRemoteHandler {
    constructor() {
        this.registeredKeys = [
            'ColorF0Red',      // 403 - Refresh
            'ColorF1Green',    // 404 - URL Input
            'ColorF2Yellow',   // 405 - Fullscreen
            'ColorF3Blue',     // 406 - Help
            'MediaPlay',       // 415
            'MediaPause',      // 19
            'MediaStop',       // 413
            'MediaFastForward', // 417
            'MediaRewind',     // 412
            'MediaTrackPrevious',
            'MediaTrackNext'
        ];
        
        this.init();
    }

    init() {
        this.registerTizenKeys();
        this.setupMessageHandler();
        console.log('Tizen Remote Handler initialized');
    }

    registerTizenKeys() {
        if (!window.tizen || !window.tizen.tvinputdevice) {
            console.log('Tizen API not available - running in browser mode');
            return;
        }

        this.registeredKeys.forEach(key => {
            try {
                window.tizen.tvinputdevice.registerKey(key);
                console.log('Registered key:', key);
            } catch (e) {
                console.warn('Failed to register key:', key, e.message);
            }
        });

        // Try to register additional keys if available
        try {
            window.tizen.tvinputdevice.registerKey('Info');
            window.tizen.tvinputdevice.registerKey('ChannelUp');
            window.tizen.tvinputdevice.registerKey('ChannelDown');
        } catch (e) {
            // Ignore if not available
        }
    }

    setupMessageHandler() {
        // Listen for messages from webview (if same-origin)
        window.addEventListener('message', (event) => {
            console.log('Message from webview:', event.data);
            
            if (event.data && event.data.source === '345movie-iframe') {
                this.handleIframeMessage(event.data);
            }
        });
    }

    handleIframeMessage(data) {
        switch(data.action) {
            case 'video-play':
                console.log('Video play detected in iframe');
                break;
            case 'video-pause':
                console.log('Video pause detected in iframe');
                break;
            case 'page-loaded':
                console.log('Iframe page loaded');
                break;
            case 'error':
                console.error('Iframe error:', data.message);
                break;
        }
    }

    // Utility to send message to app
    notifyApp(action, data = {}) {
        if (window.app) {
            const event = new CustomEvent('remote-action', {
                detail: { action, data }
            });
            document.dispatchEvent(event);
        }
    }

    // Get TV info if available
    getTVInfo() {
        if (!window.tizen) return null;
        
        try {
            return {
                model: window.tizen.tvdevice.getModel(),
                version: window.tizen.tvdevice.getVersion(),
                resolution: window.tizen.tvdevice.getScreenResolution()
            };
        } catch (e) {
            return null;
        }
    }
}

// Initialize when DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.tizenRemote = new TizenRemoteHandler();
    
    // Log TV info if available
    const tvInfo = window.tizenRemote.getTVInfo();
    if (tvInfo) {
        console.log('TV Info:', tvInfo);
    }
});
