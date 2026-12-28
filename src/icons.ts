import { outOfArchive } from './levels';

export interface FolderIcon {
    icon: string;
    color?: string;
}

const LINE = /^\s*(.+?)\s*:\s*([\w-]+)(?:\s+(#[\da-f]{3,8}))?\s*$/i;

/**
 * The icon of a page in the menu, from the lines of the settings ("Projects: folder #0082C3"). A folder's icon is also
 * that of its subfolders, unless they have their own.
 */
export function iconOf(path: string, lines: string, archive: string): FolderIcon {
    const place = outOfArchive(path, archive);
    let found: FolderIcon = { icon: 'file' };
    let length = 0;
    for (const line of lines.split('\n')) {
        const [, folder, icon, color] = LINE.exec(line) ?? [];
        if (!folder || folder.length <= length || !place.startsWith(`${folder}/`)) continue;
        found = { icon, color };
        length = folder.length;
    }
    return found;
}
