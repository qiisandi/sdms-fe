/**
 * @ngdoc service
 * @name calendarViewService
 * @module calendarView
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `calendarView` module
 */
(function() {
  "use strict";

  angular
    .module("calendarView")
    .service("calendarViewService", calendarViewService);

  calendarViewService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name calendarViewService#calendarViewService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the calendar view page functionality
   */
  function calendarViewService(httpRequestService, commonService) {
    var service = this;
    service.bulkJobUpdateSvc = bulkJobUpdateSvc;
    service.getTimeIntervalsSvc = getTimeIntervalsSvc;
    service.getPairsSvc = getPairsSvc;
    service.bulkPairUpdateSvc = bulkPairUpdateSvc;
    service.getDatewiseJobsCountSvc = getDatewiseJobsCountSvc;

    /* ======================================== Var ==================================================== */
    service.isCalendarViewWithUnsavedChanges = false;
    service.getTimeIntervalsSvcLastRequest = {
      req: "",
      res: []
    };
    service.getPairsSvcLastRequest = null;
    service.getDatewiseJobsCountLastRequest = null;
    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name calendarViewService#getPairsSvc
     *
     * @param {Object} getJobDataObj Contains the date for which available pairs and their assigned jobs are to be retrieved
     *
     * @description
     * Invokes `http` function to make `GET pairs/calendar_view` API call to retrieve all the available pairs for the day with their assigned jobs
     *
     * @returns {Promise} Promise object containing the resolved-and-processed pairs-with-jobs list or rejected error object
     */
    function getPairsSvc(getJobDataObj, isRefetchRequired) {
      var deferred = cmnSvc.$q.defer();
      if (!isRefetchRequired && service.getPairsSvcLastRequest) {
        deferred.resolve(service.getPairsSvcLastRequest);
      } else {
        httpSvc
          .http("get_calendar_resources", undefined, getJobDataObj, true)
          .then(
            function(rs) {
              service.getPairsSvcLastRequest = rs;
              deferred.resolve(rs);
            },
            function(err) {
              deferred.reject(err);
            }
          );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name calendarViewService#bulkJobUpdateSvc
     *
     * @description
     * Invokes `http` function to make `PATCH jobs/batch_update` API call to
     * save all the edited jobs on calendar
     *
     * @returns {Promise} Promise object containing the resolved-and-processed response or rejected error object
     */
    function bulkJobUpdateSvc(dataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("bulk_job_update", undefined, dataObj, true).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name calendarViewService#bulkPairUpdateSvc
     *
     * @description
     * Invokes `http` function to make `PATCH pair/pair_batch_update` API call to
     * save all the edited breaks on calendar
     *
     * @returns {Promise} Promise object containing the resolved-and-processed response or rejected error object
     */
    function bulkPairUpdateSvc(dataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("pair_batch_update", undefined, dataObj, true).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /*TODO : UPDATE WHEN IMPLEMENTED*/
    /**
     * @ngdoc method
     * @name calendarViewService#getTimeIntervalsSvc
     *
     * @description
     * Invokes `http` function to make `GET jobs/time_intervals/` API call to retrieve waiting time and travelling time for the jobs
     *
     * @returns {Promise} Promise object containing the resolved-and-processed time information or rejected error object
     */
    function getTimeIntervalsSvc(dataObj) {
      var deferred = cmnSvc.$q.defer();
      var dataObjStr = JSON.stringify(dataObj);
      if (service.getTimeIntervalsSvcLastRequest.req == dataObjStr) {
        deferred.resolve(service.getTimeIntervalsSvcLastRequest.res);
      } else {
        service.getTimeIntervalsSvcLastRequest.req = dataObjStr;
        httpSvc.http("get_jobs_time_intervals", undefined, dataObj, true).then(
          function(rs) {
            service.getTimeIntervalsSvcLastRequest.res = rs;
            deferred.resolve(rs);
          },
          function(err) {
            deferred.reject(err);
          }
        );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name calendarViewService#getDatewiseJobsCountSvc
     *
     * @param {Object} getJobsDataObj Request object for `GET /jobs/count` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs/count` API call to retrieve jobs count on basis of date
     * and return list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getDatewiseJobsCountSvc(getJobsDataObj, isRefetchRequired) {
      var deferred = cmnSvc.$q.defer();
      if (!isRefetchRequired && service.getDatewiseJobsCountLastRequest) {
        deferred.resolve(service.getDatewiseJobsCountLastRequest);
      } else {
        httpSvc.http("get_jobs_count", undefined, getJobsDataObj, true).then(
          function(rs) {
            service.getDatewiseJobsCountLastRequest = rs.data;
            deferred.resolve(rs.data);
          },
          function(err) {
            deferred.reject(err);
          }
        );
      }
      return deferred.promise;
    }
  }
})();
