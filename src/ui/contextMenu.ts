import type { EditorStore } from '../state/store';

interface ContextMenuAction {
  label: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  run: () => void;
}

/**
 * Zero-lag right-click context menu for canvas objects and empty stage.
 */
export class CanvasContextMenu {
  private menuEl: HTMLElement;
  private store: EditorStore;

  constructor(store: EditorStore) {
    this.store = store;
    this.menuEl = document.createElement('div');
    this.menuEl.className = 'vf-context-menu';
    this.menuEl.style.display = 'none';
    document.body.appendChild(this.menuEl);

    window.addEventListener('pointerdown', (e) => {
      if (!this.menuEl.contains(e.target as Node)) {
        this.close();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
    window.addEventListener('resize', () => this.close());
  }

  public open(clientX: number, clientY: number): void {
    const selected = this.store.getSelectedNodes();
    const hasSelection = selected.length > 0;
    const isMulti = selected.length > 1;
    const allGrouped =
      isMulti &&
      selected[0].groupId !== null &&
      selected.every((n) => n.groupId === selected[0].groupId);
    const anyLocked = selected.some((n) => n.locked);

    const groups: ContextMenuAction[][] = [];

    if (hasSelection) {
      groups.push([
        { label: 'Cut', shortcut: '⌘X', run: () => this.store.cutSelection() },
        { label: 'Copy', shortcut: '⌘C', run: () => this.store.copySelection() },
        { label: 'Paste', shortcut: '⌘V', run: () => this.store.pasteClipboard() },
        { label: 'Duplicate', shortcut: '⌘D', run: () => this.store.duplicateSelection() },
      ]);
      groups.push([
        { label: 'Bring Forward', shortcut: ']', run: () => this.store.reorderLayer('forward') },
        { label: 'Send Backward', shortcut: '[', run: () => this.store.reorderLayer('backward') },
        { label: 'Bring to Front', shortcut: '⇧]', run: () => this.store.reorderLayer('front') },
        { label: 'Send to Back', shortcut: '⇧[', run: () => this.store.reorderLayer('back') },
      ]);
      const arrangeGroup: ContextMenuAction[] = [];
      if (isMulti) {
        arrangeGroup.push({
          label: allGrouped ? 'Ungroup' : 'Group',
          shortcut: '⌘G',
          run: () => this.store.toggleGroupSelection(),
        });
      }
      arrangeGroup.push({
        label: anyLocked ? 'Unlock' : 'Lock Position',
        run: () => this.store.toggleLockSelection(),
      });
      groups.push(arrangeGroup);
      groups.push([
        {
          label: 'Delete',
          shortcut: 'Del',
          danger: true,
          run: () => this.store.deleteSelectedNodes(),
        },
      ]);
    } else {
      groups.push([
        { label: 'Paste', shortcut: '⌘V', run: () => this.store.pasteClipboard() },
        {
          label: 'Select All',
          shortcut: '⌘A',
          run: () =>
            this.store.selectNodes(
              this.store.getActiveSlide().nodes.map((n) => n.id),
              false,
            ),
        },
      ]);
      groups.push([
        { label: 'New Slide', shortcut: '⌘M', run: () => this.store.addSlide('title-body') },
        { label: 'Duplicate Slide', run: () => this.store.duplicateSlide() },
      ]);
    }

    const frag = document.createDocumentFragment();
    groups.forEach((group, gIdx) => {
      if (gIdx > 0) {
        const sep = document.createElement('div');
        sep.className = 'vf-dropdown-sep';
        frag.appendChild(sep);
      }
      for (const action of group) {
        const btn = document.createElement('button');
        btn.className = 'vf-context-item' + (action.danger ? ' danger' : '');
        btn.disabled = Boolean(action.disabled);

        const lbl = document.createElement('span');
        lbl.textContent = action.label;
        btn.appendChild(lbl);

        if (action.shortcut) {
          const kbd = document.createElement('span');
          kbd.className = 'vf-context-kbd';
          kbd.textContent = action.shortcut;
          btn.appendChild(kbd);
        }

        btn.addEventListener('click', () => {
          this.close();
          action.run();
        });
        frag.appendChild(btn);
      }
    });

    this.menuEl.replaceChildren(frag);
    this.menuEl.style.display = 'flex';

    const rect = this.menuEl.getBoundingClientRect();
    const x = Math.min(clientX, window.innerWidth - rect.width - 8);
    const y = Math.min(clientY, window.innerHeight - rect.height - 8);
    this.menuEl.style.left = `${Math.max(8, x)}px`;
    this.menuEl.style.top = `${Math.max(8, y)}px`;
  }

  public close(): void {
    this.menuEl.style.display = 'none';
  }
}
