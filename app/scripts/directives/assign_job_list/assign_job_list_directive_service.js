/**
 * @ngdoc service
 * @name tsAssignJobListDirectiveService
 * @module directives
 *
 * @requires commonService
 * @requires httpRequestService
 *
 * @description
 * Defines the service factory function for tsAssignJobList directive
 */

(function() {
  "use strict";

  angular
    .module("directives")
    .service(
      "tsAssignJobListDirectiveService",
      tsAssignJobListDirectiveService
    );

  tsAssignJobListDirectiveService.$inject = [
    "commonService",
    "httpRequestService"
  ];

  /**
   * @ngdoc method
   * @name tsAssignJobListDirectiveService#tsAssignJobListDirectiveService
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} httpRequestService Service that facilitates API interactions
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsAssignJobList directive
   */
  function tsAssignJobListDirectiveService(commonService, httpRequestService) {
    var service = this;
    service.getUnassignedJobsSvc = getUnassignedJobsSvc;
    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name tsAssignJobListDirectiveService#getUnassignedJobsSvc
     *
     * @param {Object} getJobDataObj Contains the date for which the unassigned jobs are to be fetched
     *
     * @description
     * Invokes `http` function to make `GET jobs` API call to retrieve unassigned jobs list
     *
     * @returns {Promise} Promise object containing the resolved-and-processed unassigned job list or rejected error object
     */
    function getUnassignedJobsSvc(getJobDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_unassign_jobs_calendar_view", undefined, getJobDataObj, true)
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
