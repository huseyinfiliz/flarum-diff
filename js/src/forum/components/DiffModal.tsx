import app from 'flarum/forum/app';
import Alert from 'flarum/common/components/Alert';
import Avatar from 'flarum/common/components/Avatar';
import Button from 'flarum/common/components/Button';
import Dropdown from 'flarum/common/components/Dropdown';
import Link from 'flarum/common/components/Link';
import LoadingIndicator from 'flarum/common/components/LoadingIndicator';
import Modal, { type IInternalModalAttrs } from 'flarum/common/components/Modal';
import Tooltip from 'flarum/common/components/Tooltip';
import humanTime from 'flarum/common/helpers/humanTime';
import username from 'flarum/common/helpers/username';
import extractText from 'flarum/common/utils/extractText';
import type Mithril from 'mithril';
import DiffList from './DiffList';
import type { DiffComparison } from '../models/Diff';
import type DiffListState from '../states/DiffListState';
import { getDiffCache } from '../states/DiffListState';
import redrawPost from '../utils/redrawPost';

type DiffContentType = 'inline' | 'sideBySide' | 'combined' | 'preview';

export interface IDiffModalAttrs extends IInternalModalAttrs {
  listState: DiffListState;
}

/**
 * The `DiffModal` component displays revision comparisons, previews, rollback, and delete controls.
 */
export default class DiffModal extends Modal<IDiffModalAttrs> {
  contentType: DiffContentType = 'sideBySide';
  showing = false;
  diffId: string | undefined = undefined;
  comparisonBetween: DiffComparison | null = null;

  oninit(vnode: Mithril.Vnode<IDiffModalAttrs, this>): void {
    super.oninit(vnode);

    this.contentType = this.getPreferredRenderer();
    this.loading = false;
    this.showing = false;
    this.diffId = undefined;
    this.comparisonBetween = this.parseComparison();
  }

  protected getPreferredRenderer(): DiffContentType {
    const renderer = app.session.user?.preferences()?.diffRenderer;

    if (renderer === 'inline' || renderer === 'sideBySide' || renderer === 'combined') {
      return renderer;
    }

    return 'sideBySide';
  }

  protected parseComparison(): DiffComparison | null {
    const raw = this.attrs.listState.selectedItem?.comparisonBetween();
    if (!raw) return null;

    return JSON.parse(raw) as DiffComparison;
  }

  protected getRollbackLabel(): Mithril.Children {
    const selectedItem = this.attrs.listState.selectedItem;
    const post = this.attrs.listState.post;
    const revision = selectedItem?.revision() ?? 0;

    if (revision === 0) {
      return app.translator.trans('huseyinfiliz-diff.forum.rollbackToOriginalButton');
    }

    if (revision === post.revisionCount()) {
      return this.comparisonBetween && this.comparisonBetween.old.revision !== 0
        ? app.translator.trans('huseyinfiliz-diff.forum.revertChangesButton')
        : app.translator.trans('huseyinfiliz-diff.forum.rollbackToOriginalButton');
    }

    return app.translator.trans('huseyinfiliz-diff.forum.rollbackButton', {
      number: revision,
    });
  }

  className(): string {
    return 'DiffModal';
  }

  title(): Mithril.Children {
    const selectedItem = this.attrs.listState.selectedItem;
    if (!selectedItem) return '';

    const actor = selectedItem.actor() || null;

    return [
      actor && actor.username() ? <Avatar user={actor} /> : '',
      selectedItem.revision() !== 0
        ? app.translator.trans('huseyinfiliz-diff.forum.editedInfo', {
            username: actor ? <Link href={app.route.user(actor)}>{username(actor)}</Link> : username(null),
            ago: humanTime(selectedItem.createdAt()),
          })
        : app.translator.trans('huseyinfiliz-diff.forum.createdInfo', {
            username: actor ? <Link href={app.route.user(actor)}>{username(actor)}</Link> : username(null),
            ago: humanTime(this.attrs.listState.post.createdAt()),
          }),
    ];
  }

