/**
 * @ngdoc module
 * @name enforcementLocation
 * @module enforcementLocation
 *
 * @description
 * This is the enforcementLocation module and contains the state definition for enforcement location list views.
 * State definition for update regular car parks sets the following
 * - State to `root.update_car_park`
 * - Url to `/update_car_park`
 * - Icon to *star*
 * - isTab to *true*
 * - Template to `views/enforcementLocation/updateCarPark.html`
 * - Controller to `updateRegularEnfLocation`
 **/
(function() {
  "use strict";

  angular.module("enforcementLocation", []).config(function($stateProvider) {
    $stateProvider.state("root.update_car_park", {
      url: "update_car_park",
      label: "SIDE_MENU.ENFORCEMENT_LOCATIONS",
      weight: 4,
      isActive: false,
      icon: "pointer",
      role: "something",
      isTab: false,
      views: {
        body: {
          templateUrl: "views/enforcementLocation/updateCarPark.html",
          controller: "updateRegularEnfLocation",
          controllerAs: "vm"
        }
      }
    });
  });
})();
