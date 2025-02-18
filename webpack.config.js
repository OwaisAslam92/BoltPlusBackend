/**
 * This config file is only for transpiling the Express server file.
 * You need webpack-node-externals to transpile an express file
 * but if you use it on your regular React bundle, then all the
 * node modules your app needs to function get stripped out.
 *
 * Note: that prod and dev mode are set in npm scripts.
 */
const path = require('path');
const nodeExternals = require('webpack-node-externals');
const { RunScriptWebpackPlugin } = require('run-script-webpack-plugin');

module.exports = (env, argv) => {
  const SERVER_PATH = './src/server.ts';
  return {
    entry: {
      server: SERVER_PATH,
    },
    output: {
      path: path.join(__dirname, 'build'),
      publicPath: '/',
      filename: '[name].' + argv.mode + '.js',
    },
    mode: argv.mode,
    target: 'node',
    node: {
      // Need this when working with express, otherwise the build fails
      __dirname: false, // if you don't put this is, __dirname
      __filename: false, // and __filename return blank or /
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.wasm'],
      modules: [path.resolve('./src/')],
      alias: {
        _app: path.resolve('./src/'),
      },
    },
    externals: [nodeExternals()], // Need this to avoid error when working with Express
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.wasm$/,
          type: 'asset/resource' // Ensures WebAssembly files are correctly handled
        }
      ],
    },
    experiments: {
      asyncWebAssembly: true, // Enables async WebAssembly support
      topLevelAwait: true,
    },
    plugins:
      argv.mode === 'development'
        ? [
            new RunScriptWebpackPlugin({
              name: 'server.development.js',
              nodeArgs: ['--inspect'],
              autoRestart: true,
              keyboard: true,
            }),
          ]
        : [],
    optimization: {
      splitChunks: {
        chunks: 'all',
        minSize: 0,
      },
    },
  };
};

// Webpack 4 basic tutorial:
// https://www.valentinog.com/blog/webpack-4-tutorial/#webpack_4_production_and_development_mode

// Development mode is optimized for build speed and does nothing more than providing an un-minified bundle.
// Production mode enables all sorts of optimizations like minification, scope hoisting, tree-shaking and more.
