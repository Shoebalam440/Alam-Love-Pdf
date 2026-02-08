export async function initDropZone(toolId) {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const selectBtn = document.querySelector('.select-btn');

    if (!dropZone) return;

    // Trigger file input
    selectBtn.addEventListener('click', () => fileInput.click());

    // Handle File Input Change
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files, toolId);
    });

    // Drag & Drop Events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        dropZone.classList.add('drag-over');
    }

    function unhighlight(e) {
        dropZone.classList.remove('drag-over');
    }

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files, toolId);
    });
}

function handleFiles(files, toolId) {
    if (files.length === 0) return;
    const fileArray = Array.from(files);

    // Filter for PDF/Image based on tool? 
    // For now assume user checks extension, or we filter here.
    const validFiles = fileArray.filter(file => {
        // Basic validation
        if (toolId.includes('images-to-pdf')) return file.type.startsWith('image/');
        if (toolId === 'pdf-to-images' || toolId === 'merge' || toolId === 'split' || toolId === 'compress' || toolId === 'rotate' || toolId === 'protect' || toolId === 'unlock') return file.type === 'application/pdf';
        return true;
    });

    if (validFiles.length === 0) {
        alert('Please select valid files for this tool.');
        return;
    }

    // Dynamic Import of Tool Logic
    loadToolLogic(toolId, validFiles);
}

async function loadToolLogic(toolId, files) {
    const workspace = document.getElementById('workspace');
    workspace.innerHTML = '<div class="loading-spinner"></div><p class="text-center">Loading files...</p>';

    try {
        let module;
        switch (toolId) {
            case 'merge':
                module = await import('./merge.js');
                break;
            case 'split':
                module = await import('./split.js');
                break;
            case 'rotate':
                module = await import('./rotate.js');
                break;
            case 'protect':
                module = await import('./protect.js');
                break;
            case 'unlock':
                module = await import('./unlock.js');
                break;
            case 'compress':
                module = await import('./compress.js');
                break;
            case 'images-to-pdf':
                module = await import('./images-to-pdf.js');
                break;
            case 'pdf-to-images':
                module = await import('./pdf-to-images.js');
                break;
            // Add other cases
            default:
                console.error('Tool logic not found for:', toolId);
                workspace.innerHTML = '<p class="text-center text-danger">Tool not yet implemented.</p>';
                return;
        }

        module.init(files, workspace);

    } catch (error) {
        console.error('Error loading tool:', error);
        workspace.innerHTML = `<p class="text-center text-danger">Error loading tool: ${error.message}</p>`;
    }
}
