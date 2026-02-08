const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    // Split only takes one file at a time really, but we can handle the first one
    const file = files[0];

    workspace.innerHTML = `
        <div class="file-item text-center fade-in">
            <i class="fa-solid fa-file-pdf fa-3x text-primary"></i>
            <h3 style="margin-top: 10px;">${file.name}</h3>
            <p>${(file.size / 1024 / 1024).toFixed(2)} MB</p>
        </div>

        <div class="split-options fade-in" style="margin-top: 30px; text-align: center;">
            <label style="display: block; margin-bottom: 10px; font-weight: 500;">Split Ranges (e.g. 1-5, 8, 11-13)</label>
            <input type="text" id="split-range" placeholder="All" style="padding: 12px; border: 2px solid #ddd; border-radius: 8px; width: 100%; max-width: 300px; font-size: 1rem; text-align: center;">
            <p style="font-size: 0.9rem; color: #666; margin-top: 8px;">Leave empty to extract all pages as separate files.</p>
        </div>

        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Split PDF <i class="fa-solid fa-cut" style="margin-left: 8px;"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processSplit(file));
}

async function processSplit(file) {
    const rangeInput = document.getElementById('split-range').value.trim();
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const totalPages = pdfDoc.getPageCount();

        let zip = new JSZip(); // Assuming JSZip is loaded via CDN

        if (rangeInput) {
            // Handle Ranges
            // Simple parser: "1-3, 5" -> [0, 1, 2, 4]
            const indices = parseRange(rangeInput, totalPages);

            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(pdfDoc, indices);
            copiedPages.forEach(page => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            download(blob, `split_${file.name}`, "application/pdf");

        } else {
            // Split ALL pages into individual files
            for (let i = 0; i < totalPages; i++) {
                const newPdf = await PDFDocument.create();
                const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
                newPdf.addPage(copiedPage);
                const pdfBytes = await newPdf.save();

                zip.file(`${file.name.replace('.pdf', '')}_page_${i + 1}.pdf`, pdfBytes);
            }

            // Download as ZIP
            status.innerText = 'Compressing archive...';
            const zipBlob = await zip.generateAsync({ type: "blob" });
            download(zipBlob, `split_pages_${file.name.replace('.pdf', '')}.zip`, "application/zip");
        }

        status.innerText = 'Success!';
        btn.innerHTML = 'Split PDF';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Error splitting file. Check ranges.';
        btn.disabled = false;
        btn.innerHTML = 'Split PDF';
    }
}

function parseRange(input, max) {
    const pages = new Set();
    const parts = input.split(',');

    parts.forEach(part => {
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(n => parseInt(n.trim()));
            if (!isNaN(start) && !isNaN(end)) {
                for (let i = start; i <= end; i++) {
                    if (i > 0 && i <= max) pages.add(i - 1);
                }
            }
        } else {
            const num = parseInt(part.trim());
            if (!isNaN(num) && num > 0 && num <= max) {
                pages.add(num - 1);
            }
        }
    });

    return Array.from(pages).sort((a, b) => a - b);
}
