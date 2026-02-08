const tools = [
    { id: 'merge', icon: 'fa-object-group', title: 'Merge PDF', desc: 'Combine multiple PDFs into one unified document.' },
    { id: 'split', icon: 'fa-scissors', title: 'Split PDF', desc: 'Separate one page or a whole set for easy conversion.' },
    { id: 'compress', icon: 'fa-compress', title: 'Compress PDF', desc: 'Reduce file size while optimizing for maximal quality.' },
    { id: 'rotate', icon: 'fa-sync-alt', title: 'Rotate PDF', desc: 'Rotate your PDF pages however you need them.' },
    { id: 'images-to-pdf', icon: 'fa-images', title: 'JPG to PDF', desc: 'Convert JPG images to PDF in seconds.' },
    { id: 'pdf-to-images', icon: 'fa-file-image', title: 'PDF to JPG', desc: 'Extract pages from your PDF as distinct JPG files.' },
    { id: 'protect', icon: 'fa-lock', title: 'Protect PDF', desc: 'Encrypt your PDF with a password.' },
    { id: 'unlock', icon: 'fa-unlock', title: 'Unlock PDF', desc: 'Remove PDF password security.' },
];

export function renderHome() {
    const main = document.getElementById('app');

    let gridHTML = `
        <div class="container fade-in">
            <div class="hero text-center" style="margin-bottom: 50px;">
                <h1 style="font-size: 3rem; margin-bottom: 16px; color: var(--text-main);">
                    Every tool you need to work with PDFs
                </h1>
                <p style="font-size: 1.25rem; color: var(--text-muted);">
                    All are 100% FREE and easy to use! Merge, split, compress, convert, rotate, unlock and watermark PDFs with just a few clicks.
                </p>
            </div>
            
            <div class="tool-grid">
                ${tools.map(tool => `
                    <div class="tool-card" onclick="window.location.hash='#${tool.id}'">
                        <i class="fa-solid ${tool.icon} tool-icon"></i>
                        <div class="tool-info">
                            <h3 class="tool-title">${tool.title}</h3>
                            <p class="tool-desc">${tool.desc}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    main.innerHTML = gridHTML;
}

export function renderTool(toolId) {
    const tool = tools.find(t => t.id === toolId);
    if (!tool) return;

    const main = document.getElementById('app');

    // Dynamic Tool UI
    main.innerHTML = `
        <div class="container fade-in">
            <div class="tool-header text-center" style="margin-bottom: 40px;">
                <h1 class="text-primary">${tool.title}</h1>
                <p>${tool.desc}</p>
            </div>

            <div id="workspace" class="workspace-area">
                <!-- Upload Zone -->
                <div id="drop-zone" class="drop-zone">
                    <button class="btn-primary btn-lg select-btn">
                        Select PDF files
                    </button>
                    <p class="drop-text">or drop PDFs here</p>
                    <input type="file" id="file-input" multiple accept=".pdf,.jpg,.jpeg,.png" style="display: none;">
                </div>
            </div>
        </div>
    `;

    // Initialize Drop Zone Logic (Lazy Load)
    import('./tools/common.js').then(module => {
        module.initDropZone(toolId);
    });
}
