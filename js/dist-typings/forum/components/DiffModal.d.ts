import Modal, { type IInternalModalAttrs } from 'flarum/common/components/Modal';
import type Mithril from 'mithril';
import type { DiffComparison } from '../models/Diff';
import type DiffListState from '../states/DiffListState';
type DiffContentType = 'inline' | 'sideBySide' | 'combined' | 'preview';
export interface IDiffModalAttrs extends IInternalModalAttrs {
    listState: DiffListState;
}
/**
 * The `DiffModal` component displays revision comparisons, previews, rollback, and delete controls.
 */
export default class DiffModal extends Modal<IDiffModalAttrs> {
    contentType: DiffContentType;
    showing: boolean;
    diffId: string | undefined;
    comparisonBetween: DiffComparison | null;
    oninit(vnode: Mithril.Vnode<IDiffModalAttrs, this>): void;
    protected getPreferredRenderer(): DiffContentType;
    protected parseComparison(): DiffComparison | null;
    protected getRollbackLabel(): Mithril.Children;
    className(): string;
    title(): Mithril.Children;
    oncreate(vnode: Mithril.VnodeDOM<IDiffModalAttrs, this>): void;
    onupdate(): void;
    config(): void;
    view(): JSX.Element;
    content(): Mithril.Children;
    /**
     * Smoothly scroll to the selected revision.
     */
    onready(): void;
    /**
     * Show success and error alerts for rollback and delete operations.
     */
    showAlert(type: 'success' | 'error', key: 'rollback' | 'delete'): void;
    /**
     * Render diff HTML produced by jfcherng/php-diff, which escapes all plain-text inputs.
     */
    renderHtml(content: string | null): Mithril.Children;
    getCurrentDiffHtml(): string | null;
    setDiffContent(contentType: DiffContentType): void;
    getInfoContent(preview?: boolean): string;
}
export {};
