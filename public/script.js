// --- DOM ELEMENTS ---
const authScreen = document.getElementById('authScreen');
const appScreen = document.getElementById('appScreen');
const authForm = document.getElementById('authForm');
const emailInput = document.getElementById('emailInput');
const passkeyInput = document.getElementById('passkeyInput');
const authError = document.getElementById('authError');
const authBtn = document.getElementById('authBtn');

const sidebar = document.getElementById('sidebar');
const menuToggleBtn = document.getElementById('menuToggleBtn');
const notesListEl = document.getElementById('notesList');
const newNoteBtn = document.getElementById('newNoteBtn');
const logoutBtn = document.getElementById('logoutBtn');
const syncStatus = document.getElementById('syncStatus');

const emptyState = document.getElementById('emptyState');
const editorContainer = document.getElementById('editorContainer');
const noteTitleInput = document.getElementById('noteTitle');
const noteContentInput = document.getElementById('noteContent');
const lastEditedTime = document.getElementById('lastEditedTime');
const deleteNoteBtn = document.getElementById('deleteNoteBtn');

// --- STATE VARIABLES ---
let currentUserId = localStorage.getItem('miniNoteUserId');
let notes = JSON.parse(localStorage.getItem('miniNoteData')) || [];
let activeNoteId = null;
let syncTimeout = null;

// --- INITIALIZATION ---
function init() {
    if (currentUserId) {
        showAppScreen();
        fetchCloudNotes(); // First time sync down
    } else {
        showAuthScreen();
    }
}

function showAuthScreen() {
    authScreen.classList.add('active');
    appScreen.classList.remove('active');
}

function showAppScreen() {
    authScreen.classList.remove('active');
    appScreen.classList.add('active');
    renderNotesList();
}

// --- AUTHENTICATION ---
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.textContent = '';
    authBtn.textContent = 'Verifying...';
    authBtn.disabled = true;

    try {
        const response = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email: emailInput.value, 
                passkey: passkeyInput.value 
            })
        });

        const data = await response.json();

        if (response.ok) {
            currentUserId = data.userId;
            localStorage.setItem('miniNoteUserId', currentUserId);
            showAppScreen();
            fetchCloudNotes(); // Pull from DB
        } else {
            authError.textContent = data.error;
        }
    } catch (err) {
        authError.textContent = "Server Connection Error";
    } finally {
        authBtn.textContent = 'Access Notes';
        authBtn.disabled = false;
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('miniNoteUserId');
    localStorage.removeItem('miniNoteData');
    currentUserId = null;
    notes = [];
    activeNoteId = null;
    editorContainer.style.display = 'none';
    emptyState.style.display = 'flex';
    emailInput.value = '';
    passkeyInput.value = '';
    showAuthScreen();
});

// --- NOTES LOGIC ---

// Mobile Sidebar Toggle
menuToggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

// Generate Unique ID for new notes
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Render the list of notes in the sidebar
function renderNotesList() {
    notesListEl.innerHTML = '';
    
    // Sort notes by last updated (newest first)
    const sortedNotes = [...notes].sort((a, b) => b.lastUpdated - a.lastUpdated);

    sortedNotes.forEach(note => {
        const div = document.createElement('div');
        div.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;
        
        const title = note.title.trim() || 'New Note';
        const preview = note.content.trim().substring(0, 30) || 'No additional text';

        div.innerHTML = `
            <div class="note-item-title">${title}</div>
            <div class="note-item-preview">${preview}</div>
        `;
        
        div.addEventListener('click', () => {
            openNote(note.id);
            // Hide sidebar on mobile after selecting a note
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('open');
            }
        });
        
        notesListEl.appendChild(div);
    });
}

// Create a new note
newNoteBtn.addEventListener('click', () => {
    const newNote = {
        id: generateId(),
        title: '',
        content: '',
        lastUpdated: Date.now()
    };
    notes.unshift(newNote); // Add to beginning
    saveLocal();
    openNote(newNote.id);
    triggerCloudSync();
});

