(function() {
  "use strict";

  angular.module("dashboard").service("dashboardService", dashboardService);

  dashboardService.$inject = ["httpRequestService", "commonService"];

  function dashboardService(httpRequestService, commonService) {
    var service = this;
    service.getJobCountByDate = getJobCountByDate;
    service.getScheduledJobsHourly = getScheduledJobsHourly;
    service.getJobsAndAlertsPairWise = getJobsAndAlertsPairWise;
    service.getAverageResponseTime = getAverageResponseTime;
    service.getAlertCounts = getAlertCounts;
    service.getUrgentJobsLatLong = getUrgentJobsLatLong;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    function getJobCountByDate(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("job_counts_by_status", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getScheduledJobsHourly(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("assigned_jobs_by_interval", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getJobsAndAlertsPairWise(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_dashboard_pairs", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getAverageResponseTime(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_urgent_job_response_time", undefined, reqObj, true)
        .then(
          function(rs) {
            deferred.resolve(rs.data);
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function getAlertCounts(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("alert_counts_by_types", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getUrgentJobsLatLong(reqObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("hitmap_view", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(rs.data);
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
