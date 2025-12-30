/**
 * @ngdoc module
 * @name history
 * @module history
 *
 * @description
 * This is the history module and contains the state definition for history page.
 * State definition sets the following
 * - State to `root.history`
 * - Url to `/history`
 * - Side menu position to 3rd
 * - Icon to *clock*
 * - Template to `history/history.html`
 * - Controller to `assetController`
 **/
(function() {
  "use strict";

  angular.module("history", []).config(function($stateProvider) {
    $stateProvider
      .state("root.history", {
        url: "history",
        label: "SIDE_MENU.HISTORY",
        weight: 6,
        isActive: false,
        icon: "clock",
        role: "something",
        views: {
          body: {
            templateUrl: "views/history/history.html",
            controller: "historyController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.history.trackingHistory", {
        url: "/trackingHistory",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/trackingHistory/trackingHistory.html",
        controller: "trackingHistoryController",
        controllerAs: "vm"
      })
      .state("root.history.jobsHistory", {
        url: "/jobsHistory",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/jobsHistory/jobsHistory.html",
        controller: "jobsHistoryController",
        controllerAs: "vm"
      })
      .state("root.job_hisory_detail", {
        url: "jobsHistory/:dataId",
        label: "Job",
        isActive: false,
        icon: "jobs",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/jobsHistory/jobHistory_detail.html",
            controller: "jobHistoryDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
