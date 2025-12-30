/**
 * @ngdoc module
 * @name asset
 * @module asset
 *
 * @description
 * This is the asset module and contains the state definition for asset page.
 * State definition sets the following
 * - State to `root.asset`
 * - Url to `/asset`
 * - Side menu position to 5th
 * - Icon to *briefcase*
 * - Template to `views/asset/asset.html`
 * - Controller to `assetController`
 **/
(function() {
  "use strict";

  angular.module("asset", []).config(function($stateProvider) {
    $stateProvider
      .state("root.asset", {
        url: "asset/",
        label: "SIDE_MENU.ASSET",
        weight: 5,
        isActive: false,
        icon: "briefcase",
        role: "something",
        views: {
          body: {
            templateUrl: "views/asset/asset.html",
            controller: "assetController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.asset.mev", {
        url: "mevs",
        label: "",
        isActive: false,
        icon: "briefcase",
        role: "something",
        isTab: false,
        templateUrl: "views/asset/asset.html",
        controller: "assetController",
        controllerAs: "vm"
      })
      .state("root.asset.field_operator", {
        url: "fieldOperators",
        label: "",
        isActive: false,
        icon: "briefcase",
        role: "something",
        isTab: false,
        templateUrl: "views/asset/asset.html",
        controller: "assetController",
        controllerAs: "vm"
      })
      .state("root.asset.eht", {
        url: "ehts",
        label: "",
        isActive: false,
        icon: "briefcase",
        role: "something",
        isTab: false,
        templateUrl: "views/asset/asset.html",
        controller: "assetController",
        controllerAs: "vm"
      })
      .state("root.asset.pair", {
        url: "pairs",
        label: "",
        isActive: false,
        icon: "briefcase",
        role: "something",
        isTab: false,
        templateUrl: "views/asset/asset.html",
        controller: "assetController",
        controllerAs: "vm"
      });
  });
})();
