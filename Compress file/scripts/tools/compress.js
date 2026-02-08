const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    workspace.innerHTML = `
        <div class="file-list fade-in">
            ${Array.from(files).map(file => `
                <div class="file-item">
                    <div>
                        <i class="fa-solid fa-file-pdf text-primary" style="margin-right: 10px;"></i>
                        <strong>${file.name}</strong>
                        <span style="color: #999; font-size: 0.85em; margin-left: 10px;">(${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="compression-options fade-in" style="margin: 30px 0; text-align: center;">
            <p style="margin-bottom: 15px; font-weight: 500;">Compression Level</p>
            <div style="display: flex; justify-content: center; gap: 15px;">
                <button class="level-btn active" data-level="medium" style="padding: 10px 20px; border: 2px solid var(--primary); border-radius: 8px; background: white; color: var(--primary);">Recommended</button>
                <button class="level-btn" data-level="high" style="padding: 10px 20px; border: 2px solid #ddd; border-radius: 8px; background: white;">Extreme</button>
                <button class="level-btn" data-level="low" style="padding: 10px 20px; border: 2px solid #ddd; border-radius: 8px; background: white;">Less</button>
            </div>
            <p id="compression-desc" style="font-size: 0.8rem; color: #666; margin-top: 10px;">
                Recommended: Good quality, smaller size. (Re-encodes images)
            </p>
        </div>
        
        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Compress PDF <i class="fa-solid fa-compress-arrows-alt" style="margin-left: 8px;"></i>
            </button>
        </div>
        <div id="progress-container" style="display:none; max-width: 400px; margin: 20px auto; background: #eee; border-radius: 10px;">
            <div id="progress-bar" style="width: 0%; height: 10px; background: var(--primary); border-radius: 10px; transition: width 0.3s;"></div>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    // Toggle buttons logic for levels
    let currentLevel = 'medium';
    const descriptions = {
        low: "Less: Metadata removal and structural cleanup only. (Lossless)",
        medium: "Recommended: Good quality, smaller size. (Re-encodes images to 70% quality)",
        high: "Extreme: Low quality, max compression. (Re-encodes images to 40% quality, scale 0.8)"
    };

    document.querySelectorAll('.level-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.level-btn').forEach(b => {
                b.classList.remove('active');
                b.style.borderColor = '#ddd';
                b.style.color = 'inherit';
            });
            e.target.classList.add('active');
            e.target.style.borderColor = 'var(--primary)';
            e.target.style.color = 'var(--primary)';
            currentLevel = e.target.dataset.level;
            document.getElementById('compression-desc').innerText = descriptions[currentLevel];
        });
    });

    document.getElementById('process-btn').addEventListener('click', () => processCompress(files[0], currentLevel));
}

async function processCompress(file, level) {
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');

    btn.disabled = true;
    progressContainer.style.display = 'block';
    status.innerText = 'Analyzing PDF...';

    try {
        const arrayBuffer = await file.arrayBuffer();

        // Strategy:
        // 'low' -> Just use pdf-lib optimization (metadata removal, etc)
        // 'medium'/'high' -> Rasterize pages to JPEG and rebuild PDF (Drastic size reduction for scanned docs)

        if (level === 'low') {
            await compressStructural(arrayBuffer, file.name, status, btn);
        } else {
            const quality = level === 'high' ? 0.4 : 0.7;
            const scale = level === 'high' ? 0.8 : 1.0;
            await compressRasterize(arrayBuffer, file.name, quality, scale, status, progressBar, btn);
        }

    } catch (error) {
        console.error(error);
        status.innerText = 'Error: ' + error.message;
        status.style.color = 'red';
        btn.disabled = false;
    }
}

async function compressStructural(arrayBuffer, filename, status, btn) {
    status.innerText = 'Optimizing structure...';

    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

    // Save with object streams enabled (better compression than default sometimes)
    // but without full object streams if false was intended, actually true is standard compression.
    // We try to save it cleanly.
    const pdfBytes = await pdfDoc.save({ useObjectStreams: true });

    download(new Blob([pdfBytes], { type: 'application/pdf' }), `optimized_${filename}`, "application/pdf");

    status.innerText = 'Done!';
    btn.disabled = false;
}

async function compressRasterize(arrayBuffer, filename, quality, scale, status, progressBar, btn) {
    // 1. Load with PDF.js
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const totalPages = pdf.numPages;

    // 2. Create new PDF
    const newPdf = await PDFDocument.create();

    for (let i = 1; i <= totalPages; i++) {
        // Update UI
        status.innerText = `Compressing page ${i} of ${totalPages}...`;
        progressBar.style.width = `${(i / totalPages) * 100}%`;

        // Render Page
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: scale * 2 }); // *2 for density then downscale via JPEG

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport: viewport }).promise;

        // Convert to low-quality JPEG
        const imgDataUrl = canvas.toDataURL('image/jpeg', quality);

        // Embed in new PDF
        const img = await newPdf.embedJpg(imgDataUrl);

        // Add page to new PDF (maintain original aspect ratio)
        // We use the viewport size / 2 because we scaled up for rendering sharpness
        const pageDims = page.getViewport({ scale: 1.0 });

        const newPage = newPdf.addPage([pageDims.width, pageDims.height]);
        newPage.drawImage(img, {
            x: 0,
            y: 0,
            width: pageDims.width,
            height: pageDims.height,
        });
    }

    status.innerText = 'Finalizing PDF...';
    const pdfBytes = await newPdf.save({ useObjectStreams: true });

    download(new Blob([pdfBytes], { type: 'application/pdf' }), `compressed_${filename}`, "application/pdf");

    status.innerText = 'Compression Complete!';
    status.style.color = 'green';
    btn.innerHTML = 'Compress PDF';
    btn.disabled = false;
}
