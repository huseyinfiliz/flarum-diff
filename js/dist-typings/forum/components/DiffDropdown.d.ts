import Dropdown, { type IDropdownAttrs } from 'flarum/common/components/Dropdown';
import type Post from 'flarum/common/models/Post';
import type Mithril from 'mithril';
import DiffListState from '../states/DiffListState';
export interface IDiffDropdownAttrs extends IDropdownAttrs {
    post: Post;
    onStateChange?: () => void;
}
/**
 * The `DiffDropdown` component is the entrance point for this extension.
 * It renders the "Edited" button and wraps the DiffList menu.
 */
export default class DiffDropdown extends Dropdown<IDiffDropdownAttrs> {
    post: Post;
    listState: DiffListState;
    static initAttrs(attrs: IDropdownAttrs): void;
    oninit(vnode: Mithril.Vnode<IDiffDropdownAttrs, this>): void;
    getButton(children: Mithril.ChildArray): Mithril.Vnode<Record<string, unknown>, unknown>;
    getButtonContent(): Mithril.ChildArray;
    getMenu(): Mithril.Vnode;
    /**
     * Load revision list.
     */
    onclick(): void;
}
