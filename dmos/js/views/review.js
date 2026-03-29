/**
 * Weekly Review / Reflection View
 */

 window.ReviewView = {
    render() {
        App.setPageTitle('Weekly Review');
        App.setTopbarActions('');

        const now = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0,0,0,0);

        const campaigns = Store.getFiltered('campaigns');
        const improving = campaigns.filter(c => c.trend === 'improving');
        const declining = campaigns.filter(c => c.trend === 'declining');
        
        const logs = Store.getFiltered('logs').filter(l => new Date(l.date) >= sevenDaysAgo);
        const decisions = logs.filter(l => l.decision && l.decision.trim() !== '');
        
        const learnings = Store.getFiltered('learnings').filter(l => new Date(l.date) >= sevenDaysAgo);
        
        // Approximations since we didn't track exact completion timestamps for tests/tasks in v1
        const activeTests = Store.getFiltered('tests').filter(t => t.status === 'running');
        const tasksCompleted = Store.getFiltered('tasks').filter(t => t.status === 'completed').length;

        const html = `
            <div class="dashboard-grid">
                
                <!-- Left Column: Performance Direction -->
                <div class="dashboard-section">
                    <div class="section-title" style="border-bottom: 2px solid var(--text-secondary); padding-bottom: 4px; display:inline-block; margin-bottom: var(--spacing-4);">Directional Trends</div>
                    
                    <div class="card" style="padding: var(--spacing-4); margin-bottom: var(--spacing-4); border-color: rgba(52, 199, 89, 0.3); background: #fafffa;">
                        <div style="font-weight: 600; font-size: 16px; color: #248a3d; margin-bottom: 12px; display:flex; align-items:center; gap:8px;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
                            Improving Campaigns (${improving.length})
                        </div>
                        <div style="display:flex; flex-direction:column; gap:8px;">
                            ${improving.length > 0 
                                ? improving.map(c => `<div class="row-clickable" onclick="Router.navigate('/campaigns/${c.id}')" style="font-size:14px; color:var(--text-primary); padding-left:28px;">↗ ${Utils.escapeHtml(c.name)}</div>`).join('')
                                : '<div style="font-size:13px; color:var(--text-secondary); padding-left:28px;">None marked as improving recently.</div>'
                            }
                        </div>
                    </div>

                    <div class="card" style="padding: var(--spacing-4); border-color: rgba(255, 59, 48, 0.3); background: var(--status-danger-bg);">
                        <div style="font-weight: 600; font-size: 16px; color: #b3261e; margin-bottom: 12px; display:flex; align-items:center; gap:8px;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"></polyline><polyline points="16 17 22 17 22 11"></polyline></svg>
                            Declining Campaigns (${declining.length})
                        </div>
                        <div style="display:flex; flex-direction:column; gap:8px;">
                            ${declining.length > 0 
                                ? declining.map(c => `<div class="row-clickable" onclick="Router.navigate('/campaigns/${c.id}')" style="font-size:14px; color:var(--text-primary); padding-left:28px;">↘ ${Utils.escapeHtml(c.name)}</div>`).join('')
                                : '<div style="font-size:13px; color:var(--text-secondary); padding-left:28px;">None marked as declining.</div>'
                            }
                        </div>
                    </div>
                </div>

                <!-- Right Column: System Output & Decisions -->
                <div class="dashboard-section">
                    <div class="section-title" style="border-bottom: 2px solid var(--accent-blue); padding-bottom: 4px; display:inline-block; margin-bottom: var(--spacing-4);">Execution & Learning (Last 7 Days)</div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-4); margin-bottom: var(--spacing-4);">
                        <div class="card" style="padding: var(--spacing-4); text-align:center;">
                            <div style="font-size: 32px; font-weight: 700; color: var(--text-primary); letter-spacing:-0.03em;">${tasksCompleted}</div>
                            <div style="font-size: 12px; font-weight: 600; text-transform:uppercase; letter-spacing:0.05em; color: var(--text-secondary); margin-top:4px;">Tasks Cleared</div>
                        </div>
                        <div class="card" style="padding: var(--spacing-4); text-align:center;">
                            <div style="font-size: 32px; font-weight: 700; color: var(--text-primary); letter-spacing:-0.03em;">${activeTests.length}</div>
                            <div style="font-size: 12px; font-weight: 600; text-transform:uppercase; letter-spacing:0.05em; color: var(--text-secondary); margin-top:4px;">Tests Running</div>
                        </div>
                        <div class="card" style="padding: var(--spacing-4); text-align:center;">
                            <div style="font-size: 32px; font-weight: 700; color: var(--text-primary); letter-spacing:-0.03em;">${learnings.length}</div>
                            <div style="font-size: 12px; font-weight: 600; text-transform:uppercase; letter-spacing:0.05em; color: var(--text-secondary); margin-top:4px;">Insights Logged</div>
                        </div>
                        <div class="card" style="padding: var(--spacing-4); text-align:center;">
                            <div style="font-size: 32px; font-weight: 700; color: var(--accent-blue); letter-spacing:-0.03em;">${decisions.length}</div>
                            <div style="font-size: 12px; font-weight: 600; text-transform:uppercase; letter-spacing:0.05em; color: var(--text-secondary); margin-top:4px;">Decisions Made</div>
                        </div>
                    </div>

                    ${decisions.length > 0 ? `
                        <div class="section-title" style="margin-bottom: var(--spacing-3);">Recent Core Decisions</div>
                        <div class="card" style="padding: var(--spacing-4);">
                            ${decisions.map(d => {
                                const c = Store.getById('campaigns', d.campaignId);
                                const campName = c ? Utils.escapeHtml(c.name) : 'Unknown';
                                return `
                                    <div style="margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid var(--border-light);">
                                        <div style="font-size: 11px; text-transform:uppercase; letter-spacing:0.05em; color: var(--text-secondary); margin-bottom:4px;">${campName} • ${Utils.formatDate(d.date)}</div>
                                        <div style="font-size: 14px; font-weight: 500; color: var(--text-primary); margin-bottom:4px;">${Utils.escapeHtml(d.decision)}</div>
                                        <div style="font-size: 13px; color: var(--text-secondary);">Context: ${Utils.escapeHtml(d.happened)}</div>
                                    </div>
                                `
                            }).join('')}
                        </div>
                    ` : ''}
                </div>

            </div>
        `;

        App.renderView(html);
    }
};
