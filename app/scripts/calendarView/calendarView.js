/**
 * @ngdoc module
 * @name calendarView
 * @module calendarView
 *
 * @description
 * This is the calendarView module and contains the state definition for calendar view page.
 * State definition sets the following
 * - State to `root.calendarView`
 * - Url to `/calendar_view`
 * - Template to `views/calendarView/calendarView.html`
 * - Controller to `calendarViewController`
 **/
(function() {
  "use strict";

  angular.module("calendarView", []).config(function($stateProvider) {
    $stateProvider.state("root.calendarView", {
      url: "calendar_view",
      role: "something",
      views: {
        body: {
          templateUrl: "views/calendarView/calendarView.html",
          controller: "calendarViewController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
