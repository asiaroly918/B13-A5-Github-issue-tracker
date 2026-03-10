let allIssues = [];

// 1. Authentication
function handleLogin() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('main-section').classList.remove('hidden');
        fetchAllIssues();
    } else {
        alert("Invalid credentials!");
    }
}

// 2. Fetch Data
async function fetchAllIssues() {
    toggleLoader(true);
    try {
        const res = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const data = await res.json();
        allIssues = data.data; // Adjust based on API structure
        renderIssues(allIssues);
    } catch (err) {
        console.error("Error fetching data:", err);
    } finally {
        toggleLoader(false);
    }
}

// 3. Render Cards
function renderIssues(issues) {
    const grid = document.getElementById('issues-grid');
    const count = document.getElementById('issue-count');
    grid.innerHTML = "";
    count.innerText = issues.length;

    issues.forEach(issue => {
        const borderColor = issue.status === 'open' ? 'border-t-green-500' : 'border-t-purple-500';
        
        const card = document.createElement('div');
        card.className = `card bg-base-100 shadow-md border-t-4 ${borderColor} cursor-pointer hover:shadow-lg transition`;
        card.onclick = () => showDetails(issue._id);
        
        card.innerHTML = `
            <div class="card-body p-4">
                <h2 class="card-title text-sm font-bold">${issue.title}</h2>
                <p class="text-xs text-gray-500 line-clamp-2">${issue.description}</p>
                <div class="flex flex-wrap gap-1 mt-2">
                    <span class="badge badge-ghost text-[10px]">${issue.category}</span>
                    <span class="badge badge-outline text-[10px]">${issue.label}</span>
                </div>
                <div class="mt-4 text-[11px]">
                    <p><strong>Author:</strong> ${issue.author}</p>
                    <p><strong>Priority:</strong> ${issue.priority}</p>
                    <p class="text-gray-400 mt-2">${new Date(issue.createdAt).toLocaleDateString()}</p>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 4. Tabs Filtering
function filterData(status, element) {
    // Update active UI
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab-active'));
    element.classList.add('tab-active');

    if (status === 'all') {
        renderIssues(allIssues);
    } else {
        const filtered = allIssues.filter(issue => issue.status === status);
        renderIssues(filtered);
    }
}

// 5. Search Functionality
async function handleSearch() {
    const query = document.getElementById('search-input').value;
    if (!query) return fetchAllIssues();

    toggleLoader(true);
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${query}`);
        const data = await res.json();
        renderIssues(data.data);
    } catch (err) {
        console.error(err);
    } finally {
        toggleLoader(false);
    }
}

// 6. Modal Details
async function showDetails(id) {
    const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
    const data = await res.json();
    const issue = data.data;

    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <h3 class="font-bold text-lg">${issue.title}</h3>
        <p class="py-4 text-gray-600">${issue.description}</p>
        <div class="grid grid-cols-2 gap-4 text-sm">
            <p><strong>Status:</strong> ${issue.status}</p>
            <p><strong>Category:</strong> ${issue.category}</p>
            <p><strong>Priority:</strong> ${issue.priority}</p>
            <p><strong>Label:</strong> ${issue.label}</p>
            <p><strong>Author:</strong> ${issue.author}</p>
            <p><strong>Date:</strong> ${new Date(issue.createdAt).toLocaleString()}</p>
        </div>
        <div class="modal-action">
            <button class="btn" onclick="issue_modal.close()">Close</button>
        </div>
    `;
    document.getElementById('issue_modal').showModal();
}

function toggleLoader(show) {
    document.getElementById('loader').classList.toggle('hidden', !show);
    document.getElementById('issues-grid').classList.toggle('hidden', show);
}