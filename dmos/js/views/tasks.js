/**
 * Tasks View
 */

 window.TasksView = {
    render() {
        App.setPageTitle('Tasks');
        
        const newTaskBtn = document.createElement('button');
        newTaskBtn.className = 'btn btn-primary';
        newTaskBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Task
        `;
        newTaskBtn.onclick = () => this.openModal();
        App.setTopbarActions(newTaskBtn);

        const tasks = Store.getFiltered('tasks');
        const pending = tasks.filter(t => t.status !== 'completed');
        const completed = tasks.filter(t => t.status === 'completed');

        const now = new Date();
        now.setHours(0,0,0,0);

        // Sort pending tasks: overdue first, then by priority/due date
        pending.sort((a,b) => {
            const dateA = a.dueDate ? new Date(a.dueDate) : new Date(8640000000000000);
            const dateB = b.dueDate ? new Date(b.dueDate) : new Date(8640000000000000);
            return dateA - dateB;
        });

        let html = `
            <div class="card" style="margin-bottom: var(--spacing-4);">
                <div class="section-title" style="margin-bottom: var(--spacing-3)">Pending Actions</div>
                ${pending.length > 0 
                    ? pending.map(t => this.generateTaskHtml(t, false, now)).join('')
                    : Components.emptyState('No Pending Tasks', 'You are all caught up!', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>', '<button class="btn btn-primary" onclick="window.TasksView.openModal()">+ New Task</button>')
                }
            </div>

            ${completed.length > 0 ? `
                <div class="section-title" style="margin-bottom: var(--spacing-2); color: var(--text-muted)">Completed</div>
                <div class="card" style="opacity: 0.7">
                    ${completed.map(t => this.generateTaskHtml(t, true, now)).join('')}
                </div>
            ` : ''}
        `;

        App.renderView(html);
    },

    generateTaskHtml(t, isCompleted = false, now) {
        const c = Store.getById('campaigns', t.campaignId);
        
        // Calculate overdue status
        let isOverdue = false;
        if (!isCompleted && t.dueDate) {
            const d = new Date(t.dueDate);
            d.setHours(0,0,0,0);
            isOverdue = d < now;
        }

        const dangerStyles = isOverdue ? 'color: var(--status-danger);' : '';
        const overdueBadge = isOverdue ? `<span class="badge badge-danger" style="margin-right: 8px;">OVERDUE</span>` : '';

        return `
            <div class="list-item" style="${isCompleted ? 'text-decoration: line-through;' : ''} ${isOverdue ? 'background: var(--status-danger-bg); border-bottom: 1px solid rgba(255,59,48,0.2)' : ''}">
                <div class="list-item-content">
                    <div class="list-item-title" style="${dangerStyles}">
                        ${overdueBadge}${Utils.escapeHtml(t.title)}
                    </div>
                    <div class="list-item-meta" style="margin-top: 4px;">
                        ${c ? `<span class="badge badge-neutral" style="font-size:10px; cursor: pointer" onclick="Router.navigate('/campaigns/${c.id}')">${Utils.escapeHtml(c.name)}</span>` : '<span class="badge badge-neutral" style="font-size:10px; opacity: 0.8; background: #f0f0f5; color: var(--text-secondary);">General Task</span>'}
                        <span style="color: ${t.priority === 'high' && !isCompleted ? 'var(--status-danger)' : 'inherit'}">Priority: ${t.priority}</span>
                        ${t.dueDate ? `<span style="${dangerStyles}">Due: ${Utils.formatDate(t.dueDate)}</span>` : ''}
                    </div>
                </div>
                <div style="display:flex; gap: 8px;">
                    ${!isCompleted ? `<button class="btn btn-primary" style="padding: 4px 12px; font-size: 13px" onclick="window.DashboardView.completeTask('${t.id}'); setTimeout(()=>window.TasksView.render(), 10)">Complete</button>` : ''}
                    <button class="btn" style="padding: 4px 8px; font-size: 13px; background: white;" onclick="window.TasksView.openModal('${t.id}')">Edit</button>
                    ${isCompleted ? `<button class="btn btn-danger" style="padding: 4px 8px; font-size: 13px; border:none; box-shadow:none;" onclick="window.TasksView.deleteTask('${t.id}')">Delete</button>` : ''}
                </div>
            </div>
        `;
    },

    openModal(id = null, prefillCampaignId = '') {
        let task = null;
        if (id) {
            task = Store.getById('tasks', id);
        }

        const title = task ? 'Edit Task' : 'New Task';
        const initialCampaignId = task ? task.campaignId : prefillCampaignId;
        
        const content = `
            <form id="tasks-form">
                <div class="form-group">
                    <label class="form-label">Linked Campaign (Optional)</label>
                    <select id="fn-campaign" class="form-select" ${prefillCampaignId ? 'disabled' : ''}>
                        ${Components.getCampaignOptionsHtml(initialCampaignId, ['active', 'paused'])}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Title / Action</label>
                    <input type="text" id="fn-title" class="form-input" required placeholder="e.g. Pause Creative #3" value="${task ? Utils.escapeHtml(task.title) : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Reason / Context</label>
                    <textarea id="fn-reason" class="form-textarea" placeholder="Why is this action needed?">${task ? Utils.escapeHtml(task.reason) : ''}</textarea>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Priority</label>
                        <select id="fn-priority" class="form-select">
                            <option value="low" ${task && task.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="medium" ${!task || task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="high" ${task && task.priority === 'high' ? 'selected' : ''}>High</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Due Date (Optional)</label>
                        <input type="date" id="fn-dueDate" class="form-input" value="${task && task.dueDate ? task.dueDate.split('T')[0] : ''}">
                    </div>
                </div>
                <button type="submit" style="display:none"></button>
            </form>
        `;

        Components.showModal({
            title: title,
            content: content,
            onSave: (overlay) => {
                const campaignId = document.getElementById('fn-campaign').value;
                const title = document.getElementById('fn-title').value;
                const reason = document.getElementById('fn-reason').value;
                const priority = document.getElementById('fn-priority').value;
                const dueDate = document.getElementById('fn-dueDate').value;

                if (!title) {
                    return false;
                }

                const data = { 
                    campaignId, title, reason, priority, dueDate, 
                    status: task ? task.status : 'pending' 
                };
                
                if (task) {
                    Store.update('tasks', id, data);
                    Utils.showNotification('Task updated');
                } else {
                    Store.create('tasks', data);
                    Utils.showNotification('Task created');
                }
                
                // Re-render based on current context
                if(window.location.hash.includes('/campaigns/')) {
                    window.CampaignDetailView.render(window.location.hash.split('/').pop());
                } else if (window.location.hash === '#/' || window.location.hash === '') {
                    window.DashboardView.render();
                } else {
                    this.render();
                }
            }
        });
    },

    deleteTask(id) {
        if(confirm('Delete task?')) {
            Store.delete('tasks', id);
            Utils.showNotification('Task deleted');
            this.render();
        }
    }
};
