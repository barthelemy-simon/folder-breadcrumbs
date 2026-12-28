import { Plugin, type TFile } from 'obsidian';
import { Header } from './header';
import { pagesAbove } from './levels';
import { showLevels } from './menu';
import { DEFAULTS, readSettings, type Settings, SettingsTab } from './settings';
import { texts } from './texts';

export default class FolderBreadcrumbs extends Plugin {
    settings: Settings = DEFAULTS;
    private header!: Header;

    async onload(): Promise<void> {
        this.settings = readSettings(await this.loadData());
        this.header = new Header(
            this.app,
            () => this.settings,
            () => this.home(),
            (path, onClick) => this.registerDomEvent(path, 'click', onClick, { capture: true }),
        );
        this.addSettingTab(new SettingsTab(this.app, this));
        this.addCommands();

        const { workspace, vault } = this.app;
        const drawAll = () => this.header.drawAll();
        this.registerEvent(workspace.on('file-open', drawAll));
        this.registerEvent(workspace.on('active-leaf-change', drawAll));
        this.registerEvent(workspace.on('layout-change', drawAll));
        // Once Obsidian has written the path of the renamed note again.
        this.registerEvent(vault.on('rename', () => window.setTimeout(drawAll)));
        workspace.onLayoutReady(drawAll);
        this.register(() => this.header.clear());
    }

    /** The settings file was changed by another device. */
    async onExternalSettingsChange(): Promise<void> {
        this.settings = readSettings(await this.loadData());
        this.header.drawAll();
    }

    async change(changes: Partial<Settings>): Promise<void> {
        this.settings = readSettings({ ...this.settings, ...changes });
        this.header.drawAll();
        await this.saveData(this.settings);
    }

    private home(): TFile | null {
        return this.settings.home ? this.app.vault.getFileByPath(`${this.settings.home}.md`) : null;
    }

    private addCommands(): void {
        const t = texts(this.settings.language);
        this.addCommand({
            id: 'home',
            name: t.home,
            icon: 'lucide-home',
            checkCallback: (checking) => {
                const home = this.home();
                if (home && !checking) this.open(home);
                return home !== null;
            },
        });
        this.addCommand({ id: 'up', name: t.up, icon: 'lucide-corner-left-up', callback: () => this.goUp() });
        this.addCommand({ id: 'levels', name: t.levels, icon: 'lucide-folder-tree', callback: () => this.showLevels() });
    }

    /** The pages above the open note, without the home page. */
    private above(): TFile[] {
        const note = this.app.workspace.getActiveFile();
        return note ? pagesAbove(this.app.vault, note, this.settings.archive) : [];
    }

    private goUp(): void {
        const page = this.above().pop() ?? this.home();
        if (page) this.open(page);
    }

    private showLevels(): void {
        const note = this.app.workspace.getActiveFile();
        const pages = this.above();
        // Only one place to go: no need to choose.
        if (!note || pages.length === 0) return this.goUp();
        showLevels(this.app, this.settings, { home: this.home(), pages, note, command: `${this.manifest.id}:levels` });
    }

    private open(page: TFile): void {
        void this.app.workspace.getLeaf(false).openFile(page);
    }
}
