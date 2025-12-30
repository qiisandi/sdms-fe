/**
 * @ngdoc module
 * @name core
 * @module core
 *
 * @description
 * It includes 3rd party libraries used in this project in `core` module.
 **/
(function() {
  "use strict";

  angular.module("core", [
    "ngSanitize",
    "ui.router",
    "templates",
    "foundation",
    "xeditable",
    "720kb.datepicker",
    "ngFileUpload",
    "pascalprecht.translate",
    "720kb.tooltips",
    "openlayers-directive",
    "ngCookies"
  ]);
})();
