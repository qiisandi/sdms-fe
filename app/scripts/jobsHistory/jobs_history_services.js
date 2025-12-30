/**
 * @ngdoc service
 * @name jobsHistoryService
 * @module history
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `history` module
 */

(function() {
  "use strict";

  angular.module("history").service("jobsHistoryService", jobsHistoryService);

  jobsHistoryService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name jobsHistoryService#jobsHistoryService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.  
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the job history page functionality
   */
  function jobsHistoryService(httpRequestService, commonService) {
    var service = this;
    service.getJobHistorySvc = getJobHistorySvc;

    /* ======================================== Var ==================================================== */
    service.jobs = {
      jobForms: {}
    };
    service.jobType = [];

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name jobsHistoryService#getJobHistorySvc
     *
     * @param {Object} dataObj Request object for `GET /history` API call
     *
     * @description
     * Invokes `http` function to make `GET /history` API call to retrieve job history details
     *
     * @returns {method} Promise object containing the resolved-and-processed job history details or rejected error object
     */
    function getJobHistorySvc(dataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_job_history", undefined, undefined, true, dataObj.job_id)
        .then(
          function(rs) {
            deferred.resolve(processJobHistory(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    /* ======================================== Private Methods ========================================= */
    /**
     * @ngdoc method
     * @name jobsHistoryService#processJobHistory
     *
     * @param {Object} obj Response object returned by `GET /history` API call containing history details
     *
     * @description
     * Process the history details object returned by server to populate the corresponding front-end object
     */
    function processJobHistory(obj) {
      var rObj = {};
      rObj.id = obj.id;
      rObj.assetExternalId = obj.external_id || "";
      rObj.jobCode = obj.code || "";
      rObj.name = obj.name;
      rObj.enfPeriod1 = obj.active_time_start1
        ? obj.active_time_start1 + "-" + obj.active_time_end1
        : "";
      rObj.enfPeriod2 = obj.active_time_start2
        ? obj.active_time_start2 + "-" + obj.active_time_end2
        : "";
      rObj.enfPeriod3 = obj.active_time_start3
        ? obj.active_time_start3 + "-" + obj.active_time_end3
        : "";
      rObj.driveStartedAt = obj.real_drive_start
        ? moment.unix(obj.real_drive_start).format("HH:mm")
        : "";
      rObj.driveArrivedAt = obj.driver_arrived_at
        ? moment.unix(obj.driver_arrived_at).format("HH:mm")
        : "";
      rObj.realEnforcementStart = obj.real_enforcement_start
        ? moment.unix(obj.real_enforcement_start).format("HH:mm")
        : "";
      rObj.realEnforcementEnd = obj.real_enforcement_end
        ? moment.unix(obj.real_enforcement_end).format("HH:mm")
        : "";
      rObj.location = obj.location;
      rObj.jobStatus = obj.job_status;
      rObj.duration = obj.duration ? cmnSvc.minuteToHm(obj.duration) : "--";
      rObj.distance = obj.distance ? obj.distance / 1000 : 0;
      rObj.alerts = obj.alerts || [];
      rObj.tracks = cmnSvc.isObjPresent(obj.positions)
        ? [
            {
              trackId: obj.id,
              start_ts: obj.real_enforcement_start,
              end_ts: obj.real_enforcement_end,
              drive_ts: obj.real_drive_start,
              fieldOfficerId: 0,
              latLong: obj.positions.map(function(pos) {
                return {
                  id: pos.id,
                  lat: pos.latitude,
                  long: pos.longitude,
                  datetime: cmnSvc.getEpochTimeInMs(pos.datetime),
                  engineStatus:pos.engine_status.toString() ||"",
                  speed: cmnSvc.isObjPresent(pos.speed) ? pos.speed.toString() : "",
                  bearing: cmnSvc.isObjPresent(pos.bearing) ? pos.bearing.toString() : ""
                };
              })
            }
          ]
        : [];

      return rObj;
    }

    /**
     * @ngdoc method
     * @name jobsHistoryService#processJobTypes
     *
     * @param {Object} jobTypeListRespObj Response object returned by `GET /jobs/types` API call containing MEV list
     *
     * @description
     * Process the jobTypeListRespObj object returned by server to populate the corresponding front-end object
     */
    function processJobTypes(jobTypeListRespObj) {
      jobTypeListRespObj.forEach(function(element, index) {
        service.jobType.push({
          id: element.id,
          name: element.name
        });
      });
    }
  }
})();
