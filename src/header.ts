import { type App, FileView, Keymap, type TFile, type WorkspaceLeaf } from 'obsidian';
import { levelsOf } from './levels';
import type { Settings } from './settings';

const LEVEL = 'view-header-breadcrumb';
const SEPARATOR = 'view-header-breadcrumb-separator';
const HOME = 'folder-breadcrumbs-home';

/**
 * The path at the top of each pane. Its elements aren't in Obsidian's API: if an update changes them, nothing is found
 * and the path stays as Obsidian draws it.
 */
export class Header {
    /** The paths already listened to. */
    private readonly known = new WeakSet<Element>();

    constructor(
        private readonly app: App,
        private readonly settings: () => Settings,
        private readonly home: () => TFile | null,
        private readonly listen: (path: HTMLElement, onClick: (event: MouseEvent) => void) => void,
    ) {}

    drawAll(): void {
        this.eachPath((path, view) => this.draw(path, view));
    }

    clear(): void {
        this.eachPath((path) => {
            removeHome(path);
            for (const level of foldersIn(path)) show(level, true);
        });
    }

    private eachPath(each: (path: HTMLElement, view: FileView) => void): void {
        this.app.workspace.iterateAllLeaves(({ view }) => {
            if (!(view instanceof FileView) || !view.navigation) return;
            const path = view.containerEl.querySelector<HTMLElement>('.view-header-title-parent');
            if (path) each(path, view);
        });
    }

    private draw(path: HTMLElement, view: FileView): void {
        if (!this.known.has(path)) {
            this.known.add(path);
            this.listen(path, (event) => this.click(path, view, event));
        }
        const { file } = view;
        const home = this.home();
        this.drawHome(path, home && file && file !== home ? home.basename : null);
        if (!file) return;
        const levels = levelsOf(this.app.vault, file, this.settings().archive);
        foldersIn(path).forEach((level, rank) => show(level, !levels[rank]?.hidden));
    }

    /** Obsidian writes the path again for each note, without this level. Left alone if it's right: it may be being clicked. */
    private drawHome(path: HTMLElement, name: string | null): void {
        const shown = path.querySelector(`.${HOME}`)?.textContent ?? null;
        if (shown === name) return;
        removeHome(path);
        if (name === null) return;
        path.prepend(
            createSpan({ cls: [LEVEL, HOME], text: name }),
            createSpan({ cls: [SEPARATOR, HOME], text: '/' }),
        );
    }

    private click(path: HTMLElement, view: FileView, event: MouseEvent): void {
        const level = (event.target as Element).closest(`.${LEVEL}`);
        if (!level || !view.file) return;
        const page = level.classList.contains(HOME)
            ? this.home()
            : levelsOf(this.app.vault, view.file, this.settings().archive)[foldersIn(path).indexOf(level)]?.page;
        // Without a page, Obsidian does what it always does: it shows the folder in the file explorer.
        if (!page) return;
        event.stopPropagation();
        event.preventDefault();
        void this.open(page, view.leaf, event);
    }

    private async open(page: TFile, leaf: WorkspaceLeaf, event: MouseEvent): Promise<void> {
        const elsewhere = Keymap.isModEvent(event);
        await (elsewhere ? this.app.workspace.getLeaf(elsewhere) : leaf).openFile(page);
    }
}

/** The folders shown by Obsidian. */
const foldersIn = (path: HTMLElement): Element[] => [...path.querySelectorAll(`.${LEVEL}:not(.${HOME})`)];

const removeHome = (path: HTMLElement): void => path.querySelectorAll(`.${HOME}`).forEach((element) => element.remove());

/** Shows or hides a folder and the slash after it. */
function show(level: Element, visible: boolean): void {
    for (const element of [level, level.nextElementSibling]) {
        element?.classList.toggle('folder-breadcrumbs-hidden', !visible);
    }
}
