/**
 * @ngdoc module
 * @name closedJobs
 * @module closedJobs
 *
 * @description
 * This is the closedJobs module and contains the state definition for closed jobs page.
 * State definition sets the following
 * - State to `root.closedJobs`
 * - Url to `/closedJobs`
 * - Side menu position to 3rd
 * - Icon to *box-with-tick*
 * - Template to `views/closedJobs/closedJobs.html`
 * - Controller to `closedJobsController`
 **/
(function() {
  "use strict";
  angular.module("closedJobs", []).config(function($stateProvider) {
    $stateProvider.state("root.closedJobs", {
      url: "closedJobs?closed_job_status",
      label: "SIDE_MENU.CLOSED_JOBS",
      weight: 3,
      isActive: false,
      icon: "box-with-tick",
      role: "something",
      views: {
        body: {
          templateUrl: "views/closedJobs/closedJobs.html",
          controller: "closedJobsController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
