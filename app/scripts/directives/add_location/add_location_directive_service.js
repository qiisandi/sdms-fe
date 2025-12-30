/**
 * @ngdoc service
 * @name tsAddLocationDirectiveService
 * @module directives
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsAddLocation directive
 */
(function() {
  "use strict";

  angular
    .module("directives")
    .service("tsAddLocationDirectiveService", tsAddLocationDirectiveService);

  tsAddLocationDirectiveService.$inject = [
    "httpRequestService",
    "commonService"
  ];

  /**
   * @ngdoc method
   * @name tsAddLocationDirectiveService#tsAddLocationDirectiveService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsAddLocation directive
   */
  function tsAddLocationDirectiveService(httpRequestService, commonService) {
    var service = this;
    service.createLocationSvc = createLocationSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name tsAddLocationDirectiveService#createLocationSvc
     *
     * @param {Object} locationObj Request object for `POST locations/` API call
     *
     * @description
     * Invokes `http` function to make `POST /locations` API call to create a new location
     *
     * @returns {Promise} Promise object containing the resolved API success response or error response object
     */
    function createLocationSvc(locationObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("add_location", undefined, locationObj, true).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }
    /* ======================================== Private Methods ======================================== */
  }
})();
