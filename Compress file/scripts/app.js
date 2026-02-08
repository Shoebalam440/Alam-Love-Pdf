import { renderHome, renderTool } from './ui.js';
import { renderAbout, renderPrivacy, renderTerms } from './static.js';

// Setup PDF.js Worker (Safe check)
if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
}

// Application State
const app = {
    currentView: 'home',
    routes: {
        '': renderHome,
        '#about': renderAbout,
        '#privacy': renderPrivacy,
        '#terms': renderTerms,
        '#merge': () => renderTool('merge'),
        '#split': () => renderTool('split'),
        '#compress': () => renderTool('compress'),
        '#rotate': () => renderTool('rotate'),
        '#images-to-pdf': () => renderTool('images-to-pdf'), // JPG to PDF
        '#pdf-to-images': () => renderTool('pdf-to-images'), // PDF to JPG
        '#protect': () => renderTool('protect'),
        '#unlock': () => renderTool('unlock'),
    }
};

// Router Logic
function handleRoute() {
    const hash = window.location.hash || '';
    const route = app.routes[hash];

    // UI Cleanup
    const main = document.getElementById('app');
    main.innerHTML = '<div class="loading-spinner"></div>';

    // Scroll to top
    window.scrollTo(0, 0);

    if (route) {
        setTimeout(() => {
            route();
        }, 100); // Slight delay for smooth transition feel
    } else {
        // 404 - Redirect to Home
        window.location.hash = '';
    }
}

// Global Event Listeners
window.addEventListener('hashchange', handleRoute);
window.addEventListener('load', handleRoute);

console.log('Alam Love PDF App Initialized');
