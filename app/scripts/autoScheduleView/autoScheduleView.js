/**
 * @ngdoc module
 * @name autoScheduleView
 * @module autoScheduleView
 *
 * @description
 * This is the auto schedule module and contains the state definition for auto schedule view.
 * State definition sets the following
 * - State to `root.autoScheduleView`
 * - Url to `/auto_schedule_view`
 * - Template to `views/autoScheduleView/autoScheduleView.html`
 * - Controller to `autoScheduleViewController`
 **/
(function() {
  "use strict";

  angular.module("autoScheduleView", []).config(function($stateProvider) {
    $stateProvider.state("root.autoScheduleView", {
      url: "auto_schedule_view",
      role: "something",
      views: {
        body: {
          templateUrl: "views/autoScheduleView/autoScheduleView.html",
          controller: "autoScheduleViewController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
