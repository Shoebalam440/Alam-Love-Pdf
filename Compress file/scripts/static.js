export function renderAbout() {
    const main = document.getElementById('app');
    main.innerHTML = `
        <div class="container fade-in" style="max-width: 800px;">
            <h1 class="text-primary" style="margin-bottom: 20px;">About Alam Love PDF</h1>
            <p style="font-size: 1.1rem; margin-bottom: 20px;">
                Alam Love PDF is a passion project designed to make PDF tools accessible, fast, and private for everyone.
            </p>
            <p style="margin-bottom: 20px;">
                Unlike other PDF services, **we do not upload your files to any server**. 
                All processing happens right inside your browser using modern WebAssembly technologies. 
                This means your sensitive documents never leave your device.
            </p>
            <h3>Our Mission</h3>
            <p style="margin-bottom: 20px;">
                To provide a simple, free, and secure alternative to complex PDF software.
            </p>
        </div>
    `;
}

export function renderPrivacy() {
    const main = document.getElementById('app');
    main.innerHTML = `
        <div class="container fade-in" style="max-width: 800px;">
            <h1 class="text-primary" style="margin-bottom: 20px;">Privacy Policy</h1>
            <p><strong>Effective Date:</strong> ${new Date().toLocaleDateString()}</p>
            <br>
            <h3>1. Data Collection</h3>
            <p>We do not collect, store, or transmit any of the files you process on this website. All file processing is performed locally on your device.</p>
            <br>
            <h3>2. Analytics</h3>
            <p>We may use anonymous analytics to understand which tools are most popular, but this data is never linked to your files or personal identity.</p>
            <br>
            <h3>3. Cookies</h3>
            <p>We use local storage only to remember your preferences (like dark mode, if applicable). We do not track you across the web.</p>
        </div>
    `;
}

export function renderTerms() {
    const main = document.getElementById('app');
    main.innerHTML = `
        <div class="container fade-in" style="max-width: 800px;">
            <h1 class="text-primary" style="margin-bottom: 20px;">Terms and Conditions</h1>
            <p>By using Alam Love PDF, you agree to the following terms:</p>
            <ul style="list-style: disc; margin-left: 20px; margin-top: 10px;">
                <li>You are responsible for the files you process.</li>
                <li>Do not use this tool for illegal purposes.</li>
                <li>The service is provided "as is" without warranty of any kind.</li>
                <li>We are not liable for any data loss (though unlikely since files stay on your device).</li>
            </ul>
        </div>
    `;
}
