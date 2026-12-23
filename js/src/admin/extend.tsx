import app from 'flarum/admin/app';
import Icon from 'flarum/common/components/Icon';
import Extend from 'flarum/common/extenders';
import type Mithril from 'mithril';

const settingsPrefix = 'huseyinfiliz-diff.';
const localePrefix = 'huseyinfiliz-diff.admin.settings.';

function warningHelp(textKey: string, introKey?: string): Mithril.Children {
  return (
    <>
      {introKey ? <div>{app.translator.trans(localePrefix + introKey)}</div> : null}
      <div className="diffSettingsWarning">
        <Icon name="fas fa-exclamation-circle" className="diffSettingsIcon" />
        <span>{app.translator.trans(localePrefix + textKey)}</span>
      </div>
    </>
  );
}

export default [
  new Extend.Admin()
    .section(
      () => ({
        id: 'general',
        icon: 'fas fa-sliders-h',
        label: app.translator.trans(localePrefix + 'title'),
      }),
      20
    )
    .section(
      () => ({
        id: 'archive',
        icon: 'fas fa-archive',
        label: app.translator.trans(localePrefix + 'dbOptimisation'),
        description: app.translator.trans(localePrefix + 'archiveInfo'),
      }),
      10
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'showEditReason',
        section: 'general',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'showEditReason'),
      }),
      70
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'mainPostOnly',
        section: 'general',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'mainPostOnly'),
      }),
      60
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'separateBlock',
        section: 'general',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'separateBlock'),
      }),
      50
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'textFormatting',
        section: 'general',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'textFormatting'),
      }),
      40
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'detailLevel',
        section: 'general',
        type: 'select',
        label: app.translator.trans(localePrefix + 'detailLevel'),
        options: {
          none: app.translator.trans(localePrefix + 'noneLevel'),
          line: app.translator.trans(localePrefix + 'lineLevel'),
          word: app.translator.trans(localePrefix + 'wordLevel'),
          char: app.translator.trans(localePrefix + 'charLevel'),
        },
        default: 'line',
      }),
      30
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'neighborLines',
        section: 'general',
        type: 'text',
        label: app.translator.trans(localePrefix + 'neighborLines'),
        help: warningHelp('onlyUnsigned', 'neighborLinesHelp'),
        placeholder: '2',
        className: 'DiffSettings-compactInput',
      }),
      20
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'mergeThreshold',
        section: 'general',
        type: 'text',
        label: app.translator.trans(localePrefix + 'mergeThreshold'),
        help: warningHelp('usePoint', 'mergeThresholdHelp'),
        placeholder: '0.8',
        className: 'DiffSettings-compactInput',
      }),
      10
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'archiveOlds',
        section: 'archive',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'archiveOlds'),
        help: warningHelp('usePoint', 'archiveOldsInfo'),
      }),
      50
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'archiveLimit',
        section: 'archive',
        type: 'text',
        label: <strong>A:</strong>,
        placeholder: '15',
        className: 'DiffSettings-compactInput',
      }),
      40
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'archiveSlope',
        section: 'archive',
        type: 'text',
        label: <strong>m:</strong>,
        placeholder: '0.4',
        className: 'DiffSettings-compactInput',
      }),
      30
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'archiveCoefficient',
        section: 'archive',
        type: 'text',
        label: <strong>b:</strong>,
        placeholder: '0',
        className: 'DiffSettings-compactInput',
      }),
      20
    )
    .setting(
      () => ({
        setting: settingsPrefix + 'useCrons',
        section: 'archive',
        type: 'boolean',
        label: app.translator.trans(localePrefix + 'useCrons'),
        help: warningHelp('useCronsHelp'),
      }),
      10
    )
    .permission(
      () => ({
        icon: 'fas fa-history',
        label: app.translator.trans('huseyinfiliz-diff.admin.permissions.viewEditHistory'),
        permission: 'viewEditHistory',
        allowGuest: false,
      }),
      'view'
    )
    .permission(
      () => ({
        icon: 'fas fa-times',
        label: app.translator.trans('huseyinfiliz-diff.admin.permissions.deleteEditHistory'),
        permission: 'deleteEditHistory',
        allowGuest: false,
      }),
      'moderate'
    )
    .permission(
      () => ({
        icon: 'fas fa-times',
        label: app.translator.trans('huseyinfiliz-diff.admin.permissions.selfDeleteEditHistory'),
        permission: 'selfDeleteEditHistory',
        allowGuest: false,
      }),
      'moderate'
    )
    .permission(
      () => ({
        icon: 'fas fa-history',
        label: app.translator.trans('huseyinfiliz-diff.admin.permissions.rollbackEditHistory'),
        permission: 'rollbackEditHistory',
        allowGuest: false,
      }),
      'moderate'
    )
    .permission(
      () => ({
        icon: 'fas fa-history',
        label: app.translator.trans('huseyinfiliz-diff.admin.permissions.selfRollbackEditHistory'),
        permission: 'selfRollbackEditHistory',
        allowGuest: false,
      }),
      'moderate'
    ),
];
