const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    let fileList = Array.from(files);

    renderUI(fileList, workspace);
}

function renderUI(fileList, workspace) {
    workspace.innerHTML = `
        <div class="file-list fade-in">
            ${fileList.map((file, index) => `
                <div class="file-item" data-index="${index}">
                    <div>
                        <i class="fa-solid fa-file-pdf text-primary" style="margin-right: 10px;"></i>
                        <strong>${file.name}</strong>
                        <span style="color: #999; font-size: 0.85em; margin-left: 10px;">(${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Merge PDF <i class="fa-solid fa-arrow-right" style="margin-left: 8px;"></i>
            </button>
            <button id="clear-btn" class="btn-secondary" style="margin-left: 10px; background: transparent; color: #666; border: 1px solid #ccc; padding: 10px 20px; border-radius: 8px;">
                Reset
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processMerge(fileList));
    document.getElementById('clear-btn').addEventListener('click', () => window.location.reload());
}

async function processMerge(fileList) {
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Merging...';
    status.innerText = 'Processing your files...';

    try {
        const mergedPdf = await PDFDocument.create();

        for (const file of fileList) {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await PDFDocument.load(arrayBuffer);
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        const pdfBytes = await mergedPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });

        // Use download.js from CDN
        download(blob, `merged_alam_love_pdf_${Date.now()}.pdf`, "application/pdf");

        status.innerText = 'Success! Downloading...';
        btn.innerHTML = 'Merge PDF';
        btn.disabled = false;

        // Reset after short delay
        setTimeout(() => {
            status.innerText = '';
        }, 3000);

    } catch (error) {
        console.error(error);
        status.innerText = 'Error merging files. Make sure they are valid PDFs.';
        status.style.color = 'red';
        btn.disabled = false;
        btn.innerHTML = 'Merge PDF';
    }
}
