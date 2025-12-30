/**
 * @ngdoc directive
 * @name tsAlertlist
 * @module directives
 *
 * @restrict E
 * @scope
 * @param {Object} alertlist Contains the details of job to be shown in pop up
 * @param {Object} callbackObj Reference to the function to be executed on assign-popup close
 *
 * @description
 * Supports to open a UI for Alert list.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsAlertlist", tsAlertlist);

  tsAlertlist.$inject = [];

  /**
   * @ngdoc method
   * @name tsAlertlist#tsAlertlist
   *
   * @description
   * Supports to open a UI for Alert list.
   *
   * @returns {Object} Object containing the directive definition for tsAlertlist
   */
  function tsAlertlist() {
    return {
      restrict: "E",
      scope: {
        alertlist: "=",
        callbackObj: "&?"
      },
      templateUrl: "views/directives/alertlist/alertlist.directive.html",
      link: function(scope) {
        scope.close = close;

        /* ======================================== Var ==================================================== */

        /* ======================================== Services =============================================== */

        /* ======================================== Public Methods ========================================= */

        /**
         * @ngdoc method
         * @name tsAlertlist#close
         *
         * @description
         * This function calls the the reference of popup close function to close the popup
         */
        function close() {
          scope.callbackObj().close();
        }

        /* ======================================== Private Methods ======================================== */
      }
    };
  }
})();
