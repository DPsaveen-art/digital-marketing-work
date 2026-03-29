/**
 * Logs View
 */

 window.LogsView = {
    render() {
        App.setPageTitle('Logs');
        
        const newLogBtn = document.createElement('button');
        newLogBtn.className = 'btn btn-primary';
        newLogBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Log
        `;
        newLogBtn.onclick = () => this.openModal();
        App.setTopbarActions(newLogBtn);

        const logs = Store.getFiltered('logs').sort((a,b) => new Date(b.date) - new Date(a.date));

        let html = `
            <div class="card">
                ${logs.length > 0 
                    ? logs.map(log => {
                        const c = Store.getById('campaigns', log.campaignId);
                        return `
                        <div class="list-item" style="flex-direction: column; gap: 8px;">
                            <div style="display: flex; justify-content: space-between; width: 100%;">
                                <div style="font-weight: 600; font-size: 16px;">${Utils.escapeHtml(log.happened)}</div>
                                <div style="display: flex; gap: var(--spacing-3); align-items: center;">
                                    ${c ? `<span class="badge badge-neutral" style="font-size:11px; cursor: pointer" onclick="Router.navigate('/campaigns/${c.id}')">${Utils.escapeHtml(c.name)}</span>` : ''}
                                    <span style="font-size: 13px; color: var(--text-secondary)">${Utils.formatDate(log.date)}</span>
                                </div>
                            </div>
                            <div style="font-size: 14px; margin-top: 4px; padding-left: 12px; border-left: 2px solid var(--border-color);">
                                <div><strong style="color:var(--text-secondary)">Means:</strong> ${Utils.escapeHtml(log.means)}</div>
                                <div><strong style="color:var(--text-secondary)">Cause:</strong> ${Utils.escapeHtml(log.cause)}</div>
                            </div>
                            <div style="display: flex; gap: 8px; justify-content: flex-end; width: 100%; margin-top: 4px;">
                                <button class="btn" style="padding: 2px 8px; font-size: 12px" onclick="window.LogsView.openModal('${log.id}')">Edit</button>
                                <button class="btn btn-danger" style="padding: 2px 8px; font-size: 12px; border: none; box-shadow:none;" onclick="window.LogsView.deleteLog('${log.id}')">Delete</button>
                            </div>
                        </div>
                        `
                    }).join('')
                    : Components.emptyState('No Logs Found', 'Start tracking your observations to build your knowledge base.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>', '<button class="btn btn-primary" onclick="window.LogsView.openModal()">+ New Log</button>')
                }
            </div>
        `;

        App.renderView(html);
    },

    openModal(id = null, prefillCampaignId = '') {
        let log = null;
        if (id) {
            log = Store.getById('logs', id);
        }

        const title = log ? 'Edit Log' : 'New Log';
        const defaultDate = new Date().toISOString().split('T')[0];
        const initialCampaignId = log ? log.campaignId : prefillCampaignId;
        
        const content = `
            <form id="logs-form">
                <div class="form-group">
                    <label class="form-label">Linked Campaign</label>
                    <select id="fn-campaign" class="form-select" required ${prefillCampaignId ? 'disabled' : ''}>
                        ${Components.getCampaignOptionsHtml(initialCampaignId)}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">What Happened?</label>
                    <input type="text" id="fn-happened" class="form-input" required placeholder="e.g. CPA spiked by 45% over the weekend" value="${log ? Utils.escapeHtml(log.happened) : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">What It Means</label>
                    <textarea id="fn-means" class="form-textarea" required placeholder="Your diagnosis...">${log ? Utils.escapeHtml(log.means) : ''}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">Possible Cause</label>
                    <textarea id="fn-cause" class="form-textarea" required placeholder="What triggered this?">${log ? Utils.escapeHtml(log.cause) : ''}</textarea>
                </div>
                <!-- Optional Decision -->
                <div class="form-group" style="padding: 12px; background: #f8f8fb; border-radius: 8px; border: 1px solid var(--border-color);">
                    <label class="form-label" style="color: var(--text-primary); font-weight: 600;">Decision Made (Optional)</label>
                    <textarea id="fn-decision" class="form-textarea" placeholder="What was decided and why?">${log && log.decision ? Utils.escapeHtml(log.decision) : ''}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">Date</label>
                    <input type="date" id="fn-date" class="form-input" required value="${log ? log.date.split('T')[0] : defaultDate}">
                </div>
            </form>
        `;

        Components.showModal({
            title: title,
            content: content,
            onSave: (overlay) => {
                const campaignId = document.getElementById('fn-campaign').value;
                const happened = document.getElementById('fn-happened').value;
                const means = document.getElementById('fn-means').value;
                const cause = document.getElementById('fn-cause').value;
                const decision = document.getElementById('fn-decision').value;
                const date = document.getElementById('fn-date').value;

                if (!campaignId || !happened) {
                    alert('Please select a campaign and describe what happened.');
                    return false;
                }

                // Update the campaign to mark that it had a recent update
                Store.update('campaigns', campaignId, { recentUpdate: true });

                const data = { campaignId, happened, means, cause, decision, date };
                
                if (log) {
                    Store.update('logs', id, data);
                    Utils.showNotification('Log updated');
                } else {
                    Store.create('logs', data);
                    Utils.showNotification('Log created');
                }
                
                // Re-render the current view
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

    deleteLog(id) {
        if(confirm('Delete log?')) {
            Store.delete('logs', id);
            Utils.showNotification('Log deleted');
            this.render();
        }
    }
};
