const { PDFDocument, degrees } = PDFLib;

let currentFile = null;
let rotations = {}; // Map page index to rotation angle

export async function init(files, workspace) {
    currentFile = files[0];
    rotations = {};

    workspace.innerHTML = `
        <div class="toolbar fade-in" style="margin-bottom: 20px; text-align: center;">
            <button id="rotate-all-left" class="btn-primary" style="margin-right: 10px;">
                <i class="fa-solid fa-undo"></i> Rotate All Left
            </button>
            <button id="rotate-all-right" class="btn-primary">
                Rotate All Right <i class="fa-solid fa-redo"></i>
            </button>
        </div>

        <div id="pages-grid" class="pages-grid fade-in" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 20px; padding: 20px;">
            <p class="text-center">Loading pages...</p>
        </div>

        <div class="action-bar fade-in" style="margin-top: 30px;">
            <button id="process-btn" class="btn-primary btn-lg">
                Download Rotated PDF <i class="fa-solid fa-download"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    renderPages(currentFile);

    document.getElementById('rotate-all-left').addEventListener('click', () => rotateAll(-90));
    document.getElementById('rotate-all-right').addEventListener('click', () => rotateAll(90));
    document.getElementById('process-btn').addEventListener('click', processRotate);
}

async function renderPages(file) {
    const grid = document.getElementById('pages-grid');
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;

    grid.innerHTML = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        canvas.height = viewport.height;
        canvas.width = viewport.width;
        canvas.style.maxWidth = '100%';
        canvas.style.transition = 'transform 0.3s';

        await page.render({ canvasContext: context, viewport: viewport }).promise;

        const wrapper = document.createElement('div');
        wrapper.className = 'page-wrapper';
        wrapper.style.cursor = 'pointer';
        wrapper.dataset.pageIndex = i - 1;
        wrapper.innerHTML = `
            <div class="page-preview" style="border: 1px solid #ddd; padding: 5px; background: white; border-radius: 8px;">
                <!-- Canvas appended below -->
            </div>
            <p class="text-center" style="margin-top: 5px; font-size: 0.9rem;">Page ${i}</p>
        `;
        wrapper.querySelector('.page-preview').appendChild(canvas);

        // Click to rotate individual
        wrapper.addEventListener('click', () => {
            const idx = i - 1;
            rotations[idx] = (rotations[idx] || 0) + 90;
            canvas.style.transform = `rotate(${rotations[idx]}deg)`;
        });

        grid.appendChild(wrapper);
    }
}

function rotateAll(angle) {
    const wrappers = document.querySelectorAll('.page-wrapper');
    wrappers.forEach(w => {
        const idx = parseInt(w.dataset.pageIndex);
        rotations[idx] = (rotations[idx] || 0) + angle;
        const canvas = w.querySelector('canvas');
        canvas.style.transform = `rotate(${rotations[idx]}deg)`;
    });
}

async function processRotate() {
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    try {
        const arrayBuffer = await currentFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        const pages = pdfDoc.getPages();
        pages.forEach((page, idx) => {
            const angle = rotations[idx] || 0;
            if (angle !== 0) {
                page.setRotation(degrees(page.getRotation().angle + angle));
            }
        });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        download(blob, `rotated_${currentFile.name}`, "application/pdf");

        status.innerText = 'Success!';
        btn.innerHTML = 'Download Rotated PDF';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Error rotating file.';
        btn.disabled = false;
    }
}
