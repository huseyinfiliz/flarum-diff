import type Post from 'flarum/common/models/Post';
import type { ApiResponsePlural } from 'flarum/common/Store';
import type Diff from '../models/Diff';
export type DiffCache = Record<string, Diff[][]>;
export declare function getDiffCache(): DiffCache;
export default class DiffListState {
    post: Post;
    forModal: boolean;
    moreResults: boolean;
    selectedItem: Diff | null;
    loading: boolean;
    onStateChange?: () => void;
    constructor(post: Post, forModal: boolean, moreResults?: boolean, selectedItem?: Diff | null, onStateChange?: () => void);
    /**
     * Load revisions.
     */
    load(): void;
    /**
     * Load the next page of revision results.
     */
    loadMore(): Promise<void> | void;
    /**
     * Parse results and append them to the revision list.
     */
    parseResults(results: ApiResponsePlural<Diff>): ApiResponsePlural<Diff>;
    /**
     * Redraw the list based on parent component.
     */
    redrawList(): void;
}
