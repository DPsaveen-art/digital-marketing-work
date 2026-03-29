/**
 * DM OS Utility Functions
 */

const Utils = {
    // Format a date string like YYYY-MM-DD
    formatDate(dateString) {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    },

    // Format currency
    formatCurrency(amount) {
        if (amount === undefined || amount === null) return '';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(amount);
    },

    // Create a DOM element from an HTML string
    createElementFromHTML(htmlString) {
        const div = document.createElement('div');
        div.innerHTML = htmlString.trim();
        return div.firstChild;
    },

    // Show Notification Toast
    showNotification(message, type = 'success') {
        const container = document.getElementById('notifications-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `notification notification-${type}`;
        toast.innerHTML = `
            <div class="notification-icon">
                ${type === 'success' 
                    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>'
                    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
                }
            </div>
            <div class="notification-message">${message}</div>
        `;

        container.appendChild(toast);

        // Force reflow for transform animation
        void toast.offsetWidth;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    },

    // Get the campaign health badge HTML
    getHealthBadge(campaign) {
        const health = Store.getCampaignHealth(campaign);
        let label = 'Healthy';
        let className = 'badge-healthy';

        if (health === 'needs-attention') {
            label = 'Needs Attention';
            className = 'badge-warning';
        } else if (health === 'underperforming') {
            label = 'Underperforming';
            className = 'badge-danger';
        } else if (health === 'paused') {
            label = 'Paused';
            className = 'badge-neutral';
        } else if (health === 'completed') {
            label = 'Completed';
            className = 'badge-neutral';
        } else if (health === 'deleted') {
            label = 'Deleted';
            className = 'badge-neutral';
        }

        return `<span class="badge ${className}">${label}</span>`;
    },

    getCampaignDiagnostics(campaignId) {
        const campaign = Store.getById('campaigns', campaignId);
        if(!campaign) return [];
        const signals = [];
        
        let spend = parseFloat(campaign.spend) || 0;
        let budget = parseFloat(campaign.budget) || 0;
        let curr = parseFloat(campaign.currentResults) || 0;
        let tgt = parseFloat(campaign.targetResults) || 0;

        if (tgt > 0 && curr > 0) {
            const costDiffPercent = (curr - tgt) / tgt;
            const spendRatio = budget > 0 ? spend / budget : 0;

            if (spendRatio > 0.6 && costDiffPercent > 0.3) {
                signals.push({ type: 'danger', message: 'High spend with severe cost inefficiency' });
            } else if (curr > tgt) {
                signals.push({ type: 'warning', message: 'Tracked cost is above target' });
            }
        }

        const tasks = Store.getTasksForCampaign(campaignId).filter(t => t.status !== 'completed');
        const now = new Date();
        now.setHours(0,0,0,0);
        const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now);
        if (overdue.length > 0) {
            signals.push({ type: 'danger', message: `${overdue.length} overdue task${overdue.length > 1 ? 's' : ''} pending` });
        } else if (tasks.length === 0 && campaign.status === 'active') {
            // signals.push({ type: 'warning', message: 'No upcoming protective actions planned' });
            // Let's keep it minimal
        }

        const logs = Store.getLogsForCampaign(campaignId);
        if (logs.length === 0 && campaign.status === 'active') {
            signals.push({ type: 'warning', message: 'No observations logged' });
        } else if (logs.length > 0) {
            const lastLogDate = new Date(Math.max(...logs.map(l => new Date(l.date))));
            const daysSinceLog = Math.floor((new Date() - lastLogDate) / (1000 * 60 * 60 * 24));
            if (daysSinceLog > 5 && campaign.status === 'active') {
                signals.push({ type: 'warning', message: `No recent logs (${daysSinceLog} days)` });
            }
        }

        const activeTests = Store.getTestsForCampaign(campaignId).filter(t => t.status === 'running');
        if (activeTests.length === 0 && campaign.status === 'active') {
            signals.push({ type: 'neutral', message: 'No active experiments' });
        }

        return signals;
    },

    getSuggestedActions(campaignId) {
        const diagnostics = this.getCampaignDiagnostics(campaignId);
        const suggestions = [];

        diagnostics.forEach(d => {
            if (d.message.includes('cost inefficiency') || d.message.includes('High spend with')) {
                suggestions.push('Review creatives and copy');
                suggestions.push('Update budget allocation');
            }
            if (d.message.includes('cost is above target')) {
                suggestions.push('Test new variation');
                suggestions.push('Check targeting settings');
            }
            if (d.message.includes('No recent logs') || d.message.includes('No observations')) {
                suggestions.push('Review campaign performance and log status');
            }
            if (d.message.includes('No active experiments')) {
                suggestions.push('Design a new structured hypothesis');
            }
            if (d.message.includes('overdue task')) {
                // Not technically a tactical suggestion for the campaign, but good to flag
                suggestions.push('Clear pending overdue actions immediately');
            }
        });

        // Deduplicate
        return [...new Set(suggestions)];
    },

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return (unsafe + '')
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }
};
