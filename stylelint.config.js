export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['src/css/font-awesome/**'],
  // Rules the current styles break; turned off instead of reformatting the SCSS.
  rules: {
    'alpha-value-notation': null,
    'at-rule-empty-line-before': null,
    'color-function-alias-notation': null,
    'color-function-notation': null,
    'declaration-block-no-redundant-longhand-properties': null,
    'import-notation': null,
    'media-feature-range-notation': null,
    'no-invalid-position-at-import-rule': null,
    'scss/no-global-function-names': null,
    'selector-class-pattern': null
  }
};
