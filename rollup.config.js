import json from 'rollup-plugin-json';
import babel from 'rollup-plugin-babel';

var route = "daviscoursesearch/flaskapp/static/js/";

export default {
  entry: route + 'main.js',
  format: 'cjs',
  plugins: [ json(), babel() ],
  dest: route + 'compiled.js'
};