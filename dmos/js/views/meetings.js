/**
 * Meeting Notes View
 */

 window.MeetingsView = {
    render() {
        App.setPageTitle('Meeting Notes');
        
        const newMeetingBtn = document.createElement('button');
        newMeetingBtn.className = 'btn btn-primary';
        newMeetingBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Meeting
        `;
        newMeetingBtn.onclick = () => this.openModal();
        App.setTopbarActions(newMeetingBtn);

        const meetings = Store.getFiltered('meetings').sort((a,b) => new Date(b.date) - new Date(a.date));

        let html = `
            <div class="card" style="padding: 0; overflow: hidden; background: transparent; border: none; box-shadow: none;">
                ${meetings.length > 0 ? meetings.map(m => this.generateMeetingHtml(m)).join('') : 
                    `<div class="card">${Components.emptyState('No Meeting Notes', 'Document structured conversations and action points here.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>', '<button class="btn btn-primary" onclick="window.MeetingsView.openModal()">+ New Meeting</button>')}</div>`
                }
            </div>
        `;

        App.renderView(html);
    },

    generateMeetingHtml(m) {
        const c = m.campaignId ? Store.getById('campaigns', m.campaignId) : null;
        
        return `
            <div class="card" style="margin-bottom: var(--spacing-4); border-left: 4px solid var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
                    <div>
                        <div style="font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">${Utils.escapeHtml(m.title)}</div>
                        <div style="color: var(--text-secondary); font-size: 13px; font-weight: 500; display:flex; gap: 8px; align-items: center;">
                            <span style="color: var(--text-primary); font-weight: 600;">${Utils.escapeHtml(m.brand)}</span>
                            <span>•</span>
                            <span>${Utils.formatDate(m.date)}</span>
                            ${c ? `<span class="badge badge-neutral" style="font-size:10px; margin-left:8px;">${Utils.escapeHtml(c.name)}</span>` : ''}
                        </div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn" style="padding: 4px 12px; font-size: 12px;" onclick="window.MeetingsView.openModal('${m.id}')">Edit...</button>
                        <button class="btn btn-danger" style="padding: 4px 8px; font-size: 12px; border:none; box-shadow:none;" onclick="window.MeetingsView.deleteMeeting('${m.id}')">Delete</button>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: var(--spacing-4);">
                    <div>
                        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); margin-bottom: 8px; border-bottom: 1px solid var(--border-light); padding-bottom: 4px;">Discussion Notes</div>
                        <div style="font-size: 14px; line-height: 1.6; color: var(--text-primary); white-space: pre-wrap;">${Utils.escapeHtml(m.discussion)}</div>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                        <div style="background: var(--bg-app); border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 12px;">
                            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--status-healthy); margin-bottom: 8px;">Action Points</div>
                            <div style="font-size: 13px; line-height: 1.5; color: var(--text-primary); white-space: pre-wrap;">${Utils.escapeHtml(m.actionPoints || 'None specific')}</div>
                        </div>
                        <div style="background: var(--bg-app); border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 12px;">
                            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--accent-blue); margin-bottom: 8px;">Next Steps</div>
                            <div style="font-size: 13px; line-height: 1.5; color: var(--text-primary); white-space: pre-wrap;">${Utils.escapeHtml(m.nextSteps || 'None outlined')}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    openModal(id = null) {
        let m = null;
        if (id) m = Store.getById('meetings', id);

        const title = m ? 'Edit Meeting Note' : 'New Meeting Note';
        
        const content = `
            <form id="meetings-form">
                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: var(--spacing-3);">
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Meeting Title</label>
                        <input type="text" id="fn-title" class="form-input" required placeholder="e.g. Q3 Strategic Planning Sync" value="${m ? Utils.escapeHtml(m.title) : ''}">
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Date</label>
                        <input type="date" id="fn-date" class="form-input" required value="${m ? m.date.split('T')[0] : new Date().toISOString().split('T')[0]}">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: var(--spacing-3);">
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Company / Brand</label>
                        <input type="text" id="fn-brand" class="form-input" required placeholder="Who was this for?" value="${m ? Utils.escapeHtml(m.brand) : ''}">
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label class="form-label">Linked Campaign (Optional)</label>
                        <select id="fn-campaign" class="form-select">
                            <option value="">-- No Direct Campaign --</option>
                            ${Store.getAll('campaigns').map(c => `<option value="${c.id}" ${m && m.campaignId === c.id ? 'selected' : ''}>${Utils.escapeHtml(c.name)}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">Discussion Notes</label>
                    <textarea id="fn-discussion" class="form-textarea" required style="min-height: 150px" placeholder="General flow, observations, unblocking context...">${m ? Utils.escapeHtml(m.discussion) : ''}</textarea>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Action Points (Takeaways)</label>
                        <textarea id="fn-action" class="form-textarea" placeholder="- We must increase ROAS&#10;- Creative fatigue on broad targeting">${m ? Utils.escapeHtml(m.actionPoints) : ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Next Steps (Execution)</label>
                        <textarea id="fn-next" class="form-textarea" placeholder="- Launch new creative test by Friday&#10;- Review attribution model">${m ? Utils.escapeHtml(m.nextSteps) : ''}</textarea>
                    </div>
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
                const brand = document.getElementById('fn-brand').value;
                const campaignId = document.getElementById('fn-campaign').value;
                const discussion = document.getElementById('fn-discussion').value;
                const actionPoints = document.getElementById('fn-action').value;
                const nextSteps = document.getElementById('fn-next').value;

                if (!title || !date || !brand || !discussion) return false;

                const data = { title, date, brand, campaignId, discussion, actionPoints, nextSteps };

                if (m) {
                    Store.update('meetings', id, data);
                    Utils.showNotification('Meeting updated');
                } else {
                    Store.create('meetings', data);
                    Utils.showNotification('Meeting logged');
                }

                this.render();
            }
        });
    },

    deleteMeeting(id) {
        if(confirm('Delete meeting note?')) {
            Store.delete('meetings', id);
            Utils.showNotification('Meeting deleted');
            this.render();
        }
    }
};
