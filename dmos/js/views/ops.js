/**
 * Ops Notes View (Process Knowledge)
 */

 window.OpsView = {
    render() {
        App.setPageTitle('Operations & Process');
        
        const newOpsBtn = document.createElement('button');
        newOpsBtn.className = 'btn btn-primary';
        newOpsBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Ops Note
        `;
        newOpsBtn.onclick = () => this.openModal();
        App.setTopbarActions(newOpsBtn);

        const ops = Store.getFiltered('ops').sort((a,b) => new Date(b.date) - new Date(a.date));
        
        // Quick Navigation Index logic
        let quickNavHtml = '';
        if (ops.length > 0) {
            quickNavHtml = `
                <div style="margin-bottom: var(--spacing-6);">
                    <div style="font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: var(--spacing-3); display: flex; align-items: center; gap: 8px;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                        Quick Navigation
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px;">
                        ${ops.map(o => `
                            <div class="card row-clickable" style="padding: 12px; border: 1px solid var(--border-light); background: var(--bg-surface); transition: all 0.2s ease;" onclick="document.getElementById('ops-note-${o.id}').scrollIntoView({behavior: 'smooth', block: 'center'});">
                                <div style="font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${Utils.escapeHtml(o.title)}</div>
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <div style="transform: scale(0.85); transform-origin: left center;">${this.getCategoryBadge(o.category)}</div>
                                    <div style="font-size: 10px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">P${o.priority.substring(0,1)}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        let html = `
            ${quickNavHtml}
            <div class="card" style="padding: 0; overflow: hidden; background: transparent; border: none; box-shadow: none;">
                ${ops.length > 0 ? ops.map(o => this.generateOpsHtml(o)).join('') : 
                    `<div class="card">${Components.emptyState('System Smooth', 'No operational bottlenecks or workflow notes logged.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>', '<button class="btn btn-primary" onclick="window.OpsView.openModal()">+ Add Ops Note</button>')}</div>`
                }
            </div>
        `;

        App.renderView(html);
    },

    getCategoryBadge(cat) {
        switch(cat) {
            case 'bottleneck': return '<span class="badge badge-danger">Bottleneck</span>';
            case 'workflow': return '<span class="badge badge-warning">Workflow</span>';
            case 'improvement': return '<span class="badge badge-healthy">Improvement</span>';
            case 'observation': return '<span class="badge badge-neutral">Platform Observation</span>';
            default: return `<span class="badge badge-neutral">${cat}</span>`;
        }
    },

    generateOpsHtml(o) {
        
        return `
            <div class="card" id="ops-note-${o.id}" style="margin-bottom: var(--spacing-4);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; border-bottom: 1px solid var(--border-light); padding-bottom: 12px;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
                            ${this.getCategoryBadge(o.category)}
                            <span style="font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform:uppercase; letter-spacing:0.05em;">Priority: ${o.priority}</span>
                            ${o.status === 'resolved' ? '<span style="color:var(--status-healthy); font-weight:bold; font-size: 12px;">✓ Resolved</span>' : ''}
                        </div>
                        <div style="font-size: 18px; font-weight: 700; color: var(--text-primary);">${Utils.escapeHtml(o.title)}</div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <div style="color: var(--text-secondary); font-size: 12px; font-weight: 500; margin-right: 12px; align-self: center;">${Utils.formatDate(o.date)}</div>
                        <button class="btn" style="padding: 4px 12px; font-size: 12px;" onclick="window.OpsView.openModal('${o.id}')">Edit...</button>
                        <button class="btn btn-danger" style="padding: 4px 8px; font-size: 12px; border:none; box-shadow:none;" onclick="window.OpsView.deleteOps('${o.id}')">Delete</button>
                    </div>
                </div>

                <div style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="font-size: 14px; line-height: 1.5; color: var(--text-primary);">
                        <span style="font-weight: 700;">Context:</span> ${Utils.escapeHtml(o.context)}
                    </div>
                    <div style="font-size: 14px; line-height: 1.5; color: var(--text-primary); padding-left: 12px; border-left: 2px solid var(--status-warning);">
                        <span style="font-weight: 700;">Issue / Idea:</span> ${Utils.escapeHtml(o.issue)}
                    </div>
                    <div style="font-size: 14px; line-height: 1.5; color: var(--text-primary); padding-left: 12px; border-left: 2px solid var(--status-healthy); background: #fbfbfd; padding-top:4px; padding-bottom:4px; border-radius: 0 var(--radius-sm) var(--radius-sm) 0;">
                        <span style="font-weight: 700;">Suggested Solution:</span> ${Utils.escapeHtml(o.solution)}
                    </div>
                </div>
            </div>
        `;
    },

    openModal(id = null) {
        let o = null;
        if (id) o = Store.getById('ops', id);

        const title = o ? 'Edit Ops Note' : 'New Ops Note';
        
        const content = `
            <form id="ops-form">
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: var(--spacing-3);">
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Note Title</label>
                        <input type="text" id="fn-title" class="form-input" required placeholder="e.g. Standardizing Creative Naming" value="${o ? Utils.escapeHtml(o.title) : ''}">
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Date</label>
                        <input type="date" id="fn-date" class="form-input" required value="${o ? o.date.split('T')[0] : new Date().toISOString().split('T')[0]}">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: var(--spacing-3);">
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Category</label>
                        <select id="fn-category" class="form-select">
                            <option value="improvement" ${o && o.category === 'improvement' ? 'selected' : ''}>Improvement</option>
                            <option value="bottleneck" ${o && o.category === 'bottleneck' ? 'selected' : ''}>Bottleneck</option>
                            <option value="workflow" ${o && o.category === 'workflow' ? 'selected' : ''}>Workflow Process</option>
                            <option value="observation" ${o && o.category === 'observation' ? 'selected' : ''}>Platform Observation</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Priority</label>
                        <select id="fn-priority" class="form-select">
                            <option value="low" ${o && o.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="medium" ${!o || o.priority === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="high" ${o && o.priority === 'high' ? 'selected' : ''}>High</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Status</label>
                        <select id="fn-status" class="form-select">
                            <option value="open" ${!o || o.status === 'open' ? 'selected' : ''}>Open</option>
                            <option value="resolved" ${o && o.status === 'resolved' ? 'selected' : ''}>Resolved / Implemented</option>
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">Context</label>
                    <textarea id="fn-context" class="form-textarea" required style="min-height: 60px" placeholder="What is the current situation?">${o ? Utils.escapeHtml(o.context) : ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Issue or Idea</label>
                    <textarea id="fn-issue" class="form-textarea" required style="min-height: 60px" placeholder="What is breaking or what can be built to improve this?">${o ? Utils.escapeHtml(o.issue) : ''}</textarea>
                </div>

                <div class="form-group" style="margin-bottom:0;">
                    <label class="form-label">Suggested Solution / System Change</label>
                    <textarea id="fn-solution" class="form-textarea" required style="min-height: 60px" placeholder="Describe the explicit fix or standard operating procedure change...">${o ? Utils.escapeHtml(o.solution) : ''}</textarea>
                </div>

                <button type="submit" style="display:none"></button>
            </form>
        `;

        Components.showModal({
            title: title,
            content: content,
            onSave: () => {
                const title = document.getElementById('fn-title').value;
                const date = document.getElementById('fn-date').value;
                const category = document.getElementById('fn-category').value;
                const priority = document.getElementById('fn-priority').value;
                const status = document.getElementById('fn-status').value;
                const context = document.getElementById('fn-context').value;
                const issue = document.getElementById('fn-issue').value;
                const solution = document.getElementById('fn-solution').value;

                if (!title || !date || !context || !issue || !solution) return false;

                const data = { title, date, category, priority, status, context, issue, solution };

                if (o) {
                    Store.update('ops', id, data);
                    Utils.showNotification('Ops Note updated');
                } else {
                    Store.create('ops', data);
                    Utils.showNotification('Ops Note logged');
                }

                this.render();
            }
        });
    },

    deleteOps(id) {
        if(confirm('Delete operational note?')) {
            Store.delete('ops', id);
            Utils.showNotification('Ops Note deleted');
            this.render();
        }
    }
};
