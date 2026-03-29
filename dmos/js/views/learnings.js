/**
 * Learnings View
 */

 window.LearningsView = {
    render() {
        App.setPageTitle('Learnings');
        
        const newLearningBtn = document.createElement('button');
        newLearningBtn.className = 'btn btn-primary';
        newLearningBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Learning
        `;
        newLearningBtn.onclick = () => this.openModal();
        App.setTopbarActions(newLearningBtn);

        const learnings = Store.getFiltered('learnings').sort((a,b) => new Date(b.date) - new Date(a.date));

        let html = `
            <div class="card">
                ${learnings.length > 0 
                    ? learnings.map(l => {
                        const c = Store.getById('campaigns', l.campaignId);
                        return `
                        <div class="list-item" style="flex-direction: column; gap: 8px;">
                            <div style="display: flex; justify-content: space-between; width: 100%;">
                                <div style="font-weight: 600; font-size: 16px; color: var(--accent-blue)">✨ ${Utils.escapeHtml(l.title)}</div>
                                <div style="display: flex; gap: var(--spacing-3); align-items: center;">
                                    ${c ? `<span class="badge badge-neutral" style="font-size:11px">${Utils.escapeHtml(c.name)}</span>` : ''}
                                    <span style="font-size: 13px; color: var(--text-secondary)">${Utils.formatDate(l.date)}</span>
                                </div>
                            </div>
                            <div style="font-size: 14px; margin-top: 4px; padding-left: 16px; border-left: 2px solid var(--accent-blue);">
                                <div style="margin-bottom: 4px"><strong style="color:var(--text-secondary)">Context:</strong> ${Utils.escapeHtml(l.context)}</div>
                                <div style="margin-bottom: 4px"><strong style="color:var(--text-secondary)">Evidence:</strong> ${Utils.escapeHtml(l.evidenceSource)}</div>
                                <div style="margin-top: 8px; font-weight: 500"><strong style="color:var(--text-primary)">Future Implication:</strong> ${Utils.escapeHtml(l.implication)}</div>
                            </div>
                            <div style="display: flex; gap: 8px; justify-content: flex-end; width: 100%; margin-top: 8px;">
                                <button class="btn" style="padding: 2px 8px; font-size: 12px" onclick="window.LearningsView.openModal('${l.id}')">Edit</button>
                                <button class="btn btn-danger" style="padding: 2px 8px; font-size: 12px; border: none; box-shadow:none;" onclick="window.LearningsView.deleteLearning('${l.id}')">Delete</button>
                            </div>
                        </div>
                        `
                    }).join('')
                    : Components.emptyState('No Learnings', 'Document reusable insights as you operate.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>', '<button class="btn btn-primary" onclick="window.LearningsView.openModal()">+ New Learning</button>')
                }
            </div>
        `;

        App.renderView(html);
    },

    openModal(id = null, prefillCampaignId = '', prefillData = {}) {
        let learning = null;
        if (id) {
            learning = Store.getById('learnings', id);
        }

        const title = learning ? 'Edit Learning' : 'New Learning';
        const defaultDate = new Date().toISOString().split('T')[0];
        const initialCampaignId = learning ? learning.campaignId : prefillCampaignId;
        
        const titleVal = learning ? learning.title : (prefillData.title || '');
        const contextVal = learning ? learning.context : (prefillData.context || '');
        const evVal = learning ? learning.evidenceSource : (prefillData.evidenceSource || '');
        const impVal = learning ? learning.implication : (prefillData.implication || '');

        const content = `
            <form id="learnings-form">
                <div class="form-group">
                    <label class="form-label">Linked Campaign</label>
                    <select id="fn-campaign" class="form-select" required ${prefillCampaignId ? 'disabled' : ''}>
                        ${Components.getCampaignOptionsHtml(initialCampaignId)}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Title / Insight</label>
                    <input type="text" id="fn-title" class="form-input" required placeholder="e.g. Weekend traffic needs aggressive bid modifiers" value="${Utils.escapeHtml(titleVal)}">
                </div>
                <div class="form-group">
                    <label class="form-label">Context</label>
                    <textarea id="fn-context" class="form-textarea" placeholder="Under what circumstances did this happen?">${Utils.escapeHtml(contextVal)}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">Evidence Source</label>
                    <input type="text" id="fn-evidence" class="form-input" placeholder="e.g. Test: X, Report: Y" value="${Utils.escapeHtml(evVal)}">
                </div>
                <div class="form-group">
                    <label class="form-label">Future Usefulness / Implication</label>
                    <textarea id="fn-implication" class="form-textarea" placeholder="How should this change future behavior?">${Utils.escapeHtml(impVal)}</textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">Date</label>
                    <input type="date" id="fn-date" class="form-input" required value="${learning ? learning.date.split('T')[0] : defaultDate}">
                </div>
            </form>
        `;

        Components.showModal({
            title: title,
            content: content,
            onSave: (overlay) => {
                const campaignId = document.getElementById('fn-campaign').value;
                const title = document.getElementById('fn-title').value;
                const context = document.getElementById('fn-context').value;
                const evidenceSource = document.getElementById('fn-evidence').value;
                const implication = document.getElementById('fn-implication').value;
                const date = document.getElementById('fn-date').value;

                if (!campaignId || !title) {
                    alert('Please select a campaign and enter a Title.');
                    return false;
                }

                const data = { campaignId, title, context, evidenceSource, implication, date };
                
                if (learning) {
                    Store.update('learnings', id, data);
                    Utils.showNotification('Learning updated');
                } else {
                    Store.create('learnings', data);
                    Utils.showNotification('Learning added to your KB');
                }
                
                // Re-render the current view
                if(window.location.hash.includes('/campaigns/')) {
                    window.CampaignDetailView.render(window.location.hash.split('/').pop());
                } else {
                    this.render();
                }
            }
        });
    },

    deleteLearning(id) {
        if(confirm('Delete learning?')) {
            Store.delete('learnings', id);
            Utils.showNotification('Learning deleted');
            this.render();
        }
    }
};
