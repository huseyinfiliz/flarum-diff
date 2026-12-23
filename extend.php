<?php

/**
 * Diff Extension for Flarum.
 *
 * LICENSE: For the full copyright and license information,
 * please view the LICENSE file that was distributed
 * with this source code.
 */

namespace HuseyinFiliz\Diff;

use Flarum\Api\Context;
use Flarum\Api\Resource\PostResource;
use Flarum\Api\Schema;
use Flarum\Extend;
use Flarum\Foundation\Paths;
use Flarum\Post\CommentPost;
use Flarum\Post\Post;
use Flarum\Search\Database\DatabaseSearchDriver;
use HuseyinFiliz\Diff\Console\ArchiveCommand;
use HuseyinFiliz\Diff\Models\Diff;
use HuseyinFiliz\Diff\Search\DiffSearcher;
use HuseyinFiliz\Diff\Search\PostIdFilter;
use Illuminate\Console\Scheduling\Event;

return [
    (new Extend\Frontend('admin'))
        ->css(__DIR__.'/less/admin.less')
        ->js(__DIR__.'/js/dist/admin.js'),

    (new Extend\Frontend('forum'))
        ->css(__DIR__.'/less/forum.less')
        ->js(__DIR__.'/js/dist/forum.js'),

    new Extend\Locales(__DIR__.'/locale'),

    (new Extend\Model(Post::class))
        ->hasMany('diff', Diff::class, 'post_id'),

    (new Extend\Event())
        ->subscribe(Listeners\PostActions::class),

    (new Extend\Console())
        ->command(ArchiveCommand::class)
        ->schedule(ArchiveCommand::class, function (Event $event) {
            /** @var Paths $paths */
            $paths = resolve(Paths::class);
            $event->weeklyOn(2, '2:00')
                ->appendOutputTo($paths->storage.(DIRECTORY_SEPARATOR.'logs'.DIRECTORY_SEPARATOR.'diff-archive-task.log'));
        }),

    (new Extend\Settings())
        ->default('huseyinfiliz-diff.showEditReason', '1')
        ->default('huseyinfiliz-diff.mainPostOnly', '0')
        ->default('huseyinfiliz-diff.separateBlock', '1')
        ->default('huseyinfiliz-diff.textFormatting', '1')
        ->default('huseyinfiliz-diff.detailLevel', 'line')
        ->default('huseyinfiliz-diff.neighborLines', '2')
        ->default('huseyinfiliz-diff.mergeThreshold', '0.8')
        ->default('huseyinfiliz-diff.archiveOlds', '0')
        ->default('huseyinfiliz-diff.archiveLimit', '15')
        ->default('huseyinfiliz-diff.archiveSlope', '0.4')
        ->default('huseyinfiliz-diff.archiveCoefficient', '0')
        ->default('huseyinfiliz-diff.useCrons', '0')
        ->serializeToForum('showDiffEditReason', 'huseyinfiliz-diff.showEditReason', 'boolVal')
        ->serializeToForum('diffMainPostOnly', 'huseyinfiliz-diff.mainPostOnly', 'boolVal', false)
        ->serializeToForum('textFormattingForDiffPreviews', 'huseyinfiliz-diff.textFormatting', 'boolVal', true),

    (new Extend\User())
        ->registerPreference('diffRenderer', 'strval', 'sideBySide'),

    // Register Searcher for Diff model
    (new Extend\SearchDriver(DatabaseSearchDriver::class))
        ->addSearcher(Diff::class, DiffSearcher::class)
        ->addFilter(DiffSearcher::class, PostIdFilter::class),

    // Register the Diff API Resource
    new Extend\ApiResource(Api\Resource\DiffResource::class),

    // Extend Post resource with diff-related attributes and relationships
    (new Extend\ApiResource(PostResource::class))
        ->fields(fn () => [
            Schema\Str::make('editReason')
                ->nullable()
                ->maxLength(500)
                ->visible(false)
                ->writable(fn (Post $post, Context $context) => $context->updating()
                    && $post instanceof CommentPost
                    && $context->getActor()->can('edit', $post))
                // The Saving listener associates this request-only value with the new revision.
                ->set(fn () => null),
            Schema\Boolean::make('canViewEditHistory')
                ->get(function ($post, $context) {
                    return $context->getActor()->can('viewEditHistory');
                }),
            Schema\Boolean::make('canDeleteEditHistory')
                ->get(function ($post, $context) {
                    $actor = $context->getActor();
                    $isSelf = $actor->id === $post->user_id;

                    return $actor->can('deleteEditHistory')
                        || ($isSelf && $actor->can('selfDeleteEditHistory'));
                }),
            Schema\Boolean::make('canRollbackEditHistory')
                ->get(function ($post, $context) {
                    $actor = $context->getActor();
                    $isSelf = $actor->id === $post->user_id;

                    return $actor->can('rollbackEditHistory')
                        || ($isSelf && $actor->can('selfRollbackEditHistory'));
                }),
            Schema\Integer::make('revisionCount')
                ->maxRelation('diff', 'revision')
                ->get(function (Post $post, Context $context) {
                    if (! $post->edited_at) {
                        return 0;
                    }

                    $deferred = $context->resource->getValue($post, $context->field, $context);

                    if ($deferred instanceof \Closure) {
                        return fn () => (int) ($deferred() ?? 0);
                    }

                    return (int) ($deferred ?? 0);
                }),
            Schema\Relationship\ToMany::make('diff')
                ->type('diff')
                ->visible(fn (Post $post, Context $context) => $context->getActor()->can('viewEditHistory'))
                ->includable(),
        ]),
];
