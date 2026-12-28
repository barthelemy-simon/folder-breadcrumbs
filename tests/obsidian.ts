/** Just enough of Obsidian for the tests: files, folders and the language. */
export class TFile {
    parent: TFolder;
    basename: string;
    constructor(public path: string) {
        const cut = path.lastIndexOf('/');
        this.parent = new TFolder(cut < 0 ? '/' : path.slice(0, cut));
        this.basename = path.slice(cut + 1).replace(/\.md$/, '');
    }
}

export class TFolder {
    constructor(public path: string) {}
    isRoot = () => this.path === '/';
}

export class Vault {
    private readonly files: Map<string, TFile>;
    constructor(...paths: string[]) {
        this.files = new Map(paths.map((path) => [path, new TFile(path)]));
    }
    getFileByPath = (path: string) => this.files.get(path) ?? null;
}

export const normalizePath = (path: string) => path.replace(/[\\/]+/g, '/').replace(/^\/|\/$/g, '') || '/';

let language = 'en';
export const getLanguage = () => language;
export const setLanguage = (value: string) => void (language = value);

export class Plugin {}
export class PluginSettingTab {}
export class Setting {}
