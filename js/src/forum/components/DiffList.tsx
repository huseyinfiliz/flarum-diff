import app from 'flarum/forum/app';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import LoadingIndicator from 'flarum/common/components/LoadingIndicator';
import Tooltip from 'flarum/common/components/Tooltip';
import type Mithril from 'mithril';
import DiffButton from './DiffButton';
import DiffModal from './DiffModal';
import type DiffListState from '../states/DiffListState';
import { getDiffCache } from '../states/DiffListState';

export interface IDiffListAttrs extends ComponentAttrs {
  state: DiffListState;
}

/**
 * The `DiffList` component displays a list of the post's revisions.
 * It is used inside both DiffDropdown and DiffModal.
 */
export default class DiffList extends Component<IDiffListAttrs> {
  $scrollParent!: JQuery<HTMLElement> | JQuery<Window>;
  scrollHandler!: () => void;

  view(): Mithril.Vnode {
    const state = this.attrs.state;
    const postId = state.post.id();
    const pages = (postId && getDiffCache()[postId]) || [];

    return (
      <div className="DiffList-container">
        <div className="DiffList-content">
          <ul>
            {pages.length
              ? pages.map((diffs) =>
                  diffs.map((item) => {
                    const tooltipClass = 'diffListTooltip';
                    const isDeleted = !!item.deletedAt();
                    const itemId = item.id() || '';

                    const diffButton = (
                      <Tooltip
                        showOnFocus={false}
                        position="left"
                        text={
                          item.revision() === state.post.revisionCount()
                            ? app.translator.trans('huseyinfiliz-diff.forum.tooltips.mostRecent')
                            : item.revision() === 0
                              ? app.translator.trans('huseyinfiliz-diff.forum.tooltips.originalContent')
                              : app.translator.trans('huseyinfiliz-diff.forum.tooltips.revisionWithNumber', {
                                  number: item.revision(),
                                })
                        }
                      >
                        <DiffButton
                          data-container="body"
                          postDate={state.post.createdAt()}
                          subButton={false}
                          item={item}
                          onclick={() => {
                            if (!isDeleted) {
                              // Remove lingering tooltips on click.
                              $('.' + tooltipClass).remove();

                              state.selectedItem = item;
                              app.modal.show(DiffModal, { listState: state });

                              if (state.forModal) {
                                const $listContainer = this.$('li#parentDiff' + itemId);

                                $listContainer.find('button').prop('disabled', true);
                                $listContainer.siblings().find('button').prop('disabled', false);
                                $listContainer.siblings().removeClass('active');
                                $listContainer.addClass('active');
                              }
                            } else {
                              this.toggleSubDiff(itemId);
                            }
                          }}
                          oncreate={(vnode: Mithril.VnodeDOM) => {
                            try {
                              const bsTooltip = $(vnode.dom).data('bs.tooltip') as { tip?: () => JQuery<HTMLElement> } | undefined;
                              if (bsTooltip && typeof bsTooltip.tip === 'function') {
                                bsTooltip.tip().addClass(isDeleted ? tooltipClass + ' deletedDiffTooltip' : tooltipClass);
                              }
                            } catch {
                              // Ignore tooltip customization errors.
                            }
                          }}
                        />
                      </Tooltip>
                    );

                    return [
                      <li
                        className={'Diff ParentDiff' + (isDeleted ? ' DeletedDiff' : '')}
                        id={'parentDiff' + itemId}
                        onclick={isDeleted ? (e: MouseEvent) => e.stopPropagation() : undefined}
                      >
                        {diffButton}
                      </li>,
                      isDeleted ? (
                        <li className="Diff SubDiff" id={'subDiff' + itemId} onclick={(e: MouseEvent) => e.stopPropagation()}>
                          <DiffButton postDate={state.post.createdAt()} subButton={true} item={item} />
                        </li>
                      ) : (
                        ''
                      ),
                    ];
                  })
                )
              : ''}
            {state.loading ? (
              <LoadingIndicator className="LoadingIndicator--block" />
            ) : !pages.length ? (
              <div className="DiffList-empty">{app.translator.trans('huseyinfiliz-diff.forum.emptyText')}</div>
            ) : (
              ''
            )}
          </ul>
        </div>
      </div>
    );
  }

  oncreate(vnode: Mithril.VnodeDOM<IDiffListAttrs, this>): void {
    super.oncreate(vnode);
    const state = this.attrs.state;

    if (state.forModal && state.selectedItem) {
      const $selectedItem = this.$('li#parentDiff' + state.selectedItem.id());
      $selectedItem.find('button').prop('disabled', true);
      $selectedItem.addClass('active');
    }

    const $revisions = this.$('.DiffList-content');
    const isScrollable = $revisions.css('overflow') === 'auto';
    this.$scrollParent = isScrollable ? $revisions : $(window);

    // Lazy-load more revisions when scrolled to the bottom of the list.
    this.scrollHandler = () => {
      const scrollTop = this.$scrollParent.scrollTop() ?? 0;
      const viewportHeight = this.$scrollParent.height() ?? 0;
      const contentTop = isScrollable ? 0 : ($revisions.offset()?.top ?? 0);
      const contentHeight = $revisions[0]?.scrollHeight ?? 0;

      if (state.moreResults && !state.loading && scrollTop + viewportHeight >= contentTop + contentHeight) {
        state.loadMore();
      }
    };

    (this.$scrollParent as JQuery<HTMLElement>).on('scroll', this.scrollHandler);
  }

  onremove(): void {
    (this.$scrollParent as JQuery<HTMLElement>).off('scroll', this.scrollHandler);
  }

  /**
   * Toggle the deleted revision's metadata sub-button.
   */
  toggleSubDiff(id: string): void {
    const $subDiff = this.$('li.Diff#subDiff' + id);
    const $parentDiff = this.$('li.Diff#parentDiff' + id);
    const $icon = $parentDiff.find('.icon');

    $subDiff.toggle();

    if ($icon.hasClass('fa-caret-down')) {
      $icon.removeClass('fa-caret-down').addClass('fa-caret-up');
    } else {
      $icon.removeClass('fa-caret-up').addClass('fa-caret-down');
    }
  }
}
