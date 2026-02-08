const { PDFDocument } = PDFLib;

export async function init(files, workspace) {
    const file = files[0];

    workspace.innerHTML = `
        <div class="file-item text-center fade-in">
            <i class="fa-solid fa-lock fa-3x text-primary"></i>
            <h3 style="margin-top: 10px;">${file.name}</h3>
        </div>

        <div class="protect-form fade-in" style="max-width: 400px; margin: 30px auto; text-align: center;">
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 500;">Set Password</label>
                <input type="password" id="pdf-password" placeholder="Enter password" style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 8px;">
            </div>
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 500;">Confirm Password</label>
                <input type="password" id="pdf-password-confirm" placeholder="Repeat password" style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 8px;">
            </div>
        </div>

        <div class="action-bar fade-in">
            <button id="process-btn" class="btn-primary btn-lg">
                Protect PDF <i class="fa-solid fa-shield-alt" style="margin-left: 8px;"></i>
            </button>
        </div>
        <p id="status-text" class="text-center" style="margin-top: 20px;"></p>
    `;

    document.getElementById('process-btn').addEventListener('click', () => processProtect(file));
}

async function processProtect(file) {
    const p1 = document.getElementById('pdf-password').value;
    const p2 = document.getElementById('pdf-password-confirm').value;
    const btn = document.getElementById('process-btn');
    const status = document.getElementById('status-text');

    if (!p1) {
        status.innerText = 'Please enter a password.';
        status.style.color = 'red';
        return;
    }

    if (p1 !== p2) {
        status.innerText = 'Passwords do not match.';
        status.style.color = 'red';
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Encrypting...';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        // Encrypt logic using pdf-lib standard encryption
        pdfDoc.encrypt({
            userPassword: p1,
            ownerPassword: p1, // Simple use case
            permissions: {
                printing: 'highResolution',
                modifying: false,
                copying: false,
                annotating: false,
                fillingForms: false,
                contentAccessibility: false,
                documentAssembly: false,
            },
        });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        download(blob, `protected_${file.name}`, "application/pdf");

        status.innerText = 'File encrypted successfully!';
        status.style.color = 'green';
        btn.innerHTML = 'Protect PDF';
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        status.innerText = 'Error encrypting file.';
        status.style.color = 'red';
        btn.disabled = false;
    }
}
