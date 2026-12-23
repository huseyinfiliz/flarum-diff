import Button, { type IButtonAttrs } from 'flarum/common/components/Button';
import type Mithril from 'mithril';
import type Diff from '../models/Diff';
export interface IDiffButtonAttrs extends IButtonAttrs {
    item: Diff;
    subButton: boolean;
    postDate: Date;
}
/**
 * The `DiffButton` component composes a button
 * for all revisions created in DiffList.
 */
export default class DiffButton extends Button<IDiffButtonAttrs> {
    view(): Mithril.Vnode;
    getButtonContent(): Mithril.ChildArray;
}
