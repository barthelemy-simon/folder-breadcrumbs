import { describe, expect, it } from 'vitest';
import { levelsOf, pageOf, pagesAbove } from '../src/levels';
import { Vault } from './obsidian';

const vault = new Vault(
    'Home.md',
    'Projects/Projects.md',
    'Projects/House/House.md',
    'Projects/House/Garden/Garden.md',
    'Projects/House/Garden/Plants.md',
    'Projects/House/Photos/Front.md',
    'Files/Scans/Bill.md',
    'Archive/Projects/House/Old roof/Old roof.md',
    'Archive/Projects/House/Old roof/Quote.md',
    'Archive/Projects/House/Letter.md',
    'Archive/Gone/Note.md',
);
const note = (path: string) => vault.getFileByPath(path) as never;
const levels = (path: string) =>
    levelsOf(vault as never, note(path), 'Archive').map(({ page, hidden }) => (hidden ? 'hidden' : (page?.path ?? 'none')));
const above = (path: string, archive = 'Archive') => pagesAbove(vault as never, note(path), archive).map((page) => page.path);

describe('levelsOf', () => {
    it('gives the page of each folder', () => {
        expect(levels('Projects/House/Garden/Plants.md')).toEqual([
            'Projects/Projects.md',
            'Projects/House/House.md',
            'Projects/House/Garden/Garden.md',
        ]);
    });

    it('is empty at the root of the vault', () => {
        expect(levels('Home.md')).toEqual([]);
    });

    it("hides the folder of a page named like it, which would show its name twice", () => {
        expect(levels('Projects/House/House.md')).toEqual(['Projects/Projects.md', 'hidden']);
    });

    it('hides a folder without a page below one that has a page', () => {
        expect(levels('Projects/House/Photos/Front.md')).toEqual(['Projects/Projects.md', 'Projects/House/House.md', 'hidden']);
    });

    it('keeps folders without a page when nothing above them has one', () => {
        expect(levels('Files/Scans/Bill.md')).toEqual(['none', 'none']);
    });

    it('leads from an archived folder to its page, or to the folder it came from', () => {
        expect(levels('Archive/Projects/House/Old roof/Quote.md')).toEqual([
            'none',
            'Projects/Projects.md',
            'Projects/House/House.md',
            'Archive/Projects/House/Old roof/Old roof.md',
        ]);
    });
});

describe('pageOf', () => {
    it('finds nothing for an archived folder that is no longer anywhere', () => {
        expect(pageOf(vault as never, 'Archive/Gone', 'Archive')).toBeNull();
    });

    it('treats the archive like any other folder without the setting', () => {
        expect(pageOf(vault as never, 'Archive/Projects/House', '')).toBeNull();
    });
});

describe('pagesAbove', () => {
    it('lists the pages from the top, without the note itself', () => {
        expect(above('Projects/House/Garden/Garden.md')).toEqual(['Projects/Projects.md', 'Projects/House/House.md']);
        expect(above('Archive/Projects/House/Old roof/Old roof.md')).toEqual(['Projects/Projects.md', 'Projects/House/House.md']);
        expect(above('Archive/Projects/House/Letter.md')).toEqual(['Projects/Projects.md', 'Projects/House/House.md']);
        expect(above('Archive/Projects/House/Letter.md', '')).toEqual([]);
        expect(above('Home.md')).toEqual([]);
    });
});
