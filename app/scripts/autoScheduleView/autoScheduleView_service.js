/**
 * @ngdoc service
 * @name autoScheduleViewService
 * @module autoScheduleView
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `autoScheduleView` module
 */
(function () {
  "use strict";

  angular
    .module("autoScheduleView")
    .service("autoScheduleViewService", autoScheduleViewService);

  autoScheduleViewService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name autoScheduleViewService#autoScheduleViewService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the auto schedule view functionality
   */
  function autoScheduleViewService(httpRequestService, commonService) {
    var service = this;
    service.getDatewiseJobsCountSvc = getDatewiseJobsCountSvc;
    service.getJobsListSvc = getJobsListSvc;
    service.updateJobsListSvc = updateJobsListSvc;
    service.getPairsListSvc = getPairsListSvc;
    service.autoscheduleJobsSvc = autoscheduleJobsSvc;
    service.getAutoscheduleHistorySvc = getAutoscheduleHistorySvc;
    service.getAutoscheduleJobReasonSvc = getAutoscheduleJobReasonSvc;
    service.getAutoscheduleHistoryCountSvc = getAutoscheduleHistoryCountSvc;
    service.checkJobsLockStatusSvc = checkJobsLockStatusSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name autoScheduleViewService#getDatewiseJobsCountSvc
     *
     * @param {Object} getJobsDataObj Request object for `GET /jobs/count` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs/count` API call to retrieve jobs count on basis of date
     * and return list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getDatewiseJobsCountSvc(getJobsDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_jobs_count", undefined, getJobsDataObj, true).then(
        function (rs) {
          deferred.resolve(rs.data);
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#getJobsListSvc
     *
     * @param {Object} getJobsDataObj Request object for `GET /jobs` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs` API call to retrieve jobs list
     * and return list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getJobsListSvc(getJobsDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_jobs", undefined, getJobsDataObj, true).then(
        function (rs) {
          deferred.resolve(processJobsList(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#updateJobsListSvc
     *
     * @param {Object} actionObj Request object for `PATCH /jobs/batch_update` API call
     *
     * @description
     * Invokes `http` function to make `PATCH /jobs/batch_update` API call to update the job according to action performed
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function updateJobsListSvc(actionObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("batch_jobs_update", undefined, actionObj, true).then(
        function (rs) {
          deferred.resolve(processApiSuccessResponse(rs.data));
        },
        function (err) {
          deferred.reject(processApiErrorResponse(err));
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#getPairsListSvc
     *
     * @param {Object} getPairsResourceDataObj Request object to fetch pair details for a selected date range
     *
     * @description
     * Invokes `http` function to make `GET /pairs` API call to get list of resources
     *
     * @returns {Promise} Promise object containing the resolved-and-processed resource object or rejected error object
     */
    function getPairsListSvc(getPairsResourceDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_pairs", undefined, getPairsResourceDataObj, true).then(
        function (rs) {
          deferred.resolve(processPairsResourceList(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#autoscheduleJobsSvc
     *
     * @param {Object} jobsDetails Request object for `POST /jobs/autoschedule` API call
     *
     * @description
     * Invokes `http` function to make `POST /jobs/autoschedule` API call to send jobs to scheduler for autoscheduling
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function autoscheduleJobsSvc(jobsDetails) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("autoschedule_jobs", undefined, jobsDetails, true).then(
        function (rs) {
          deferred.resolve(rs);
        },
        function (err) {
          deferred.reject(processApiErrorResponse(err));
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#getAutoscheduleHistorySvc
     *
     * @param {Object} requestObj Request object for `GET /autoschedule_statuses` API call
     *
     * @description
     * Invokes `http` function to make `GET /autoschedule_statuses` API call to retrieve jobs list
     * and return list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getAutoscheduleHistorySvc(requestObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_scheduled_jobs", undefined, requestObj, true).then(
        function (rs) {
          deferred.resolve(processAutoscheduleResp(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#getAutoscheduleJobReasonSvc
     *
     * @param {Object} reqId Contains autoschedule record id
     * @param {Object} requestObj Request object for `GET /autoschedule_statuses/:reqId/job_failure_reasons` API call
     *
     * @description
     * Invokes `http` function to make `GET /autoschedule_statuses/:reqId/job_failure_reasons` API call to retrieve reason of processed jobs
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getAutoscheduleJobReasonSvc(reqId, requestObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_schedule_reason_jobs", undefined, requestObj, true, reqId)
        .then(
          function (rs) {
            deferred.resolve(processReasonResp(rs.data));
          },
          function (err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#getAutoscheduleHistoryCountSvc
     *
     * @param {Object} requestObj Request object for `GET /autoschedule_statuses` API call
     *
     * @description
     * Invokes `http` function to make `GET /autoschedule_statuses` API call to retrieve reason of processed jobs
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getAutoscheduleHistoryCountSvc(requestObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_scheduled_jobs", undefined, requestObj, true).then(
        function (rs) {
          deferred.resolve(rs.data);
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name autoScheduleViewService#checkJobsLockStatusSvc
     *
     * @param {Object} requestObj Request object for `GET /autoschedule_statuses` API call
     *
     * @description
     * Invokes `http` function to make `GET /autoschedule_statuses` API call to retrieve reason of processed jobs
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function checkJobsLockStatusSvc(requestObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("is_all_jobs_locked", undefined, requestObj, true).then(
        function (rs) {
          deferred.resolve(rs.data);
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /* ======================================== Private Methods ========================================= */
    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processJobsList
     *
     * @param {Object} jobsRes Response object returned by `GET /jobs` API call containing the jobs list
     *
     * @description
     * Processes the jobs list returned by server to populate the corresponding front-end object
     */
    function processJobsList(jobsRes) {
      var jobs = [];



      for (var i = 0; i < jobsRes.length; i++) {
        var job = jobsRes[i];
        var formattedJob = {},
          zoneNames = "";

        if (cmnSvc.isObjPresent(job.zones)) {
          var zoneArray = [];
          for (var index in job.zones) {
            var zone = job.zones[index];
            zoneArray.push(zone.name);
          }
          zoneNames = zoneArray.join(", ");
        }

        formattedJob.status = job.job_status.name;
        formattedJob.date = job.enforcement_date;
        formattedJob.jobId = job.id;
        formattedJob.priority = job["job_priority"] ?
          job.job_priority.name :
          "";
        formattedJob.jobName = job.name || "";
        formattedJob.location = !!job["location"] ? job.location.name : "";
        formattedJob.zone = job["zone"];
        formattedJob.zoneNames = zoneNames;
        formattedJob.enforcementDateTime =
          (job.active_time_start1 && job.active_time_end1 ?
            job.active_time_start1 + " - " + job.active_time_end1 :
            "") +
          " " +
          (job.active_time_start2 && job.active_time_end2 ?
            " / " + job.active_time_start2 + " - " + job.active_time_end2 :
            "") +
          " " +
          (job.active_time_start3 && job.active_time_end3 ?
            " / " + job.active_time_start3 + " - " + job.active_time_end3 :
            "");
        formattedJob.scheduledTime = job.scheduled_date_time ?
          cmnSvc.getEpochTimeInMs(job.scheduled_date_time) :
          "";
        formattedJob.pairName =
          job.pair && !!job.pair.field_operator.name && !!job.pair.mev.name ?
          job.pair.field_operator.name + " - " + job.pair.mev.name :
          "";
        formattedJob.pair = job.pair;
        formattedJob.autoscheduled = job.auto_scheduled || "NO";
        formattedJob.lock = job["locked"] ? true : false;
        formattedJob.isSelected = false;

        jobs.push(formattedJob);
      }
      return jobs;
    }

    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processPairsResourceList
     *
     * @param {Object} pairsResourceListRes Response object returned by `GET /pairs` API call containing pair object
     *
     * @description
     * Process the pair object returned by server to populate the corresponding front-end object
     */
    function processPairsResourceList(pairsResourceListRes) {
      var pairsResourceList = [];
      for (var i = 0; i < pairsResourceListRes.length; i++) {
        var pair = pairsResourceListRes[i];
        var processedPair = {};
        processedPair.pairId = pair.id;
        processedPair.mev = pair.mev;
        processedPair.fieldOperator = {
          id: pair.field_operator.id,
          name: pair.field_operator.name,
          workingHours: {
            monday: {
              workStart: pair.field_operator.working_hours.monday_work_start,
              workEnd: pair.field_operator.working_hours.monday_work_end
            },
            tuesday: {
              workStart: pair.field_operator.working_hours.tuesday_work_start,
              workEnd: pair.field_operator.working_hours.tuesday_work_end
            },
            wednesday: {
              workStart: pair.field_operator.working_hours.wednesday_work_start,
              workEnd: pair.field_operator.working_hours.wednesday_work_end
            },
            thursday: {
              workStart: pair.field_operator.working_hours.thursday_work_start,
              workEnd: pair.field_operator.working_hours.thursday_work_end
            },
            friday: {
              workStart: pair.field_operator.working_hours.friday_work_start,
              workEnd: pair.field_operator.working_hours.friday_work_end
            },
            saturday: {
              workStart: pair.field_operator.working_hours.saturday_work_start,
              workEnd: pair.field_operator.working_hours.saturday_work_end
            },
            sunday: {
              workStart: pair.field_operator.working_hours.sunday_work_start,
              workEnd: pair.field_operator.working_hours.sunday_work_end
            }
          }
        };
        processedPair.isChecked = false;
        pairsResourceList.push(processedPair);
      }
      return pairsResourceList;
    }

    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processApiSuccessResponse
     *
     * @param {Object} responseObj Response object returned by API
     *
     * @description
     * Process API success response object
     */
    function processApiSuccessResponse(responseObj) {
      var processedResponse = {};
      processedResponse.failureCount = responseObj.failure_count;
      processedResponse.successCount = responseObj.success_count;
      processedResponse.message = responseObj.message;
      processedResponse.errors = responseObj.errors;
      return processedResponse;
    }

    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processApiErrorResponse
     *
     * @param {Object} errorObj Response object returned by API
     *
     * @description
     * Process API error response object
     */
    function processApiErrorResponse(errorObj) {
      var processedResponse = {};
      processedResponse.message = errorObj.message;
      if (!!errorObj.data) {
        processedResponse.failureCount = errorObj.data.failure_count;
        processedResponse.successCount = errorObj.data.success_count;
        processedResponse.errors = errorObj.data.errors;
      }
      return processedResponse;
    }

    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processReasonResp
     *
     * @param {Object} responseObj Response object returned by API
     *
     * @description
     * Process job reason API response object
     */
    function processReasonResp(responseObj) {
      var reasons = [];
      responseObj.forEach(function (obj) {
        var reasonObj = {};
        reasonObj.jobId = obj.job_id;
        reasonObj.reason = obj.reason;
        reasons.push(reasonObj);
      });
      return reasons;
    }

    /**
     * @private
     * @ngdoc method
     * @name autoScheduleViewService#processAutoscheduleResp
     *
     * @param {Object} responseObj Response object returned by API
     *
     * @description
     * Process API response for auto schedule status
     */
    function processAutoscheduleResp(responseObj) {
      var assignedJobs = [];
      var unassignedJobs = [];
      var processingJobs = [];
      for (var i = 0, len = responseObj.length; i < len; i++) {
        var obj = responseObj[i];
        if (cmnSvc.isObjPresent(obj.assigned_job_ids)) {
          var assignedJobProcessedResponse = {};
          assignedJobProcessedResponse.id = obj.id;
          assignedJobProcessedResponse.status = "solved";
          assignedJobProcessedResponse.datetime = cmnSvc.getEpochTimeInMs(
            obj.datetime
          );
          assignedJobProcessedResponse.assignedJobIds = obj.assigned_job_ids;
          assignedJobs.push(assignedJobProcessedResponse);
        }

        if (cmnSvc.isObjPresent(obj.unassigned_job_ids)) {
          var unassignedJobProcessedResponse = {};
          unassignedJobProcessedResponse.id = obj.id;
          unassignedJobProcessedResponse.status = "failed";
          unassignedJobProcessedResponse.jobIds = obj.unassigned_job_ids;
          unassignedJobProcessedResponse.datetime = cmnSvc.getEpochTimeInMs(
            obj.datetime
          );
          unassignedJobProcessedResponse.unassignedJobIds =
            obj.unassigned_job_ids;
          unassignedJobs.push(unassignedJobProcessedResponse);
        }

        if (obj.status == "processing") {
          var processingJobProcessedResponse = {};
          processingJobProcessedResponse.id = obj.id;
          processingJobProcessedResponse.jobIds = obj.job_ids;
          processingJobProcessedResponse.status = obj.status;
          processingJobProcessedResponse.datetime = cmnSvc.getEpochTimeInMs(
            obj.datetime
          );
          processingJobs.push(processingJobProcessedResponse);
        }
      }

      return {
        processingJobs: processingJobs,
        assignedJobs: assignedJobs,
        unassignedJobs: unassignedJobs
      };
    }
  }
})();