  oncreate(vnode: Mithril.VnodeDOM<IDiffModalAttrs, this>): void {
    super.oncreate(vnode);

    this.config();
  }

  onupdate(): void {
    this.config();
  }

  config(): void {
    const selectedItem = this.attrs.listState.selectedItem;
    if (!selectedItem || this.diffId === selectedItem.id()) return;

    this.showing = true;
    this.diffId = selectedItem.id();
    this.comparisonBetween = this.parseComparison();

    if (selectedItem.revision() !== 0 && this.comparisonBetween && this.comparisonBetween.new.revision !== this.comparisonBetween.old.revision) {
      this.setDiffContent(this.getPreferredRenderer());
    } else {
      this.setDiffContent('preview');
    }
  }

  view(): JSX.Element {
    const { listState } = this.attrs;
    const selectedItem = listState.selectedItem;
    const canDelete = !!selectedItem && listState.post.canDeleteEditHistory() && selectedItem.revision() !== listState.post.revisionCount();
    const canRollback = !!selectedItem && listState.post.canRollbackEditHistory() && !!this.comparisonBetween?.old.diffId;
    const rollbackLabel = this.getRollbackLabel();
    const postId = listState.post.id();

    return (
      <div className={'Modal modal-dialog ' + this.className()}>
        <div className="Modal-content">
          <div className="Modal-close App-backControl">
            <Button
              icon="fas fa-times"
              onclick={this.hide.bind(this)}
              className="Button Button--icon Button--link"
              aria-label={app.translator.trans('core.lib.modal.close')}
            />
          </div>
          {canDelete || canRollback ? (
            <Dropdown
              className="diffCotrollerDropdown App-primaryControl"
              icon="fas fa-ellipsis-v"
              buttonClassName="Button"
              menuClassName="Dropdown-menu--right"
              label={app.translator.trans('huseyinfiliz-diff.forum.optionsButton')}
              helperText={null}
            >
              {canRollback && selectedItem && this.comparisonBetween?.old.diffId ? (
                <Button
                  icon="fas fa-reply"
                  onclick={async () => {
                    const confirmed = await app.confirm({
                      message: app.translator.trans('huseyinfiliz-diff.forum.confirmRollback', {
                        number: selectedItem.revision(),
                      }),
                      confirmText: rollbackLabel,
                    });

                    if (!confirmed) return;

                    this.loading = true;
                    m.redraw();

                    const rollbackTo =
                      selectedItem.revision() === listState.post.revisionCount() ? this.comparisonBetween!.old.diffId : selectedItem.id();

                    app
                      .request({
                        url: `${app.forum.attribute('apiUrl')}/diff/${rollbackTo}`,
                        method: 'POST',
                      })
                      .then(() => {
                        redrawPost();
                        app.modal.close();

                        if (postId && getDiffCache()[postId]) {
                          delete getDiffCache()[postId];
                        }

                        listState.redrawList();
                        this.showAlert('success', 'rollback');
                      })
                      .catch(() => {
                        this.loading = false;
                        m.redraw();
                        redrawPost();

                        this.showAlert('error', 'rollback');
                      });
                  }}
                >
                  {rollbackLabel}
                </Button>
              ) : (
                ''
              )}

              {canDelete && selectedItem ? (
                <Button
                  icon="far fa-trash-alt"
                  onclick={async () => {
                    const confirmed = await app.confirm({
                      message: app.translator.trans('huseyinfiliz-diff.forum.confirmDelete'),
                      confirmText: app.translator.trans('huseyinfiliz-diff.forum.deleteButton'),
                      danger: true,
                    });

                    if (!confirmed) return;

                    this.loading = true;
                    m.redraw();

                    selectedItem
                      .delete()
                      .then(() => {
                        app.modal.close();

                        if (postId && getDiffCache()[postId]) {
                          delete getDiffCache()[postId];
                        }

                        listState.redrawList();
                        this.showAlert('success', 'delete');
                      })
                      .catch(() => {
                        this.loading = false;
                        m.redraw();

                        this.showAlert('error', 'delete');
                      });
                  }}
                >
                  {app.translator.trans('huseyinfiliz-diff.forum.deleteButton')}
                </Button>
              ) : (
                ''
              )}
            </Dropdown>
          ) : (
            ''
          )}

          <div className="Modal-header">
            <h3 className="App-titleControl App-titleControl--text">{this.title()}</h3>
          </div>
          {this.content()}
        </div>
      </div>
    );
  }

