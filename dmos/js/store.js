/**
 * DM OS Data Store
 * Handles localStorage CRUD operations for the 5 core objects.
 */
const Store = {
    // Initial State structure
    _state: {
        campaigns: [],
        logs: [],
        tasks: [],
        tests: [],
        learnings: [],
        meetings: [],
        ops: []
    },

    _history: [],
    _historyIndex: -1,

    MetricMapping: {
        'Awareness (Reach)': { output: 'Reach', cost: 'Cost per 1000 Reach' },
        'Awareness (Ad Recall Lift)': { output: 'Ad Recall Lift', cost: 'Cost per Ad Recall' },
        'App Promotion (App Installs)': { output: 'App Installs', cost: 'Cost per Install' },
        'Engagement (FB Likes)': { output: 'Likes', cost: 'Cost per Like' },
        'Engagement (IG Visits)': { output: 'Visits', cost: 'Cost per Visit' },
        'Engagement (On Ad)': { output: 'Engagement', cost: 'Cost per Engagement' },
        'Traffic (Website or App)': { output: 'Link Clicks', cost: 'Cost per Link Click' }
    },

    init() {
        const stored = localStorage.getItem('dmos_data');
        if (stored) {
            this._state = JSON.parse(stored);
            this._migrateData();
        } else {
            this._seedSampleData();
            this._saveToStorage();
        }
        this._snapshotState(); // Initial lock
    },

    _migrateData() {
        let changed = false;
        if (this._state.campaigns) {
            this._state.campaigns.forEach(c => {
                if (!c.campaignGoal) {
                    c.campaignGoal = 'Other';
                    if (c.objective && c.objective.toLowerCase().includes('traffic')) c.campaignGoal = 'Traffic';
                    if (c.objective && c.objective.toLowerCase().includes('app')) c.campaignGoal = 'App Promotion';
                    changed = true;
                }
                if (!c.metricType) {
                    // Safe default fallback
                    c.metricType = 'Traffic (Website or App)';
                    c.trackedCostMetric = 'Cost per Link Click';
                    changed = true;
                }
            });
        }
        if (changed) this._saveToStorage();
    },

    _saveToStorage() {
        localStorage.setItem('dmos_data', JSON.stringify(this._state));
    },

    save() {
        this._saveToStorage();
        this._snapshotState();
    },

    _snapshotState() {
        const snapshot = JSON.parse(JSON.stringify(this._state));
        
        if (this._historyIndex < this._history.length - 1) {
            this._history = this._history.slice(0, this._historyIndex + 1);
        }
        
        this._history.push(snapshot);
        
        if (this._history.length > 30) {
            this._history.shift();
        } else {
            this._historyIndex++;
        }
        
        if (window.App && App.updateUndoRedoUI) App.updateUndoRedoUI();
    },

    canUndo() {
        return this._historyIndex > 0;
    },

    canRedo() {
        return this._historyIndex < this._history.length - 1;
    },

    undo() {
        if (this.canUndo()) {
            this._historyIndex--;
            this._state = JSON.parse(JSON.stringify(this._history[this._historyIndex]));
            this._saveToStorage();
            if (window.App && App.updateUndoRedoUI) App.updateUndoRedoUI();
            return true;
        }
        return false;
    },

    redo() {
        if (this.canRedo()) {
            this._historyIndex++;
            this._state = JSON.parse(JSON.stringify(this._history[this._historyIndex]));
            this._saveToStorage();
            if (window.App && App.updateUndoRedoUI) App.updateUndoRedoUI();
            return true;
        }
        return false;
    },

    // Generates a unique ID
    generateId() {
        return Math.random().toString(36).substr(2, 9);
    },

    // Data Management
    exportData() {
        const dataStr = JSON.stringify(this._state, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        a.href = url;
        a.download = `dmos_backup_${timestamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    },

    importData(jsonData) {
        try {
            const parsed = JSON.parse(jsonData);
            
            // Validate basic structure
            const requiredKeys = ['campaigns', 'logs', 'tasks', 'tests', 'learnings', 'meetings', 'ops'];
            for (const key of requiredKeys) {
                if (!Array.isArray(parsed[key])) {
                    return { success: false, message: `Invalid backup file: Missing or invalid '${key}' collection.` };
                }
            }
            
            this._state = {
                campaigns: parsed.campaigns || [],
                logs: parsed.logs || [],
                tasks: parsed.tasks || [],
                tests: parsed.tests || [],
                learnings: parsed.learnings || [],
                meetings: parsed.meetings || [],
                ops: parsed.ops || []
            };
            
            this._saveToStorage();
            
            // Reset history
            this._history = [];
            this._historyIndex = -1;
            this._snapshotState();
            
            return { success: true };
        } catch (e) {
            console.error('Import Failed:', e);
            return { success: false, message: 'Invalid JSON file format.' };
        }
    },

    // Generic CRUD Methods
    getAll(collection) {
        return this._state[collection] || [];
    },

    getById(collection, id) {
        return (this._state[collection] || []).find(item => item.id === id);
    },

    getMonthFilter() {
        const stored = localStorage.getItem('dmos_month_filter');
        if (stored) return stored;
        
        // Default to current month
        const now = new Date();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const defaultFilter = `${now.getFullYear()}-${m}`;
        localStorage.setItem('dmos_month_filter', defaultFilter);
        return defaultFilter;
    },

    setMonthFilter(val) {
        localStorage.setItem('dmos_month_filter', val);
    },

    getFiltered(collection) {
        const items = this.getAll(collection);
        const filter = this.getMonthFilter();
        
        if (filter === 'all') return items;
        
        const [fYear, fMonth] = filter.split('-').map(Number);
        
        return items.filter(item => {
            if (collection === 'campaigns') {
                if (!item.startDate) return true;
                const start = new Date(item.startDate);
                const startYear = start.getFullYear();
                const startMonth = start.getMonth() + 1;
                
                let startIsBeforeOrDuring = (startYear < fYear) || (startYear === fYear && startMonth <= fMonth);
                
                let endIsAfterOrDuring = true;
                if (item.endDate) {
                    const end = new Date(item.endDate);
                    const endYear = end.getFullYear();
                    const endMonth = end.getMonth() + 1;
                    endIsAfterOrDuring = (endYear > fYear) || (endYear === fYear && endMonth >= fMonth);
                }
                
                return startIsBeforeOrDuring && endIsAfterOrDuring;
                
            } else if (collection === 'logs' || collection === 'learnings') {
                if (!item.date) return true;
                const d = new Date(item.date);
                return d.getFullYear() === fYear && (d.getMonth() + 1) === fMonth;
                
            } else if (collection === 'tasks') {
                if (!item.dueDate) return true;
                const d = new Date(item.dueDate);
                return d.getFullYear() === fYear && (d.getMonth() + 1) === fMonth;
                
            } else if (collection === 'tests') {
                if (!item.createdAt) return true;
                const d = new Date(item.createdAt);
                return d.getFullYear() === fYear && (d.getMonth() + 1) === fMonth;
            } else if (collection === 'meetings' || collection === 'ops') {
                if (!item.date) return true;
                const d = new Date(item.date);
                return d.getFullYear() === fYear && (d.getMonth() + 1) === fMonth;
            }
            
            return true;
        });
    },

    getFilteredForCampaign(collection, campaignId) {
        return this.getFiltered(collection).filter(item => item.campaignId === campaignId);
    },

    create(collection, data) {
        const newItem = {
            ...data,
            id: this.generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this._state[collection].push(newItem);
        this.save();
        return newItem;
    },

    update(collection, id, data) {
        const items = this._state[collection];
        const index = items.findIndex(item => item.id === id);
        
        if (index !== -1) {
            items[index] = {
                ...items[index],
                ...data,
                updatedAt: new Date().toISOString()
            };
            this.save();
            return items[index];
        }
        return null;
    },

    delete(collection, id) {
        this._state[collection] = this._state[collection].filter(item => item.id !== id);
        // Cascading deletes for campaign logic
        if (collection === 'campaigns') {
            this._state.logs = this._state.logs.filter(log => log.campaignId !== id);
            this._state.tasks = this._state.tasks.filter(task => task.campaignId !== id);
            this._state.tests = this._state.tests.filter(test => test.campaignId !== id);
            this._state.learnings = this._state.learnings.filter(learning => learning.campaignId !== id);
            this._state.meetings = this._state.meetings.filter(meeting => meeting.campaignId !== id);
        }
        this.save();
    },

    // Specific Getters
    getLogsForCampaign(campaignId) {
        return this.getAll('logs').filter(log => log.campaignId === campaignId);
    },
    
    getTasksForCampaign(campaignId) {
        return this.getAll('tasks').filter(task => task.campaignId === campaignId);
    },

    getTestsForCampaign(campaignId) {
        return this.getAll('tests').filter(test => test.campaignId === campaignId);
    },

    getLearningsForCampaign(campaignId) {
        return this.getAll('learnings').filter(learning => learning.campaignId === campaignId);
    },

    // Compute Campaign Health State (Upgraded logic for Phase 2)
    getCampaignHealth(campaign) {
        if (campaign.status === 'deleted') return 'deleted';
        if (campaign.status === 'paused') return 'paused';
        if (campaign.status === 'completed') return 'completed';
        
        const tasks = this.getTasksForCampaign(campaign.id).filter(t => t.status !== 'completed');
        const now = new Date();
        const hasOverdueTasks = tasks.some(t => t.dueDate && new Date(t.dueDate) < now);

        // If there are overdue tasks, flag as needs attention immediately
        if (hasOverdueTasks) {
            return 'needs-attention';
        }

        // Logic block: check performance metrics
        // We now know the tracked metric is ALWAYS a Cost Metric (Target Cost per X).
        // Therefore, higher current value than target value is bad.
        if (campaign.targetResults !== undefined && campaign.currentResults !== undefined && campaign.targetResults !== 0) {
            
            const costDiffPercent = (campaign.currentResults - campaign.targetResults) / campaign.targetResults;
            const spendRatio = campaign.spend / (campaign.budget || 1);
            
            // If cost is > 15% higher than target, and we've spent 20% of budget
            if (costDiffPercent > 0.15 && spendRatio > 0.2) {
                return 'underperforming'; // Cost is inefficient
            }
        }
        
        // Time based check - no recent logs in last 7 days = needs attention
        const logs = this.getLogsForCampaign(campaign.id);
        if (logs.length > 0) {
            const lastLog = new Date(logs.sort((a,b) => new Date(b.date) - new Date(a.date))[0].date);
            const daysSinceLastLog = (now - lastLog) / (1000 * 60 * 60 * 24);
            if (daysSinceLastLog > 7) {
                return 'needs-attention';
            }
        } else if (tasks.length === 0) {
            // No tasks and no logs
            return 'needs-attention';
        }

        return 'healthy';
    },

    _seedSampleData() {
        // Generating some nice sample data so the user can see features instantly.
        const c1Id = this.generateId();
        const c2Id = this.generateId();

        this._state.campaigns = [
            {
                id: c1Id,
                name: "Q4 Performance Max - Tech Gadgets",
                company: "TechNova",
                platform: "Google Ads",
                campaignGoal: "Traffic",
                metricType: "Traffic (Website or App)",
                trackedCostMetric: "Cost per Link Click",
                targetResults: 25,
                currentResults: 35, // This is ~40% off target = underperforming
                status: "active",
                startDate: "2024-10-01",
                endDate: "2024-12-31",
                budget: 15000,
                spend: 8500,
                recentUpdate: true,
                createdAt: new Date().toISOString()
            },
            {
                id: c2Id,
                name: "Retargeting Fall Sale",
                company: "Apparel Co",
                platform: "Meta Ads",
                campaignGoal: "App Promotion",
                metricType: "App Promotion (App Installs)",
                trackedCostMetric: "Cost per Install",
                targetResults: 3.0,
                currentResults: 3.5, // Beating target = healthy
                status: "active",
                startDate: "2024-09-15",
                endDate: "2024-11-15",
                budget: 5000,
                spend: 2100,
                recentUpdate: true,
                createdAt: new Date().toISOString()
            }
        ];

        this._state.logs = [
            {
                id: this.generateId(),
                campaignId: c1Id,
                happened: "CPA spiked by 45% over the weekend.",
                means: "Our current creative fatigue might be setting in, or weekend traffic quality is poor.",
                cause: "Creative #3 has dropped in CTR from 2.1% to 0.8%.",
                date: new Date().toISOString(),
                createdAt: new Date().toISOString()
            }
        ];

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        this._state.tasks = [
            {
                id: this.generateId(),
                campaignId: c1Id,
                title: "Pause Creative #3 and launch Video Asset B",
                priority: "high",
                status: "pending",
                reason: "Address the CPA spike from weekend.",
                dueDate: yesterday.toISOString(), // Force overdue
                createdAt: new Date().toISOString()
            }
        ];

        this._state.tests = [
            {
                id: this.generateId(),
                campaignId: c2Id,
                name: "Carousel vs Single Image for Retargeting",
                hypothesis: "Carousels will lower CPA by allowing users to see multiple products from the Fall Sale.",
                variableTested: "Ad Format",
                expectedOutcome: "20% lower CPA natively",
                status: "running",
                result: "",
                conclusion: "",
                createdAt: new Date().toISOString()
            }
        ];

        this._state.learnings = [
            {
                id: this.generateId(),
                campaignId: c1Id,
                title: "Weekend traffic on PMax needs aggressive bid modifiers for this audience",
                context: "Observed consecutive weekend CPA spikes in October.",
                evidenceSource: "Google Ads Time of Day / Day of Week report",
                implication: "Always implement weekend bid-downs during non-promotion periods.",
                date: new Date().toISOString(),
                createdAt: new Date().toISOString()
            }
        ];
    }
};

Store.init();
