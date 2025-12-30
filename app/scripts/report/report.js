/**
 * @ngdoc module
 * @name report
 * @module report
 *
 * @description
 * This is the report module and contains the state definition for report page.
 * State definition sets the following
 * - State to `root.report`
 * - Url to `report/`
 * - Side menu position to 7th
 * - Icon to *reports*
 * - Template to `report/report.html`
 * - Controller to `reportController`
 **/
(function() {
  "use strict";

  angular.module("report", []).config(function($stateProvider) {
    $stateProvider.state("root.report", {
      url: "reports",
      label: "SIDE_MENU.REPORT",
      weight: 7,
      isActive: false,
      icon: "reports",
      role: "something",
      views: {
        body: {
          templateUrl: "views/report/report.html",
          controller: "reportController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
