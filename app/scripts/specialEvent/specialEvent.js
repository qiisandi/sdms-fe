/**
 * @ngdoc module
 * @name specialEvent
 * @module specialEvent
 *
 * @description
 * This is the specialEvent module and contains the state definition for special-events-related views.
 * State definition for special events list view sets the following
 * - State to `root.special_event`
 * - Url to `/special_events`
 * - Side menu position to 5th
 * - Icon to *key*
 * - Template to `specialEvent/specialEvent.html`
 * - Controller to `specialEventController`
 *
 * - State to `root.create_special_event`
 * - Url to `/special_events/new`
 * - State params - *dataId*, *isUpdateRequired*
 * - Icon to *key*
 * - isTab to *true*
 * - Template to `specialEvent/specialEvent_create.html`
 * - Controller to `specialEventCreateController`
 *
 * - State to `root.edit_special_event`
 * - Url to `/special_events/:dataId/edit`
 * - State param - *isEdit* to *true*
 * - Icon to *key*
 * - isTab to *true*
 * - Template to `specialEvent/specialEvent_create.html`
 * - Controller to `specialEventCreateController`
 **/
(function() {
  "use strict";

  angular.module("specialEvent", []).config(function($stateProvider) {
    $stateProvider
      .state("root.special_event", {
        url: "special_events",
        label: "SIDE_MENU.SPECIAL_EVENTS",
        weight: 5,
        isActive: false,
        icon: "special-event",
        role: "something",
        isTab: false,
        views: {
          body: {
            templateUrl: "views/specialEvent/specialEvent.html",
            controller: "specialEventController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.create_special_event", {
        url: "special_events/new",
        label: "new special event",
        params: {
          dataId: null,
          isUpdateRequired: null
        },
        isActive: false,
        icon: "special-event",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/specialEvent/specialEvent_create.html",
            controller: "specialEventCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.edit_special_event", {
        url: "special_events/:dataId/edit",
        label: "Edit Special Event",
        params: {
          isEdit: true
        },
        isActive: false,
        icon: "special-event",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/specialEvent/specialEvent_create.html",
            controller: "specialEventCreateController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
