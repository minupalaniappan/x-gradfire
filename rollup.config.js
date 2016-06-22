import json from 'rollup-plugin-json';
import babel from 'rollup-plugin-babel';
import multiEntry from 'rollup-plugin-multi-entry';

var route = "daviscoursesearch/flaskapp/static/js/";
export default {
  entry: route + 'modules/*.js',
  format: 'cjs',
  plugins: [ json(), babel(), multiEntry()],
  dest: route + 'compiled.js'
};