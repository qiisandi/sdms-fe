### Front-end Code Organization

1. The application's front-end code base is designed following the AngularJS MVC Architecture
2. The JS is grouped under **/app/scripts/** folder.
3. The list of libraries (custom and downloaded third-party ones) are mentioned in bower.json in the order of precedence.
4. The third-party libraries are downloaded under **bower_components/** when Bowerfile is processed.
7. App-level common functionalities - services, providers, directives, filters and translations - are defined under **/app/scripts/core/** folder. The 'Core' module is initialized with the list of its dependencies in **/app/scripts/core/core.js**. Some files to take note of under **/app/scripts/core/components/**

- _common_service.js_ : Contains generic functions that can be used across the whole app like date-time-conversions, generic popups, validators
- _httpRequests_service.js_ : Contains configuration file for the available back-end API services and the `http()` function definition to call a given API
- _session_service.js_ : Contains session related function definitions
- _translationHelper.provider.js_ : Contains translations for all text to display on the website by the front-end

8. The HTML templates for the app are defined under **/app/scripts/views/** folder. 
9. App-specific directives are defined under the **/app/scripts/directives/** folder. These are different from the generic directives defined under the Core module in that these are for re-usable app-specific common features like an asset listing view. This folder is further sub-divided based on directives and under each directive folder, its directive and directive service definitions are housed.
10. Apart from the core, templates, directives - the other sub-folders represent modules in the app such as assets, jobs, etc.
11. Each module sub-folder contains three files

- _moduleName.js_ which contains state definitions
- _moduleName_controller.js_ which contains module's controller definition
- _moduleName_service.js_ which contains module's service definition

12. The CSS folder structure is similar to that of JS and is housed under **/app/stylesheets/** folder.
13. The custom and third-party CSS files to load are defined in **/app/stylesheets/application.css.scss**.
14. CSS styles for some basic HTML tags and elements are defined in **/app/stylesheets/base.css.scss**.
15. CSS styles for some common layouts throughout the app are defined in **/app/stylesheets/layout.css.scss**.
16. Globally available styles are defined under **/app/stylesheets/globals/**.

- _\_animations.scss_ : Contains common animations to apply like rotation, etc.
- _\_colors.scss_ : Contains variables defining the color code designed for the application (Throughout the code, only these variables are to be used, not the hexadecimal color code
- _\_icons.scss_ : Contains common styles that could be applied to SVG icons used in the app
- _\_typography.scss_ : Contains all font-related styling
- _\_all.scss_ : Loads all the above global style classes

17. Some miscellaneous styling is defined under **/app/stylesheets/miscellaneous/**. This is to be used sparingly.
18. All custom styling for the web app is housed under **/app/stylesheets/** which is sub-divided into folders based on modules (corresponding to the modules for JS). Each module contains separate SASS files for corresponding HTML files as defined under **/app/views/**.
