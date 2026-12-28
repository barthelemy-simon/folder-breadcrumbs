import { type App, Menu, type MenuPositionDef, Platform, type TFile } from 'obsidian';
import { type FolderIcon, iconOf } from './icons';
import type { Settings } from './settings';

/** The levels above `note`, from the home page to the nearest one, then the note itself. */
export function showLevels(
    app: App,
    settings: Settings,
    { home, pages, note, command }: { home: TFile | null; pages: TFile[]; note: TFile; command: string },
): void {
    const menu = new Menu();
    const add = (page: TFile, { icon, color }: FolderIcon) =>
        menu.addItem((item) => {
            item.setTitle(page.basename).setIcon(icon);
            if (page === note) item.setDisabled(true);
            else item.onClick(() => app.workspace.getLeaf(false).openFile(page));
            // Not in the API: without it, the icon keeps the colour of the text.
            const { iconEl } = item as { iconEl?: HTMLElement };
            if (color) iconEl?.style.setProperty('color', color);
        });
    if (home) add(home, { icon: 'home' });
    for (const page of pages) add(page, iconOf(page.path, settings.icons, settings.archive));
    add(note, { icon: 'file-text' });
    menu.showAtPosition(positionOf(app, command));
}

/** Above its button in the phone's navigation bar, else under the path, else in the middle of the window. */
function positionOf(app: App, command: string): MenuPositionDef {
    const { innerWidth, innerHeight } = activeWindow;
    if (Platform.isPhone) {
        const { getConfig } = app.vault as { getConfig?: (name: string) => unknown };
        const buttons = getConfig?.call(app.vault, 'mobileNavbarCommands');
        const rank = Array.isArray(buttons) ? buttons.indexOf(command) : -1;
        if (rank >= 0) {
            // Obsidian draws this bar with iOS: 28 px on its left, 52 px for each button.
            const height = activeDocument.body.style.getPropertyValue('--native-toolbar-clearance');
            const y = innerHeight - (parseFloat(height) || 76);
            return { x: 28 + 52 * rank, y, width: 52, overlap: true, left: true };
        }
    }
    const path = app.workspace.getMostRecentLeaf()?.view.containerEl.querySelector('.view-header-title-parent');
    const { left, bottom, width } = path?.getBoundingClientRect() ?? { left: 0, bottom: 0, width: 0 };
    return width ? { x: left, y: bottom + 4 } : { x: innerWidth / 2, y: innerHeight / 3 };
}
