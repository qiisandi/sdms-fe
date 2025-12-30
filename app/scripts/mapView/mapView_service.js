/**
 * @ngdoc service
 * @name mapViewService
 * @module mapView
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `mapView` module
 */
(function() {
  "use strict";

  angular.module("mapView").service("mapViewService", mapViewService);

  mapViewService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name mapViewService#mapViewService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the calendar view page functionality
   */
  function mapViewService(httpRequestService, commonService) {
    var service = this;
    /* ======================================== Var ==================================================== */
    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;
    /* ======================================== Public Methods ========================================= */
  }
})();
