import type { TFile, Vault } from 'obsidian';

/** One folder above a note. `hidden`: showing it would add nothing to the path. */
export interface Level {
    page: TFile | null;
    hidden: boolean;
}

/** `archive` without a slash at the end; '' if there is none. */
export const outOfArchive = (path: string, archive: string): string =>
    archive && path.startsWith(`${archive}/`) ? path.slice(archive.length + 1) : path;

/** The note named like its folder, inside it. An archived folder without one leads to the folder it came from. */
export function pageOf(vault: Vault, folder: string, archive: string): TFile | null {
    const page = vault.getFileByPath(`${folder}/${folder.split('/').pop()}.md`);
    if (page) return page;
    const origin = outOfArchive(folder, archive);
    return origin === folder ? null : pageOf(vault, origin, archive);
}

/**
 * The folders of a note, from the top, one for each that Obsidian shows. Hidden: the last one if the note is named like
 * it, and a folder without a page below one that has a page, since there's nothing to open.
 */
export function levelsOf(vault: Vault, note: TFile, archive: string): Level[] {
    if (!note.parent || note.parent.isRoot()) return [];
    const names = note.parent.path.split('/');
    const pages = names.map((_, rank) => pageOf(vault, names.slice(0, rank + 1).join('/'), archive));
    return pages.map((page, rank) => ({
        page,
        hidden:
            (rank === names.length - 1 && names[rank] === note.basename) ||
            (!page && rank > 0 && pages[rank - 1] !== null),
    }));
}

/** The pages above a note, from the top, without the home page. */
export const pagesAbove = (vault: Vault, note: TFile, archive: string): TFile[] =>
    levelsOf(vault, note, archive).flatMap(({ page }) => (page && page !== note ? [page] : []));
