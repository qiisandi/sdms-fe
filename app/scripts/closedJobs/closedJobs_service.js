/**
 * @ngdoc service
 * @name closedJobsService
 * @module closedJobs
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `closedJobs` module
 */
(function() {
  "use strict";

  angular.module("closedJobs").service("closedJobsService", closedJobsService);

  closedJobsService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name closedJobsService#closedJobsService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the closed jobs page functionality
   */
  function closedJobsService(httpRequestService, commonService) {
    var service = this;
    service.getClosedJobsSvc = getClosedJobsSvc;
    service.getJobByIdForRealTimePushSvc = getJobByIdForRealTimePushSvc;
    service.getJobsByIdSvc = getJobsByIdSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name closedJobsService#getClosedJobsSvc
     *
     * @param {Object} getJobDataObj Request object for `GET /jobs` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs` API call to retrieve jobs list
     * and return list to populate the corresponding front-end object
     *
     * @returns {promise} Promise object containing the resolved jobs list or rejected error object
     */
    function getClosedJobsSvc(getJobDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_jobs", undefined, getJobDataObj, true).then(
        function(rs) {
          deferred.resolve(processJobsList(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name closedJobsService#getJobByIdForRealTimePushSvc
     *
     * @param {Object} jobId ID of the job whose details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `GET jobs/:jobId` API call to to retrieve job object
     * and process the returned object to populate the corresponding front-end object for real time push data
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function getJobByIdForRealTimePushSvc(jobId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_this_job", undefined, undefined, true, jobId).then(
        function(rs) {
          deferred.resolve(processJobsList([rs.data]));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name closedJobsService#getJobsByIdSvc
     *
     * @param {Object} jobObj Contains list of job ids
     *
     * @description
     * Invokes `http` function to make `GET jobs/?job_ids=[..Array of job ids]` API call to retrieve JOB object
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed JOB object or rejected error object
     */
    function getJobsByIdSvc(jobObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_this_job", undefined, jobObj, true).then(
        function(rs) {
          deferred.resolve(processJobsList(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }
    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name closedJobsService#processJobsList
     *
     * @param {object} jobsRes Jobs list returned by `GET /jobs` API call
     *
     * @description
     * This function is to format jobs object and arrange jobs by status and group by date
     */
    function processJobsList(jobsRes) {
      var jobs = [];
      for (var i = 0; i < jobsRes.length; i++) {
        var job = jobsRes[i];
        var formattedJob = {};
        formattedJob.status = job.job_status;
        formattedJob.date = job.enforcement_date;
        formattedJob.jobId = job.id;
        formattedJob.priorityLbl = job["job_priority"]
          ? job.job_priority.name
          : "";
        formattedJob.jobType = job["job_type"] ? job.job_type.name : "";
        formattedJob.jobName = job.name || "";
        formattedJob.zoneLbl = job["zone"] ? job.zone.name : "";
        formattedJob.location = job["location"] ? job.location.name : "";
        formattedJob.locationType = job["location"]
          ? job.location.attributes.location_type.name
          : "";
        formattedJob.duration = job["duration"]
          ? cmnSvc.minuteToHm(job.duration)
          : "";
        formattedJob.enforcementDateTime =
          (job.active_time_start1 && job.active_time_end1
            ? job.active_time_start1 + " - " + job.active_time_end1
            : "") +
          " " +
          (job.active_time_start2 && job.active_time_end2
            ? " / " + job.active_time_start2 + " - " + job.active_time_end2
            : "") +
          " " +
          (job.active_time_start3 && job.active_time_end3
            ? " / " + job.active_time_start3 + " - " + job.active_time_end3
            : "");
        formattedJob.scheduledTime = job.scheduled_date_time
          ? cmnSvc.getEpochTimeInMs(job.scheduled_date_time)
          : "";
        formattedJob.driveStart = job.real_drive_start
          ? cmnSvc.getEpochTimeInMs(job.real_drive_start)
          : "";
        formattedJob.actualStart = job.real_enforcement_start
          ? cmnSvc.getEpochTimeInMs(job.real_enforcement_start)
          : "";
        formattedJob.actualEnd = job.real_enforcement_end
          ? cmnSvc.getEpochTimeInMs(job.real_enforcement_end)
          : "";
        formattedJob.pairLabel = job.pair
          ? job.pair.field_operator.name + " - " + job.pair.mev.name
          : "";
        formattedJob.pair = job.pair;
        formattedJob.pairedMev = job.pair ? job.pair.mev : "";
        formattedJob.pairedFO = job.pair ? job.pair.field_operator : "";
        formattedJob.zone = job.zone;
        formattedJob.cancelledOn = job.cancelled_on
          ? cmnSvc.getEpochTimeInMs(job.cancelled_on)
          : "";
        formattedJob.cancelledBy = job.cancelled_by ? job.cancelled_by : "";
        formattedJob.missedOn = job.missed_on
          ? cmnSvc.getEpochTimeInMs(job.missed_on)
          : "";
        formattedJob.expiredOn = job.expired_on
          ? cmnSvc.getEpochTimeInMs(job.expired_on)
          : "";

        jobs.push(formattedJob);
      }
      return jobs;
    }
  }
})();
