let projectFiles = [];
let activeId = null;

// Initialize
function init() {
    const saved = localStorage.getItem('aetheris_v2_project');
    if (saved) {
        projectFiles = JSON.parse(saved);
    } else {
        projectFiles = [
            { id: 1, name: 'index.html', type: 'html', content: '\n<h1 class="glow">AETHERIS ACTIVE</h1>' },
            { id: 2, name: 'style.css', type: 'css', content: 'body { background: #000; color: #ff0000; display: flex; justify-content: center; align-items: center; height: 100vh; }\n.glow { text-shadow: 0 0 10px #ff0000; font-family: sans-serif; }' }
        ];
    }
    activeId = projectFiles[0].id;
    renderFileList();
    loadActiveFile();
}

function renderFileList() {
    const container = document.getElementById('fileList');
    container.innerHTML = projectFiles.map(f => `
        <div class="file-item ${f.id === activeId ? 'active' : ''}" onclick="switchFile(${f.id})">
            <span>${f.type === 'backend' ? '☁️' : '📄'}</span> ${f.name}
        </div>
    `).join('');
}

function switchFile(id) {
    saveCurrentToMemory();
    activeId = id;
    loadActiveFile();
    renderFileList();
}

function loadActiveFile() {
    const file = projectFiles.find(f => f.id === activeId);
    document.getElementById('editor').value = file.content;
    document.getElementById('activeFileName').innerText = file.name;
}

function saveCurrentToMemory() {
    const file = projectFiles.find(f => f.id === activeId);
    if (file) file.content = document.getElementById('editor').value;
}

function trackChanges() {
    document.getElementById('saveStatus').innerText = "UNSAVED*";
    document.getElementById('saveStatus').style.color = "var(--accent)";
}

function saveProject() {
    saveCurrentToMemory();
    localStorage.setItem('aetheris_v2_project', JSON.stringify(projectFiles));
    document.getElementById('saveStatus').innerText = "SYNCED";
    document.getElementById('saveStatus').style.color = "var(--text-dim)";
}

function createNewFile() {
    const name = prompt("Enter Filename (e.g. main.js):", "script.js");
    if (name) {
        const ext = name.split('.').pop();
        const types = { html: 'html', css: 'css', js: 'js', py: 'python', api: 'backend' };
        const newFile = { id: Date.now(), name, type: types[ext] || 'js', content: '' };
        projectFiles.push(newFile);
        switchFile(newFile.id);
    }
}

// ZIP Export Logic
async function exportToZip() {
    saveCurrentToMemory();
    const zip = new JSZip();
    projectFiles.forEach(f => zip.file(f.name, f.content));
    const content = await zip.generateAsync({ type: "blob" });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `AE_Project_${Date.now()}.zip`;
    link.click();
}

// Build and Run
function buildAndRun() {
    saveCurrentToMemory();
    let html = "", css = "", js = "", py = "", api = "{}";
    projectFiles.forEach(f => {
        if (f.type === 'html') html += f.content;
        else if (f.type === 'css') css += `<style>${f.content}</style>`;
        else if (f.type === 'js') js += `<script>${f.content}<\/script>`;
        else if (f.type === 'python') py += `<script type="text/python">${f.content}<\/script>`;
        else if (f.type === 'backend') api = f.content;
    });

    const source = `<!DOCTYPE html><html><head>
        <script src="https://cdn.jsdelivr.net/npm/brython@3.11.0/brython.min.js"><\/script>
        <script src="https://cdn.jsdelivr.net/npm/brython@3.11.0/brython_stdlib.js"><\/script>
        ${css}
        <script>window.fetch = async () => new Response(\`${api}\`);<\/script>
        </head><body onload="brython()">${html}${js}${py}</body></html>`;

    const blob = new Blob([source], { type: 'text/html' });
    document.getElementById('outputFrame').src = URL.createObjectURL(blob);
}

// Modal Controls
function openSettings() {
    const file = projectFiles.find(f => f.id === activeId);
    document.getElementById('nodeName').value = file.name;
    document.getElementById('nodeLang').value = file.type;
    document.getElementById('settingsModal').style.display = 'block';
    document.getElementById('overlay').style.display = 'block';
}

function closeModal() {
    document.getElementById('settingsModal').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
}

function syncMeta() {
    const file = projectFiles.find(f => f.id === activeId);
    file.name = document.getElementById('nodeName').value;
    file.type = document.getElementById('nodeLang').value;
    renderFileList();
    document.getElementById('activeFileName').innerText = file.name;
}

init();