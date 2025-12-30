/**
 * @ngdoc service
 * @name tsAssignPairDirectiveService
 * @module directives
 *
 * @requires commonService
 * @requires httpRequestService
 *
 * @description
 * Defines the service factory function for tsAssignPair directive
 */

(function() {
  "use strict";

  angular
    .module("directives")
    .service("tsAssignPairDirectiveService", tsAssignPairDirectiveService);

  tsAssignPairDirectiveService.$inject = [
    "commonService",
    "httpRequestService"
  ];

  /**
   * @ngdoc method
   * @name tsAssignPairDirectiveService#tsAssignPairDirectiveService
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} httpRequestService Service that facilitates API interactions
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsAssignPair directive
   */
  function tsAssignPairDirectiveService(commonService, httpRequestService) {
    var service = this;
    service.adhocAutoScheduleSvc = adhocAutoScheduleSvc;
    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name tsAssignPairDirectiveService#adhocAutoScheduleSvc
     *
     * @param {Object} autoscheduleObj Object contains request object for `POST jobs/ad_hoc_autoschedule` API
     *
     * @description
     * Invokes `http` function to make `POST jobs/ad_hoc_autoschedule` API call auto-schedule an ad hoc/urgent job
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function adhocAutoScheduleSvc(autoscheduleObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("adhoc_autoschedule_jobs", undefined, autoscheduleObj, true)
        .then(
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
