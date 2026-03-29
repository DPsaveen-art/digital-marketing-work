/**
 * Vanilla JS Hash Router
 */
const Router = {
    routes: [],
    root: '/',

    init() {
        window.addEventListener('hashchange', this.handleRoute.bind(this));
        // Also handle the first load
        window.addEventListener('load', this.handleRoute.bind(this));
    },

    addRoute(pattern, callback) {
        this.routes.push({
            pattern: new RegExp('^' + pattern.replace(/:[^\s/]+/g, '([^/]+)') + '$'),
            callback: callback,
            originalPattern: pattern
        });
    },

    handleRoute() {
        let path = window.location.hash.slice(1) || '/';
        
        // 1. FORCE CLEAN VIEW RESET ON ROUTE CHANGE
        // This physically destroys the old DOM immediately before resolving the new route.
        const container = document.getElementById('view-container');
        const actions = document.querySelector('.topbar-actions');
        if (container) container.innerHTML = '';
        if (actions) actions.innerHTML = '';

        let matchFound = false;
        
        for (let i = 0; i < this.routes.length; i++) {
            const route = this.routes[i];
            const match = path.match(route.pattern);
            
            if (match) {
                // Extract params
                const params = match.slice(1);
                route.callback.apply(null, params);
                matchFound = true;
                this.updateActiveNav(path, route.originalPattern);
                break;
            }
        }

        if (!matchFound) {
            // Default to dashboard
            window.location.hash = '#/';
        }
    },

    updateActiveNav(path, pattern) {
        // Simple nav update based on exact route matching for main tabs
        document.querySelectorAll('.sidebar-nav .nav-item').forEach(el => {
            el.classList.remove('active');
            let baseRoute = '/' + path.split('/')[1];
            if (path === '/') baseRoute = '/';
            if (el.dataset.route === baseRoute) {
                el.classList.add('active');
            }
        });
    },

    navigate(path) {
        window.location.hash = path;
    }
};
