/**
 * Campaigns List View
 */

 window.CampaignsView = {
    render() {
        App.setPageTitle('Campaigns');
        
        // Actions
        const newCampBtn = document.createElement('button');
        newCampBtn.className = 'btn btn-primary';
        newCampBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Campaign
        `;
        newCampBtn.onclick = () => this.openModal();
        App.setTopbarActions(newCampBtn);

        const campaigns = Store.getFiltered('campaigns');
        
        const totalSpend = campaigns.reduce((sum, c) => sum + (parseFloat(c.spend) || 0), 0);
        const totalBudget = campaigns.reduce((sum, c) => sum + (parseFloat(c.budget) || 0), 0);

        // Grouping logic
        const groups = {
            active: campaigns.filter(c => c.status === 'active'),
            paused: campaigns.filter(c => c.status === 'paused'),
            completed: campaigns.filter(c => c.status === 'completed'),
            deleted: campaigns.filter(c => c.status === 'deleted')
        };

        const wastedCampaigns = campaigns.filter(c => c.isWasted);

        const renderTable = (list, title) => {
            if (list.length === 0) return '';
            return `
                <div class="section-header" style="margin-top: var(--spacing-6); margin-bottom: var(--spacing-3); display: flex; align-items: center; gap: 12px;">
                    <h2 style="font-size: 18px; font-weight: 700; margin: 0; color: var(--text-primary);">${title}</h2>
                    <span class="badge badge-neutral" style="background: var(--bg-surface); color: var(--text-secondary); border: 1px solid var(--border-light); font-size: 11px;">${list.length}</span>
                </div>
                <div class="card" style="margin-bottom: var(--spacing-6);">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Campaign & Goal</th>
                                <th>Platform</th>
                                <th>Tracked Cost Metric</th>
                                <th>Budget/Spend</th>
                                <th>Health</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.map(c => `
                                <tr class="row-clickable" style="${c.status !== 'active' ? 'opacity: 0.65; background: var(--bg-app)' : ''}" onclick="Router.navigate('/campaigns/${c.id}')">
                                    <td>
                                        <div style="font-weight: 500">${Utils.escapeHtml(c.name)}</div>
                                        <div style="font-size: 12px; color: var(--text-secondary)">${Utils.escapeHtml(c.company)} • ${Utils.escapeHtml(c.campaignGoal || 'Traffic')}</div>
                                    </td>
                                    <td>${Utils.escapeHtml(c.platform)}</td>
                                    <td>
                                        <div style="font-weight: 500">${Utils.escapeHtml(c.trackedCostMetric || c.primaryMetric || 'N/A')}</div>
                                        <div style="font-size: 12px; color: var(--text-secondary)">${c.currentResults || 0} / ${c.targetResults || 0}</div>
                                    </td>
                                    <td>
                                        <div style="font-weight: 500">${Utils.formatCurrency(c.spend)} / ${Utils.formatCurrency(c.budget)}</div>
                                        ${c.budget > 0 ? `<div style="font-size: 12px; color: var(--text-secondary)">${Math.round((c.spend/c.budget)*100)}% spent</div>` : ''}
                                    </td>
                                    <td>
                                        ${Utils.getHealthBadge(c)}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        };

        let html = `
            <div style="display: flex; gap: var(--spacing-4); margin-bottom: var(--spacing-4);">
                <div class="card" style="flex: 1; padding: var(--spacing-4);">
                    <div style="font-size: 13px; color: var(--text-secondary); text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; margin-bottom: 8px;">Current Spend</div>
                    <div style="font-size: 32px; font-weight: 700; letter-spacing: -0.03em;">${Utils.formatCurrency(totalSpend)}</div>
                </div>
                <div class="card" style="flex: 1; padding: var(--spacing-4);">
                    <div style="font-size: 13px; color: var(--text-secondary); text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; margin-bottom: 8px;">Allocated Budget</div>
                    <div style="font-size: 32px; font-weight: 700; letter-spacing: -0.03em;">${Utils.formatCurrency(totalBudget)}</div>
                </div>
            </div>

            ${campaigns.length === 0 ? Components.emptyState('No Campaigns', 'Create your first campaign to get started.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>', '<button class="btn btn-primary" onclick="window.CampaignsView.openModal()">+ New Campaign</button>') : `
                ${renderTable(groups.active, 'Active Campaigns')}
                ${renderTable(groups.paused, 'Paused Campaigns')}
                ${renderTable(groups.completed, 'Completed Campaigns')}
                ${renderTable(groups.deleted, 'Deleted Campaigns')}
            `}

            ${wastedCampaigns.length > 0 ? `
                <div class="section-header" style="margin-top: var(--spacing-8); margin-bottom: var(--spacing-3); border-bottom: 1px solid var(--status-danger); padding-bottom: 8px;">
                    <h2 style="font-size: 16px; font-weight: 700; margin: 0; color: var(--status-danger); text-transform: uppercase; letter-spacing: 0.05em;">Wasted Budgets</h2>
                </div>
                <div class="card" style="border-color: rgba(255, 59, 48, 0.2); background: #fffafb;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th style="color: var(--status-danger)">Campaign Name</th>
                                <th style="color: var(--status-danger)">Budget Spent</th>
                                <th style="color: var(--status-danger)">Issue</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${wastedCampaigns.map(c => `
                                <tr>
                                    <td style="font-weight: 600;">${Utils.escapeHtml(c.name)}</td>
                                    <td>${Utils.formatCurrency(c.spend)}</td>
                                    <td style="color: var(--text-secondary); font-size: 13px;">${Utils.escapeHtml(c.wastedReason || 'Unspecified efficiency leak')}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : ''}
        `;

        App.renderView(html);
    },

    openModal(id = null) {
        let campaign = null;
        if (id) {
            campaign = Store.getById('campaigns', id);
        }

        const title = campaign ? 'Edit Campaign' : 'New Campaign';
        const today = new Date().toISOString().split('T')[0];
        
        const content = `
            <form id="campaigns-form">
                <div class="form-group">
                    <label class="form-label">Campaign Name</label>
                    <input type="text" id="fn-name" class="form-input" required value="${campaign ? Utils.escapeHtml(campaign.name) : ''}">
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Company / Brand</label>
                        <input type="text" id="fn-company" class="form-input" required value="${campaign ? Utils.escapeHtml(campaign.company) : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Platform</label>
                        <select id="fn-platform" class="form-select" required>
                            <option value="Google Ads" ${campaign && campaign.platform === 'Google Ads' ? 'selected' : ''}>Google Ads</option>
                            <option value="Meta Ads" ${campaign && campaign.platform === 'Meta Ads' ? 'selected' : ''}>Meta Ads</option>
                            <option value="TikTok Ads" ${campaign && campaign.platform === 'TikTok Ads' ? 'selected' : ''}>TikTok Ads</option>
                            <option value="LinkedIn Ads" ${campaign && campaign.platform === 'LinkedIn Ads' ? 'selected' : ''}>LinkedIn Ads</option>
                            <option value="Other" ${campaign && campaign.platform === 'Other' ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Campaign Goal</label>
                        <select id="fn-goal" class="form-select" required>
                            <option value="Awareness" ${campaign && campaign.campaignGoal === 'Awareness' ? 'selected' : ''}>Awareness</option>
                            <option value="Engagement" ${campaign && campaign.campaignGoal === 'Engagement' ? 'selected' : ''}>Engagement</option>
                            <option value="Traffic" ${!campaign || campaign.campaignGoal === 'Traffic' ? 'selected' : ''}>Traffic</option>
                            <option value="App Promotion" ${campaign && campaign.campaignGoal === 'App Promotion' ? 'selected' : ''}>App Promotion</option>
                            <option value="Other" ${campaign && campaign.campaignGoal === 'Other' ? 'selected' : ''}>Other</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Metric Type</label>
                        <select id="fn-metric-type" class="form-select" required>
                            <option value="Awareness (Reach)" ${campaign && campaign.metricType === 'Awareness (Reach)' ? 'selected' : ''}>Awareness (Reach)</option>
                            <option value="Awareness (Ad Recall Lift)" ${campaign && campaign.metricType === 'Awareness (Ad Recall Lift)' ? 'selected' : ''}>Awareness (Ad Recall Lift)</option>
                            <option value="App Promotion (App Installs)" ${campaign && campaign.metricType === 'App Promotion (App Installs)' ? 'selected' : ''}>App Promotion (App Installs)</option>
                            <option value="Engagement (FB Likes)" ${campaign && campaign.metricType === 'Engagement (FB Likes)' ? 'selected' : ''}>Engagement (FB Likes)</option>
                            <option value="Engagement (IG Visits)" ${campaign && campaign.metricType === 'Engagement (IG Visits)' ? 'selected' : ''}>Engagement (IG Visits)</option>
                            <option value="Engagement (On Ad)" ${campaign && campaign.metricType === 'Engagement (On Ad)' ? 'selected' : ''}>Engagement (On Ad)</option>
                            <option value="Traffic (Website or App)" ${!campaign || campaign.metricType === 'Traffic (Website or App)' ? 'selected' : ''}>Traffic (Website or App)</option>
                        </select>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label id="label-target" class="form-label">Target</label>
                        <input type="number" id="fn-target" class="form-input" step="any" required value="${campaign && campaign.targetResults !== undefined ? campaign.targetResults : ''}">
                    </div>
                    <div class="form-group">
                        <label id="label-current" class="form-label">Current</label>
                        <input type="number" id="fn-current" class="form-input" step="any" required value="${campaign && campaign.currentResults !== undefined ? campaign.currentResults : '0'}">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Budget ($)</label>
                        <input type="number" id="fn-budget" class="form-input" required value="${campaign ? campaign.budget : ''}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Current Spend ($)</label>
                        <input type="number" id="fn-spend" class="form-input" required value="${campaign ? campaign.spend : '0'}">
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
                    <div class="form-group">
                        <label class="form-label">Start Date</label>
                        <input type="date" id="fn-start" class="form-input" required value="${campaign && campaign.startDate ? campaign.startDate.split('T')[0] : today}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">End Date</label>
                        <input type="date" id="fn-end" class="form-input" value="${campaign && campaign.endDate ? campaign.endDate.split('T')[0] : ''}">
                    </div>
                    <!-- Status -->
                    <div class="form-group">
                        <label class="form-label">Status</label>
                        <select id="fn-status" class="form-select">
                            <option value="active" ${campaign && campaign.status === 'active' ? 'selected' : ''}>Active</option>
                            <option value="paused" ${campaign && campaign.status === 'paused' ? 'selected' : ''}>Paused</option>
                            <option value="completed" ${campaign && campaign.status === 'completed' ? 'selected' : ''}>Completed</option>
                            <option value="deleted" ${campaign && campaign.status === 'deleted' ? 'selected' : ''}>Deleted</option>
                        </select>
                    </div>
                    <!-- Trend -->
                    <div class="form-group">
                        <label class="form-label">Performance Trend</label>
                        <select id="fn-trend" class="form-select">
                            <option value="untracked" ${!campaign || campaign.trend === 'untracked' || !campaign.trend ? 'selected' : ''}>Untracked</option>
                            <option value="improving" ${campaign && campaign.trend === 'improving' ? 'selected' : ''}>↗ Improving</option>
                            <option value="stable" ${campaign && campaign.trend === 'stable' ? 'selected' : ''}>→ Stable</option>
                            <option value="declining" ${campaign && campaign.trend === 'declining' ? 'selected' : ''}>↘ Declining</option>
                        </select>
                    </div>
                </div>

                <div style="margin-top: 16px; padding: 12px; border: 1px solid var(--border-light); border-radius: var(--radius-sm); background: var(--bg-surface);">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                        <input type="checkbox" id="fn-wasted" style="width: 18px; height: 18px;" ${campaign && campaign.isWasted ? 'checked' : ''}>
                        <label for="fn-wasted" style="font-weight: 600; cursor: pointer; color: var(--status-danger);">Flag as Wasted Budget</label>
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <input type="text" id="fn-wasted-reason" class="form-input" placeholder="Explain why this budget was wasted (e.g. Setup error, Wrong audience)..." value="${campaign && campaign.wastedReason ? Utils.escapeHtml(campaign.wastedReason) : ''}">
                    </div>
                </div>

                <!-- Hidden submit button so hitting Enter works natively -->
                <button type="submit" style="display:none"></button>
            </form>
        `;

        const overlay = Components.showModal({
            title: title,
            content: content,
            onSave: (overlayEl) => {
                const name = document.getElementById('fn-name').value;
                const company = document.getElementById('fn-company').value;
                const platform = document.getElementById('fn-platform').value;
                const budget = Number(document.getElementById('fn-budget').value);
                const spend = Number(document.getElementById('fn-spend').value);
                const status = document.getElementById('fn-status').value;
                const trend = document.getElementById('fn-trend').value;
                const campaignGoal = document.getElementById('fn-goal').value;
                const metricType = document.getElementById('fn-metric-type').value;
                const targetResults = Number(document.getElementById('fn-target').value);
                const currentResults = Number(document.getElementById('fn-current').value);
                const startDate = document.getElementById('fn-start').value;
                const endDate = document.getElementById('fn-end').value;
                const isWasted = document.getElementById('fn-wasted').checked;
                const wastedReason = document.getElementById('fn-wasted-reason').value;

                // Derive the tracked cost metric physically from the selection mapping safely
                const mappings = Store.MetricMapping;
                const mappedType = mappings[metricType];
                const trackedCostMetric = mappedType ? mappedType.cost : 'Tracked Cost';

                const data = { 
                    name, company, platform, 
                    campaignGoal, metricType, trackedCostMetric,
                    budget, spend, status, trend,
                    targetResults, currentResults,
                    startDate, endDate,
                    isWasted, wastedReason,
                    recentUpdate: true 
                };
                
                if (campaign) {
                    Store.update('campaigns', id, data);
                    Utils.showNotification('Campaign updated');
                    if(window.location.hash.includes(id)){
                        window.CampaignDetailView.render(id);
                    } else {
                        this.render();
                    }
                } else {
                    Store.create('campaigns', data);
                    Utils.showNotification('Campaign created');
                    this.render();
                }
            }
        });

        // Add dynamic DOM updating for the Metric Type tracking mapping
        const typeSelect = overlay.querySelector('#fn-metric-type');
        const labelTarget = overlay.querySelector('#label-target');
        const labelCurrent = overlay.querySelector('#label-current');
        
        const updateLabels = () => {
            const mappings = Store.MetricMapping;
            const mapped = mappings[typeSelect.value] || { cost: 'Target Cost' };
            labelTarget.textContent = 'Target ' + mapped.cost;
            labelCurrent.textContent = 'Current ' + mapped.cost;
        };
        
        typeSelect.addEventListener('change', updateLabels);
        updateLabels(); // initialize immediately
    }
};
