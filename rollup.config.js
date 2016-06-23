import json from 'rollup-plugin-json';
import babel from 'rollup-plugin-babel';
import multiEntry from 'rollup-plugin-multi-entry';
import includePaths from 'rollup-plugin-includepaths';


var route = "daviscoursesearch/flaskapp/static/js/";

var includePathOptions = {
    include: {},
    paths: ['daviscoursesearch/flaskapp/static/js/modules'],
    external: [],
    extensions: ['.js']
};

export default {
  entry: route + 'main.js',
  moduleName: 'discourse',
  format: 'cjs',
  plugins: [ json(), babel({
    exclude: 'node_modules/**',

      runtimeHelpers: true
  }), multiEntry(), includePaths(includePathOptions)],
  dest: route + 'compiled.js'
};