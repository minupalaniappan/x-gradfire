import json from 'rollup-plugin-json';
import babel from 'rollup-plugin-babel';
import multiEntry from 'rollup-plugin-multi-entry';

var route = "daviscoursesearch/flaskapp/static/js/";
export default {
  entry: route + 'modules/*.js',
  moduleName: 'discourse',
  format: 'cjs',
  plugins: [ json(), babel({
    exclude: 'node_modules/**',

      runtimeHelpers: true
  }), multiEntry()],
  dest: route + 'compiled.js'
};