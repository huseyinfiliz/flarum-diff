import Component, { type ComponentAttrs } from 'flarum/common/Component';
import type Mithril from 'mithril';
import type DiffListState from '../states/DiffListState';
export interface IDiffListAttrs extends ComponentAttrs {
    state: DiffListState;
}
/**
 * The `DiffList` component displays a list of the post's revisions.
 * It is used inside both DiffDropdown and DiffModal.
 */
export default class DiffList extends Component<IDiffListAttrs> {
    $scrollParent: JQuery<HTMLElement> | JQuery<Window>;
    scrollHandler: () => void;
    view(): Mithril.Vnode;
    oncreate(vnode: Mithril.VnodeDOM<IDiffListAttrs, this>): void;
    onremove(): void;
    /**
     * Toggle the deleted revision's metadata sub-button.
     */
    toggleSubDiff(id: string): void;
}
