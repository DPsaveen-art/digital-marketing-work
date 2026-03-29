/**
 * Operational Calendar View
 */

 window.CalendarView = {
    render() {
        App.setPageTitle('Operational Calendar');
        App.setTopbarActions('');

        // Get the focal month
        let focalMonth = Store.getMonthFilter();
        let year, month;
        if (focalMonth === 'all') {
            const now = new Date();
            year = now.getFullYear();
            month = now.getMonth() + 1; // 1-12
        } else {
            [year, month] = focalMonth.split('-').map(Number);
        }

        // Generate grid structure
        const firstDay = new Date(year, month - 1, 1).getDay(); // 0 (Sun) to 6 (Sat)
        const daysInMonth = new Date(year, month, 0).getDate();
        
        const tasks = Store.getAll('tasks');

        let cellsHtml = '';

        // Empty cells for offset
        for (let i = 0; i < firstDay; i++) {
            cellsHtml += `<div class="calendar-cell empty"></div>`;
        }

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && (today.getMonth() + 1) === month;
        const currentDay = today.getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = isCurrentMonth && day === currentDay;
            
            const dayTasks = tasks.filter(t => t.dueDate && t.dueDate.startsWith(dateStr));
            
            let indicatorsHtml = '';
            const pendingTasks = dayTasks.filter(t => t.status !== 'completed');
            const completedTasks = dayTasks.filter(t => t.status === 'completed');

            pendingTasks.forEach(t => {
                const color = t.priority === 'high' ? 'var(--status-danger)' : 'var(--text-primary)';
                indicatorsHtml += `<div class="calendar-bullet" style="background: ${color};"></div>`;
            });

            completedTasks.forEach(t => {
                indicatorsHtml += `<div class="calendar-bullet" style="background: transparent; border: 1px solid var(--text-secondary); opacity: 0.5;"></div>`;
            });

            const encodedTasks = encodeURIComponent(JSON.stringify(dayTasks));
            
            cellsHtml += `
                <div class="calendar-cell ${isToday ? 'today' : ''}" onclick="window.CalendarView.openDayDetail('${dateStr}', decodeURIComponent('${encodedTasks}'))">
                    <div class="calendar-date-number">${day}</div>
                    <div class="calendar-indicators">
                        ${indicatorsHtml}
                    </div>
                </div>
            `;
        }

        const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        const html = `
            <div style="margin-bottom: var(--spacing-4); display: flex; justify-content: space-between; align-items: center;">
                <div class="section-title" style="margin: 0;">${monthName}</div>
                ${focalMonth === 'all' ? `<span class="badge badge-neutral" style="font-size:11px; background:#e5e5ea; color:var(--text-primary);">Operating Month</span>` : ''}
            </div>

            <div class="calendar-grid">
                <div class="calendar-header-cell">Sun</div>
                <div class="calendar-header-cell">Mon</div>
                <div class="calendar-header-cell">Tue</div>
                <div class="calendar-header-cell">Wed</div>
                <div class="calendar-header-cell">Thu</div>
                <div class="calendar-header-cell">Fri</div>
                <div class="calendar-header-cell">Sat</div>
                
                ${cellsHtml}
            </div>
        `;

        App.renderView(html);
    },

    openDayDetail(dateStr, encodedTasksStr) {
        const tasks = JSON.parse(encodedTasksStr);
        // Correct timezone edge cases by splitting securely
        const parts = dateStr.split('-');
        const formattedDate = new Date(parts[0], parts[1]-1, parts[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        
        let contentHtml = '';

        if (tasks.length === 0) {
            contentHtml = Components.emptyState('Clear Schedule', 'No tasks scheduled or due on this day.', '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>');
        } else {
            contentHtml = `<div class="card" style="padding: 0; box-shadow:none;">`;
            tasks.sort((a,b) => {
                if(a.status === 'completed' && b.status !== 'completed') return 1;
                if(a.status !== 'completed' && b.status === 'completed') return -1;
                return 0;
            }).forEach(t => {
                const isCompleted = t.status === 'completed';
                const c = Store.getById('campaigns', t.campaignId);
                
                contentHtml += `
                    <div class="list-item" style="padding: 16px; border-bottom: 1px solid var(--border-light); ${isCompleted ? 'opacity: 0.6; text-decoration: line-through;' : ''}">
                        <div class="list-item-content">
                            <div class="list-item-title" style="font-weight: 600; ${t.priority==='high' && !isCompleted ? 'color: var(--status-danger);' : ''}">${Utils.escapeHtml(t.title)}</div>
                            <div class="list-item-meta" style="margin-top: 4px;">
                                ${c ? `<span class="badge badge-neutral" style="font-size:10px;">${Utils.escapeHtml(c.name)}</span>` : ''}
                                <span style="font-weight:500;">P${t.priority}</span>
                                ${isCompleted ? `<span style="color:var(--status-healthy)">✓ Completed</span>` : ''}
                            </div>
                        </div>
                        <div>
                            <button class="btn" style="padding: 4px 8px; font-size: 12px;" onclick="document.querySelector('.modal-close').click(); setTimeout(() => { window.TasksView.openModal('${t.id}')}, 100)">Edit...</button>
                        </div>
                    </div>
                `;
            });
            contentHtml += `</div>`;
        }

        Components.showModal({
            title: `Tasks: ${formattedDate}`,
            content: contentHtml,
            onSave: null
        });

        // Hide the save button since this is an inspector
        const modalFooter = document.querySelector('.modal-footer');
        if (modalFooter) modalFooter.style.display = 'none';
    }
};
