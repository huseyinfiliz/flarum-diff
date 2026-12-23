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
  revision() {
    return Model.attribute<number>('revision').call(this);
  }

  editReason() {
    return Model.attribute<string | null>('editReason').call(this);
  }

  createdAt() {
    return Model.attribute<Date, string>('createdAt', Model.transformDate).call(this);
  }

  deletedAt() {
    return Model.attribute<Date | null, string | null>('deletedAt', Model.transformDate).call(this);
  }

  rollbackedAt() {
    return Model.attribute<Date | null, string | null>('rollbackedAt', Model.transformDate).call(this);
  }

  actor() {
    return Model.hasOne<User | null>('actor').call(this);
  }

  deletedUser() {
    return Model.hasOne<User | null>('deletedUser').call(this);
  }

  rollbackedUser() {
    return Model.hasOne<User | null>('rollbackedUser').call(this);
  }

  inlineHtml() {
    return Model.attribute<string | null>('inlineHtml').call(this);
  }

  sideBySideHtml() {
    return Model.attribute<string | null>('sideBySideHtml').call(this);
  }

  combinedHtml() {
    return Model.attribute<string | null>('combinedHtml').call(this);
  }

  previewHtml() {
    return Model.attribute<string | null>('previewHtml').call(this);
  }

  comparisonBetween() {
    return Model.attribute<string | null>('comparisonBetween').call(this);
  }
}
