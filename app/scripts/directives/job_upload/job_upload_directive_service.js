/**
 * @ngdoc service
 * @name tsJobsUploadDirectiveService
 * @module directives
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsJobUpload directive
 */
(function() {
  "use strict";

  angular
    .module("directives")
    .service("tsJobsUploadDirectiveService", tsJobsUploadDirectiveService);

  tsJobsUploadDirectiveService.$inject = [
    "httpRequestService",
    "commonService"
  ];

  /**
   * @ngdoc method
   * @name tsJobsUploadDirectiveService#tsJobsUploadDirectiveService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invokes the APIs to support the ts-job-upload directive.
   */
  function tsJobsUploadDirectiveService(httpRequestService, commonService) {
    var service = this;
    service.validateUploadedJobsFileSvc = validateUploadedJobsFileSvc;
    service.createMultipleJobsSvc = createMultipleJobsSvc;
    service.downloadJobsSampleFileSvc = downloadJobsSampleFileSvc;
    service.checkExistingTemplateAvailabilitySvc = checkExistingTemplateAvailabilitySvc;
    service.downloadJobsTemplateFileSvc = downloadJobsTemplateFileSvc;
    service.validateUploadedJobsTemplateSvc = validateUploadedJobsTemplateSvc;
    service.createJobTemplateSvc = createJobTemplateSvc;
    service.getValidatedJobsFromSchedulerSvc = getValidatedJobsFromSchedulerSvc;
    service.deleteUnhandledJobReqSvc = deleteUnhandledJobReqSvc;

    /* ======================================== Var =============================================== */
    service.jobsList = [];

    /* ======================================== Services ==================================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name tsJobsUploadDirectiveService#downloadJobsSampleFileSvc
     *
     * @param {String} filetype Contains the to be downloaded file type
     *
     * @description
     * Invokes `http` function to make `GET jobs/download/:fileType/template` API call to download
     * sample jobs file according to the filetype
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function downloadJobsSampleFileSvc(fileType) {
      var deferred = cmnSvc.$q.defer();

      if (fileType == "csv") {
        httpSvc
          .http("get_csv_jobs_sample", undefined, undefined, true, undefined)
          .then(
            function(rs) {
              deferred.resolve(rs);
            },
            function(err) {
              deferred.reject(err);
            }
          );
      } else if (fileType == "xlsx") {
        httpSvc
          .http("get_xlsx_jobs_sample", undefined, undefined, true, undefined)
          .then(
            function(rs) {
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
     * @name tsJobsUploadDirectiveService#validateUploadedJobsFileSvc
     *
     * @param {String} jobsFileObj Object which is to be uploaded for validation.
     *
     * @description
     * Uploades the jobs file and checks for validation errors.
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs file or rejected error object
     */
    function validateUploadedJobsFileSvc(jobsFileObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("jobs_validate", undefined, jobsFileObj, true, undefined)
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
     * @name tsJobsUploadDirectiveService#createMultipleJobsSvc
     *
     * @param {Array} jobsArrayObj Array containing object of jobs to be created
     *
     * @description
     * Invokes `http` function to make `POST jobs/batch_create` API call to save multiple jobs
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function createMultipleJobsSvc(jobsArrayObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("create_multiple_jobs", undefined, jobsArrayObj, true, undefined)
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
     * @name tsJobsUploadDirectiveService#checkExistingTemplateAvailabilitySvc
     *
     * @description
     * Invokes `http` function to make `GET job_templates/check_existing` API call to check if there is any existing template uploaded by user
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function checkExistingTemplateAvailabilitySvc() {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("check_jobs_template_availability", undefined, undefined, true)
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
     * @name tsJobsUploadDirectiveService#downloadJobsTemplateFileSvc
     *
     * @param {Object} templateObj Object containing type of template to be downloaded e.g sample or existing
     *
     * @description
     * Invokes `http` function to make `GET job_templates/download` API call to download template jobs file
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function downloadJobsTemplateFileSvc(templateObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_jobs_template", undefined, templateObj, true).then(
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
     * @name tsJobsUploadDirectiveService#validateUploadedJobsTemplateSvc
     *
     * @param {Object} templateObj Object which is to be uploaded for validation.
     *
     * @description
     * Invokes `http` function to make `POST job_templates/validate` API call to validate uploaded template jobs file
     *
     * @returns {Promise} Promise object containing the resolved and processed jobs file or rejected error object
     */
    function validateUploadedJobsTemplateSvc(jobsFileObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("jobs_template_validate", undefined, jobsFileObj, true, undefined)
        .then(
          function(rs) {
            deferred.resolve(processValidatedJobsList(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsJobsUploadDirectiveService#createJobTemplateSvc
     *
     * @param {Array} jobsArrayObj Array containing object of jobs to be created
     *
     * @description
     * Invokes `http` function to make `POST job_templates/batch_create` API call to save template jobs
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function createJobTemplateSvc(jobsArrayObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("create_jobs_template", undefined, jobsArrayObj, true, undefined)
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
     * @name tsJobsUploadDirectiveService#getValidatedJobsFromSchedulerSvc
     *
     * @param {Object} getJobDataObj Contains object representing schedule id
     *
     * @description
     * Invokes `http` function to make `GET jobs/uploads` API call to fetch validated jobs details
     *
     * @returns {Promise} Promise object containing the resolved jobs file or rejected error object
     */
    function getValidatedJobsFromSchedulerSvc(getJobDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http(
          "get_validated_jobs_from_scheduler",
          undefined,
          getJobDataObj,
          true
        )
        .then(
          function(rs) {
            if (getJobDataObj) {
              deferred.resolve({
                message: rs.data.message,
                fileName: rs.data.file_metadata.name,
                fileSize: rs.data.file_metadata.size,
                list: processValidatedJobsList(rs.data)
              });
            } else {
              deferred.resolve(processUnhandledRequestList(rs.data));
            }
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsJobsUploadDirectiveService#deleteUnhandledJobReqSvc
     *
     * @param {Number} reqId Contains Contains schedule id for unhandled job requests
     *
     * @description
     * Invokes `http` function to make `DELETE jobs/uploads/:reqId/delete_request` API call to delete request id.
     *
     * @returns {Promise} Promise object containing the resolved request or rejected error object
     */
    function deleteUnhandledJobReqSvc(reqId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("delete_unhandled_jobs", undefined, undefined, true, reqId)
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
    /*
     * @private
     * @ngdoc method
     * @name tsJobsUploadDirectiveService#processValidatedJobsList
     *
     * @param {Object} jobsListRespObj Object containing validated jobs list to be processed
     *
     * @description
     * Processes the validated list of jobs to be used in front end
     *
     * @returns {Object} Returns the processed job object stored in service
     */
    function processValidatedJobsList(jobsListRespObj) {
      service.jobsList = [];

      function formatTimeWindow(timewindow) {
        var time = "";
        if (cmnSvc.isObjPresent(timewindow) && timewindow.indexOf(":") != -1) {
          var timeWindowArray = timewindow.split(":");
          time =
            cmnSvc.formatTimeFieldWithPadding(timeWindowArray[0]) +
            ":" +
            cmnSvc.formatTimeFieldWithPadding(timeWindowArray[1]);
        }
        return time;
      }

      if (
        cmnSvc.isObjPresent(jobsListRespObj) &&
        cmnSvc.isObjPresent(jobsListRespObj.jobs_array)
      ) {
        for (var i = 0; i < jobsListRespObj.jobs_array.length; i++) {
          var priorityId = "";
          var errorList = [];

          if (cmnSvc.isObjPresent(jobsListRespObj.jobs_array[i].job_priority)) {
            priorityId = jobsListRespObj.jobs_array[i].job_priority.id;
          }

          if (
            cmnSvc.isObjPresent(jobsListRespObj.jobs_array[i].error_message)
          ) {
            var errorMsg = jobsListRespObj.jobs_array[i].error_message;
            if (typeof errorMsg === "object") {
              for (var objProp in errorMsg) {
                errorList.push(
                  "Index: " +
                    i +
                    ", " +
                    objProp +
                    " : " +
                    errorMsg[objProp].join("-")
                );
              }
            }
          }

          service.jobsList.push({
            jobIndex: i,
            enforcementDate: jobsListRespObj.jobs_array[i].enforcement_date,
            duration: jobsListRespObj.jobs_array[i].duration,
            priorityId: priorityId,
            activeTimeEnd1: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_end1
            ),
            activeTimeEnd2: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_end2
            ),
            activeTimeEnd3: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_end3
            ),
            activeTimeStart1: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_start1
            ),
            activeTimeStart2: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_start2
            ),
            activeTimeStart3: formatTimeWindow(
              jobsListRespObj.jobs_array[i].active_time_start3
            ),
            code: jobsListRespObj.jobs_array[i].code,
            name: jobsListRespObj.jobs_array[i].name,
            remark: jobsListRespObj.jobs_array[i].remark,
            zoneId: jobsListRespObj.jobs_array[i].zone_id,
            locationType: parseInt(jobsListRespObj.jobs_array[i].location_type),
            locationCode: jobsListRespObj.jobs_array[i].location_code,
            latitude: jobsListRespObj.jobs_array[i].lat,
            longitude: jobsListRespObj.jobs_array[i].lon,
            restriction: jobsListRespObj.jobs_array[i].restriction,
            error: errorList
          });
        }
      }
      return service.jobsList;
    }

    function processUnhandledRequestList(unhandledResp) {
      var unhandledReqObj = {
        uploadJobs: [],
        jobTemplate: []
      };

      if (cmnSvc.isObjPresent(unhandledResp)) {
        for (var i = 0; i < unhandledResp.length; i++) {
          var unhandledObj = unhandledResp[i];
          if (unhandledObj.request_type == "validate") {
            unhandledReqObj.uploadJobs.push({
              id: unhandledObj.id,
              fileName: unhandledObj.file_metadata.name,
              fileSize: unhandledObj.file_metadata.size,
              createdAt: cmnSvc.getEpochTimeInMs(unhandledObj.created_at)
            });
          } else if (unhandledObj.request_type == "job_template_validate") {
            unhandledReqObj.jobTemplate.push({
              id: unhandledObj.id,
              fileName: unhandledObj.file_metadata.name,
              fileSize: unhandledObj.file_metadata.size,
              createdAt: cmnSvc.getEpochTimeInMs(unhandledObj.created_at)
            });
          }
        }
      }

      return unhandledReqObj;
    }
  }
})();
