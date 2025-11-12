// Consolidated application script (no HTML tags)

// Run all initialization after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // ====== Helper: escape HTML for safe insertion ======
    const escapeHtml = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // ====== Enhancer: upgrade simple .card markup into advanced task-card layout ======
    (function enhanceExistingCards() {
        const list = document.getElementById('task-list');
        if (!list) return;

        function enhanceCard(card) {
            if (!card || card.dataset.enhanced) return;
            const titleEl = card.querySelector('h4');
            const pEls = card.querySelectorAll('p');
            const imgEl = card.querySelector('img');
            const title = titleEl ? titleEl.innerText.trim() : 'Untitled';
            const description = pEls[0] ? pEls[0].innerText.trim() : '';

            let priority = 'Low', status = 'Pending', deadline = '', category = '';
            pEls.forEach(p => {
                const s = p.querySelector('strong');
                if (!s) return;
                const key = s.innerText.replace(':', '').trim();
                const val = p.innerText.replace(s.innerText, '').trim();
                if (key === 'Priority') priority = val || priority;
                if (key === 'Status') status = val || status;
                if (key === 'Deadline') deadline = val || deadline;
                if (key === 'Category') category = val || category;
            });
            const imgSrc = imgEl ? imgEl.src : '';

            const statusForBadge = String(status).replace(/\s+/g, '');
            const newHtml = `
                <div class="task-checkbox-container" aria-hidden="true">
                    <input type="checkbox" class="task-checkbox" aria-label="Mark task as done">
                </div>
                <div class="task-content">
                    <div style="display:flex; align-items:flex-start; gap:0.75rem; justify-content:space-between;">
                        <div style="min-width:0;">
                            <div class="task-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
                            <div class="task-meta" aria-hidden="true">
                                <span class="task-deadline" title="Deadline">${escapeHtml(deadline || 'No deadline')}</span>
                                <span class="task-category" title="Category">${escapeHtml(category || 'General')}</span>
                            </div>
                        </div>
                        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem; min-width:120px;">
                            <div style="display:flex; gap:0.5rem; align-items:center;">
                                <span class="badge priority-badge-${escapeHtml(priority)}">${escapeHtml(priority)}</span>
                                <span class="badge status-badge-${escapeHtml(statusForBadge)}">${escapeHtml(status.replace('InProgress','In Progress'))}</span>
                            </div>
                            <small class="task-created" style="color:var(--pending-status); font-weight:600;">Created: --</small>
                        </div>
                    </div>
                    <div class="task-description" style="margin-top:0.6rem;">${escapeHtml(description)}</div>
                    ${imgSrc ? `<div class="task-attachment" style="margin-top:0.75rem; display:flex; gap:0.5rem; align-items:center;"><img src="${escapeHtml(imgSrc)}" alt="Attachment preview"></div>` : ''}
                </div>
            `;

            card.innerHTML = newHtml;
            card.className = 'task-card priority-' + (priority || 'Low');
            card.setAttribute('role', 'listitem');
            card.style.cursor = 'pointer';
            card.dataset.enhanced = '1';
        }

        const observer = new MutationObserver(records => {
            records.forEach(rec => {
                rec.addedNodes && rec.addedNodes.forEach(n => {
                    if (n.nodeType !== 1) return;
                    if (n.classList && n.classList.contains('card')) enhanceCard(n);
                    n.querySelectorAll && n.querySelectorAll('.card').forEach(enhanceCard);
                });
            });
        });
        observer.observe(list, { childList: true, subtree: true });

        Array.from(list.querySelectorAll('.card')).forEach(enhanceCard);
    })();

    // ====== Lightweight preview binding (modal live preview) ======
    (function previewBinding() {
        const get = id => document.getElementById(id);
        const map = {
            title: get('title'),
            description: get('description'),
            priority: get('priority'),
            status: get('status'),
            deadlineDate: get('deadline-date'),
            deadlineTime: get('deadline-time'),
            category: get('category'),
            attachmentInput: get('attachment'),
            attachmentPreview: get('attachment-preview')
        };
        const out = {
            title: get('preview-title'),
            desc: get('preview-desc'),
            priorityBadge: get('preview-priority'),
            statusBadge: get('preview-status'),
            category: get('preview-category'),
            deadline: get('preview-deadline'),
            created: get('preview-created'),
            img: get('preview-img'),
            attachmentLabel: get('preview-attachment-label'),
            progress: get('preview-progress')
        };

        function updateProgress() {
            if (!map.status || !out.progress) return;
            const v = map.status.value === 'Done' ? 100 : (map.status.value === 'InProgress' ? 50 : 10);
            out.progress.style.width = v + '%';
        }

        function updateBadgeClasses() {
            if (!out.priorityBadge || !out.statusBadge || !map.priority || !map.status) return;
            out.priorityBadge.className = 'preview-badge';
            out.priorityBadge.classList.add('badge-priority-' + map.priority.value);
            out.statusBadge.className = 'preview-badge';
            out.statusBadge.classList.add('badge-status-' + (map.status.value === 'InProgress' ? 'InProgress' : map.status.value));
        }

        function updateAll() {
            if (!map.title || !out.title) return;
            out.title.innerText = (map.title.value || '').trim() || 'Task Title Preview';
            out.desc.innerText = (map.description && map.description.value ? map.description.value.trim() : '') || 'Short description or notes about the task will appear here. This area supports multi-line content and will truncate gracefully.';
            out.priorityBadge.innerText = (map.priority && map.priority.value) || 'Low';
            out.statusBadge.innerText = map.status && (map.status.value === 'InProgress' ? 'In Progress' : (map.status.value || 'Pending'));
            out.category.innerText = (map.category && map.category.value ? map.category.value.trim() : '') || 'General';
            const d = map.deadlineDate && map.deadlineDate.value ? map.deadlineDate.value + (map.deadlineTime && map.deadlineTime.value ? (' • ' + map.deadlineTime.value) : '') : 'No deadline';
            out.deadline.innerText = d;
            out.created.innerText = 'Created: ' + new Date().toLocaleString();
            updateBadgeClasses();
            updateProgress();

            if (map.attachmentPreview && out.img) {
                out.img.src = map.attachmentPreview.src || '';
                out.img.style.display = map.attachmentPreview.classList && map.attachmentPreview.classList.contains('hidden') ? 'none' : (map.attachmentPreview.src ? 'block' : 'none');
                out.attachmentLabel.innerText = map.attachmentPreview.classList && map.attachmentPreview.classList.contains('hidden') ? 'No attachment' : (map.attachmentPreview.src ? 'Attachment preview' : 'No attachment');
            }
        }

        ['input', 'change'].forEach(evt => {
            Object.values(map).forEach(el => {
                if (!el) return;
                el.addEventListener(evt, updateAll);
            });
        });

        updateAll();
    })();

    // ====== Dark/Light Mode Toggle with persistence ======
    (function darkModeInit() {
        const btn = document.getElementById('dark-mode-toggle');
        if (!btn) return;
        const STORAGE_KEY = 'todo_display_mode';

        function applyMode(mode) {
            if (mode === 'light') {
                document.body.classList.add('light-mode');
                document.body.classList.remove('dark-mode');
                btn.innerText = '☀️';
                btn.title = 'Switch to Dark Mode';
                btn.setAttribute('aria-pressed', 'false');
            } else {
                document.body.classList.remove('light-mode');
                document.body.classList.add('dark-mode');
                btn.innerText = '🌙';
                btn.title = 'Switch to Light Mode';
                btn.setAttribute('aria-pressed', 'true');
            }
        }

        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') applyMode(saved);
        else if (document.body.classList.contains('light-mode') || document.body.classList.contains('dark-mode')) applyMode(document.body.classList.contains('light-mode') ? 'light' : 'dark');
        else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) applyMode('light');
        else applyMode('dark');

        btn.addEventListener('click', function (e) {
            e.stopImmediatePropagation();
            const currentIsLight = document.body.classList.contains('light-mode');
            const newMode = currentIsLight ? 'dark' : 'light';
            applyMode(newMode);
            localStorage.setItem(STORAGE_KEY, newMode);
        });

        window.TodoDisplayMode = {
            get mode() { return document.body.classList.contains('light-mode') ? 'light' : 'dark'; },
            set mode(m) { applyMode(m); localStorage.setItem(STORAGE_KEY, m); }
        };
    })();

    // ====== Main App: Task CRUD, render, filters, CSV, print ======
    // Element references
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskModal = document.getElementById('task-modal');
    const closeBtns = document.querySelectorAll('.close-btn');
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    const deleteTaskBtn = document.getElementById('delete-task-btn');
    const attachmentInput = document.getElementById('attachment');
    const attachmentPreview = document.getElementById('attachment-preview');
    const removeAttachmentBtn = document.getElementById('remove-attachment-btn');
    const formError = document.getElementById('form-error');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    const sortBy = document.getElementById('sort-by');
    const statusFilter = document.getElementById('status-filter');
    const priorityFilter = document.getElementById('priority-filter');
    const textSearch = document.getElementById('text-search');
    const quickHighPriority = document.getElementById('quick-high-priority');
    const quickDueToday = document.getElementById('quick-due-today');

    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statDone = document.getElementById('stat-done');

    const exportCsvBtn = document.getElementById('export-csv-btn');
    const importCsvTrigger = document.getElementById('import-csv-trigger');
    const importCsv = document.getElementById('import-csv');
    const printBtn = document.getElementById('print-btn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    function saveToLocalStorage() { localStorage.setItem('tasks', JSON.stringify(tasks)); }

    function openModal(editTask = null) {
        taskModal.style.display = 'flex';
        if (editTask) {
            document.getElementById('modal-title').innerText = 'Edit Task';
            document.getElementById('task-id').value = editTask.id;
            document.getElementById('title').value = editTask.title;
            document.getElementById('description').value = editTask.description;
            document.getElementById('priority').value = editTask.priority;
            document.getElementById('status').value = editTask.status;
            document.getElementById('deadline-date').value = editTask.deadlineDate;
            document.getElementById('deadline-time').value = editTask.deadlineTime;
            document.getElementById('category').value = editTask.category;
            if (editTask.attachment) {
                attachmentPreview.src = editTask.attachment;
                attachmentPreview.classList.remove('hidden');
                removeAttachmentBtn.classList.remove('hidden');
            }
            deleteTaskBtn.classList.remove('hidden');
        } else {
            document.getElementById('modal-title').innerText = 'Add New Task';
            taskForm.reset();
            attachmentPreview.classList.add('hidden');
            removeAttachmentBtn.classList.add('hidden');
            deleteTaskBtn.classList.add('hidden');
        }
    }

    function closeModal() {
        taskModal.style.display = 'none';
        taskForm.reset();
        attachmentPreview.classList.add('hidden');
        removeAttachmentBtn.classList.add('hidden');
        deleteTaskBtn.classList.add('hidden');
        formError.classList.add('hidden');
    }

    // Attachment
    if (attachmentInput) {
        attachmentInput.addEventListener('change', () => {
            const file = attachmentInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    attachmentPreview.src = e.target.result;
                    attachmentPreview.classList.remove('hidden');
                    removeAttachmentBtn.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (removeAttachmentBtn) {
        removeAttachmentBtn.addEventListener('click', () => {
            attachmentInput.value = '';
            attachmentPreview.classList.add('hidden');
            removeAttachmentBtn.classList.add('hidden');
        });
    }

    // Submit form
    if (taskForm) {
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value.trim();
            if (!title) { formError.classList.remove('hidden'); return; }

            const idVal = document.getElementById('task-id').value;
            const newTask = {
                id: idVal || Date.now(),
                title,
                description: document.getElementById('description').value.trim(),
                priority: document.getElementById('priority').value,
                status: document.getElementById('status').value,
                deadlineDate: document.getElementById('deadline-date').value,
                deadlineTime: document.getElementById('deadline-time').value,
                category: document.getElementById('category').value.trim(),
                attachment: attachmentPreview.src || '',
                creationDate: new Date().toISOString()
            };

            const existingIndex = tasks.findIndex(t => String(t.id) === String(newTask.id));
            if (existingIndex > -1) tasks[existingIndex] = newTask; else tasks.push(newTask);

            saveToLocalStorage(); renderTasks(); closeModal();
        });
    }

    // Delete task (uses task-id input)
    if (deleteTaskBtn) {
        deleteTaskBtn.addEventListener('click', () => {
            const id = document.getElementById('task-id').value;
            if (!id) { alert('No task selected to delete.'); return; }
            if (!confirm('Are you sure you want to delete this task?')) return;
            tasks = tasks.filter(t => String(t.id) !== String(id));
            saveToLocalStorage(); renderTasks(); closeModal();
        });
    }

    // Render tasks
    function renderTasks() {
        if (!taskList) return;
        taskList.innerHTML = '';

        let filtered = [...tasks];
        const searchText = (textSearch && textSearch.value) ? textSearch.value.toLowerCase() : '';
        if (searchText) filtered = filtered.filter(t => (t.title || '').toLowerCase().includes(searchText) || (t.description || '').toLowerCase().includes(searchText));
        if (statusFilter && statusFilter.value !== 'All') filtered = filtered.filter(t => t.status === statusFilter.value);
        if (priorityFilter && priorityFilter.value !== 'All') filtered = filtered.filter(t => t.priority === priorityFilter.value);

        if (sortBy) {
            if (sortBy.value === 'creationDate_desc') filtered.sort((a,b)=> new Date(b.creationDate) - new Date(a.creationDate));
            else if (sortBy.value === 'creationDate_asc') filtered.sort((a,b)=> new Date(a.creationDate) - new Date(b.creationDate));
            else if (sortBy.value === 'deadline_asc') filtered.sort((a,b)=> new Date(a.deadlineDate) - new Date(b.deadlineDate));
            else if (sortBy.value === 'priority_desc') { const order={High:3,Medium:2,Low:1}; filtered.sort((a,b)=> order[b.priority]-order[a.priority]); }
        }

        if (filtered.length === 0) { taskList.innerHTML = `<p class="card" style="text-align:center;">No tasks found.</p>`; updateStats(); return; }

        filtered.forEach(task => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h4>${escapeHtml(task.title)}</h4>
                <p>${escapeHtml(task.description || '')}</p>
                <p><strong>Priority:</strong> ${escapeHtml(task.priority)}</p>
                <p><strong>Status:</strong> ${escapeHtml(task.status)}</p>
                <p><strong>Deadline:</strong> ${escapeHtml(task.deadlineDate || '')} ${escapeHtml(task.deadlineTime || '')}</p>
                <p><strong>Category:</strong> ${escapeHtml(task.category || '')}</p>
                ${task.attachment ? `<img src="${escapeHtml(task.attachment)}" style="max-width:100px;">` : ''}
            `;
            card.addEventListener('click', () => openModal(task));
            taskList.appendChild(card);
        });

        updateStats();
    }

    function updateStats() {
        if (statTotal) statTotal.innerText = tasks.length;
        if (statPending) statPending.innerText = tasks.filter(t => t.status === 'Pending' || t.status === 'InProgress').length;
        if (statDone) statDone.innerText = tasks.filter(t => t.status === 'Done').length;
    }

    // Dark mode toggle (extra guard)
    if (darkModeToggle) darkModeToggle.addEventListener('click', () => { document.body.classList.toggle('dark-mode'); });

    // CSV export
    if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => {
        if (!tasks || tasks.length === 0) return alert('No tasks to export!');
        const headers = Object.keys(tasks[0]);
        const csvRows = [headers.join(',')];
        tasks.forEach(task => { const values = headers.map(h => `"${String(task[h] || '').replace(/"/g,'""')}"`); csvRows.push(values.join(',')); });
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tasks.csv'; a.click();
    });

    // CSV import
    if (importCsvTrigger && importCsv) {
        importCsvTrigger.addEventListener('click', () => importCsv.click());
        importCsv.addEventListener('change', (e) => {
            const file = e.target.files[0]; if (!file) return; const reader = new FileReader();
            reader.onload = (event) => {
                const lines = event.target.result.split('\n').slice(1);
                lines.forEach(line => {
                    const values = line.split(',');
                    if (values.length > 1) {
                        const task = { id: Date.now() + Math.random(), title: values[1].replace(/"/g,''), description: values[2].replace(/"/g,''), priority: values[3].replace(/"/g,''), status: values[4].replace(/"/g,''), deadlineDate: values[5].replace(/"/g,''), deadlineTime: values[6].replace(/"/g,''), category: values[7].replace(/"/g,''), attachment: '', creationDate: new Date().toISOString() };
                        tasks.push(task);
                    }
                });
                saveToLocalStorage(); renderTasks();
            };
            reader.readAsText(file);
        });
    }

    if (printBtn) printBtn.addEventListener('click', () => window.print());

    if (quickHighPriority) quickHighPriority.addEventListener('click', () => { if (priorityFilter) priorityFilter.value = 'High'; renderTasks(); });

    if (quickDueToday) quickDueToday.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0]; const dueToday = tasks.filter(t => t.deadlineDate === today);
        if (!taskList) return; if (dueToday.length === 0) { taskList.innerHTML = `<p class="card" style="text-align:center;">No tasks due today.</p>`; }
        else { taskList.innerHTML = ''; dueToday.forEach(task => { const card = document.createElement('div'); card.className = 'card'; card.innerHTML = `<h4>${escapeHtml(task.title)}</h4><p>${escapeHtml(task.description||'')}</p><p><strong>Priority:</strong> ${escapeHtml(task.priority)}</p><p><strong>Deadline:</strong> ${escapeHtml(task.deadlineDate)}</p>`; taskList.appendChild(card); }); }
    });

    // Event listeners
    if (addTaskBtn) addTaskBtn.addEventListener('click', () => openModal());
    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
    if (textSearch) textSearch.addEventListener('input', renderTasks);
    if (sortBy) sortBy.addEventListener('change', renderTasks);
    if (statusFilter) statusFilter.addEventListener('change', renderTasks);
    if (priorityFilter) priorityFilter.addEventListener('change', renderTasks);

    // Initialize
    renderTasks();
});