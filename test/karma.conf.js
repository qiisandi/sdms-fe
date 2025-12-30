// Karma configuration
// Generated on Wed Jan 18 2017 15:51:16 GMT+0800 (Malay Peninsula Standard Time)

module.exports = function(config) {
  config.set({
    // base path that will be used to resolve all patterns (eg. files, exclude)
    basePath: "../",

    // frameworks to use
    // available frameworks: https://npmjs.org/browse/keyword/karma-adapter
    frameworks: ["jasmine"],

    // list of files / patterns to load in the browser
    files: [
      // Moment-timezone needs to be loaded before angular-mocks because of
      // conflict in the usage of "module" global keyword

      "bower_components/angular/angular.js",
      "bower_components/moment/moment.js",
      "bower_components/moment-timezone/moment-timezone.js",

      "bower_components/angular-mocks/angular-mocks.js",
      "bower_components/angular-animate/angular-animate.js",
      "bower_components/angular-google-places-autocomplete/src/**.js",
      "bower_components/angular-openlayers-directive/dist/**/*.js",
      "bower_components/angular-sanitize/angular-sanitize.js",
      "bower_components/angular-touch/angular-touch.js",
      "bower_components/angular-translate/angular-translate.js",
      "bower_components/angular-translate-loader-static-files/angular-translate-loader-static-files.js",
      "bower_components/angular-ui-router/release/angular-ui-router.js",
      "bower_components/angular-xeditable/dist/js/xeditable.js",
      "bower_components/angularjs-datepicker/src/js/angular-datepicker.js",
      "bower_components/fastclick/lib/fastclick.js",
      "bower_components/foundation-apps/dist/js/foundation-apps.js",
      "bower_components/foundation-apps/dist/js/foundation-apps-templates.js",
      "bower_components/hammerjs/hammer.js",
      "bower_components/lokijs/build/**/*.js",
      "bower_components/ng-file-upload/ng-file-upload-*.min.js",
      "bower_components/openlayers/*.js",
      "bower_components/tether/tether.js",
      "bower_components/ts-angular-tooltips/dist/*.js",
      "bower_components/viewport-units-buggyfill/viewport-units-buggyfill.js",
      "bower_components/angular-cookies/angular-cookies.min.js",
      "bower_components/svgxuse/svgxuse.js",

      "app/scripts/core/calendarLib/jquery/jquery.min.js",
      "app/scripts/core/calendarLib/jqueryui/jquery-ui.custom.min.js",

      "app/scripts/app.js",
      "app/scripts/settings/settings.js",
      "app/scripts/*/*.js",
      "app/scripts/**/*.js",
      "app/views/**/*.html",

      "test/spec/ng-app/global_config.js",
      "test/spec/**/*.js"
    ],

    // list of files to exclude
    exclude: [],

    // preprocess matching files before serving them to the browser
    // available preprocessors: https://npmjs.org/browse/keyword/karma-preprocessor
    preprocessors: {
      // Pre-process HTML templates before running tests
      "app/views/**/*.html": ["ng-html2js"],
      "app/views/directives/**/*.html": ["ng-html2js"],

      // Source files for which code coverage report needs to be generated
      "app/scripts/app.js": ["coverage"],
      "app/scripts/*/*.js": ["coverage"],
      "app/scripts/**/*.js": ["coverage"],
    },

    ngHtml2JsPreprocessor: {
      stripPrefix: "app/views/",
      moduleName: "views"
    },

    // test results reporter to use
    // possible values: 'dots', 'progress'
    // available reporters: https://npmjs.org/browse/keyword/karma-reporter
    reporters: ["spec", "coverage", "junit"],
    junitReporter: {
      outputDir: "reports/karma",
      suite: "", // suite will become the package name attribute in xml testsuite element
      useBrowserName: true, // add browser name to report and classes names
      nameFormatter: undefined, // function (browser, result) to customize the name attribute in xml testcase element
      classNameFormatter: undefined // function (browser, result) to customize the classname attribute in xml testcase element
    },
    // Configuration for spec reporting
    specReporter: {
      suppressSkipped: true,
      suppressErrorSummary: false,
      failFast: true
    },

    // Configuration for code coverage output
    coverageReporter: {
      type: "html",
      dir: "reports/karma/coverage",
      subdir: "."
    },

    // web server port
    port: 9876,

    // enable / disable colors in the output (reporters and logs)
    colors: true,

    // level of logging
    // possible values: config.LOG_DISABLE || config.LOG_ERROR || config.LOG_WARN || config.LOG_INFO || config.LOG_DEBUG
    logLevel: config.LOG_INFO,

    // enable / disable watching file and executing tests whenever any file changes
    autoWatch: true,

    // start these browsers
    // available browser launchers: https://npmjs.org/browse/keyword/karma-launcher
    browsers: ["Chrome", "ChromeHeadlessNoSandbox"],

    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: "ChromeHeadless",
        flags: ["--no-sandbox"]
      }
    },

    // Continuous Integration mode
    // if true, Karma captures browsers, runs the tests and exits
    singleRun: false,

    // Timeout settings to prevent failed jobs in Jenkins
    captureTimeout: 210000,
    browserDisconnectTolerance: 3,
    browserDisconnectTimeout: 210000,
    browserNoActivityTimeout: 210000,
    // Concurrency level
    // how many browser should be started simultaneous
    concurrency: 1
  });
};
