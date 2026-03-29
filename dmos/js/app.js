/**
 * Main App Initialization
 */

 const App = {
    viewContainer: document.getElementById('view-container'),
    pageTitle: document.getElementById('page-title'),
    topbarActions: document.querySelector('.topbar-actions'),

    init() {
        this.defineRoutes();
        this.initMonthSelector();
        this.initUndoRedo();
        Router.init();
    },

    initMonthSelector() {
        const selector = document.getElementById('global-month-selector');
        
        const options = [];
        options.push({ value: 'all', label: 'All Time' });
        
        const now = new Date();
        for (let i = -12; i <= 3; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
            const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            options.push({ value: val, label: label });
        }

        options.sort((a,b) => {
            if(a.value === 'all') return -1;
            if(b.value === 'all') return 1;
            return b.value.localeCompare(a.value);
        });

        selector.innerHTML = options.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        selector.value = Store.getMonthFilter();
        
        selector.addEventListener('change', (e) => {
            Store.setMonthFilter(e.target.value);
            Router.handleRoute(); // re-evaluates current page dynamically
        });
    },

    initUndoRedo() {
        const btnUndo = document.getElementById('btn-undo');
        const btnRedo = document.getElementById('btn-redo');

        btnUndo.addEventListener('click', () => this.performUndo());
        btnRedo.addEventListener('click', () => this.performRedo());

        window.addEventListener('keydown', (e) => {
            const tag = e.target.tagName.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                if (e.shiftKey) {
                    this.performRedo();
                } else {
                    this.performUndo();
                }
                e.preventDefault();
            } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                this.performRedo();
                e.preventDefault();
            }
        });

        this.updateUndoRedoUI();
    },

    performUndo() {
        if (Store.undo()) {
            Utils.showNotification('Undo successful');
            Router.handleRoute();
        }
    },

    performRedo() {
        if (Store.redo()) {
            Utils.showNotification('Redo successful');
            Router.handleRoute();
        }
    },

    updateUndoRedoUI() {
        const btnUndo = document.getElementById('btn-undo');
        const btnRedo = document.getElementById('btn-redo');
        if (!btnUndo || !btnRedo) return;

        if (Store.canUndo()) {
            btnUndo.disabled = false;
            btnUndo.style.color = 'var(--text-primary)';
            btnUndo.style.cursor = 'pointer';
        } else {
            btnUndo.disabled = true;
            btnUndo.style.color = 'var(--text-muted)';
            btnUndo.style.cursor = 'not-allowed';
        }

        if (Store.canRedo()) {
            btnRedo.disabled = false;
            btnRedo.style.color = 'var(--text-primary)';
            btnRedo.style.cursor = 'pointer';
        } else {
            btnRedo.disabled = true;
            btnRedo.style.color = 'var(--text-muted)';
            btnRedo.style.cursor = 'not-allowed';
        }
    },

    setPageTitle(title) {
        this.pageTitle.textContent = title;
    },

    setTopbarActions(htmlStringOrElement) {
        this.topbarActions.innerHTML = '';
        if (typeof htmlStringOrElement === 'string') {
            this.topbarActions.innerHTML = htmlStringOrElement;
        } else if (htmlStringOrElement) {
            this.topbarActions.appendChild(htmlStringOrElement);
        }
    },

    renderView(htmlString) {
        this.viewContainer.innerHTML = htmlString;
    },

    defineRoutes() {
        Router.addRoute('/', () => window.DashboardView.render());
        Router.addRoute('/campaigns', () => window.CampaignsView.render());
        Router.addRoute('/campaigns/:id', (id) => window.CampaignDetailView.render(id));
        Router.addRoute('/logs', () => window.LogsView.render());
        Router.addRoute('/tasks', () => window.TasksView.render());
        Router.addRoute('/calendar', () => window.CalendarView.render());
        Router.addRoute('/tests', () => window.TestsView.render());
        Router.addRoute('/learnings', () => window.LearningsView.render());
        Router.addRoute('/meetings', () => window.MeetingsView.render());
        Router.addRoute('/ops', () => window.OpsView.render());
        Router.addRoute('/review', () => window.ReviewView.render());
        Router.addRoute('/settings', () => window.SettingsView.render());
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
