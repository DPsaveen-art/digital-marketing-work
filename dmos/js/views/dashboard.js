/**
 * Dashboard / Command Center View - Operational Intelligence
 */

 window.DashboardView = {
    render() {
        App.setPageTitle('Command Center');
        
        const newLogBtn = document.createElement('button');
        newLogBtn.className = 'btn btn-primary';
        newLogBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Quick Log
        `;
        newLogBtn.onclick = () => window.LogsView.openModal();
        App.setTopbarActions(newLogBtn);

        const campaigns = Store.getAll('campaigns');
        
        // --- RIGHT COLUMN: UNIFIED RECENT ACTIVITY ---
        // Merge logs, completed tasks, completed/running tests, learnings
        let activityStream = [];
        
        Store.getAll('logs').forEach(l => {
            activityStream.push({ type: 'log', date: l.date, data: l });
        });
        Store.getAll('tasks').filter(t => t.status === 'completed').forEach(t => {
            // Deduce completion date as today for simulation, or use dueDate if past. Ideally we'd store completionDate.
            activityStream.push({ type: 'task_completed', date: new Date().toISOString(), data: t }); 
        });
        Store.getAll('tests').forEach(t => {
            // Use creation date or conclusion date if completed
            activityStream.push({ type: t.status === 'completed' ? 'test_completed' : 'test_started', date: new Date().toISOString(), data: t });
        });
        Store.getAll('learnings').forEach(l => {
            activityStream.push({ type: 'learning', date: l.date, data: l });
        });

        activityStream.sort((a,b) => new Date(b.date) - new Date(a.date));
        activityStream = activityStream.slice(0, 15); // Top 15 recent events


        // --- LEFT COLUMN: TODAY'S FOCUS ---
        const activeCampaigns = campaigns.filter(c => c.status === 'active');
        let actionableCampaigns = [];
        
        activeCampaigns.forEach(c => {
            const signals = Utils.getCampaignDiagnostics(c.id);
            // Consider actionable if there is any 'danger' or 'warning'
            const risks = signals.filter(s => s.type === 'danger' || s.type === 'warning');
            if (risks.length > 0) {
                actionableCampaigns.push({ campaign: c, risks: risks, allSignals: signals });
            }
        });

        // Priority sort: those with danger come first
        actionableCampaigns.sort((a, b) => {
            const aDanger = a.risks.some(r => r.type === 'danger') ? 1 : 0;
            const bDanger = b.risks.some(r => r.type === 'danger') ? 1 : 0;
            return bDanger - aDanger;
        });

        // Naked Overdue Tasks globally (Filtered)
        const allSystemTasks = Store.getAll('tasks');
        const now = new Date();
        now.setHours(0,0,0,0);
        const globalOverdue = allSystemTasks.filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < now).slice(0, 3); // Top 3

        // Restrict actionable campaigns to top 3
        const focusCampaigns = actionableCampaigns.slice(0, 3);

        // Calculate spend distribution by Campaign Goal
        const goalSpendMap = {};
        let totalSpendAll = 0;
        
        campaigns.forEach(c => {
            const goal = c.campaignGoal || 'Other';
            const spend = parseFloat(c.spend) || 0;
            if (!goalSpendMap[goal]) goalSpendMap[goal] = 0;
            goalSpendMap[goal] += spend;
            totalSpendAll += spend;
        });

        const spendDistributionData = Object.keys(goalSpendMap).map(goal => {
            const spend = goalSpendMap[goal];
            const percentage = totalSpendAll > 0 ? ((spend / totalSpendAll) * 100).toFixed(1) : 0;
            return { goal, spend, percentage };
        }).sort((a, b) => b.spend - a.spend); // sort descending by spend

        let html = `
            ${spendDistributionData.length > 0 && totalSpendAll > 0 ? `
                <div class="dashboard-section" style="margin-bottom: var(--spacing-6);">
                    <div class="section-title" style="border-bottom: 2px solid var(--text-secondary); padding-bottom: 4px; display:inline-block; margin-bottom: var(--spacing-4);">Spend Distribution by Goal</div>
                    <div class="card" style="padding: var(--spacing-4);">
                        <table class="data-table" style="margin: 0; min-width: 100%;">
                            <thead>
                                <tr>
                                    <th style="padding-top: 0">Campaign Goal</th>
                                    <th style="padding-top: 0">Current Spend</th>
                                    <th style="padding-top: 0">% of Total Spend</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${spendDistributionData.map(item => `
                                    <tr>
                                        <td style="font-weight: 500;">${Utils.escapeHtml(item.goal)}</td>
                                        <td>${Utils.formatCurrency(item.spend)}</td>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: 8px;">
                                                <div style="width: 45px; font-variant-numeric: tabular-nums;">${item.percentage}%</div>
                                                <div style="flex: 1; height: 6px; background: var(--bg-app); border-radius: 3px; overflow: hidden;">
                                                    <div style="height: 100%; width: ${item.percentage}%; background: var(--text-primary);"></div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ''}

            <div class="dashboard-grid">
                
                <div class="dashboard-section">
                    <div class="section-title" style="color: var(--status-danger); border-bottom: 2px solid var(--status-danger); padding-bottom: 4px; display:inline-block; margin-bottom: var(--spacing-4);">Today's Focus</div>
                    
                    ${globalOverdue.length > 0 ? `
                        <div class="card" style="border-color: rgba(255,59,48,0.3); background: var(--status-danger-bg); margin-bottom: var(--spacing-4);">
                            <div style="font-weight: 600; color: var(--status-danger); margin-bottom: 8px;">⚠️ ${globalOverdue.length} Naked Overdue Tasks</div>
                            ${globalOverdue.map(t => {
                                const c = Store.getById('campaigns', t.campaignId);
                                return `
                                <div class="list-item" style="border-color: rgba(255,59,48,0.2) !important;">
                                    <div class="list-item-content">
                                        <div class="list-item-title" style="color: var(--status-danger)">${Utils.escapeHtml(t.title)}</div>
                                        <div class="list-item-meta">${c ? c.name : ''}</div>
                                    </div>
                                    <button class="btn" style="padding: 4px 8px; font-size: 12px; background: white" onclick="window.DashboardView.completeTask('${t.id}')">Complete</button>
                                </div>`
                            }).join('')}
                        </div>
                    ` : ''}

                    <div style="display: flex; flex-direction: column; gap: var(--spacing-4);">
                        ${focusCampaigns.length > 0 
                            ? focusCampaigns.map(ac => `
                                <div class="card row-clickable" style="padding: var(--spacing-4);" onclick="Router.navigate('/campaigns/${ac.campaign.id}')">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                                        <div style="font-weight: 600; font-size: 16px;">${Utils.escapeHtml(ac.campaign.name)}</div>
                                        ${Utils.getHealthBadge(ac.campaign)}
                                    </div>
                                    <div style="display: flex; flex-direction: column; gap: 6px;">
                                        ${ac.risks.map(r => `
                                            <div class="diagnostic-alert diagnostic-${r.type}">
                                                ${r.type === 'danger' ? '⚠️' : '🔔'} ${r.message}
                                            </div>
                                        `).join('')}
                                    </div>
                                    ${Utils.getSuggestedActions(ac.campaign.id).length > 0 ? `
                                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-light); font-size: 13px; color: var(--accent-blue); display:flex; flex-direction:column; gap:4px;">
                                            <div style="font-weight:700; text-transform:uppercase; font-size:10px; letter-spacing:0.05em; color:var(--text-secondary);">Suggested Actions</div>
                                            ${Utils.getSuggestedActions(ac.campaign.id).map(s => `<div>↳ ${s}</div>`).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                            `).join('')
                            : Components.emptyState('All Clear', 'No campaigns require immediate attention.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>')
                        }
                    </div>
                </div>

                <div class="dashboard-section">
                    <div class="section-title" style="border-bottom: 2px solid var(--text-secondary); padding-bottom: 4px; display:inline-block; margin-bottom: var(--spacing-4);">Recent Operational Activity</div>
                    
                    <div class="card" style="padding: var(--spacing-4);">
                        ${activityStream.length > 0 ? activityStream.map(act => {
                            const c = Store.getById('campaigns', act.data.campaignId);
                            const campName = c ? Utils.escapeHtml(c.name) : 'Unknown';
                            
                            if (act.type === 'log') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--text-secondary)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">${campName} • Obervation added</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary);">${Utils.escapeHtml(act.data.happened)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'task_completed') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--status-healthy)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">${campName} • Task completed</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary); text-decoration: line-through;">${Utils.escapeHtml(act.data.title)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'test_started') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--status-warning)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">${campName} • Experiment started</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary);">🔬 ${Utils.escapeHtml(act.data.name)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'test_completed') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--accent-blue)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">${campName} • Experiment concluded</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary);">📊 ${Utils.escapeHtml(act.data.name)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'learning') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--accent-blue); background: var(--accent-blue);"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">${campName} • Intelligence extracted</div>
                                        <div style="font-weight: 600; font-size: 14px; color: var(--accent-blue);">✨ ${Utils.escapeHtml(act.data.title)}</div>
                                        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">${Utils.escapeHtml(act.data.implication)}</div>
                                    </div>
                                `;
                            }
                        }).join('') : Components.emptyState('No Discovery', 'No recent operational activity.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>')}
                    </div>
                </div>

            </div>
        `;

        App.renderView(html);
    },

    completeTask(id) {
        Store.update('tasks', id, { status: 'completed' });
        Utils.showNotification('Task completed');
        this.render(); // Re-render to update the list
    }
};
