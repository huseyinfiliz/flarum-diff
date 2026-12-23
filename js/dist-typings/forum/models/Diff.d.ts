import Model from 'flarum/common/Model';
import type User from 'flarum/common/models/User';
export interface DiffComparisonEndpoint {
    revision: number;
    diffId: number | null;
}
export interface DiffComparison {
    old: DiffComparisonEndpoint;
    new: DiffComparisonEndpoint;
}
export default class Diff extends Model {
    revision(): number;
    editReason(): string | null;
    createdAt(): Date;
    deletedAt(): Date | null;
    rollbackedAt(): Date | null;
    actor(): false | User | null;
    deletedUser(): false | User | null;
    rollbackedUser(): false | User | null;
    inlineHtml(): string | null;
    sideBySideHtml(): string | null;
    combinedHtml(): string | null;
    previewHtml(): string | null;
    comparisonBetween(): string | null;
}
