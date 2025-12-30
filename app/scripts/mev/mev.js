/**
 * @ngdoc module
 * @name mev
 * @module mev
 *
 * @description
 * This is the mev module and contains the state definition for mev page.
 * State definition for edit mev sets the following
 * - State to `root.edit_mev`
 * - Url to `mevs/:dataId/edit`
 * - Icon to *truck*
 * - isTab to *true*
 * - Template to `mev/mev_create.html`
 * - Controller to `mevCreateController`
 *
 * State defination for mev details sets the following
 * - State to `root.mev_detail`
 * - Url to `mevs/:dataId`
 * - Icon to *truck*
 * - isTab to *true*
 * - Template to `mev/mev_detail.html`
 * - Controller to `mevDetailController`
 **/
(function() {
  "use strict";

  angular.module("mev", []).config(function($stateProvider) {
    $stateProvider
      .state("root.edit_mev", {
        url: "mevs/:dataId/edit",
        label: "Edit Mev",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: true,
        params: {
          isEdit: true
        },
        views: {
          body: {
            templateUrl: "views/mev/mev_create.html",
            controller: "mevCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.mev_detail", {
        url: "mevs/:dataId",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/mev/mev_detail.html",
            controller: "mevDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
