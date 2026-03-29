/**
 * Settings View
 */
window.SettingsView = {
    render() {
        App.setPageTitle('Settings');
        App.setTopbarActions('');

        const html = `
            <div class="settings-container" style="max-width: 800px; margin: 0 auto; padding-top: 24px;">
                <div class="card" style="margin-bottom: 24px;">
                    <h3 style="margin-bottom: 16px; font-size: 16px; font-weight: 600;">Data Management</h3>
                    <p style="color: var(--text-muted); font-size: 14px; margin-bottom: 24px;">
                        DM OS stores your data entirely in your local browser. To ensure you don't lose data if you clear your browser cache, 
                        or to move your data to a new device, you can export and import full backups here.
                    </p>
                    
                    <div style="display: flex; flex-direction: column; gap: 20px;">
                        
                        <!-- Export Section -->
                        <div style="display: flex; align-items: flex-start; gap: 16px; padding: 16px; border: 1px solid var(--border-color); border-radius: 8px;">
                            <div style="color: var(--text-primary); padding-top: 2px;">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            </div>
                            <div style="flex: 1;">
                                <h4 style="margin-bottom: 4px; font-size: 15px;">Export Data</h4>
                                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 12px;">Download a complete JSON backup of all your campaigns, logs, tasks, and notes.</p>
                                <button id="btn-export-data" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 6px;">
                                    Download Backup
                                </button>
                            </div>
                        </div>

                        <!-- Import Section -->
                        <div style="display: flex; align-items: flex-start; gap: 16px; padding: 16px; border: 1px solid var(--border-color); border-radius: 8px;">
                            <div style="color: var(--text-primary); padding-top: 2px;">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                            </div>
                            <div style="flex: 1;">
                                <h4 style="margin-bottom: 4px; font-size: 15px;">Import Data</h4>
                                <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 12px;">Restore your data from a previous JSON backup. <strong>Warning: This will permanently overwrite all current data.</strong></p>
                                
                                <input type="file" id="file-import-data" accept=".json" style="display: none;">
                                <button id="btn-trigger-import" class="btn border-only" style="display: inline-flex; align-items: center; gap: 6px;">
                                    Upload Backup JSON
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;

        App.renderView(html);
        this.attachEvents();
    },

    attachEvents() {
        const btnExport = document.getElementById('btn-export-data');
        const btnTriggerImport = document.getElementById('btn-trigger-import');
        const fileInput = document.getElementById('file-import-data');

        if (btnExport) {
            btnExport.addEventListener('click', () => {
                Store.exportData();
                Utils.showNotification('Backup exported successfully.');
            });
        }

        if (btnTriggerImport && fileInput) {
            btnTriggerImport.addEventListener('click', () => {
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                if (!window.confirm("Are you sure? This will permanently overwrite all your current DM OS data with the contents of this backup file.")) {
                    fileInput.value = ''; // clear selection
                    return;
                }

                const reader = new FileReader();
                reader.onload = (event) => {
                    const result = Store.importData(event.target.result);
                    if (result.success) {
                        Utils.showNotification('Data imported successfully. Refreshing view...');
                        Router.navigate('#/');
                    } else {
                        Utils.showNotification(result.message, 'error');
                    }
                    fileInput.value = ''; // clear selection
                };
                reader.onerror = () => {
                    Utils.showNotification('Failed to read file.', 'error');
                    fileInput.value = '';
                };
                
                reader.readAsText(file);
            });
        }
    }
};