  content(): Mithril.Children {
    const selectedItem = this.attrs.listState.selectedItem;
    const revisionCount = this.attrs.listState.post.revisionCount();
    const editReason = selectedItem?.editReason();

    const diffSwitches: { type: Exclude<DiffContentType, 'preview'>; icon: string; class: string }[] = [
      {
        type: 'inline',
        icon: 'fas fa-grip-lines',
        class: 'inlineView',
      },
      {
        type: 'sideBySide',
        icon: 'fas fa-columns',
        class: 'sideBySideView',
      },
      {
        type: 'combined',
        icon: 'far fa-square',
        class: 'combinedView',
      },
    ];

    return [
      <div className="diff-grid">
        <div className="diff-grid-item diff-grid-controls">
          <div className="diffSwitcher">
            {selectedItem &&
            selectedItem.revision() !== 0 &&
            this.comparisonBetween &&
            this.comparisonBetween.new.revision !== this.comparisonBetween.old.revision
              ? diffSwitches.map((switchData) => (
                  <Tooltip showOnFocus={false} text={app.translator.trans(`huseyinfiliz-diff.forum.tooltips.${switchData.type}`)}>
                    <div className="tooltip-wrapper">
                      <Button
                        icon={switchData.icon}
                        disabled={this.contentType === switchData.type}
                        onclick={() => this.setDiffContent(switchData.type)}
                        className={`Button Button--icon Button--link ${switchData.class}`}
                      />
                    </div>
                  </Tooltip>
                ))
              : ''}
            <Tooltip showOnFocus={false} text={app.translator.trans('huseyinfiliz-diff.forum.tooltips.preview')}>
              <div className="tooltip-wrapper">
                <Button
                  icon="far fa-eye"
                  disabled={this.contentType === 'preview'}
                  onclick={() => this.setDiffContent('preview')}
                  className="Button Button--icon Button--link diffPreview"
                />
              </div>
            </Tooltip>
          </div>
        </div>

        <div className="diff-grid-item diff-grid-info">
          <div className="revisionInfo">
            <h4>{app.translator.trans('huseyinfiliz-diff.forum.revisions', { revisionCount })}</h4>
            <p className="diffInfoContainer">{this.getInfoContent(this.contentType === 'preview')}</p>
            {editReason && selectedItem && !selectedItem.deletedAt() ? (
              <p className="DiffModal-editReason">
                <strong>{app.translator.trans('huseyinfiliz-diff.forum.editReason')}: </strong>
                {editReason}
              </p>
            ) : null}
          </div>
        </div>

        <div className="diff-grid-item diff-grid-revisions">
          <DiffList state={this.attrs.listState} />
        </div>

        <div className="diff-grid-item diff-grid-diff">
          <div className="diffContents">
            {this.contentType === 'preview' ? (
              <div
                className={
                  'previewContainer Post-body' + (app.forum.attribute('textFormattingForDiffPreviews') === false ? ' diff-skip-formatting' : '')
                }
              >
                {this.renderHtml(selectedItem?.previewHtml() ?? null)}
              </div>
            ) : (
              <div className="diffContainer">{this.renderHtml(this.getCurrentDiffHtml())}</div>
            )}
          </div>
        </div>
        {this.loading ? <LoadingIndicator containerClassName="DiffModal-loading" size="large" /> : ''}
      </div>,
    ];
  }

