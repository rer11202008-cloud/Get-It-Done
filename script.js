document.addEventListener('DOMContentLoaded', () => {
    // Initialize DOM references for the app (form, inputs, lists, progress UI, modals)
    const form = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const emptyImage = document.querySelector('.empty-image');
    const progressBar = document.getElementById('progress');
    const numbers = document.getElementById('numbers');
    const statContainer = document.getElementById('stat-container');

    // Shows/hides stats area based on tasks state (used to hide when nothing to show)
    function toggleStatContainer() {
        const totalTasks = taskList.children.length;
        const completedTasks = taskList.querySelectorAll('.task-checkbox:checked').length;
        if (totalTasks === 0 || (totalTasks > 0 && completedTasks === totalTasks)) {
            statContainer.style.display = 'none';
        } else {
            statContainer.style.display = 'flex';
        }
    }

    // Shows/hides empty image and updates stats visibility
    function toggleEmptyState() {
        emptyImage.style.display = taskList.children.length === 0 ? 'block' : 'none';
        toggleStatContainer();
    }

    // Update the progress bar and numbers. Optionally trigger confetti when all done.
    const updateprogress = (checkcompletion = true) => {
        const totalTasks = taskList.children.length;
        const completedTasks = taskList.querySelectorAll('.task-checkbox:checked').length;

        progressBar.style.width = totalTasks ? `${(completedTasks / totalTasks) * 100}%` : '0%';
        numbers.textContent = `${completedTasks} / ${totalTasks}`;

        toggleStatContainer();

        if (checkcompletion && totalTasks > 0 && completedTasks === totalTasks) {
            Confetti();
         }
    };

    // -------------------------
    // History modal logic
    // -------------------------
    // DOM refs for history modal and resize/drag handles
    const historyLink = document.getElementById('history-link');
    const historyModal = document.getElementById('history-modal');
    const historyContent = document.getElementById('history-modal-content');
    const historyHeader = document.getElementById('history-modal-header');
    const resizeHandle = document.getElementById('history-resize-handle');
    const closeHistory = document.getElementById('close-history');
    const historyList = document.getElementById('history-list');

    // Flags used to track pointer interactions for dragging/resizing
    let isDraggingHistory = false;
    let isResizingHistory = false;
    let dragOffset = { x: 0, y: 0 };

    // Utility to show/hide modals (used by multiple modal types)
    function showModal(modal) {
        modal.style.display = 'block';
    }
    function hideModal(modal) {
        modal.style.display = 'none';
    }

    // Prevent overlay click from closing modal while user is actively dragging/resizing
    window.addEventListener('click', (e) => {
        // Only close if clicked the overlay itself and not during drag/resize
        if (e.target === historyModal && !isDraggingHistory && !isResizingHistory) hideModal(historyModal);
        if (e.target === registerModal) hideModal(registerModal);
        if (e.target === loginModal) hideModal(loginModal);
    });

    // Stop clicks inside modal content from bubbling to the overlay
    historyContent.addEventListener('click', (e) => e.stopPropagation());

    // Open history modal, restore saved position/size and render entries
    historyLink.addEventListener('click', (e) => {
        e.preventDefault();
        renderHistory();
        // restore saved position/size if any
        const savedPos = JSON.parse(localStorage.getItem('historyModalPos') || 'null');
        const savedSize = JSON.parse(localStorage.getItem('historyModalSize') || 'null');
        if (savedSize) {
            historyContent.style.width = savedSize.width;
            historyContent.style.height = savedSize.height;
        }
        if (savedPos) {
            historyContent.style.left = savedPos.left;
            historyContent.style.top = savedPos.top;
            historyContent.style.transform = 'none';
        }
        showModal(historyModal);
    });
    closeHistory.addEventListener('click', () => hideModal(historyModal));

    // Start dragging when pointer pressed on header (except when clicking internal close/resize)
    historyHeader.addEventListener('pointerdown', (e) => {
        // If user clicked the close button (or the resize handle), do not start dragging
        if (e.target.closest('.close') || e.target.closest('.resize-handle')) return;
        isDraggingHistory = true;
        try { historyHeader.setPointerCapture(e.pointerId); } catch (err) {}
        const rect = historyContent.getBoundingClientRect();
        dragOffset.x = e.clientX - rect.left;
        dragOffset.y = e.clientY - rect.top;
        // stop any clicks from overlay while dragging
        e.preventDefault();
    });

    // Start resizing when pointer pressed on resize handle
    resizeHandle.addEventListener('pointerdown', (e) => {
        isResizingHistory = true;
        resizeHandle.setPointerCapture(e.pointerId);
        // prevent other interactions
        e.stopPropagation();
    });

    // Ensure close button pointerdown doesn't bubble and stop unwanted behaviors
    closeHistory.addEventListener('pointerdown', (e) => e.stopPropagation());
    closeHistory.addEventListener('click', (e) => {
        e.stopPropagation();
        hideModal(historyModal);
    });

    // Move/resize modal while pointer is moved
    window.addEventListener('pointermove', (e) => {
        if (isDraggingHistory) {
            const newLeft = e.clientX - dragOffset.x;
            const newTop = e.clientY - dragOffset.y;
            historyContent.style.left = `${newLeft}px`;
            historyContent.style.top = `${newTop}px`;
            historyContent.style.transform = 'none';
        } else if (isResizingHistory) {
            const rect = historyContent.getBoundingClientRect();
            const newWidth = Math.max(260, e.clientX - rect.left);
            const newHeight = Math.max(120, e.clientY - rect.top);
            historyContent.style.width = `${newWidth}px`;
            historyContent.style.height = `${newHeight}px`;
            historyContent.style.transform = 'none';
        }
    });

    // End pointer interactions and persist modal position/size into localStorage
    window.addEventListener('pointerup', (e) => {
        if (isDraggingHistory) {
            isDraggingHistory = false;
            try { historyHeader.releasePointerCapture(e.pointerId); } catch (err) {}
            // save left/top as strings (e.g., "20px")
            localStorage.setItem('historyModalPos', JSON.stringify({
                left: historyContent.style.left,
                top: historyContent.style.top
            }));
            // small delay to avoid overlay click closing right after drag
            setTimeout(() => { /* noop */ }, 0);
        }
        if (isResizingHistory) {
            isResizingHistory = false;
            try { resizeHandle.releasePointerCapture(e.pointerId); } catch (err) {}
            localStorage.setItem('historyModalSize', JSON.stringify({
                width: historyContent.style.width,
                height: historyContent.style.height
            }));
            setTimeout(() => { /* noop */ }, 0);
        }
    });

    // ensure overlay click handler ignores immediate click after drag/resize
    // (we already check flags; this handles edge cases)
    historyHeader.addEventListener('click', (e) => e.stopPropagation());
    resizeHandle.addEventListener('click', (e) => e.stopPropagation());

    // -------------------------
    // History storage helpers
    // -------------------------
    // Read/write history entries to localStorage
    function getHistory() {
        return JSON.parse(localStorage.getItem('history') || '[]');
    }
    function setHistory(history) {
        localStorage.setItem('history', JSON.stringify(history));
    }
    function addHistoryEntry(entry) {
        const history = getHistory();
        history.unshift(entry);
        setHistory(history);
    }
    // Render history entries into the history list UI
    function renderHistory() {
        const history = getHistory();
        historyList.innerHTML = '';
        if (history.length === 0) {
            historyList.innerHTML = '<li>No history yet.</li>';
            return;
        }
        history.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${escapeHtml(item.text)}</strong><br>
                <small>Added: ${item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}</small><br>
                <small>Completed: ${item.completedAt ? new Date(item.completedAt).toLocaleString() : '-'}</small>`;
            historyList.appendChild(li);
        });
    }

    // -------------------------
    // Task persistence helpers
    // -------------------------
    // Save current tasks list to localStorage
    const savetasktolocalstorage = () => {
        const tasks = Array.from(taskList.querySelectorAll('li')).map(li => {
            return {
                text: li.querySelector('.task-text').textContent,
                completed: li.querySelector('.task-checkbox').checked,
                createdAt: li.dataset.createdAt || null,
                completedAt: li.dataset.completedAt || null
            };
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // Load tasks from localStorage when app starts
    const loadTasksFromLocalStorage = () => {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        tasks.forEach(task => {
            const listItem = createListItem(task.text, task.completed, task.createdAt, task.completedAt);
            taskList.appendChild(listItem);
        });
        toggleEmptyState();
        updateprogress(true);
    };

    // -------------------------
    // Task creation and UI wiring
    // -------------------------
    // Create a DOM li for a task with checkbox, text, edit/delete buttons, and event handlers
    function createListItem(text, completed = false, createdAt = null, completedAt = null) {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <label class="task-row">
                <input type="checkbox" class="task-checkbox"/>
                <span class="task-text">${escapeHtml(text)}</span>
            </label>
            <div class="task-buttons">
                <button type="button" class="edit-btn" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="delete-btn" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
        const checkbox = listItem.querySelector('.task-checkbox');
        const textSpan = listItem.querySelector('.task-text');
        // Set creation time if not present
        listItem.dataset.createdAt = createdAt || new Date().toISOString();
        listItem.dataset.completedAt = completed ? (completedAt || new Date().toISOString()) : '';

        checkbox.checked = completed;
        textSpan.style.textDecoration = checkbox.checked ? 'line-through' : 'none';

        // Toggle completed state, update dataset, add history entry when checked
        checkbox.addEventListener('change', () => {
            textSpan.style.textDecoration = checkbox.checked ? 'line-through' : 'none';
            if (checkbox.checked) {
                listItem.dataset.completedAt = new Date().toISOString();
                addHistoryEntry({
                    text: textSpan.textContent,
                    createdAt: listItem.dataset.createdAt,
                    completedAt: listItem.dataset.completedAt
                });
            } else {
                listItem.dataset.completedAt = '';
            }
            updateprogress(true);
            savetasktolocalstorage();
        });

        // Edit: populate input with text, remove item so user can re-add as edited
        listItem.querySelector('.edit-btn').addEventListener('click', () => {
            if (!checkbox.checked) {
                taskInput.value = textSpan.textContent;
                taskInput.focus();
                listItem.remove();
                toggleEmptyState();
                updateprogress(true);
                savetasktolocalstorage();
            }
        });

        // Delete: remove item and persist changes
        listItem.querySelector('.delete-btn').addEventListener('click', () => {
            listItem.remove();
            toggleEmptyState();
            updateprogress(true);
            savetasktolocalstorage();
        });

        return listItem;
    }

    // Add a new task from the form (prevents full form submit reload)
    function addTask(event, checkcompletion = true) {
        event.preventDefault(); // prevent form submit reload
        const taskText = taskInput.value.trim();
        if (!taskText) return;
        const now = new Date().toISOString();
        const listItem = createListItem(taskText, false, now, '');
        taskList.appendChild(listItem);
        // Add to history as "added" (without completedAt)
        addHistoryEntry({
            text: taskText,
            createdAt: now,
            completedAt: null
        });
        taskInput.value = '';
        toggleEmptyState();
        updateprogress(checkcompletion);
        savetasktolocalstorage();
    }

    // Simple escape helper to avoid accidental HTML injection when using innerHTML
    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }

    // Wire form submit and load saved tasks on startup
    form.addEventListener('submit', (e) => addTask(e, true));
    loadTasksFromLocalStorage();
    toggleEmptyState(); // set initial empty-image state
    updateprogress(true); // set initial progress state

    // -------------------------
    // Confetti celebration helper
    // -------------------------
    // Trigger small confetti bursts for completed-all tasks
    function Confetti() {
        const end = Date.now() + 15 * 1000;
        const colors = ["#002cbbff", "#ffffff"];
        (function frame() {
            confetti({
                particleCount: 2,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors,
            });
            confetti({
                particleCount: 2,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors,
            });
            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        })();
    }

    // -------------------------
    // Navbar & Modal logic (local fallback auth)
    // -------------------------
    // DOM refs for register/login flows
    const registerLink = document.getElementById('register-link');
    const loginLink = document.getElementById('login-link');
    const logoutLink = document.getElementById('logout-link');
    const registerModal = document.getElementById('register-modal');
    const loginModal = document.getElementById('login-modal');
    const closeRegister = document.getElementById('close-register');
    const closeLogin = document.getElementById('close-login');
    const registerForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');
    const registerMessage = document.getElementById('register-message');
    const loginMessage = document.getElementById('login-message');

    // Utility modal show/hide (reused)
    function showModal(modal) {
        modal.style.display = 'block';
    }
    function hideModal(modal) {
        modal.style.display = 'none';
    }

    // Open/close modal links
    registerLink.addEventListener('click', (e) => {
        e.preventDefault();
        showModal(registerModal);
    });
    loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        showModal(loginModal);
    });
    closeRegister.addEventListener('click', () => hideModal(registerModal));
    closeLogin.addEventListener('click', () => hideModal(loginModal));
    window.addEventListener('click', (e) => {
        if (e.target === registerModal) hideModal(registerModal);
        if (e.target === loginModal) hideModal(loginModal);
    });

    // Simple localStorage-based user system (for demo only)
    function getUsers() {
        return JSON.parse(localStorage.getItem('users') || '{}');
    }
    function setUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }
    function setLoggedInUser(username) {
        localStorage.setItem('loggedInUser', username);
    }
    function getLoggedInUser() {
        return localStorage.getItem('loggedInUser');
    }
    function logoutUser() {
        localStorage.removeItem('loggedInUser');
        updateNavbar();
    }

    // Update nav links visibility based on login state
    function updateNavbar() {
        const user = getLoggedInUser();
        if (user) {
            loginLink.style.display = 'none';
            registerLink.style.display = 'none';
            logoutLink.style.display = 'inline';
        } else {
            loginLink.style.display = 'inline';
            registerLink.style.display = 'inline';
            logoutLink.style.display = 'none';
        }
    }

    logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        logoutUser();
    });

    // Registration using localStorage (demo only)
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // use the email input present in index.html
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        if (!email || !password) {
            registerMessage.textContent = 'Please fill in all fields.';
            return;
        }
        let users = getUsers();
        if (users[email]) {
            registerMessage.textContent = 'Email already registered.';
            return;
        }
        users[email] = password;
        setUsers(users);
        registerMessage.textContent = 'Registration successful! You can now login.';
        setTimeout(() => {
            hideModal(registerModal);
            registerMessage.textContent = '';
        }, 1000);
    });

    // Login using localStorage (demo only)
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // use the email input present in index.html
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        let users = getUsers();
        if (users[email] && users[email] === password) {
            setLoggedInUser(email);
            loginMessage.textContent = 'Login successful!';
            updateNavbar();
            setTimeout(() => {
                hideModal(loginModal);
                loginMessage.textContent = '';
            }, 1000);
        } else {
            loginMessage.textContent = 'Invalid email or password.';
        }
    });

    updateNavbar();
});