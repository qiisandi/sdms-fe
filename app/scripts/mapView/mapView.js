/**
 * @ngdoc module
 * @name mapView
 * @module mapView
 *
 * @description
 * This is the mapView module and contains the state definition for calendar view page.
 * State definition sets the following
 * - State to `root.mapView`
 * - Url to `/map_view`
 * - Template to `views/mapView/mapView.html`
 * - Controller to `mapViewController`
 **/
(function() {
  "use strict";

  angular.module("mapView", []).config(function($stateProvider) {
    $stateProvider.state("root.mapView", {
      url: "map_view",
      role: "something",
      views: {
        body: {
          templateUrl: "views/mapView/mapView.html",
          controller: "mapViewController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