  /**
   * Smoothly scroll to the selected revision.
   */
  onready(): void {
    const selectedItem = this.attrs.listState.selectedItem;
    if (!selectedItem) return;

    const $revisions = this.$('.DiffList-content');
    const $selectedItem = this.$('li#parentDiff' + selectedItem.id());
    const itemOffset = $selectedItem.offset();
    const revisionsOffset = $revisions.offset();

    if (itemOffset && revisionsOffset) {
      $revisions.animate({
        scrollTop: itemOffset.top - revisionsOffset.top + ($revisions.scrollTop() ?? 0),
      });
    }
  }

  /**
   * Show success and error alerts for rollback and delete operations.
   */
  showAlert(type: 'success' | 'error', key: 'rollback' | 'delete'): void {
    const message = {
      success: 'huseyinfiliz-diff.forum.' + key + 'SuccessMessage',
      error: 'huseyinfiliz-diff.forum.' + key + 'ErrorMessage',
    }[type];

    app.alerts.show(Alert, { type }, app.translator.trans(message));
  }

  /**
   * Render diff HTML produced by jfcherng/php-diff, which escapes all plain-text inputs.
   */
  renderHtml(content: string | null): Mithril.Children {
    return content ? m.trust(content) : '';
  }

  getCurrentDiffHtml(): string | null {
    const item = this.attrs.listState.selectedItem;
    if (!item) return null;

    if (this.contentType === 'sideBySide') {
      return item.sideBySideHtml();
    } else if (this.contentType === 'inline') {
      return item.inlineHtml();
    } else if (this.contentType === 'combined') {
      return item.combinedHtml();
    }

    return null;
  }

  setDiffContent(contentType: DiffContentType): void {
    this.contentType = contentType;

    if (contentType !== 'preview' && app.session.user) {
      app.session.user.savePreferences({
        diffRenderer: contentType,
      });
    }

    m.redraw();
  }

  getInfoContent(preview = false): string {
    const selectedItem = this.attrs.listState.selectedItem;
    if (!selectedItem || !this.comparisonBetween?.new) {
      return '';
    }

    const { old: oldRev, new: newRev } = this.comparisonBetween;
    const revisionCount = this.attrs.listState.post.revisionCount();

    return !preview && selectedItem.revision() !== 0 && newRev.revision !== oldRev.revision
      ? extractText(
          app.translator.trans('huseyinfiliz-diff.forum.differences.sentence', {
            old:
              oldRev.revision === -1
                ? app.translator.trans('huseyinfiliz-diff.forum.differences.currentContent')
                : oldRev.revision === 0
                  ? app.translator.trans('huseyinfiliz-diff.forum.differences.originalContent')
                  : app.translator.trans('huseyinfiliz-diff.forum.differences.revisionWithNumber', {
                      number: oldRev.revision,
                    }),
            new:
              newRev.revision === 0
                ? app.translator.trans('huseyinfiliz-diff.forum.differences.originalContent')
                : newRev.revision === revisionCount
                  ? app.translator.trans('huseyinfiliz-diff.forum.differences.currentContent')
                  : app.translator.trans('huseyinfiliz-diff.forum.differences.revisionWithNumber', {
                      number: newRev.revision,
                    }),
          })
        )
      : extractText(
          app.translator.trans('huseyinfiliz-diff.forum.previewMode.sentence', {
            content:
              newRev.revision === 0
                ? app.translator.trans('huseyinfiliz-diff.forum.previewMode.originalContent')
                : newRev.revision === revisionCount
                  ? app.translator.trans('huseyinfiliz-diff.forum.previewMode.currentContent')
                  : app.translator.trans('huseyinfiliz-diff.forum.previewMode.revisionWithNumber', {
                      number: newRev.revision,
                    }),
          })
        );
  }
}
