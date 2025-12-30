## Jasmine & Karma Setup

### Pre-requisites

- **[NodeJS](https://nodejs.org/en/)**
- **[NPM](https://www.npmjs.com/)**  
  **NOTE**: Node packages comes with npm by default, so installing the standard Node package is sufficient.

### Local Karma/Jasmine Setup

1. Run `npm run setup` to install karma and jasmine locally.
2. Run `npm install -g karma-cli` to be able to start karma from any location.
3. To start karma, run `npm run karma-runner`. Here karma.conf.js is the configuration file already defined for Karma. Use the filename karma.test.log to capture test output, since it is already added to .gitignore. This can be omitted if you want the output to be shown on the terminal itself.

### Initial Karma/Jasmine Setup

**NOTE**: This sub-section is for reference only. This initial setup has already been done for this project.

Refer to this [Karma installation document](https://karma-runner.github.io/latest/intro/installation.html)

1.  Create a **package.json** file at the root folder.
2.  Add the bower component _angular-mocks_ to bower.json.
3.  Run `bower install` to install angular-mocks in /bower_components.
4.  Run `npm install karma --save-dev` to install karma.
5.  Run `npm install karma-jasmine karma-chrome-launcher jasmine-core --save-dev` to install the required plugins.
6.  The above two steps will update the package.json file with the _devDependencies_. This is what enables future users to install all these packages with just a single command `npm install`.
7.  Install _karma-spec-reporter_ for better spec reporting with `npm install karma-spec-reporter --save-dev`.
8.  Install _karma-ng-html2js-preprocessor_ to compile HTML templates to JS before running jasmine tests with `npm install karma-ng-html2js-preprocessor --save-dev`.
9. Create a configuration file for Karma with `karma init karma.conf.js`. Refer to [Karma configuration document](http://karma-runner.github.io/1.0/intro/configuration.html).
10. After setting the options as specified in the above document, make the following changes to karma.conf.js.

    Add the javascript files to be loaded to the `files` attribute in the configuration file. These files are to be added **in this order**.

      - angular and angular-mocks bower components
      - Other bower components used by project (as present in /bower_components)
      - jQuery (from app/scripts/core/calendarLib/jquery/)
      - app.js (from app/scripts/app.js)
      - all other custom project-specific JS files (with app/scripts/\*/\*.js, app/scripts/\*\*/\*.js and app/views/\*\*/\*.html)
      - Jasmine spec files (test/spec/ng-app/\*\*/\*.js)

    - Set the karma-ng-html2js-preprocessor package to preprocess HTML templates before starting jasmine test cases

      - Add the following code to define the module name. This has to correspond to the one used in the implementation.

                ngHtml2JsPreprocessor: {
                    moduleName: 'templates'
                }

      - Add `'app/views/**/*.html': ['ng-html2js']` to the `preprocessors` attribute in the configuration file

    - Set reporting level to _progress_ or _spec_ via the `reporters` attribute in the configuration file

12. [Istanbul](https://github.com/gotwarlost/istanbul) is used for generating code coverage reports. This is setup using the [karma-coverage](https://github.com/karma-runner/karma-coverage) package (which in turn sets up Istanbul). The steps to set up and configure Istanbul are as follows.

    - Include karma-coverage package via npm `npm install karma-coverage --save-dev`
    - The package will be added installed and also added to package.json so that other developers can install it along with the rest of the packages with just `npm install`
    - Configure karma.conf.js to generate the reports when running test cases.

      - Add the source files (not tests or libraries) for which code coverage needs to be tested to the preprocessors attribute

                preprocessors: {
                    .........

                   'app/scripts/app.js': ['coverage'],
                   'app/scripts/*/*.js': ['coverage'],
                   'app/scripts/**/*.js': ['coverage']
                }

      - Add 'coverage' to reporters attribute

                reporters: ['spec', 'coverage']

      - Specify where the output file should be stored and in what format.

                coverageReporter: {
                   type: 'html',
                   dir: 'test/spec/code_coverage_reports/javascripts'
                }

      - The output will now be generated in HTML format in the above directory.
      - The output directory has been created with a .keep file to indicate that the directory is to be maintained in the repo even if there are no files inside.
      - Add the output directory to .gitignore so that the reports don't get pushed to the repo. The above step should be done as a separate commit before updating the .gitignore so that the folder structure exists in repo.
