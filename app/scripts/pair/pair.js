/**
 * @ngdoc module
 * @name pair
 * @module pair
 *
 * @description
 * This is the pair module and contains the state definition for pair-related tabs.
 * State definition for the edit-pair view sets the following
 * - State to `root.create_pair`
 * - Url to `/pairs`
 * - Icon to *truck*
 * - Template to `pair/pair_create.html`
 * - Controller to `pairCreateController`
 * - isTab to *true*
 *
 * State definition for pair-details view sets the following
 * - State to `root.pair_detail`
 * - Url to `/pairs/:dataId`
 * - Icon to *truck*
 * - Template to `pair/pair_detail.html`
 * - Controller to `pairDetailController`
 * - isTab to *true*
 **/
(function() {
  "use strict";

  angular.module("pair", []).config(function($stateProvider) {
    $stateProvider
      .state("root.create_pair", {
        url: "pairs",
        label: "Create Pair",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: true,
        params: {
          isEdit: true
        },
        views: {
          body: {
            templateUrl: "views/pair/pair_create.html",
            controller: "pairCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.pair_detail", {
        url: "pairs/:dataId",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/pair/pair_detail.html",
            controller: "pairDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
