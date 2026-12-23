import app from 'flarum/forum/app';
import { extend } from 'flarum/common/extend';
import CommentPost from 'flarum/forum/components/CommentPost';
import addEditReason from './addEditReason';
import DiffDropdown from './components/DiffDropdown';
import { getDiffCache } from './states/DiffListState';

export { default as extend } from './extend';

app.initializers.add('huseyinfiliz-diff', () => {
  addEditReason();

  extend(CommentPost.prototype, 'oninit', function () {
    this.diffDropdownOpen = false;
    this.diffListVersion = 0;

    this.subtree.check(
      () => this.diffDropdownOpen,
      () => this.diffListVersion
    );
  });

  extend(CommentPost.prototype, 'headerItems', function (items) {
    const post = this.attrs.post;

    // Replace "edited" text with the edit history dropdown button.
    if (post.isEdited() && !post.isHidden() && post.canViewEditHistory() && post.revisionCount() > 0) {
      if (items.has('edited')) {
        items.remove('edited');
      }

      items.add(
        'edited',
        <DiffDropdown
          post={post}
          label={app.translator.trans('huseyinfiliz-diff.forum.editedText')}
          helperText={null}
          onshow={() => {
            this.diffDropdownOpen = true;
          }}
          onhide={() => {
            this.diffDropdownOpen = false;
          }}
          onStateChange={() => {
            this.diffListVersion = (this.diffListVersion ?? 0) + 1;
          }}
        />
      );
    }

    // Clear cached diffs while the post is being edited.
    const postId = post.id();
    if (this.isEditing() && postId && getDiffCache()[postId]) {
      delete getDiffCache()[postId];
    }
  });
});
