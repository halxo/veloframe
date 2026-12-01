import type { ImageCache } from '../engine/imageCache';
import { renderSlideToCanvas } from '../engine/renderer';
import { createInitialPresentation } from '../model/themes';
import { cloneSlide, uid, type Presentation } from '../model/types';
import type { EditorStore } from '../state/store';
import type { VeloFrameDB } from '../storage/db';

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

/**
 * Local IndexedDB Presentations Library modal for creating, switching,
 * duplicating, and deleting decks offline.
 */
export class DeckLibraryModal {
  private overlay: HTMLElement;
  private gridEl: HTMLElement;
  private store: EditorStore;
  private db: VeloFrameDB;
  private imageCache: ImageCache;
  private onDeckLoaded: () => void;
  private isOpen = false;

  constructor(
    store: EditorStore,
    db: VeloFrameDB,
    imageCache: ImageCache,
    onDeckLoaded: () => void,
  ) {
    this.store = store;
    this.db = db;
    this.imageCache = imageCache;
    this.onDeckLoaded = onDeckLoaded;

    this.overlay = document.createElement('div');
    this.overlay.className = 'library-backdrop';
    this.overlay.style.display = 'none';

    const dialog = document.createElement('div');
    dialog.className = 'library-dialog';

    const header = document.createElement('div');
    header.className = 'library-header';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.className = 'library-title';
    title.textContent = 'Presentations';
    const sub = document.createElement('p');
    sub.className = 'library-subtitle';
    sub.textContent = 'Saved locally in IndexedDB · Offline-ready';
    titleWrap.append(title, sub);

    const headerActions = document.createElement('div');
    headerActions.className = 'library-header-actions';

    const newBtn = document.createElement('button');
    newBtn.className = 'vf-primary-btn';
    newBtn.textContent = '+ New Presentation';
    newBtn.addEventListener('click', () => {
      void this.createNewDeck();
    });

    const closeBtn = document.createElement('button');
    closeBtn.className = 'vf-icon-btn';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', () => this.close());

    headerActions.append(newBtn, closeBtn);
    header.append(titleWrap, headerActions);

    this.gridEl = document.createElement('div');
    this.gridEl.className = 'library-grid';

    dialog.append(header, this.gridEl);
    this.overlay.appendChild(dialog);
    document.body.appendChild(this.overlay);

    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close();
    });

    window.addEventListener('keydown', (e) => {
      if (this.isOpen && e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });
  }

  public async open(): Promise<void> {
    this.isOpen = true;
    this.overlay.style.display = 'flex';
    await this.db.savePresentation(this.store.presentation);
    await this.refresh();
  }

  public close(): void {
    this.isOpen = false;
    this.overlay.style.display = 'none';
  }

  public async createNewDeck(): Promise<void> {
    await this.db.savePresentation(this.store.presentation);
    const fresh = createInitialPresentation('Untitled Presentation');
    await this.db.savePresentation(fresh);
    this.store.setPresentation(fresh);
    this.onDeckLoaded();
    this.close();
  }

  private async refresh(): Promise<void> {
    const decks = await this.db.listPresentations();
    const frag = document.createDocumentFragment();

    for (const deck of decks) {
      const card = document.createElement('div');
      card.className =
        'library-card' + (deck.id === this.store.presentation.id ? ' active' : '');

      const previewWrap = document.createElement('div');
      previewWrap.className = 'library-preview';

      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 270;
      const ctx = canvas.getContext('2d');
      if (ctx && deck.slides[0]) {
        renderSlideToCanvas(ctx, deck.slides[0], this.imageCache, 480, 270);
      }
      previewWrap.appendChild(canvas);

      const meta = document.createElement('div');
      meta.className = 'library-card-meta';

      const nameEl = document.createElement('div');
      nameEl.className = 'library-card-title';
      nameEl.textContent = deck.title || 'Untitled Presentation';

      const infoEl = document.createElement('div');
      infoEl.className = 'library-card-info';
      infoEl.textContent = `${deck.slides.length} slide${deck.slides.length === 1 ? '' : 's'} · ${formatRelativeTime(deck.updatedAt)}`;

      meta.append(nameEl, infoEl);

      const actions = document.createElement('div');
      actions.className = 'library-card-actions';

      const dupBtn = document.createElement('button');
      dupBtn.className = 'library-mini-btn';
      dupBtn.textContent = 'Duplicate';
      dupBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const copy: Presentation = {
          ...deck,
          id: uid('deck'),
          title: `${deck.title} (Copy)`,
          slides: deck.slides.map((s) => cloneSlide(s)),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await this.db.savePresentation(copy);
        await this.refresh();
      });

      actions.appendChild(dupBtn);

      if (decks.length > 1) {
        const delBtn = document.createElement('button');
        delBtn.className = 'library-mini-btn danger';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await this.db.deletePresentation(deck.id);
          if (deck.id === this.store.presentation.id) {
            const remaining = await this.db.listPresentations();
            if (remaining[0]) {
              this.store.setPresentation(remaining[0]);
              this.onDeckLoaded();
            }
          }
          await this.refresh();
        });
        actions.appendChild(delBtn);
      }

      card.append(previewWrap, meta, actions);
      card.addEventListener('click', () => {
        if (deck.id !== this.store.presentation.id) {
          this.store.setPresentation(deck);
          this.onDeckLoaded();
        }
        this.close();
      });

      frag.appendChild(card);
    }

    this.gridEl.replaceChildren(frag);
  }
}
