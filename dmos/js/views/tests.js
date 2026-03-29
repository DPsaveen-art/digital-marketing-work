/**
 * Tests View
 */

 window.TestsView = {
    render() {
        App.setPageTitle('Tests');
        
        const newTestBtn = document.createElement('button');
        newTestBtn.className = 'btn btn-primary';
        newTestBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Test
        `;
        newTestBtn.onclick = () => this.openModal();
        App.setTopbarActions(newTestBtn);

        const tests = Store.getFiltered('tests');
        const running = tests.filter(t => t.status === 'running');
        const completed = tests.filter(t => t.status === 'completed');

        let html = `
            <div class="card" style="margin-bottom: var(--spacing-4);">
                <div class="section-title" style="margin-bottom: var(--spacing-3)">Active Experiments</div>
                ${running.length > 0 
                    ? running.map(t => this.generateTestHtml(t)).join('')
                    : Components.emptyState('No Active Tests', 'Start an experiment to optimize your campaigns.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="22" y1="12" x2="9" y2="12"></line></svg>', '<button class="btn btn-primary" onclick="window.TestsView.openModal()">+ New Test</button>')
                }
            </div>

            ${completed.length > 0 ? `
                <div class="section-title" style="margin-bottom: var(--spacing-2); color: var(--text-muted)">Completed / Concluded</div>
                <div class="card" style="opacity: 0.8">
                    ${completed.map(t => this.generateTestHtml(t, true)).join('')}
                </div>
            ` : ''}
        `;

        App.renderView(html);
    },

    generateTestHtml(t, isCompleted = false) {
        const c = Store.getById('campaigns', t.campaignId);
        return `
            <div class="list-item" style="flex-direction: column; gap: 8px;">
                <div style="display: flex; justify-content: space-between; width: 100%;">
                    <div>
                        <div style="font-weight: 600; font-size: 16px;">${Utils.escapeHtml(t.name)}</div>
                        <div style="margin-top: 4px;">
                            ${c ? `<span class="badge badge-neutral" style="font-size:11px">${Utils.escapeHtml(c.name)}</span>` : ''}
                            <span style="font-size: 12px; margin-left: 8px; color: var(--text-secondary)">Variable: ${Utils.escapeHtml(t.variableTested)}</span>
                        </div>
                    </div>
                    <div style="display:flex; gap: 8px; align-items: flex-start">
                        <button class="btn" style="padding: 4px 12px; font-size: 13px" onclick="window.TestsView.openModal('${t.id}')">Edit / Conclude</button>
                    </div>
                </div>
                
                <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
                    <strong>Hypothesis:</strong> ${Utils.escapeHtml(t.hypothesis)}<br>
                    <strong>Expected:</strong> ${Utils.escapeHtml(t.expectedOutcome)}
                </div>

                ${isCompleted ? `
                    <div style="margin-top: 8px; padding: 8px 12px; background: var(--bg-surface-hover); border-radius: var(--radius-sm); font-size: 13px;">
                        <span style="color:var(--text-primary); font-weight:500;">Result:</span> ${Utils.escapeHtml(t.result)}<br>
                        <span style="color:var(--text-primary); font-weight:500;">Conclusion:</span> ${Utils.escapeHtml(t.conclusion)}
                    </div>
                ` : ''}
            </div>
        `;
    },

    openModal(id = null, prefillCampaignId = '') {
        let test = null;
        if (id) {
            test = Store.getById('tests', id);
        }

        const title = test ? 'Edit Test' : 'New Test';
        const initialCampaignId = test ? test.campaignId : prefillCampaignId;
        
        const content = `
            <form id="tests-form">
                <div class="form-group">
                    <label class="form-label">Linked Campaign</label>
                    <select id="fn-campaign" class="form-select" required ${prefillCampaignId ? 'disabled' : ''}>
                        ${Components.getCampaignOptionsHtml(initialCampaignId)}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Test Name</label>
                    <input type="text" id="fn-name" class="form-input" required placeholder="e.g. Carousel vs Single Image" value="${test ? Utils.escapeHtml(test.name) : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Hypothesis</label>
                    <textarea id="fn-hypothesis" class="form-textarea" placeholder="If we do X, then Y will happen because...">${test ? Utils.escapeHtml(test.hypothesis) : ''}</textarea>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Variable Tested</label>
                        <input type="text" id="fn-variable" class="form-input" placeholder="e.g. Ad Format" value="${test ? Utils.escapeHtml(test.variableTested) : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Expected Outcome</label>
                        <input type="text" id="fn-expected" class="form-input" placeholder="e.g. 20% lower CPA" value="${test ? Utils.escapeHtml(test.expectedOutcome) : ''}">
                    </div>
                </div>

                <div class="form-group" style="padding-top: var(--spacing-3); border-top: 1px solid var(--border-light); margin-top: var(--spacing-3);">
                    <label class="form-label">Status</label>
                    <select id="fn-status" class="form-select" onchange="document.getElementById('result-fields').style.display = this.value === 'completed' ? 'block' : 'none'">
                        <option value="running" ${test && test.status === 'running' ? 'selected' : ''}>Running</option>
                        <option value="completed" ${test && test.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>

                <div id="result-fields" style="display: ${test && test.status === 'completed' ? 'block' : 'none'};">
                    <div class="form-group">
                        <label class="form-label">Result (Data)</label>
                        <textarea id="fn-result" class="form-textarea" placeholder="Actual numbers/data observed...">${test ? Utils.escapeHtml(test.result) : ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Conclusion (Meaning)</label>
                        <textarea id="fn-conclusion" class="form-textarea" placeholder="Was the hypothesis proven or disproven?">${test ? Utils.escapeHtml(test.conclusion) : ''}</textarea>
                    </div>
                </div>
            </form>
        `;

        Components.showModal({
            title: title,
            content: content,
            onSave: (overlay) => {
                const campaignId = document.getElementById('fn-campaign').value;
                const name = document.getElementById('fn-name').value;
                const hypothesis = document.getElementById('fn-hypothesis').value;
                const variableTested = document.getElementById('fn-variable').value;
                const expectedOutcome = document.getElementById('fn-expected').value;
                const status = document.getElementById('fn-status').value;
                const result = document.getElementById('fn-result').value;
                const conclusion = document.getElementById('fn-conclusion').value;

                if (!campaignId || !name) {
                    alert('Please select a campaign and enter a Test name.');
                    return false;
                }

                const data = { campaignId, name, hypothesis, variableTested, expectedOutcome, status, result, conclusion };
                
                if (test) {
                    Store.update('tests', id, data);
                    Utils.showNotification('Test updated');
                } else {
                    Store.create('tests', data);
                    Utils.showNotification('Test created');
                }

                // If test is completed, prompt if they want to create a learning
                if (status === 'completed' && conclusion && (!test || test.status !== 'completed')) {
                    setTimeout(() => {
                        if(confirm('Test completed. Would you like to save this conclusion as a reusable Learning?')) {
                            window.LearningsView.openModal(null, campaignId, { 
                                title: conclusion,
                                context: hypothesis,
                                evidenceSource: `Test: ${name}`
                            });
                        }
                    }, 400);
                }
                
                // Re-render
                if(window.location.hash.includes('/campaigns/')) {
                    window.CampaignDetailView.render(window.location.hash.split('/').pop());
                } else {
                    this.render();
                }
            }
        });
    }
};
