import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import a11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';
// Aimed at real mistakes, not style: the codebase is written densely on purpose.
export default tseslint.config(
 {ignores:['dist','node_modules','public','tools','server','**/*.d.ts','graphify-out','docs']},
 {files:['src/**/*.{ts,tsx}','tests/**/*.ts'],languageOptions:{parser:tseslint.parser,globals:{...globals.browser}},
  plugins:{'@typescript-eslint':tseslint.plugin,'react-hooks':hooks,'jsx-a11y':a11y},
  rules:{'react-hooks/rules-of-hooks':'error','react-hooks/exhaustive-deps':'warn',
   'no-dupe-keys':'error','no-dupe-else-if':'error','no-duplicate-case':'error','no-self-compare':'error','no-unreachable':'error','no-constant-binary-expression':'error','use-isnan':'error','valid-typeof':'error',
   'jsx-a11y/alt-text':'error','jsx-a11y/aria-props':'error','jsx-a11y/aria-proptypes':'error','jsx-a11y/aria-role':'error','jsx-a11y/role-has-required-aria-props':'error','jsx-a11y/anchor-has-content':'error'}});
