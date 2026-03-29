/**
 * Generic Modal Builder Component
 */

 const Components = {
    showModal({ title, content, onSave, saveText = 'Save', cancelText = 'Cancel' }) {
        const container = document.getElementById('modals-container');
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        
        const modalHtml = `
            <div class="modal">
                <div class="modal-header">
                    <div class="modal-title">${Utils.escapeHtml(title)}</div>
                    <button class="modal-close">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-cancel">${Utils.escapeHtml(cancelText)}</button>
                    ${onSave ? `<button class="btn btn-primary btn-save">${Utils.escapeHtml(saveText)}</button>` : ''}
                </div>
            </div>
        `;

        overlay.innerHTML = modalHtml;
        container.appendChild(overlay);

        // Force reflow
        void overlay.offsetWidth;
        overlay.classList.add('open');

        // Auto-focus the first valid input to reduce friction
        setTimeout(() => {
            const firstInput = overlay.querySelector('input:not([type=hidden]):not([disabled]), textarea:not([disabled])');
            if (firstInput) {
                firstInput.focus();
            }
        }, 150); // slight delay after animation

        const closeModal = () => {
            overlay.classList.remove('open');
            setTimeout(() => {
                if(overlay.parentNode) overlay.parentNode.removeChild(overlay);
            }, 200);
        };

        const closeBtn = overlay.querySelector('.modal-close');
        const cancelBtn = overlay.querySelector('.btn-cancel');
        const saveBtn = overlay.querySelector('.btn-save');

        const form = overlay.querySelector('form');
        
        const saveAction = (e) => {
            if (e) e.preventDefault();
            
            // Re-enable disabled select elements temporarily just so their values are accessible if needed,
            // or just ensure we read from disabled dropdowns correctly. native forms don't submit disabled fields, 
            // but we use JS to read .value which works regardless.
            
            // Check native HTML5 form validity if a form exists
            if (form && !form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Let the consumer handle data extraction
            const result = onSave(overlay);
            if (result !== false) {
                closeModal();
            }
        };

        if(closeBtn) closeBtn.addEventListener('click', closeModal);
        if(cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        if(saveBtn && onSave) {
            // Because saveBtn is outside the form, we handle it explicitly
            saveBtn.addEventListener('click', saveAction);
        }
        
        if(form && onSave) {
            form.addEventListener('submit', saveAction);
        }
        
        // Escape to close
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);

        return overlay;
    },

    emptyState(title, message, iconSvg, ctaHtml = '') {
        return `
            <div class="empty-state">
                ${iconSvg ? `<div class="empty-state-icon">${iconSvg}</div>` : ''}
                <div style="font-weight: 500; font-size: 15px; margin-bottom: 4px; color: var(--text-primary);">${Utils.escapeHtml(title)}</div>
                <div style="font-size: 13px; margin-bottom: ${ctaHtml ? 'var(--spacing-3)' : '0'};">${Utils.escapeHtml(message)}</div>
                ${ctaHtml ? `<div>${ctaHtml}</div>` : ''}
            </div>
        `;
    },
    
    // Generates options for campaign select dropdowns
    // filterStatus is optional array of allowed statuses e.g. ['active', 'paused']
    getCampaignOptionsHtml(selectedId = '', filterStatuses = null) {
        const campaigns = Store.getAll('campaigns');
        let options = '<option value="">No linked campaign (General Task)</option>';
        
        // Filter campaigns if statuses are provided
        const filtered = filterStatuses 
            ? campaigns.filter(c => filterStatuses.includes(c.status))
            : campaigns;

        // Group by status
        const groups = {
            'Active': filtered.filter(c => c.status === 'active'),
            'Paused': filtered.filter(c => c.status === 'paused'),
            'Completed': filtered.filter(c => c.status === 'completed'),
            'Deleted': filtered.filter(c => c.status === 'deleted')
        };

        for (const [status, list] of Object.entries(groups)) {
            if (list.length > 0) {
                options += `<optgroup label="${status}">`;
                list.forEach(c => {
                    const selected = c.id === selectedId ? 'selected' : '';
                    options += `<option value="${c.id}" ${selected}>${Utils.escapeHtml(c.name)} (${Utils.escapeHtml(c.company)})</option>`;
                });
                options += `</optgroup>`;
            }
        }

        return options;
    }
};
