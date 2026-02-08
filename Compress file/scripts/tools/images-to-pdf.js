const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    workspace.innerHTML = `
        <div class="file-list fade-in">
            ${Array.from(files).map((file, index) => `
                <div class="file-item">
                    <div>
                        <i class="fa-solid fa-file-image text-primary" style="margin-right: 10px;"></i>
                        <strong>${file.name}</strong>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Convert to PDF <i class="fa-solid fa-file-pdf" style="margin-left: 8px;"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processConversion(files));
}

async function processConversion(files) {
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Converting...';

    try {
        const pdfDoc = await PDFDocument.create();

        for (const file of files) {
            const arrayBuffer = await file.arrayBuffer();
            let image;

            if (file.type === 'image/jpeg' || file.name.endsWith('.jpg') || file.name.endsWith('.jpeg')) {
                image = await pdfDoc.embedJpg(arrayBuffer);
            } else if (file.type === 'image/png' || file.name.endsWith('.png')) {
                image = await pdfDoc.embedPng(arrayBuffer);
            } else {
                continue; // Skip unsupported
            }

            const page = pdfDoc.addPage([image.width, image.height]);
            page.drawImage(image, {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height,
            });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        download(blob, `converted_images_${Date.now()}.pdf`, "application/pdf");

        status.innerText = 'Success!';
        btn.innerHTML = 'Convert to PDF';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Error converting images.';
        status.style.color = 'red';
        btn.disabled = false;
    }
}
