import app from 'flarum/forum/app';
import Dropdown, { type IDropdownAttrs } from 'flarum/common/components/Dropdown';
import Icon from 'flarum/common/components/Icon';
import type Post from 'flarum/common/models/Post';
import type Mithril from 'mithril';
import DiffList from './DiffList';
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
  post!: Post;
  listState!: DiffListState;

  static initAttrs(attrs: IDropdownAttrs): void {
    Object.assign(attrs, {
      className: 'DiffDropdown',
      buttonClassName: 'Button Button--link',
      label: app.translator.trans('huseyinfiliz-diff.forum.editedText'),
      helperText: null,
      icon: 'fas fa-history',
    });

    super.initAttrs(attrs);
  }

  oninit(vnode: Mithril.Vnode<IDiffDropdownAttrs, this>): void {
    super.oninit(vnode);

    this.post = this.attrs.post;
    this.listState = new DiffListState(this.post, false, false, null, this.attrs.onStateChange);
  }

  getButton(children: Mithril.ChildArray): Mithril.Vnode<Record<string, unknown>, unknown> {
    const vdom = super.getButton(children);

    vdom.attrs.title = this.attrs.label;
    vdom.attrs.onclick = this.onclick.bind(this);

    return vdom;
  }

  getButtonContent(): Mithril.ChildArray {
    return [<Icon name={this.attrs.icon || 'fas fa-history'} className="Button-icon" />, <span className="Button-label">{this.attrs.label}</span>];
  }

  getMenu(): Mithril.Vnode {
    const revisionCount = this.attrs.post.revisionCount();

    return (
      <div className={'Dropdown-menu ' + (this.attrs.menuClassName || '')}>
        <div className="DiffList-header">
          <h4>{app.translator.trans('huseyinfiliz-diff.forum.revisionInfo', { revisionCount })}</h4>
        </div>
        {this.showing ? <DiffList state={this.listState} /> : ''}
      </div>
    );
  }

  /**
   * Load revision list.
   */
  onclick(): void {
    this.listState.load();
  }
}
