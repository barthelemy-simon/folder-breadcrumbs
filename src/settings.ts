import { type App, normalizePath, PluginSettingTab, Setting } from 'obsidian';
import type FolderBreadcrumbs from './main';
import { type Language, texts } from './texts';

export interface Settings {
    /** Path of the home page, without ".md"; '' for none. */
    home: string;
    /** Path of the archive folder; '' for none. */
    archive: string;
    /** One folder a line: "Projects: folder #0082C3". */
    icons: string;
    language: Language;
}

export const DEFAULTS: Settings = { home: '', archive: '', icons: '', language: 'auto' };

/** The saved settings, with the default for whatever is missing or unusable. */
export function readSettings(saved: unknown): Settings {
    const { home, archive, icons, language } = (saved ?? {}) as Partial<Record<keyof Settings, unknown>>;
    return {
        home: readPath(home).replace(/\.md$/i, ''),
        archive: readPath(archive),
        icons: typeof icons === 'string' ? icons : DEFAULTS.icons,
        language: language === 'en' || language === 'fr' ? language : DEFAULTS.language,
    };
}

function readPath(value: unknown): string {
    const path = typeof value === 'string' && value.trim() ? normalizePath(value.trim()) : '';
    return path === '/' ? '' : path;
}

export class SettingsTab extends PluginSettingTab {
    constructor(
        app: App,
        private readonly plugin: FolderBreadcrumbs,
    ) {
        super(app, plugin);
    }

    display(): void {
        const { containerEl, plugin } = this;
        const t = texts(plugin.settings.language);
        containerEl.empty();
        new Setting(containerEl)
            .setName(t.homePage)
            .setDesc(t.homePageInfo)
            .addText((text) => text.setValue(plugin.settings.home).onChange((home) => plugin.change({ home })));
        new Setting(containerEl)
            .setName(t.archive)
            .setDesc(t.archiveInfo)
            .addText((text) => text.setValue(plugin.settings.archive).onChange((archive) => plugin.change({ archive })));
        new Setting(containerEl)
            .setName(t.icons)
            .setDesc(t.iconsInfo)
            .addTextArea((text) =>
                text
                    .setPlaceholder(t.iconsExample)
                    .setValue(plugin.settings.icons)
                    .onChange((icons) => plugin.change({ icons })),
            );
        new Setting(containerEl)
            .setName(t.language)
            .setDesc(t.languageInfo)
            .addDropdown((dropdown) =>
                dropdown
                    .addOptions({ auto: t.automatic, en: 'English', fr: 'Français' })
                    .setValue(plugin.settings.language)
                    .onChange(async (language) => {
                        await plugin.change({ language: language as Language });
                        this.display();
                    }),
            );
    }
}
