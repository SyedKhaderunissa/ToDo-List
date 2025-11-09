(function(){
    // Constants & selectors
    const STORAGE_KEY = 'responsive_todo_v1';
    const tasksNode = document.getElementById('tasks');
    const input = document.getElementById('newTaskInput');
    const addBtn = document.getElementById('addBtn');
    const countNode = document.getElementById('count');
    const filters = document.querySelectorAll('.filter');
    const clearCompleted = document.getElementById('clearCompleted');
    const clearAll = document.getElementById('clearAll');

    let tasks = [];
    let filter = 'all';

    // Utilities
    const uid = ()=>Date.now().toString(36) + Math.random().toString(36).slice(2,6);
    function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
    function load(){ try{ const s = localStorage.getItem(STORAGE_KEY); tasks = s? JSON.parse(s): []; }catch(e){ tasks=[]; }}

    function render(){
    tasksNode.innerHTML = '';
    const visible = tasks.filter(t=> filter === 'all' || (filter==='active' && !t.done) || (filter==='completed' && t.done));
    if(visible.length === 0){
        tasksNode.innerHTML = '<li class="empty">No tasks — add your first task above.</li>';
    } else {
        visible.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task' + (task.done? ' done':'');
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="left">
            <label>
                <input type="checkbox" ${task.done? 'checked':''} aria-label="Mark task completed" />
            </label>
            <div class="textWrap">
                <div class="text" data-text>${escapeHtml(task.text)}</div>
                <div class="small">${new Date(task.createdAt).toLocaleString()}</div>
            </div>
            </div>
            <div class="actions">
            <button class="btn edit" title="Edit task">✏️</button>
            <button class="btn delete" title="Delete task">🗑️</button>
            </div>
        `;

        tasksNode.appendChild(li);
        });
    }
    countNode.textContent = `${tasks.length} task${tasks.length!==1? 's':''}`;
    // update active filter UI
    filters.forEach(f=> f.classList.toggle('active', f.dataset.filter === filter));
    }

    // Simple escaping to avoid potential HTML injection
    function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

    // Core actions
    function addTask(text){ text = text.trim(); if(!text) return showTempMessage('Please enter a task.');
    const t = {id:uid(), text, done:false, createdAt: Date.now()};
    tasks.unshift(t); save(); render(); input.value=''; input.focus(); }

    function toggleTask(id){ const t = tasks.find(x=>x.id===id); if(!t) return; t.done=!t.done; save(); render(); }
    function removeTask(id){ tasks = tasks.filter(x=>x.id!==id); save(); render(); }
    function clearCompletedTasks(){ tasks = tasks.filter(x=>!x.done); save(); render(); }
    function clearAllTasks(){ if(!confirm('Clear all tasks?')) return; tasks=[]; save(); render(); }

    function editTaskInline(li){ const id = li.dataset.id; const t = tasks.find(x=>x.id===id); if(!t) return;
    const textDiv = li.querySelector('[data-text]');
    const inputEl = document.createElement('input');
    inputEl.type = 'text'; inputEl.value = t.text; inputEl.className = 'newtask';
    textDiv.replaceWith(inputEl);
    inputEl.focus();
    // save on blur or enter
    function saveEdit(){ const v = inputEl.value.trim(); if(!v){ alert('Task cannot be empty'); inputEl.focus(); return; } t.text = v; save(); render(); }
    inputEl.addEventListener('blur', saveEdit, {once:true});
    inputEl.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ inputEl.blur(); } if(e.key==='Escape'){ render(); } });
    }

    // Temporary lightweight message (uses browser alert replacement feel)
    function showTempMessage(msg){ const prev = document.querySelector('.tempmsg'); if(prev) prev.remove(); const node = document.createElement('div'); node.className='tempmsg'; node.textContent = msg; node.style.position='fixed'; node.style.left='50%'; node.style.transform='translateX(-50%)'; node.style.bottom='24px'; node.style.background='rgba(0,0,0,0.6)'; node.style.padding='0.6rem 0.9rem'; node.style.borderRadius='8px'; node.style.color='white'; document.body.appendChild(node); setTimeout(()=>node.remove(),1600); }

    // Event bindings
    addBtn.addEventListener('click', ()=> addTask(input.value));
    input.addEventListener('keydown', (e)=>{ if(e.key==='Enter') addTask(input.value); });

    tasksNode.addEventListener('click', (e)=>{
    const li = e.target.closest('.task');
    if(!li) return;
    const id = li.dataset.id;
    if(e.target.matches('input[type="checkbox"]')){ toggleTask(id); return; }
    if(e.target.closest('.edit')){ editTaskInline(li); return; }
    if(e.target.closest('.delete')){ if(confirm('Delete this task?')) removeTask(id); return; }
    });

    filters.forEach(btn=> btn.addEventListener('click', ()=>{ filter = btn.dataset.filter; render(); }));
    clearCompleted.addEventListener('click', clearCompletedTasks);
    clearAll.addEventListener('click', clearAllTasks);

    // init
    load(); render();

    // expose to window for quick debugging (optional)
    window.__todo = {get: ()=>tasks, save, render};
})();