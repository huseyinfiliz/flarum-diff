import type Diff from '../forum/models/Diff';

declare module 'flarum/common/models/Post' {
  export default interface Post {
    revisionCount(): number;
    canViewEditHistory(): boolean;
    canRollbackEditHistory(): boolean;
    canDeleteEditHistory(): boolean;
    diff(): (Diff | undefined)[] | false;
  }
}

declare module 'flarum/forum/components/CommentPost' {
  export default interface CommentPost {
    diffDropdownOpen?: boolean;
    diffListVersion?: number;
  }
}
