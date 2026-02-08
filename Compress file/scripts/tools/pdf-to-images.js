export async function init(files, workspace) {
    const file = files[0];

    workspace.innerHTML = `
        <div class="file-item text-center fade-in">
            <i class="fa-solid fa-file-pdf fa-3x text-primary"></i>
            <h3 style="margin-top: 10px;">${file.name}</h3>
        </div>

        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Convert to JPG <i class="fa-solid fa-images" style="margin-left: 8px;"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
        <div id="progress-container" style="display:none; margin-top: 20px; width: 100%; background: #eee; border-radius: 10px;">
            <div id="progress-bar" style="width: 0%; height: 10px; background: var(--primary); border-radius: 10px; transition: width 0.3s;"></div>
        </div>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processPdfToImages(file));
}

async function processPdfToImages(file) {
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = document.getElementById('progress-bar');

    btn.disabled = true;
    progressContainer.style.display = 'block';
    status.innerText = 'Initializing...';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        const totalPages = pdf.numPages;
        const zip = new JSZip();

        for (let i = 1; i <= totalPages; i++) {
            status.innerText = `Rendering page ${i} of ${totalPages}...`;
            progressBar.style.width = `${(i / totalPages) * 100}%`;

            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2.0 }); // High quality

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport: viewport }).promise;

            const imgData = canvas.toDataURL('image/jpeg', 0.8);
            const fileName = `${file.name.replace('.pdf', '')}_page_${i}.jpg`;

            // Remove "data:image/jpeg;base64," prefix
            zip.file(fileName, imgData.split(',')[1], { base64: true });
        }

        status.innerText = 'Compressing into ZIP...';
        const content = await zip.generateAsync({ type: "blob" });
        download(content, `images_from_${file.name.replace('.pdf', '')}.zip`, "application/zip");

        status.innerText = 'Success!';
        btn.innerHTML = 'Convert to JPG';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Error processing file.';
        status.style.color = 'red';
        btn.disabled = false;
    }
}
