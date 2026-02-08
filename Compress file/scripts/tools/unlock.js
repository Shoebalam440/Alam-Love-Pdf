const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    const file = files[0];

    workspace.innerHTML = `
        <div class="file-item text-center fade-in">
            <i class="fa-solid fa-unlock-alt fa-3x text-primary"></i>
            <h3 style="margin-top: 10px;">${file.name}</h3>
        </div>

        <div class="unlock-form fade-in" style="max-width: 400px; margin: 30px auto; text-align: center;">
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 500;">Enter Password</label>
                <input type="password" id="pdf-password" placeholder="Password to unlock" style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 8px;">
            </div>
        </div>

        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Unlock PDF <i class="fa-solid fa-unlock" style="margin-left: 8px;"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processUnlock(file));
}

async function processUnlock(file) {
    const password = document.getElementById('pdf-password').value;
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    if (!password) {
        status.innerText = 'Please enter the password.';
        status.style.color = 'red';
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Decrypting...';

    try {
        const arrayBuffer = await file.arrayBuffer();

        // Load with password
        const pdfDoc = await PDFDocument.load(arrayBuffer, { password });

        // Save without password (effectively decrypting it)
        const pdfBytes = await pdfDoc.save();

        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        download(blob, `unlocked_${file.name}`, "application/pdf");

        status.innerText = 'Success! File unlocked.';
        status.style.color = 'green';
        btn.innerHTML = 'Unlock PDF';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Incorrect password or error decrypting.';
        status.style.color = 'red';
        btn.innerHTML = 'Unlock PDF';
        btn.disabled = false;
    }
}
