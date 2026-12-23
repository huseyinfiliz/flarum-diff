import Extend from 'flarum/common/extenders';
import Post from 'flarum/common/models/Post';
import Diff from './models/Diff';

export default [
  new Extend.Store().add('diff', Diff),

  new Extend.Model(Post)
    .attribute<number>('revisionCount')
    .attribute<boolean>('canViewEditHistory')
    .attribute<boolean>('canRollbackEditHistory')
    .attribute<boolean>('canDeleteEditHistory')
    .hasMany<Diff>('diff'),
];
