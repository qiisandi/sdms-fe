/**
 * @ngdoc service
 * @name jobsService
 * @module jobs
 *
 * @requires httpRequestService
 * @requires commonService
 * @requires $timeout
 *
 * @description
 * Defines the service factory function for `jobs` module
 */
(function() {
  "use strict";

  angular.module("jobs").service("jobsService", jobsService);

  jobsService.$inject = [
    "httpRequestService",
    "commonService",
    "$timeout",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name jobsService#jobsService
   *
   * @param {service} httpRequestService Service that facilitates API interactions.
   * @param {service} commonService Contains common utility service functions.
   * @param {service} $timeout Angular's built in service to delegate setTimeout related functionalities.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the jobs page functionality
   */
  function jobsService(
    httpRequestService,
    commonService,
    $timeout,
    configHelper
  ) {
    var service = this;
    service.getJobsDataObj = getJobsDataObj;
    service.getJobByIdSvc = getJobByIdSvc;
    service.getJobsByIdSvc = getJobsByIdSvc;
    service.updateJobStatusSvc = updateJobStatusSvc;
    service.getJobPrioritiesSvc = getJobPrioritiesSvc;
    service.getJobTypeSvc = getJobTypeSvc;
    service.createNewJobSvc = createNewJobSvc;
    service.updateJobSvc = updateJobSvc;
    service.getJobByIdForRealTimePushSvc = getJobByIdForRealTimePushSvc;
    service.getEventsByJobIdSvc = getEventsByJobIdSvc;

    /* ======================================== Var ==================================================== */
    service.jobs = [];
    service.jobStatuses = {};
    service.priorities = [];
    service.jobType = [];
    service.disableUpdateJobStatusIdList = [];
    service.disableUpdate = false;

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name jobsService#getJobsDataObj
     *
     * @param {Object} getJobDataObj Request object for `GET /jobs` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs` API call to retrieve jobs list
     * and return list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved jobs list or rejected error object
     */
    function getJobsDataObj(getJobDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_jobs", undefined, getJobDataObj, true).then(
        function(rs) {
          deferred.resolve(populateJobsObj(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name jobsService#getJobByIdSvc
     *
     * @param {number} jobId ID of the JOB whose details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `GET jobs/:jobId` API call to retrieve JOB object
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed JOB object or rejected error object
     */
    function getJobByIdSvc(jobId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_this_job", undefined, undefined, true, jobId).then(
        function(rs) {
          deferred.resolve(processJobDetails(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name jobsService#getJobsByIdSvc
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
          deferred.resolve(populateJobsObj(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name jobsService#getJobByIdForRealTimePushSvc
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
          deferred.resolve(populateJobsObj([rs.data]));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name jobsService#updateJobStatusSvc
     *
     * @param {number} jobId ID of the job whose status is to be updated
     * @param {Object} updateJobDataObj Request object for `PUT jobs/:jobId` API call
     *
     * @description
     * Invokes `http` function to make `PUT jobs/:jobId` API call to update JOB object
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function updateJobStatusSvc(jobId, updateJobDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("update_job_status", undefined, updateJobDataObj, true, jobId)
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

    /**
     * @ngdoc method
     * @name jobsService#getJobPrioritiesSvc
     *
     * @description
     * Invokes `http` function to make `GET jobs/priorities` API call to retrieve all the job priorities
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed priorities object or rejected error object
     */
    function getJobPrioritiesSvc() {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_job_priorities", undefined, undefined, true).then(
        function(rs) {
          deferred.resolve(processPriorities(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name jobsService#getJobTypeSvc
     *
     * @description
     * Invokes `http` function to make `GET job_types/` API call to retrieve all the job types
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed job type object or rejected error object
     */
    function getJobTypeSvc() {
      var deferred = cmnSvc.$q.defer();
      if (cmnSvc.isObjPresent(service.jobType) && service.jobType.length > 0) {
        deferred.resolve(service.jobType);
      } else {
        httpSvc.http("get_job_types", undefined, undefined, true).then(
          function(rs) {
            deferred.resolve(processJobTypes(rs.data));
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
     * @name jobsService#createNewJobSvc
     *
     * @param {Object} jobObj Request object for `POST jobs/` API call to create a new job
     *
     * @description
     * Invokes `http` function to make `POST jobs/` API call to create a new job
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function createNewJobSvc(jobObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("create_new_job", undefined, jobObj, true).then(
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
     * @name jobsService#updateJobSvc
     *
     * @param {Object} jobObj Request object for `PUT jobs/:jobId` API call to update a job
     * @param {number} jobId ID of job which needs to be updated
     *
     * @description
     * Invokes `http` function to make `PUT jobs/:jobId` API call to update a job
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function updateJobSvc(jobObj, jobId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("update_job", undefined, jobObj, true, jobId).then(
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
     * @name jobsService#getEventsByJobIdSvc
     *
     * @param {number} jobId ID of job which needs to be updated
     *
     * @description
     * Invokes `http` function to make `GET jobs/:id/job_events` API call to update a job
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function getEventsByJobIdSvc(jobId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_event_logs", undefined, undefined, true, jobId).then(
        function(rs) {
          deferred.resolve(formatEventLogs(rs.data));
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
     * @name jobsService#processPriorities
     *
     * @param {Array} prioritiesListRespObj List of priorities
     *
     * @description
     * Process the priorities object returned by server to populate the corresponding front-end object
     */
    function processPriorities(prioritiesListRespObj) {
      prioritiesListRespObj.forEach(function(element, index) {
        service.priorities.push({
          id: element.id,
          name: element.name
        });
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsService#processJobDetails
     *
     * @param {Object} jobDetailsRespObj Response object returned by `GET jobs/:jobId` API call containing a JOB object
     *
     * @description
     * Process the JOB object returned by server to populate the corresponding front-end object
     *
     * @returns {Object} Returns the processed object stored in service
     */
    function processJobDetails(jobDetailsRespObj) {
      var scheduledDateTimeInMs,
        notes = [],
        zoneNames;
      var alerts = [];

      if (cmnSvc.isObjPresent(jobDetailsRespObj.scheduled_date_time)) {
        scheduledDateTimeInMs = cmnSvc.getEpochTimeInMs(
          jobDetailsRespObj.scheduled_date_time
        );
      } else {
        scheduledDateTimeInMs = "--";
      }

      if (cmnSvc.isObjPresent(jobDetailsRespObj.notes)) {
        for (var index in jobDetailsRespObj.notes) {
          var note = jobDetailsRespObj.notes[index];
          notes.push({
            id: note.id,
            message: note.message,
            createdBy: note.created_by,
            createdAt: !!note.created_at
              ? cmnSvc.getEpochTimeInMs(note.created_at)
              : ""
          });
        }
      }

      if (cmnSvc.isObjPresent(jobDetailsRespObj.zones)) {
        var zoneArray = [];
        for (var index in jobDetailsRespObj.zones) {
          var zone = jobDetailsRespObj.zones[index];
          zoneArray.push(zone.name);
        }
        zoneNames = zoneArray.join(", ");
      }

      if (jobDetailsRespObj.alerts) {
        for (var i = 0; i < jobDetailsRespObj.alerts.length; i++) {
          if (
            jobDetailsRespObj.alerts[i].type == "Response Time" ||
            jobDetailsRespObj.alerts[i].type == "Missed Job" ||
            jobDetailsRespObj.alerts[i].type == "Job Delay" 
          ) {
            alerts.push({
              id: jobDetailsRespObj.alerts[i].id,
              lat: Number(jobDetailsRespObj.alerts[i].start_latitude),
              long: Number(jobDetailsRespObj.alerts[i].start_longitude),
              type: "jobAlert",
              alertType: jobDetailsRespObj.alerts[i].type,
              alertTime: jobDetailsRespObj.alerts[i].start_time
            });
          }
        }
      }

      service.jobs[jobDetailsRespObj.id] = {
        jobId: jobDetailsRespObj.id,
        sequence: jobDetailsRespObj.sequence,
        name: jobDetailsRespObj.name,
        code: jobDetailsRespObj.code,
        location: cmnSvc.isObjPresent(jobDetailsRespObj.location)
          ? jobDetailsRespObj.location
          : "",
        jobType: jobDetailsRespObj.job_type,
        jobStatus: jobDetailsRespObj.job_status,
        priority: jobDetailsRespObj.job_priority,
        enforcementDate: jobDetailsRespObj.enforcement_date,
        enforcementStartTime: jobDetailsRespObj.active_time_start1,
        enforcementEndTime: jobDetailsRespObj.active_time_end1,
        enforcementStartTime1: jobDetailsRespObj.active_time_start2,
        enforcementEndTime1: jobDetailsRespObj.active_time_end2,
        enforcementStartTime2: jobDetailsRespObj.active_time_start3,
        enforcementEndTime2: jobDetailsRespObj.active_time_end3,
        realEnforcementStartTime: jobDetailsRespObj.real_enforcement_start,
        realEnforcementEndTime: jobDetailsRespObj.real_enforcement_end,
        duration: jobDetailsRespObj.duration,
        scheduledDateTime: scheduledDateTimeInMs,
        activeTimeStart1: jobDetailsRespObj.active_time_start1,
        activeTimeEnd1: jobDetailsRespObj.active_time_end1,
        activeTimeStart2: jobDetailsRespObj.active_time_start2,
        activeTimeEnd2: jobDetailsRespObj.active_time_end2,
        activeTimeStart3: jobDetailsRespObj.active_time_start3,
        activeTimeEnd3: jobDetailsRespObj.active_time_end3,
        actualDuration: jobDetailsRespObj.actual_duration,
        driverArrivedAt: jobDetailsRespObj.driver_arrived_at
          ? cmnSvc.getEpochTimeInMs(jobDetailsRespObj.driver_arrived_at)
          : "",
        realDriveStart: jobDetailsRespObj.real_drive_start
          ? cmnSvc.getEpochTimeInMs(jobDetailsRespObj.real_drive_start)
          : "",
        remark: jobDetailsRespObj.remark,
        mev:
          cmnSvc.isObjPresent(jobDetailsRespObj.pair) &&
          cmnSvc.isObjPresent(jobDetailsRespObj.pair.mev)
            ? jobDetailsRespObj.pair.mev
            : "--",
        fieldOperator:
          cmnSvc.isObjPresent(jobDetailsRespObj.pair) &&
          cmnSvc.isObjPresent(jobDetailsRespObj.pair.field_operator)
            ? jobDetailsRespObj.pair.field_operator
            : "--",
        eht:
          cmnSvc.isObjPresent(jobDetailsRespObj.pair) &&
          cmnSvc.isObjPresent(jobDetailsRespObj.pair.eht)
            ? jobDetailsRespObj.pair.eht
            : "--",
        lastUpdatedAtString: cmnSvc.isObjPresent(jobDetailsRespObj.updated_at)
          ? cmnSvc.getUserFriendlyDateFormat(jobDetailsRespObj.updated_at)
          : "--",
        pair: jobDetailsRespObj.pair,
        notes: notes,
        zones: jobDetailsRespObj.zones,
        zonesNameLabel: zoneNames,
        updatedAt: cmnSvc.isObjPresent(jobDetailsRespObj.updated_at)
          ? jobDetailsRespObj.updated_at
          : "",
        alerts: alerts
      };

      return service.jobs[jobDetailsRespObj.id];
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsService#processJobTypes
     *
     * @param {Array} jobTypeListRespObj List of job types
     *
     * @description
     * Process the job type object returned by server to populate the corresponding front-end object
     */
    function processJobTypes(jobTypeListRespObj) {
      jobTypeListRespObj.forEach(function(element, index) {
        service.jobType.push({
          id: element.id,
          name: element.name
        });
      });
      return service.jobType;
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsService#populateJobsObj
     *
     * @param {object} jobsRes The array object of unformatted jobs
     *
     * @description
     * This function is to format jobs object and arrange jobs by status and group by date. also maintaining a jobs array by index
     */
    function populateJobsObj(jobsRes) {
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
        formattedJob.locationLbl = job["location"] ? job.location.name : "";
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
        formattedJob.location = job.location;
        formattedJob.zone = job.zone;
        formattedJob.scheduledOn = job.scheduled_on
          ? cmnSvc.getEpochTimeInMs(job.scheduled_on)
          : "";
        formattedJob.scheduledBy = job.scheduled_by ? job.scheduled_by : "";

        jobs.push(formattedJob);
      }
      return jobs;
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsService#formatEventLogs
     *
     * @param {object} eventLogObj Contains event logs
     *
     * @description
     * This function is to format the event logs returned by server to corresponding front-end object
     *
     * @returns {Array} Returns the processed event logs array
     */
    function formatEventLogs(eventLogObj) {
      var eventLogs = [];
      for (var i = 0; i < eventLogObj.length; i++) {
        var eventLog = eventLogObj[i];
        var eventObj = {};
        eventObj.id = eventLog.id;
        eventObj.description = eventLog.description;
        eventObj.user = eventLog.user;
        eventObj.createdAt = !!eventLog.created_at
          ? cmnSvc.getEpochTimeInMs(eventLog.created_at)
          : "";
        eventLogs.push(eventObj);
      }
      return eventLogs;
    }
  }
})();