// Open a note in the editor
function openNote(id) {
    activeNoteId = id;
    const note = notes.find(n => n.id === id);
    if (!note) return;

    emptyState.style.display = 'none';
    editorContainer.style.display = 'flex';
    
    noteTitleInput.value = note.title;
    noteContentInput.value = note.content;
    
    const date = new Date(note.lastUpdated);
    lastEditedTime.textContent = `Last edited: ${date.toLocaleString()}`;

    renderNotesList();
}

// Delete Note
deleteNoteBtn.addEventListener('click', async () => {
    if(!activeNoteId) return;
    if(confirm('Are you sure you want to delete this note?')) {
        const idToDelete = activeNoteId;
        notes = notes.filter(n => n.id !== idToDelete);
        activeNoteId = null;
        
        editorContainer.style.display = 'none';
        emptyState.style.display = 'flex';
        
        saveLocal();
        renderNotesList();
        
        // Delete from cloud
        try {
            await fetch(`/api/notes/${currentUserId}/${idToDelete}`, { method: 'DELETE' });
        } catch(e) { console.error('Cloud delete failed', e); }
    }
});

// Auto-save on typing
function handleTyping() {
    if (!activeNoteId) return;
    
    const noteIndex = notes.findIndex(n => n.id === activeNoteId);
    if (noteIndex > -1) {
        notes[noteIndex].title = noteTitleInput.value;
        notes[noteIndex].content = noteContentInput.value;
        notes[noteIndex].lastUpdated = Date.now();
        
        saveLocal();
        renderNotesList(); // update sidebar preview immediately
        triggerCloudSync(); // Debounced cloud sync
    }
}

noteTitleInput.addEventListener('input', handleTyping);
noteContentInput.addEventListener('input', handleTyping);

// --- SYNC SYSTEM (Local & Cloud) ---

function saveLocal() {
    localStorage.setItem('miniNoteData', JSON.stringify(notes));
}

// Debounce technique: Taki har ek key press pe server par request na jaye
function triggerCloudSync() {
    syncStatus.textContent = 'Saving...';
    syncStatus.style.color = '#eab308'; // yellow
    
    clearTimeout(syncTimeout);
    syncTimeout = setTimeout(() => {
        syncToCloud();
    }, 1500); // 1.5 seconds after user stops typing
}

async function syncToCloud() {
    if (!currentUserId || notes.length === 0) return;

    try {
        const response = await fetch('/api/notes/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: currentUserId, 
                localNotes: notes 
            })
        });

        if (response.ok) {
            syncStatus.textContent = 'Synced to Cloud ✓';
            syncStatus.style.color = '#10b981'; // green
        }
    } catch (err) {
        syncStatus.textContent = 'Offline (Saved Locally)';
        syncStatus.style.color = '#ef4444'; // red
    }
}

// First time load: Fetch from Cloud and Merge
async function fetchCloudNotes() {
    try {
        const response = await fetch(`/api/notes/${currentUserId}`);
        const cloudNotes = await response.json();

        if (response.ok && cloudNotes.length > 0) {
            // Map MongoDB format to Local format
            const formattedCloudNotes = cloudNotes.map(n => ({
                id: n.localId,
                title: n.title,
                content: n.content,
                lastUpdated: n.lastUpdated
            }));

            // Merge Local and Cloud (Simple approach: Cloud overwrites if newer, but here we just take cloud data if local is empty or we merge by ID)
            formattedCloudNotes.forEach(cloudNote => {
                const existingLocal = notes.find(n => n.id === cloudNote.id);
                if (!existingLocal) {
                    notes.push(cloudNote);
                } else if (cloudNote.lastUpdated > existingLocal.lastUpdated) {
                    // Cloud version is newer
                    Object.assign(existingLocal, cloudNote);
                }
            });

            saveLocal();
            renderNotesList();
        }
    } catch (err) {
        console.log('Working offline mode');
    }
}

// Run Initialization
init();
