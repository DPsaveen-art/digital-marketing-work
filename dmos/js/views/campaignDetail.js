/**
 * Campaign Detail View (Mini-OS)
 */

 window.CampaignDetailView = {
    render(id) {
        const campaign = Store.getById('campaigns', id);
        
        if (!campaign) {
            App.setPageTitle('Campaign Not Found');
            App.setTopbarActions('');
            App.renderView(Components.emptyState('Error', 'The requested campaign does not exist.', ''));
            return;
        }

        App.setPageTitle('Campaign OS');

        const actionsHtml = `
            <div style="display: flex; gap: var(--spacing-2);">
                <button class="btn" onclick="window.CampaignsView.openModal('${campaign.id}')">Edit Setup</button>
            </div>
        `;
        App.setTopbarActions(actionsHtml);

        const logs = Store.getFilteredForCampaign('logs', id);
        const tasks = Store.getFilteredForCampaign('tasks', id);
        const tests = Store.getFilteredForCampaign('tests', id);
        const learnings = Store.getFilteredForCampaign('learnings', id);
        const diagnostics = Utils.getCampaignDiagnostics(id);

        let activityStream = [];
        logs.forEach(l => activityStream.push({ type: 'log', date: l.date, data: l }));
        tasks.filter(t => t.status === 'completed').forEach(t => activityStream.push({ type: 'task_completed', date: new Date().toISOString(), data: t }));
        tests.forEach(t => activityStream.push({ type: t.status === 'completed' ? 'test_completed' : 'test_started', date: new Date().toISOString(), data: t }));
        activityStream.sort((a,b) => new Date(b.date) - new Date(a.date));

        const html = `
            <!-- Hero Summary Restructure -->
            <div class="card" style="margin-bottom: var(--spacing-3); border-top: 4px solid var(--text-primary);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--spacing-4);">
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
                            ${Utils.getHealthBadge(campaign)}
                            ${campaign.trend && campaign.trend !== 'untracked' ? `
                                <span class="badge badge-neutral" style="background:#f2f2f7; color:var(--text-primary); border: 1px solid var(--border-color);">
                                    ${campaign.trend === 'improving' ? '↗ Improving' : (campaign.trend === 'declining' ? '↘ Declining' : '→ Stable')}
                                </span>
                            ` : ''}
                            <span style="color: var(--text-secondary); font-size: 13px; font-weight: 500; letter-spacing: 0.02em; text-transform: uppercase;">
                                ${Utils.escapeHtml(campaign.platform)} • ${Utils.escapeHtml(campaign.company)}
                            </span>
                        </div>
                        <div style="font-size: 28px; font-weight: 700; letter-spacing: -0.03em; margin-bottom: 4px;">${Utils.escapeHtml(campaign.name)}</div>
                        <div style="font-size: 15px; color: var(--text-secondary);">Campaign Goal: <strong style="color:var(--text-primary); font-weight:500;">${Utils.escapeHtml(campaign.campaignGoal || 'Other')}</strong></div>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--spacing-4); padding-top: var(--spacing-4); border-top: 1px solid var(--border-light);">
                    <div>
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; font-weight:600; letter-spacing: 0.05em; margin-bottom: 6px;">Spend Pacing</div>
                        <div style="font-size: 22px; font-weight: 600; letter-spacing: -0.02em;">${Utils.formatCurrency(campaign.spend)}</div>
                        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px; font-weight:500;">of ${Utils.formatCurrency(campaign.budget)}</div>
                    </div>
                    <div>
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; font-weight:600; letter-spacing: 0.05em; margin-bottom: 6px;">Metric Type</div>
                        <div style="font-size: 16px; font-weight: 600; letter-spacing: -0.02em; color: var(--accent-blue); line-height: 1.2;">${campaign.metricType ? Utils.escapeHtml(campaign.metricType) : 'N/A'}</div>
                    </div>
                    <div>
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; font-weight:600; letter-spacing: 0.05em; margin-bottom: 6px;">Current ${Utils.escapeHtml(campaign.trackedCostMetric || 'Cost')}</div>
                        <div style="font-size: 22px; font-weight: 600; letter-spacing: -0.02em;">${campaign.currentResults !== undefined ? campaign.currentResults : '-'}</div>
                    </div>
                    <div>
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; font-weight:600; letter-spacing: 0.05em; margin-bottom: 6px;">Target ${Utils.escapeHtml(campaign.trackedCostMetric || 'Cost')}</div>
                        <div style="font-size: 22px; font-weight: 600; letter-spacing: -0.02em;">${campaign.targetResults !== undefined ? campaign.targetResults : '-'}</div>
                    </div>
                    <div>
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; font-weight:600; letter-spacing: 0.05em; margin-bottom: 6px;">Timeline</div>
                        <div style="font-size: 13px; font-weight: 500; color: var(--text-primary); line-height: 1.5;">
                            ${campaign.startDate ? Utils.formatDate(campaign.startDate) : 'No start date'} <br>
                            <span style="color:var(--text-secondary)">to</span> ${campaign.endDate ? Utils.formatDate(campaign.endDate) : 'Ongoing'}
                        </div>
                    </div>
                </div>
            </div>

            ${diagnostics.length > 0 ? `
            <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: var(--spacing-4);">
                ${diagnostics.map(d => `
                    <div class="diagnostic-alert diagnostic-${d.type}">
                        ${d.type === 'danger' ? '⚠️' : (d.type === 'warning' ? '🔔' : 'ℹ️')} ${Utils.escapeHtml(d.message)}
                    </div>
                `).join('')}
                ${Utils.getSuggestedActions(campaign.id).length > 0 ? `
                    <div style="margin-top: 4px; padding: 12px; background: #fff; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-size: 13px; color: var(--accent-blue);">
                        <div style="font-weight:700; text-transform:uppercase; font-size:10px; letter-spacing:0.05em; color:var(--text-secondary); margin-bottom:4px;">Suggested Actions</div>
                        <div style="display:flex; flex-direction:column; gap:4px;">
                            ${Utils.getSuggestedActions(campaign.id).map(s => `<div>↳ ${s}</div>`).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>` : ''}

            <div class="dashboard-grid">
                
                <!-- Left Column: Observations & Actions -->
                <div class="dashboard-section">
                    
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div class="section-title" style="margin: 0; border-bottom: 2px solid var(--text-secondary); padding-bottom: 4px; display:inline-block;">Recent Activity Feed</div>
                        <button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px" onclick="window.LogsView.openModal(null, '${campaign.id}')">+ Add Log</button>
                    </div>
                    
                    <div class="card" style="padding: var(--spacing-5); max-height: 440px; overflow-y: auto;">
                        ${activityStream.length > 0 ? activityStream.map(act => {
                            if (act.type === 'log') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: ${act.data.decision ? 'var(--text-primary)' : 'var(--text-secondary)'}; ${act.data.decision ? 'background: var(--text-primary);' : ''}"></div>
                                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
                                            <div style="font-weight: 600; font-size: 15px; color: var(--text-primary);">${Utils.escapeHtml(act.data.happened)}</div>
                                            <div style="font-size: 12px; color: var(--text-secondary); font-weight: 500;">${Utils.formatDate(act.date)}</div>
                                        </div>
                                        <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 8px;">
                                            <span style="color: var(--text-primary); font-weight:500;">Means:</span> ${Utils.escapeHtml(act.data.means)}
                                        </div>
                                        ${act.data.decision ? `
                                            <div style="margin-bottom: 12px; padding: 10px 12px; background: #fff; border: 1px solid var(--text-primary); border-radius: var(--radius-sm); border-left: 3px solid var(--text-primary);">
                                                <div style="font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-primary); margin-bottom: 2px;">Decision Node</div>
                                                <div style="font-size: 13px; color: var(--text-primary); font-weight: 500;">${Utils.escapeHtml(act.data.decision)}</div>
                                            </div>
                                        ` : ''}
                                        <div style="display: flex; gap: 8px;">
                                            <button class="btn" style="padding: 2px 8px; font-size: 11px; color: var(--text-secondary); border-color: transparent; box-shadow:none;" onclick="window.LogsView.openModal('${act.data.id}','${campaign.id}')">Edit Log...</button>
                                        </div>
                                    </div>
                                `;
                            } else if (act.type === 'task_completed') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--status-healthy)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">Task completed</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary); text-decoration: line-through;">${Utils.escapeHtml(act.data.title)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'test_started') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--status-warning)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">Experiment started</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary);">🔬 ${Utils.escapeHtml(act.data.name)}</div>
                                    </div>
                                `;
                            } else if (act.type === 'test_completed') {
                                return `
                                    <div class="timeline-item">
                                        <div class="timeline-marker" style="border-color: var(--accent-blue)"></div>
                                        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 2px;">Experiment concluded</div>
                                        <div style="font-weight: 500; font-size: 14px; color: var(--text-primary);">📊 ${Utils.escapeHtml(act.data.name)}</div>
                                    </div>
                                `;
                            }
                        }).join('') : Components.emptyState('No Activity', 'No logs or actions taken yet.', '', `<button class="btn btn-primary" style="font-size: 12px;" onclick="window.LogsView.openModal(null, '${campaign.id}')">+ Add Log</button>`)}
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: var(--spacing-4);">
                        <div class="section-title" style="margin: 0; border-bottom: 2px solid var(--status-healthy); padding-bottom: 4px; display:inline-block;">Pending Actions</div>
                        <button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px" onclick="window.TasksView.openModal(null, '${campaign.id}')">+ Add Task</button>
                    </div>
                    
                    <div class="card" style="padding: 0; overflow: hidden;">
                        ${tasks.length > 0 
                            ? tasks.filter(t => t.status !== 'completed').map(t => {
                                const now = new Date();
                                now.setHours(0,0,0,0);
                                const isOverdue = t.dueDate && new Date(t.dueDate) < now;
                                return `
                                <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid var(--border-light); ${isOverdue ? 'background: var(--status-danger-bg);' : ''}">
                                    <div style="display: flex; align-items: flex-start; gap: 14px;">
                                        <input type="checkbox" onchange="window.DashboardView.completeTask('${t.id}')" style="cursor:pointer; width: 18px; height: 18px; margin-top: 2px; accent-color: var(--text-primary);">
                                        <div>
                                            <div style="font-weight: 600; font-size: 14px; ${isOverdue ? 'color: var(--status-danger);' : ''}">${Utils.escapeHtml(t.title)}</div>
                                            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">
                                                <span style="display:inline-block; padding: 2px 6px; border-radius: 4px; background:var(--bg-app); font-weight:500;">P${t.priority}</span>
                                                ${t.dueDate ? `<span style="margin-left:8px; font-weight:500;">${isOverdue ? '⚠️ Overdue' : '🎯 Due'}: ${Utils.formatDate(t.dueDate)}</span>` : ''}
                                            </div>
                                        </div>
                                    </div>
                                    <button class="btn" style="padding: 4px 8px; font-size: 12px;" onclick="window.TasksView.openModal('${t.id}')">Edit</button>
                                </div>
                                `
                            }).join('')
                            : `<div style="padding: var(--spacing-4);">${Components.emptyState('No Tasks', 'No pending tasks for this campaign.', '', `<button class="btn btn-primary" style="font-size: 12px;" onclick="window.TasksView.openModal(null, '${campaign.id}')">+ Add Task</button>`)}</div>`
                        }
                    </div>
                </div>

                <!-- Right Column: Scientific Method -->
                <div class="dashboard-section">
                    
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div class="section-title" style="margin: 0; border-bottom: 2px solid var(--status-warning); padding-bottom: 4px; display:inline-block;">Active Experiments</div>
                        <button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px" onclick="window.TestsView.openModal(null, '${campaign.id}')">+ Add Test</button>
                    </div>
                    
                    <div class="card" style="padding: var(--spacing-4);">
                        ${tests.length > 0 
                            ? tests.filter(t => t.status === 'running').map(t => `
                                <div class="test-block">
                                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 8px;">
                                        <div class="test-block-header">🔬 ${Utils.escapeHtml(t.name)}</div>
                                        <button class="btn" style="padding: 2px 8px; font-size: 11px;" onclick="window.TestsView.openModal('${t.id}')">Edit / Conclude</button>
                                    </div>
                                    <div class="test-block-meta">
                                        <div style="margin-bottom: 4px;"><span style="font-weight:600; color:var(--text-primary)">Variable:</span> ${Utils.escapeHtml(t.variableTested)}</div>
                                        <div><span style="font-weight:600; color:var(--text-primary)">Hypothesis:</span> ${Utils.escapeHtml(t.hypothesis)}</div>
                                    </div>
                                </div>
                            `).join('')
                            : Components.emptyState('No Tests', 'No structured experiments running.', '', `<button class="btn btn-primary" style="font-size: 12px;" onclick="window.TestsView.openModal(null, '${campaign.id}')">+ Add Test</button>`)
                        }
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: var(--spacing-4);">
                        <div class="section-title" style="margin: 0; border-bottom: 2px solid var(--accent-blue); padding-bottom: 4px; display:inline-block;">Extracted Intelligence</div>
                        <button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px" onclick="window.LearningsView.openModal(null, '${campaign.id}')">+ Add Learning</button>
                    </div>
                    
                    <div class="card" style="padding: var(--spacing-4); border-color: rgba(0, 102, 204, 0.3); background: #fafcff;">
                        ${learnings.length > 0 
                            ? learnings.sort((a,b) => new Date(b.date) - new Date(a.date)).map(l => `
                                <div style="margin-bottom: 16px; padding: 12px 14px; background: #ffffff; border-radius: var(--radius-sm); border-left: 3px solid var(--accent-blue); display: flex; flex-direction: column; gap: 6px; box-shadow: var(--shadow-sm)">
                                    <div style="display:flex; justify-content: space-between; align-items:flex-start;">
                                        <div style="font-weight: 600; color: var(--accent-blue); font-size: 14px; line-height:1.4;">✨ ${Utils.escapeHtml(l.title)}</div>
                                        <button class="btn" style="padding: 2px 6px; font-size: 11px; background:transparent; border:none; box-shadow:none; color:var(--text-secondary);" onclick="window.LearningsView.openModal('${l.id}', '${campaign.id}')">Edit</button>
                                    </div>
                                    <div style="font-size: 13px; color: var(--text-primary); line-height: 1.5;">
                                        ${Utils.escapeHtml(l.implication)}
                                    </div>
                                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px; font-weight:500;">
                                        Extracted Document: ${Utils.formatDate(l.date)}
                                    </div>
                                </div>
                            `).join('')
                            : Components.emptyState('No Knowledge Base', 'No insights documented yet.', '', `<button class="btn btn-primary" style="font-size: 12px;" onclick="window.LearningsView.openModal(null, '${campaign.id}')">+ Add Learning</button>`)
                        }
                    </div>
                    
                    <div style="margin-top: var(--spacing-5); text-align: right;">
                        <button class="btn btn-danger" onclick="window.CampaignDetailView.deleteCampaign('${campaign.id}')">Delete Campaign Data...</button>
                    </div>
                </div>

            </div>
        `;

        App.renderView(html);
    },

    deleteCampaign(id) {
        if(confirm('Are you absolutely sure you want to delete this campaign? This will cascade and PERMANENTLY delete all associated logs, tasks, tests, and learnings.')) {
            Store.delete('campaigns', id);
            Utils.showNotification('Campaign data purged');
            Router.navigate('/campaigns');
        }
    }
};
