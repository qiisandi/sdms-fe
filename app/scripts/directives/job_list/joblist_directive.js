/**
 * @ngdoc directive
 * @name tsJoblist
 * @module directives
 *
 * @requires rootService
 *
 * @restrict E
 * @scope
 * @param {Object} joblist Contains the details of job to be shown in pop up
 * @param {Object} callbackObj Reference to the function to be executed on assign-popup close
 *
 * @description
 * Supports to open a UI for Job list.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsJoblist", tsJoblist);

  tsJoblist.$inject = ["rootService"];

  /**
   * @ngdoc method
   * @name tsJoblist#tsJoblist
   *
   * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
   *
   * @description
   * Supports to open a UI for Job list.
   *
   * @returns {Object} Object containing the directive definition for tsJoblist
   */
  function tsJoblist(rootService) {
    return {
      restrict: "E",
      scope: {
        joblist: "=",
        callbackObj: "&?"
      },
      templateUrl: "views/directives/joblist/joblist.directive.html",
      link: function(scope) {
        scope.close = close;
        scope.goToPage = goToPage;

        /* ======================================== Var ==================================================== */

        /* ======================================== Services =============================================== */
        var rootSvc = rootService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name jobsController#goToPage
         *
         * @param {string} page Page is the name of page where it will redirect
         * @param {integer} jobId Job Id is the job unique id
         *
         * @description
         * Navigate to job detail page
         */
        function goToPage(page, jobId) {
          if (page == "job") {
            rootSvc.goToPage("root.job_detail", jobId, undefined, jobId, true);
          }
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#close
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
