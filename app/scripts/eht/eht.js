/**
 * @ngdoc module
 * @name eht
 * @module eht
 *
 * @description
 * This is the eht module and contains the state definition for eht page.
 * State definition for edit eht sets the following
 * - State to `root.edit_eht`
 * - Url to `eht/:dataId/edit`
 * - Icon to *key*
 * - isTab to *true*
 * - Template to `views/eht/eht_create.html`
 * - Controller to `ehtCreateController`
 *
 * State defination for eht details sets the following
 * - State to `root.eht_detail`
 * - Url to `eht/:dataId`
 * - Icon to *key*
 * - isTab to *true*
 * - Template to `views/eht/eht_detail.html`
 * - Controller to `ehtDetailController`
 **/
(function() {
  "use strict";

  angular.module("eht", []).config(function($stateProvider) {
    $stateProvider
      .state("root.edit_eht", {
        url: "eht/:dataId/edit",
        label: "Edit EHT",
        isActive: false,
        icon: "key",
        role: "something",
        isTab: true,
        params: {
          isEdit: true
        },
        views: {
          body: {
            templateUrl: "views/eht/eht_create.html",
            controller: "ehtCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.eht_detail", {
        url: "eht/:dataId",
        label: "",
        isActive: false,
        icon: "key",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/eht/eht_detail.html",
            controller: "ehtDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
