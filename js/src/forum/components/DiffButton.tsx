import app from 'flarum/forum/app';
import Button, { type IButtonAttrs } from 'flarum/common/components/Button';
import Avatar from 'flarum/common/components/Avatar';
import Icon from 'flarum/common/components/Icon';
import username from 'flarum/common/helpers/username';
import humanTime from 'flarum/common/helpers/humanTime';
import extractText from 'flarum/common/utils/extractText';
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
  view(): Mithril.Vnode {
    const attrs = { ...this.attrs } as Record<string, unknown>;

    delete attrs.item;
    delete attrs.subButton;
    delete attrs.postDate;

    attrs.type = 'button';

    return <button {...attrs}>{this.getButtonContent()}</button>;
  }

  getButtonContent(): Mithril.ChildArray {
    const revision = this.attrs.item;
    let actor = revision.actor() || null;

    let buttonText =
      revision.revision() === 0
        ? extractText(
            app.translator.trans('huseyinfiliz-diff.forum.createdInfo', {
              username: username(actor),
              ago: humanTime(this.attrs.postDate),
            })
          )
        : extractText(
            app.translator.trans('huseyinfiliz-diff.forum.editedInfo', {
              username: username(actor),
              ago: humanTime(revision.createdAt()),
            })
          );

    const deletedAt = revision.deletedAt();
    if (deletedAt) {
      if (this.attrs.subButton === false) {
        buttonText = buttonText + ' ' + extractText(app.translator.trans('huseyinfiliz-diff.forum.deletedText'));
      } else {
        actor = revision.deletedUser() || null;
        buttonText = extractText(
          app.translator.trans('huseyinfiliz-diff.forum.deletedInfo', {
            username: username(actor),
            ago: humanTime(deletedAt),
          })
        );
      }
    }

    const editReason = revision.editReason();

    return [
      // Account for deleted users with missing usernames.
      actor && actor.username() ? <Avatar user={actor} /> : '',
      deletedAt && this.attrs.subButton === false ? <Icon name="fas fa-caret-down" className="Button-caret" /> : '',
      <span className="Button-label" title={buttonText}>
        {deletedAt && this.attrs.subButton === true ? (
          <em>{buttonText}</em>
        ) : (
          <span>
            {buttonText}
            {editReason && !deletedAt ? (
              <span className="DiffButton-reason" title={editReason}>
                {editReason}
              </span>
            ) : null}
          </span>
        )}
      </span>,
    ];
  }
}
