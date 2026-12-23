import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import type Post from 'flarum/common/models/Post';
import extractText from 'flarum/common/utils/extractText';
import Stream from 'flarum/common/utils/Stream';

interface EditPostComposerContext {
  attrs: {
    post: Post;
    disabled?: boolean;
  };
  composer: {
    fields: {
      editReason: Stream<string>;
    };
  };
  loading: boolean;
}

function showsEditReason(composer: EditPostComposerContext): boolean {
  return app.forum.attribute('showDiffEditReason') !== false && (!app.forum.attribute('diffMainPostOnly') || composer.attrs.post.number() === 1);
}

export default function addEditReason(): void {
  extend('flarum/forum/components/EditPostComposer', 'oninit', function () {
    const composer = this as unknown as EditPostComposerContext;
    composer.composer.fields.editReason = Stream('');
  });

  extend('flarum/forum/components/EditPostComposer', 'headerItems', function (items) {
    const composer = this as unknown as EditPostComposerContext;
    if (!showsEditReason(composer)) return;

    const id = `diff-edit-reason-${composer.attrs.post.id()}`;
    const editReason = composer.composer.fields.editReason;

    items.add(
      'editReason',
      <div className="DiffEditReason-form">
        <input
          id={id}
          className="FormControl"
          type="text"
          maxlength={500}
          autocomplete="off"
          aria-label={extractText(app.translator.trans('huseyinfiliz-diff.forum.composer.editReasonLabel'))}
          placeholder={extractText(app.translator.trans('huseyinfiliz-diff.forum.composer.editReasonPlaceholder'))}
          disabled={composer.loading || composer.attrs.disabled}
          value={editReason()}
          oninput={(event: InputEvent) => editReason((event.target as HTMLInputElement).value)}
        />
      </div>,
      -100
    );
  });

  extend('flarum/forum/components/EditPostComposer', 'data', function (data) {
    const composer = this as unknown as EditPostComposerContext;
    if (showsEditReason(composer)) {
      const reason = composer.composer.fields.editReason().trim();

      if (reason) {
        data.editReason = reason;
      }
    }
  });
}
