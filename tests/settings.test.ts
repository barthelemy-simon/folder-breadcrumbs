import { describe, expect, it } from 'vitest';
import { iconOf } from '../src/icons';
import { DEFAULTS, readSettings } from '../src/settings';
import { texts } from '../src/texts';
import { setLanguage } from './obsidian';

describe('iconOf', () => {
    const lines = 'Projects: folder #0082C3\n\nnot a line\nProjects/House : lucide-house\nLists: list-checks #E67E22';
    const icon = (path: string) => iconOf(path, lines, 'Archive');

    it('takes the icon of the nearest folder that has one', () => {
        expect(icon('Projects/Projects.md')).toEqual({ icon: 'folder', color: '#0082C3' });
        expect(icon('Projects/Work/Work.md')).toEqual({ icon: 'folder', color: '#0082C3' });
        expect(icon('Projects/House/Garden/Garden.md')).toEqual({ icon: 'lucide-house', color: undefined });
    });

    it('is the same in the archive', () => {
        expect(icon('Archive/Lists/Old/Old.md')).toEqual({ icon: 'list-checks', color: '#E67E22' });
    });

    it('falls back to a file', () => {
        expect(icon('Projects old/Page.md')).toEqual({ icon: 'file' });
        expect(iconOf('Projects/Projects.md', '', '')).toEqual({ icon: 'file' });
    });
});

describe('readSettings', () => {
    it('falls back to the defaults', () => {
        expect(readSettings(null)).toEqual(DEFAULTS);
        expect(readSettings({ home: 3, archive: ' / ', icons: null, language: 'de' })).toEqual(DEFAULTS);
    });

    it('accepts paths as people write them', () => {
        expect(readSettings({ home: ' /Start/Home.md ', archive: 'Old/Archive/', icons: 'A: b', language: 'fr' })).toEqual({
            home: 'Start/Home',
            archive: 'Old/Archive',
            icons: 'A: b',
            language: 'fr',
        });
    });
});

describe('texts', () => {
    it("follow Obsidian's language, unless one is chosen", () => {
        setLanguage('fr');
        expect(texts('auto').up).toBe('Aller à la page au-dessus');
        setLanguage('de');
        expect(texts('auto').up).toBe('Go to the page above');
        expect(texts('fr').up).toBe('Aller à la page au-dessus');
    });
});
