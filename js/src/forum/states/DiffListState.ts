import app from 'flarum/forum/app';
import type Post from 'flarum/common/models/Post';
import type { ApiResponsePlural } from 'flarum/common/Store';
import type Diff from '../models/Diff';

export type DiffCache = Record<string, Diff[][]>;

export function getDiffCache(): DiffCache {
  if (!app.cache.diffs) {
    app.cache.diffs = {} as DiffCache;
  }

  return app.cache.diffs as DiffCache;
}

export default class DiffListState {
  post: Post;
  forModal: boolean;
  moreResults: boolean;
  selectedItem: Diff | null;
  loading: boolean;
  onStateChange?: () => void;

  constructor(post: Post, forModal: boolean, moreResults?: boolean, selectedItem: Diff | null = null, onStateChange?: () => void) {
    this.post = post;
    this.forModal = forModal;
    this.moreResults = moreResults || false;
    this.selectedItem = selectedItem;
    this.loading = false;
    this.onStateChange = onStateChange;

    getDiffCache();
  }

  /**
   * Load revisions.
   */
  load(): void {
    const postId = this.post.id();

    // Do not refetch if we already cached revisions for the post.
    // Lazy-loading calls loadMore() when moreResults is true.
    if (postId && getDiffCache()[postId]) {
      this.redrawList();
      return;
    }

    this.loadMore();
  }

  /**
   * Load the next page of revision results.
   */
  loadMore(): Promise<void> | void {
    const postId = this.post.id();
    if (!postId) return;

    const cachedPages = getDiffCache()[postId] || [];
    const totalLoaded = cachedPages.reduce((acc, page) => acc + page.length, 0);

    // Do not fetch again if we already cached all revisions for the post.
    if (totalLoaded > 0 && totalLoaded >= this.post.revisionCount() + 1) {
      return;
    }

    this.loading = true;
    this.redrawList();

    const params: { filter: { post_id: string }; page?: { offset: number } } = {
      filter: { post_id: postId },
    };

    if (totalLoaded > 0) {
      params.page = {
        offset: totalLoaded,
      };
    }

    return app.store
      .find<Diff[]>('diff', params)
      .then((results) => this.parseResults(results))
      .catch(() => {})
      .then(() => {
        this.loading = false;
        this.redrawList();
      });
  }

  /**
   * Parse results and append them to the revision list.
   */
  parseResults(results: ApiResponsePlural<Diff>): ApiResponsePlural<Diff> {
    const postId = this.post.id();
    if (!postId) return results;

    const cache = getDiffCache();
    cache[postId] = cache[postId] || [];

    if (results.length) {
      cache[postId].push(results);
    }

    this.moreResults = !!results.payload?.links?.next;

    return results;
  }

  /**
   * Redraw the list based on parent component.
   */
  redrawList(): void {
    this.onStateChange?.();
    m.redraw();
  }
}
