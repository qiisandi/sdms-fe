/**
 * @ngdoc directive
 * @name tsJobsUpload
 * @module directives
 *
 * @requires commonService
 * @requires $translate
 * @requires translationHelper
 * @requires tsJobsUploadDirectiveService
 * @requires jobsService
 * @requires sessionService
 * @requires rootService
 * @requires $timeout
 *
 * @restrict E
 *
 * @description
 * Directive definition for tsJobsUpload.
 * Supports file uploading of jobs from csv and excel files.
 * The directive takes the file from the system and uploads it to the server for validation.
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsJobsUpload", tsJobsUpload);

  tsJobsUpload.$inject = [
    "commonService",
    "$translate",
    "translationHelper",
    "tsJobsUploadDirectiveService",
    "jobsService",
    "sessionService",
    "rootService",
    "$timeout"
  ];

  /**
   * @ngdoc method
   * @name tsJobsUpload#tsJobsUpload
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} $translate Contains angular service functions that faciliate the translation of strings.
   * @param {service} translationHelper Contains service functions that provides translation type and value of translated strings.
   * @param {service} tsJobsUploadDirectiveService Contains service functions that facilitate API interactions for tsJobsUpload directive
   * @param {service} jobsService Contains service functions that facilitate API interactions for Job page
   * @param {service} sessionService Contains service functions for maintaing the session across the application
   * @param {service} rootService Contains service functions for static resources
   * @param {service} $timeout Contains built in equivalent service of setTimeout by AngularJS
   *
   * @description
   * Defines the element directive `tsJobsUpload` to support file uploading of jobs from csv and excel files.
   *
   * @returns {Object} Object containing the directive definition for tsJobsUpload
   */
  function tsJobsUpload(
    commonService,
    $translate,
    translationHelper,
    tsJobsUploadDirectiveService,
    jobsService,
    sessionService,
    rootService,
    $timeout
  ) {
    return {
      restrict: "E",
      scope: {
        redirectToListView: "&"
      },
      templateUrl: "views/directives/job_upload/job_upload_directive.html",
      link: function(scope) {
        scope.uploadFile = uploadFile;
        scope.downloadJobsTemplate = downloadJobsTemplate;
        scope.downloadExistingTemplate = downloadExistingTemplate;
        scope.saveValidatedJobsArray = saveValidatedJobsArray;
        scope.deleteFileSelection = deleteFileSelection;
        scope.changeView = changeView;
        scope.checkFileType = checkFileType;
        scope.checkIfJobsToBeLoadedFromScheduledResponse = checkIfJobsToBeLoadedFromScheduledResponse;
        scope.deleteUnhandledJob = deleteUnhandledJob;

        /* ======================================== Var ==================================================== */
        scope.misc = {
          dataTableObj: {
            showJobCreationBtn: false,
            type: "uploadJobList",
            list: [],
            locationTypeList: [],
            priorities: []
          },
          jobsFile: null,
          validatedJobsFromScheduler: {},
          isJobValidatedFromScheduler: false,
          unhandledUploadJobsDataTableObj: {
            type: "unhandledUploadJobs",
            list: []
          },
          unhandledTemplateJobsDataTableObj: {
            type: "unhandledTemplateJobs",
            list: []
          }
        };

        scope.isSampleFileValid = true;
        scope.activeView = "multiple_job_upload";
        scope.isTemplateExists = false;
        scope.columnsWithProblem = [];
        scope.permissions = {
          jobUpload:
            sessionService.userData.permissions[
              "enforcement_backlog_generation"
            ]
        };

        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        var createJobsBtnClicked = false;
        var jobColumnsAndMappedUI = {
          enforcementDate: currentLangObj.JOB_UPLOAD.ENFORCEMENT_DATE_LABEL,
          duration: currentLangObj.JOB_UPLOAD.DURATION_LABEL,
          priorityId: currentLangObj.JOB_UPLOAD.PRIORITY_LABEL,
          activeTimeEnd1:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_1_LABEL,
          activeTimeEnd2:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_2_LABEL,
          activeTimeEnd3:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_3_LABEL,
          activeTimeStart1:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_1_LABEL,
          activeTimeStart2:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_2_LABEL,
          activeTimeStart3:
            currentLangObj.JOB_UPLOAD.ENFORCEMENT_PERIOD_SLOT_3_LABEL,
          locationType: currentLangObj.JOB_UPLOAD.LOCATION_TYPE_LABEL,
          locationCode: currentLangObj.JOB_UPLOAD.LOCATION_CODE_LABEL,
          latitude: currentLangObj.JOB_UPLOAD.LAT_LABEL,
          longitude: currentLangObj.JOB_UPLOAD.LON_LABEL
        };
        var jobUploadScheduleId;
        var jobTemplateScheduleId;

        /* ======================================== Services =============================================== */
        var svc = tsJobsUploadDirectiveService;
        var cmnSvc = commonService;
        var jobSvc = jobsService;
        var sessionSvc = sessionService;
        var rootSvc = rootService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsJobsUpload#changeView
         *
         * @param {String} viewName Contains the view name selected by user
         *
         * @description
         * Activates the view i.e - multiple job upload or job template upload, as per the view name selection.
         */
        function changeView(viewName) {
          if (
            viewName == "multiple_job_upload" ||
            viewName == "job_template_upload"
          ) {
            if (cmnSvc.isObjPresent(scope.misc.jobsFile)) {
              var dataObj = {
                msgList: [
                  currentLangObj.SETTINGS.NOTIFICATION.UNSAVED_CHANGES_LOST_MSG
                ],
                yesBtn: function() {
                  scope.columnsWithProblem = [];
                  deleteFileSelection();
                  updateTabSelection(viewName);
                }
              };
              cmnSvc.openModal("alert", undefined, dataObj);
            } else {
              updateTabSelection(viewName);
            }
          }

          function updateTabSelection(viewName) {
            scope.activeView = viewName;
            scope.misc.dataTableObj.showJobCreationBtn = false;
          }

          //Change the type of data passed to data-table directive
          if (viewName == "job_template_upload") {
            scope.misc.dataTableObj.type = "uploadJobTemplate";
            cmnSvc.loadingMode(true);
            svc.checkExistingTemplateAvailabilitySvc().then(
              function(rs) {
                cmnSvc.loadingMode(false);
                scope.isTemplateExists = rs.data;
              },
              function(err) {
                cmnSvc.loadingMode(false);
              }
            );
          } else if (viewName == "multiple_job_upload") {
            scope.misc.dataTableObj.type = "uploadJobList";
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#checkIfJobsToBeLoadedFromScheduledResponse
         *
         * @param {String} scheduleId Contains scheduler id which indicates the validation request
         * @param {String} scheduleType Contains the schedule type e.g job upload or job template upload
         *
         * @description
         * This methods checks if the required scheduler id info available in local host or not, and
         * if its available it infers that user is coming after clicking the notification panel or else it goes along
         * with the passed argument values. This calls relevant API to fetch the validated jobs array corresponding to
         * the schedule/request id and updates the related view as per schedule type.
         */
        function checkIfJobsToBeLoadedFromScheduledResponse(
          scheduleId,
          scheduleType
        ) {
          var isErrorHappened = localStorage.getItem("upload_job_failed");
          jobUploadScheduleId =
            localStorage.getItem("multiple_job_req_id") ||
            (scheduleType == "jobUpload" && scheduleId);
          jobTemplateScheduleId =
            localStorage.getItem("multiple_job_template_req_id") ||
            (scheduleType == "jobTemplate" && scheduleId);
          localStorage.removeItem("multiple_job_req_id");
          localStorage.removeItem("multiple_job_template_req_id");
          localStorage.removeItem("upload_job_failed");

          if (cmnSvc.isObjPresent(jobUploadScheduleId)) {
            var jobUploadObj = {
              job_upload_id: jobUploadScheduleId
            };

            scope.activeView = "multiple_job_upload";
            scope.misc.dataTableObj.type = "uploadJobList";

            cmnSvc.loadingMode(true);
            svc.getValidatedJobsFromSchedulerSvc(jobUploadObj).then(
              function(rs) {
                cmnSvc.loadingMode(false);
                scope.misc.dataTableObj.list = rs.list;
                scope.misc.isJobValidatedFromScheduler = true;
                scope.misc.validatedJobsFromScheduler = {
                  file: rs.fileName,
                  size: rs.fileSize
                };

                $timeout(function() {
                  showErrorModal(rs.list);
                }, 1000);

                if (rs.list.length == 0) {
                  if (cmnSvc.isObjPresent(rs.message)) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList: [rs.message]
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        currentLangObj.JOB_UPLOAD.VALIDATED_FILE_ERROR_MESSAGE,
                        errorListObj
                      ]
                    };
                  }
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                var dataObj = {
                  msgList: [
                    currentLangObj.JOB_UPLOAD.UPLOAD_FILE_FAILED_MESSAGE,
                    err.message || ""
                  ]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
          } else if (cmnSvc.isObjPresent(jobTemplateScheduleId)) {
            var jobUploadObj = {
              job_upload_id: jobTemplateScheduleId
            };

            scope.activeView = "job_template_upload";
            scope.misc.dataTableObj.type = "uploadJobTemplate";

            cmnSvc.loadingMode(true);
            svc.getValidatedJobsFromSchedulerSvc(jobUploadObj).then(
              function(rs) {
                cmnSvc.loadingMode(false);
                scope.misc.dataTableObj.list = rs.list;
                scope.misc.isJobValidatedFromScheduler = true;
                scope.misc.validatedJobsFromScheduler = {
                  file: rs.fileName,
                  size: rs.fileSize
                };

                $timeout(function() {
                  showErrorModal(rs.list);
                }, 1000);

                if (rs.list.length == 0) {
                  if (cmnSvc.isObjPresent(rs.message)) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList: [rs.message]
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        currentLangObj.JOB_UPLOAD.VALIDATED_FILE_ERROR_MESSAGE,
                        errorListObj
                      ]
                    };
                  }
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                var dataObj = {
                  msgList: [
                    currentLangObj.JOB_UPLOAD.UPLOAD_FILE_FAILED_MESSAGE,
                    err.message || ""
                  ]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#downloadJobsTemplate
         *
         * @param {String} fileType File Type selected by the user to download.
         *
         * @description
         * Downloads the sample file of the specified file type to be used for upload, corresponding to the selected view
         */
        function downloadJobsTemplate(fileType) {
          scope.isSampleFileValid = true;
          if (scope.activeView == "multiple_job_upload") {
            cmnSvc.loadingMode(true);
            svc.downloadJobsSampleFileSvc(fileType).then(
              function(rs) {
                cmnSvc.loadingMode(false);
                if (cmnSvc.isObjPresent(rs.data)) {
                  saveFileAfterDownload(rs.data, fileType);
                } else {
                  scope.isSampleFileValid = false;
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD
                        .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                scope.isSampleFileValid = false;
                var dataObj = {
                  msgList: [
                    currentLangObj.JOB_UPLOAD
                      .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                  ]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
          } else if (scope.activeView == "job_template_upload") {
            cmnSvc.loadingMode(true);
            var templateReqObj = {
              file_extension: fileType,
              file_type: "sample"
            };
            svc.downloadJobsTemplateFileSvc(templateReqObj).then(
              function(rs) {
                cmnSvc.loadingMode(false);
                if (cmnSvc.isObjPresent(rs.data)) {
                  saveFileAfterDownload(rs.data, fileType, "sample");
                } else {
                  scope.isSampleFileValid = false;
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD
                        .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                scope.isSampleFileValid = false;
                var dataObj = {
                  msgList: [
                    currentLangObj.JOB_UPLOAD
                      .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                  ]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#downloadExistingTemplate
         *
         * @param {String} fileType File Type selected by the user to download.
         *
         * @description
         * Downloads the existing job template uploaded by user.
         */
        function downloadExistingTemplate(fileType) {
          if (scope.activeView == "job_template_upload") {
            cmnSvc.loadingMode(true);
            var templateReqObj = {
              file_extension: fileType,
              file_type: "existing"
            };
            svc.downloadJobsTemplateFileSvc(templateReqObj).then(
              function(rs) {
                cmnSvc.loadingMode(false);
                if (cmnSvc.isObjPresent(rs.data)) {
                  saveFileAfterDownload(rs.data, fileType, "existing");
                } else {
                  scope.isSampleFileValid = false;
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD
                        .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                scope.isSampleFileValid = false;
                var dataObj = {
                  msgList: [
                    currentLangObj.JOB_UPLOAD
                      .DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE
                  ]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#uploadFile
         *
         * @param {File} jobsFile Jobs file to be uploaded.
         *
         * @description
         * Uploads the jobs file for validation.
         */
        function uploadFile(jobsFile) {
          var fileExtension = "";
          if (cmnSvc.isObjPresent(jobsFile)) {
            fileExtension = jobsFile.name.split(".").pop();
          }
          if (
            scope.activeView == "multiple_job_upload" &&
            scope.permissions.jobUpload
          ) {
            if (
              cmnSvc.isObjPresent(jobsFile) &&
              (fileExtension == "csv" || fileExtension == "xlsx")
            ) {
              var jobsFileObj = {
                job_data: jobsFile,
                file_type: fileExtension,
                file_name: jobsFile.name,
                file_size: jobsFile.size
              };
              cmnSvc.loadingMode(true);

              svc.validateUploadedJobsFileSvc(jobsFileObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD.MULTIPLE_JOB_UPLOAD_SCHEDULED
                    ],
                    okBtn: function() {
                      scope.misc.dataTableObj.list = [];
                      scope.misc.jobsFile = null;
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                      scope.redirectToListView();
                    }
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD.UPLOAD_FILE_FAILED_MESSAGE,
                      err.message || ""
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            } else {
              var dataObj = {
                msgList: [
                  currentLangObj.JOB_UPLOAD
                    .UPLOAD_FILE_INCORRECT_FORMAT_ALERT_MESSAGE
                ]
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          } else if (
            scope.activeView == "job_template_upload" &&
            scope.permissions.jobUpload
          ) {
            if (
              cmnSvc.isObjPresent(jobsFile) &&
              (fileExtension == "csv" || fileExtension == "xlsx")
            ) {
              var jobsFileObj = {
                job_data: jobsFile,
                file_type: fileExtension,
                file_name: jobsFile.name,
                file_size: jobsFile.size
              };
              cmnSvc.loadingMode(true);
              svc.validateUploadedJobsTemplateSvc(jobsFileObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD.MULTIPLE_JOB_TEMPLATE_SCHEDULED
                    ],
                    okBtn: function() {
                      scope.misc.dataTableObj.list = [];
                      scope.misc.jobsFile = null;
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                      scope.redirectToListView();
                    }
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD.UPLOAD_FILE_FAILED_MESSAGE,
                      err.message || ""
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            } else {
              var dataObj = {
                msgList: [
                  currentLangObj.JOB_UPLOAD
                    .UPLOAD_FILE_INCORRECT_FORMAT_ALERT_MESSAGE
                ]
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          } else {
            var dataObj = {
              msgList: [currentLangObj.NOTIFICATIONS.PERMISSION_ACTION_MSG]
            };
            cmnSvc.openModal("information", undefined, dataObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#saveValidatedJobsArray
         *
         * @description
         * Saves the validated jobs from the jobs file.
         */
        function saveValidatedJobsArray() {
          createJobsBtnClicked = true;
          var jobsArrayObj = {
            file_name: scope.misc.validatedJobsFromScheduler.file,
            job_upload_id: jobUploadScheduleId || jobTemplateScheduleId
          };
          if (scope.activeView == "multiple_job_upload") {
            if (isValidJobsArray()) {
              var jobsList = scope.misc.dataTableObj.list;
              var jobsArray = [];

              for (var i = 0; i < jobsList.length; i++) {
                if (cmnSvc.isObjPresent(jobsList[i])) {
                  jobsArray.push({
                    job_priority_id: jobsList[i].priorityId,
                    enforcement_date: jobsList[i].enforcementDate,
                    duration: jobsList[i].duration,
                    active_time_end1: jobsList[i].activeTimeEnd1,
                    active_time_end2: jobsList[i].activeTimeEnd2,
                    active_time_end3: jobsList[i].activeTimeEnd3,
                    active_time_start1: jobsList[i].activeTimeStart1,
                    active_time_start2: jobsList[i].activeTimeStart2,
                    active_time_start3: jobsList[i].activeTimeStart3,
                    code: jobsList[i].code,
                    name: jobsList[i].name,
                    remark: jobsList[i].remark,
                    location_type: !!jobsList[i].locationType
                      ? jobsList[i].locationType
                      : null,
                    location_code: !!jobsList[i].locationCode
                      ? jobsList[i].locationCode
                      : null,
                    lat: !!jobsList[i].latitude ? jobsList[i].latitude : null,
                    lon: !!jobsList[i].longitude ? jobsList[i].longitude : null,
                    restriction: !!jobsList[i].restriction
                      ? jobsList[i].restriction
                      : null,
                    company_id: sessionSvc.userData.company_id
                  });
                }
              }

              jobsArrayObj["job_array"] = jobsArray;
              cmnSvc.loadingMode(true);
              svc.createMultipleJobsSvc(jobsArrayObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  createJobsBtnClicked = false;
                  var dataObj = {
                    msgList: [rs.message],
                    okBtn: function() {
                      scope.misc.dataTableObj.list = [];
                      scope.misc.jobsFile = null;
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                      scope.redirectToListView();
                    }
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  createJobsBtnClicked = false;
                  if (!!err.data) {
                    var errorList = getListOfErrors(err.data);
                  }

                  if (
                    cmnSvc.isObjPresent(err.message) &&
                    cmnSvc.isObjPresent(errorList)
                  ) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        errorList instanceof Array
                          ? errorList
                          : JSON.parse("[" + errorList + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        JSON.parse(JSON.stringify(err.message)),
                        errorListObj
                      ]
                    };
                  } else {
                    var dataObj = {
                      msgList: [JSON.parse(JSON.stringify(err.message))]
                    };
                  }

                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            }
          } else if (scope.activeView == "job_template_upload") {
            if (isValidJobsArray()) {
              var jobsList = scope.misc.dataTableObj.list;
              var jobTemplatesArray = [];

              for (var i = 0; i < jobsList.length; i++) {
                if (cmnSvc.isObjPresent(jobsList[i])) {
                  jobTemplatesArray.push({
                    job_priority_id: jobsList[i].priorityId,
                    duration: jobsList[i].duration,
                    active_time_end1: jobsList[i].activeTimeEnd1,
                    active_time_end2: jobsList[i].activeTimeEnd2,
                    active_time_end3: jobsList[i].activeTimeEnd3,
                    active_time_start1: jobsList[i].activeTimeStart1,
                    active_time_start2: jobsList[i].activeTimeStart2,
                    active_time_start3: jobsList[i].activeTimeStart3,
                    code: jobsList[i].code,
                    name: jobsList[i].name,
                    remark: jobsList[i].remark,
                    zone_id: jobsList[i].zoneId,
                    location_type: !!jobsList[i].locationType
                      ? jobsList[i].locationType
                      : null,
                    location_code: !!jobsList[i].locationCode
                      ? jobsList[i].locationCode
                      : null,
                    lat: !!jobsList[i].latitude ? jobsList[i].latitude : null,
                    lon: !!jobsList[i].longitude ? jobsList[i].longitude : null,
                    restriction: !!jobsList[i].restriction
                      ? jobsList[i].restriction
                      : null,
                    company_id: sessionSvc.userData.company_id
                  });
                }
              }

              jobsArrayObj["job_array"] = jobTemplatesArray;
              cmnSvc.loadingMode(true);
              svc.createJobTemplateSvc(jobsArrayObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  createJobsBtnClicked = false;
                  var dataObj = {
                    msgList: [rs.message],
                    okBtn: function() {
                      scope.misc.dataTableObj.list = [];
                      scope.misc.jobsFile = null;
                      scope.isTemplateExists = true;
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                      scope.redirectToListView();
                    }
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  createJobsBtnClicked = false;
                  if (!!err.data) {
                    var errorList = getListOfErrors(err.data);
                  }

                  if (
                    cmnSvc.isObjPresent(err.message) &&
                    cmnSvc.isObjPresent(errorList)
                  ) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        errorList instanceof Array
                          ? errorList
                          : JSON.parse("[" + errorList + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        JSON.parse(JSON.stringify(err.message)),
                        errorListObj
                      ]
                    };
                  } else if (err.message) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        errorList instanceof Array
                          ? err.data
                          : JSON.parse("[" + errorList + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        currentLangObj.JOB_UPLOAD.VALIDATED_FILE_ERROR_MESSAGE,
                        errorListObj
                      ]
                    };
                  } else {
                    var dataObj = {
                      msgList: [JSON.parse(JSON.stringify(err.message))]
                    };
                  }
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#deleteFileSelection
         *
         * @description
         * Removes file selection
         */
        function deleteFileSelection() {
          scope.misc.jobsFile = null;
          scope.misc.dataTableObj.showJobCreationBtn = false;
          scope.misc.dataTableObj.list = [];
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#checkFileType
         *
         * @param {Object} jobsFile Contains file object
         *
         * @description
         * Checks if the uploaded file extension is in csv or xlsx
         */
        function checkFileType(jobsFile) {
          var fileExtension = "";
          if (cmnSvc.isObjPresent(jobsFile)) {
            fileExtension = jobsFile.name.split(".").pop();
            if (fileExtension == "csv" || fileExtension == "xlsx") {
              //do nothing
            } else {
              scope.misc.jobsFile = null;
              var dataObj = {
                msgList: [
                  currentLangObj.JOB_UPLOAD
                    .UPLOAD_FILE_INCORRECT_FORMAT_ALERT_MESSAGE
                ]
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsJobsUpload#deleteJob
         *
         * @param {Number} jobIndex Index of the job in job's list  which is to be removed
         *
         * @description
         * Removes the specific job from the unhandled job list after confirmation
         */
        function deleteUnhandledJob(jobReqId) {
          var isModalOpen = true;
          var dataObj = {
            msgList: [
              currentLangObj.JOB_UPLOAD
                .DELETION_UNHANDLED_REQ_CONFIRMATION_MESSAGE
            ],
            yesBtn: function() {
              cmnSvc.loadingMode(true);
              svc.deleteUnhandledJobReqSvc(jobReqId).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  removeRequestDetailsFromList(jobReqId);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      currentLangObj.JOB_UPLOAD
                        .ERROR_DELETION_UNHANDLED_MESSAGE,
                      err.message || ""
                    ]
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            }
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#getListOfErrors
         *
         * @param {Object} resp Contains response object
         *
         * @description
         * Traverses through the response object to collect the error message
         */
        function getListOfErrors(resp) {
          var errorList = [];
          for (var index = 0, len = resp.length; index < len; index++) {
            var jobObj = resp[index];
            if (cmnSvc.isObjPresent(jobObj.error_message)) {
              var message = "Row #" + (index + 1) + " : ";
              for (var obj in jobObj.error_message) {
                if (obj != "base") {
                  message +=
                    obj.replace(/_/g, " ") +
                    " " +
                    jobObj.error_message[obj] +
                    ". ";
                } else {
                  message += jobObj.error_message[obj] + ". ";
                }
              }
              errorList.push(message);
            }
          }
          return errorList;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#saveFileAfterDownload
         *
         * @param {String} encodedString String containing the file of multiple jobs.
         * @param {String} fileType File Type selected by the user to download.
         * @param {String} fileRequestType Requested file type e.g sample or existing
         *
         * @description
         * Saves the file as csv or excel as per the user's input on the system after download.
         */
        function saveFileAfterDownload(
          encodedString,
          fileType,
          fileRequestType
        ) {
          var link = document.createElement("a");
          var exportedFilename;
          var blob;
          var mimetype;
          var hrefContent;
          if (fileType == "csv") {
            mimetype = "data:text/csv;charset=utf-8,";
            if (cmnSvc.isObjPresent(fileRequestType)) {
              if (fileRequestType == "sample") {
                link.setAttribute("download", "JobTemplate.csv");
                exportedFilename = "JobTemplate.csv";
              } else if (fileRequestType == "existing") {
                link.setAttribute("download", "ExistingJobTemplate.csv");
                exportedFilename = "ExistingJobTemplate.csv";
              }
            } else {
              link.setAttribute("download", "JobListSample.csv");
              exportedFilename = "JobListSample.csv";
            }
          } else if (fileType == "xlsx") {
            mimetype =
              "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,";
            if (cmnSvc.isObjPresent(fileRequestType)) {
              if (fileRequestType == "sample") {
                link.setAttribute("download", "JobTemplate.xlsx");
                exportedFilename = "JobTemplate.xlsx";
              } else if (fileRequestType == "existing") {
                link.setAttribute("download", "ExistingJobTemplate.xlsx");
                exportedFilename = "ExistingJobTemplate.xlsx";
              }
            } else {
              link.setAttribute("download", "JobListSample.xlsx");
              exportedFilename = "JobListSample.xlsx";
            }
          }

          if (navigator.msSaveBlob) {
            // IE 10+
            blob = dataURItoBlob(mimetype + encodedString);
            navigator.msSaveBlob(blob, exportedFilename);
          } else {
            fileType == "csv"
              ? (encodedString = window.atob(encodedString))
              : false;
            hrefContent = encodeURI(mimetype + encodedString);
            link.setAttribute("href", hrefContent);
            document.body.appendChild(link);
            link.click();
          }

          function dataURItoBlob(dataURI) {
            dataURI = dataURI.replace(/\s/g, "");
            // convert base64 to raw binary data held in a string
            // doesn't handle URLEncoded DataURIs - see SO answer #6850276 for code that does this
            var byteString = atob(dataURI.split(",")[1]);

            // separate out the mime component
            var mimeString = dataURI
              .split(",")[0]
              .split(":")[1]
              .split(";")[0];

            // write the bytes of the string to an ArrayBuffer
            var ab = new ArrayBuffer(byteString.length);

            // create a view into the buffer
            var ia = new Uint8Array(ab);

            // set the bytes of the buffer to the correct values
            for (var i = 0; i < byteString.length; i++) {
              ia[i] = byteString.charCodeAt(i);
            }

            // write the ArrayBuffer to a blob, and you're done
            var blob = new Blob([ab], {
              type: mimeString
            });
            return blob;
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#isValidJobsArray
         *
         * @description
         * Checks the jobs array whether it is containing non-null, non-empty valid inputs.
         *
         * @returns {boolean} true or false as per the validation of jobs array.
         */
        function isValidJobsArray() {
          var uplodedJobsArray = scope.misc.dataTableObj.list;
          var nullValuesCount = 0,
            compulsoryFieldsListInJob;
          var interdependentCompulsoryFieldsInJob = [
            ["locationType", "locationCode"],
            ["latitude", "longitude"]
          ];

          if (scope.activeView == "job_template_upload") {
            compulsoryFieldsListInJob = ["priorityId", "duration"];
          } else {
            compulsoryFieldsListInJob = [
              "priorityId",
              "duration",
              "enforcementDate"
            ];
          }
          if (uplodedJobsArray.length) {
            for (
              var i = 0, lengthOfArray = uplodedJobsArray.length;
              i < lengthOfArray;
              i++
            ) {
              var isValueAvailable = [];
              var job = uplodedJobsArray[i];
              var duration;

              /*Runs validations & updates related keys to show error info on UI*/
              if (cmnSvc.isObjPresent(job)) {
                /*Initialise Compulsory or interdepended fields with error fields*/
                for (
                  var index = 0,
                    length = interdependentCompulsoryFieldsInJob.length;
                  index < length;
                  index++
                ) {
                  var fieldArray = interdependentCompulsoryFieldsInJob[index];
                  job[fieldArray[0] + "_error"] = false;
                  job[fieldArray[1] + "_error"] = false;
                }

                compulsoryFieldsListInJob.forEach(function(elem) {
                  job[elem + "_error"] = false;
                });

                for (var key in job) {
                  if (key && !key.endsWith("_error")) {
                    if (
                      compulsoryFieldsListInJob.indexOf(key) != -1 &&
                      !cmnSvc.isObjPresent(job[key]) &&
                      job.hasOwnProperty(key)
                    ) {
                      if (job.hasOwnProperty(key + "_error")) {
                        job[key + "_error"] = true;
                      }
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                    } else if (compulsoryFieldsListInJob.indexOf(key) != -1) {
                      if (job.hasOwnProperty(key + "_error")) {
                        job[key + "_error"] = false;
                      }
                    }

                    //Checks input validation in duration field
                    if (key == "duration" && cmnSvc.isObjPresent(job[key])) {
                      if (isNaN(job[key]) || job[key] < 0 || job[key] > 1440) {
                        job["duration_error"] = true;
                        scope.misc.dataTableObj.showJobCreationBtn = false;
                      } else {
                        job["duration_error"] = false;
                        duration =
                          parseInt(job[key] / 60, 0) + ":" + (job[key] % 60);
                      }
                    }

                    //Checks input validations in time slot fields
                    if (
                      key == "activeTimeStart1" ||
                      key == "activeTimeStart2" ||
                      key == "activeTimeStart3" ||
                      key == "activeTimeEnd1" ||
                      key == "activeTimeEnd2" ||
                      key == "activeTimeEnd3"
                    ) {
                      if (cmnSvc.isObjPresent(job[key])) {
                        if (job[key].indexOf(":") != -1) {
                          var timeWindowArray = job[key].split(":");
                          if (
                            !isNaN(timeWindowArray[0]) &&
                            !isNaN(timeWindowArray[1])
                          ) {
                            //Format the input if entered data is number otherwise leave it as it is
                            job[key] =
                              cmnSvc.formatTimeFieldWithPadding(
                                timeWindowArray[0]
                              ) +
                              ":" +
                              cmnSvc.formatTimeFieldWithPadding(
                                timeWindowArray[1]
                              );
                          }
                        }
                        if (!cmnSvc.validateDateTimeFormat(job[key], "HH:mm")) {
                          job[key + "_error"] = true;
                          scope.misc.dataTableObj.showJobCreationBtn = false;
                        } else {
                          job[key + "_error"] = false;
                        }
                      } else {
                        var timeslotSuffixes = [1, 2, 3];
                        for (
                          var j = 0, len = timeslotSuffixes.length;
                          j < len;
                          j++
                        ) {
                          var el = timeslotSuffixes[j];
                          //Checks if both the timeslot windows are present or not, if not present show no error
                          if (
                            !cmnSvc.isObjPresent(job["activeTimeStart" + el]) &&
                            !cmnSvc.isObjPresent(job["activeTimeEnd" + el])
                          ) {
                            job["activeTimeStart" + el + "_error"] = false;
                            job["activeTimeEnd" + el + "_error"] = false;
                          }
                        }
                      }
                    }
                  }
                }

                for (
                  var k = 0,
                    length = interdependentCompulsoryFieldsInJob.length;
                  k < length;
                  k++
                ) {
                  var fieldArray = interdependentCompulsoryFieldsInJob[k];

                  if (
                    job.hasOwnProperty(fieldArray[0]) &&
                    cmnSvc.isObjPresent(job[fieldArray[0]]) &&
                    job.hasOwnProperty(fieldArray[1]) &&
                    cmnSvc.isObjPresent(job[fieldArray[1]])
                  ) {
                    //If both values are available in the interdependent field group
                    if (
                      job.hasOwnProperty(fieldArray[0] + "_error") &&
                      job.hasOwnProperty(fieldArray[1] + "_error")
                    ) {
                      job[fieldArray[0] + "_error"] = false;
                      job[fieldArray[1] + "_error"] = false;
                    }
                    isValueAvailable.push(true);
                  } else {
                    if (
                      job.hasOwnProperty(fieldArray[0] + "_error") &&
                      job.hasOwnProperty(fieldArray[1] + "_error")
                    ) {
                      job[fieldArray[0] + "_error"] = true;
                      job[fieldArray[1] + "_error"] = true;
                    }
                    isValueAvailable.push(false);
                  }
                }

                var numberOfFalseOccuranceInInterdependentAttrib = isValueAvailable.filter(
                  function(value) {
                    return value === false;
                  }
                ).length;

                if (
                  numberOfFalseOccuranceInInterdependentAttrib ==
                  interdependentCompulsoryFieldsInJob.length
                ) {
                  //If no interdependent attribute is provided or partial value is provided
                  scope.misc.dataTableObj.showJobCreationBtn = false;
                } else {
                  for (
                    var m = 0,
                      length = interdependentCompulsoryFieldsInJob.length;
                    m < length;
                    m++
                  ) {
                    var fieldArray = interdependentCompulsoryFieldsInJob[m];
                    if (
                      job.hasOwnProperty(fieldArray[0] + "_error") &&
                      job.hasOwnProperty(fieldArray[1] + "_error")
                    ) {
                      job[fieldArray[0] + "_error"] = false;
                      job[fieldArray[1] + "_error"] = false;
                    }
                  }
                }

                //Checks if Lon Lat are valid
                if (
                  cmnSvc.isObjPresent(job["longitude"]) &&
                  cmnSvc.isObjPresent(job["latitude"]) &&
                  !cmnSvc.isValidLonLat(job["longitude"], job["latitude"])
                ) {
                  job["longitude_error"] = true;
                  job["latitude_error"] = true;

                  scope.misc.dataTableObj.showJobCreationBtn = false;
                } else if (
                  cmnSvc.isObjPresent(job["locationType"]) &&
                  cmnSvc.isObjPresent(job["locationCode"])
                ) {
                  job["longitude_error"] = false;
                  job["latitude_error"] = false;
                }

                //Checks if Enforcement date format is valid
                if (
                  !cmnSvc.validateDateTimeFormat(
                    job["enforcementDate"],
                    "YYYY-MM-DD"
                  ) &&
                  scope.activeView != "job_template_upload"
                ) {
                  job["enforcementDate_error"] = true;
                  scope.misc.dataTableObj.showJobCreationBtn = false;
                } else {
                  //Checks if jobs created for past date
                  if (
                    !cmnSvc.dateRangeValidation(
                      moment(),
                      job["enforcementDate"]
                    ) &&
                    scope.activeView != "job_template_upload"
                  ) {
                    job["enforcementDate_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["enforcementDate_error"] = false;
                  }
                }

                //Checks if enforcement window allows falls into duration or not
                if (
                  cmnSvc.isObjPresent(job["activeTimeStart1"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd1"]) &&
                  cmnSvc.isObjPresent(job["duration"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart1"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd1"], "HH:mm")
                ) {
                  duration =
                    parseInt(job["duration"] / 60, 0) +
                    ":" +
                    (job["duration"] % 60);
                  if (
                    !cmnSvc.isDurationLengthWithinTimeRange(
                      job["activeTimeStart1"],
                      job["activeTimeEnd1"],
                      duration
                    )
                  ) {
                    job["activeTimeStart1_error"] = true;
                    job["activeTimeEnd1_error"] = true;
                    job["duration_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart1_error"] = false;
                    job["activeTimeEnd1_error"] = false;
                    job["duration_error"] = false;
                  }
                }

                if (
                  cmnSvc.isObjPresent(job["activeTimeStart2"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd2"]) &&
                  cmnSvc.isObjPresent(job["duration"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart2"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd2"], "HH:mm")
                ) {
                  duration =
                    parseInt(job["duration"] / 60, 0) +
                    ":" +
                    (job["duration"] % 60);
                  if (
                    !cmnSvc.isDurationLengthWithinTimeRange(
                      job["activeTimeStart2"],
                      job["activeTimeEnd2"],
                      duration
                    )
                  ) {
                    job["activeTimeStart2_error"] = true;
                    job["activeTimeEnd2_error"] = true;
                    job["duration_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart2_error"] = false;
                    job["activeTimeEnd2_error"] = false;
                    job["duration_error"] = false;
                  }
                }

                if (
                  cmnSvc.isObjPresent(job["activeTimeStart3"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd3"]) &&
                  cmnSvc.isObjPresent(job["duration"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart3"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd3"], "HH:mm")
                ) {
                  duration =
                    parseInt(job["duration"] / 60, 0) +
                    ":" +
                    (job["duration"] % 60);
                  if (
                    !cmnSvc.isDurationLengthWithinTimeRange(
                      job["activeTimeStart3"],
                      job["activeTimeEnd3"],
                      duration
                    )
                  ) {
                    job["activeTimeStart3_error"] = true;
                    job["activeTimeEnd3_error"] = true;
                    job["duration_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart3_error"] = false;
                    job["activeTimeEnd3_error"] = false;
                    job["duration_error"] = false;
                  }
                }

                //Checks if enforcement window is in past time or not
                if (
                  cmnSvc.isObjPresent(job["activeTimeStart1"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd1"]) &&
                  cmnSvc.isObjPresent(job["enforcementDate"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart1"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd1"], "HH:mm")
                ) {
                  if (
                    cmnSvc.isPastTime(
                      job["activeTimeStart1"],
                      job["enforcementDate"]
                    ) ||
                    cmnSvc.isPastTime(
                      job["activeTimeEnd1"],
                      job["enforcementDate"]
                    )
                  ) {
                    job["activeTimeStart1_error"] = true;
                    job["activeTimeEnd1_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart1_error"] = false;
                    job["activeTimeEnd1_error"] = false;
                  }
                }

                if (
                  cmnSvc.isObjPresent(job["activeTimeStart2"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd2"]) &&
                  cmnSvc.isObjPresent(job["enforcementDate"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart2"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd2"], "HH:mm")
                ) {
                  if (
                    cmnSvc.isPastTime(
                      job["activeTimeStart2"],
                      job["enforcementDate"]
                    ) ||
                    cmnSvc.isPastTime(
                      job["activeTimeEnd2"],
                      job["enforcementDate"]
                    )
                  ) {
                    job["activeTimeStart2_error"] = true;
                    job["activeTimeEnd2_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart2_error"] = false;
                    job["activeTimeEnd2_error"] = false;
                  }
                }

                if (
                  cmnSvc.isObjPresent(job["activeTimeStart3"]) &&
                  cmnSvc.isObjPresent(job["activeTimeEnd3"]) &&
                  cmnSvc.isObjPresent(job["enforcementDate"]) &&
                  cmnSvc.validateDateTimeFormat(
                    job["activeTimeStart3"],
                    "HH:mm"
                  ) &&
                  cmnSvc.validateDateTimeFormat(job["activeTimeEnd3"], "HH:mm")
                ) {
                  if (
                    cmnSvc.isPastTime(
                      job["activeTimeStart3"],
                      job["enforcementDate"]
                    ) ||
                    cmnSvc.isPastTime(
                      job["activeTimeEnd3"],
                      job["enforcementDate"]
                    )
                  ) {
                    job["activeTimeStart3_error"] = true;
                    job["activeTimeEnd3_error"] = true;
                    scope.misc.dataTableObj.showJobCreationBtn = false;
                  } else {
                    job["activeTimeStart3_error"] = false;
                    job["activeTimeEnd3_error"] = false;
                  }
                }
              }

              if (uplodedJobsArray[i] == null) {
                nullValuesCount = nullValuesCount + 1;
              }
            }

            updateListOfProblematicColumns();

            if (nullValuesCount == uplodedJobsArray.length) {
              scope.misc.dataTableObj.showJobCreationBtn = false;
              return false;
            }

            if (uplodedJobsArray.length) {
              for (
                var i = 0, lengthOfArray = uplodedJobsArray.length;
                i < lengthOfArray;
                i++
              ) {
                var isValueAvailable = [];
                var job = uplodedJobsArray[i];
                var duration;
                if (cmnSvc.isObjPresent(job)) {
                  for (var key in job) {
                    if (job[key + "_error"] == true) {
                      scope.misc.dataTableObj.showJobCreationBtn = false;
                      return false;
                    }
                  }
                }
              }
            }

            scope.misc.dataTableObj.showJobCreationBtn = true;
            return true;
          } else {
            scope.misc.dataTableObj.showJobCreationBtn = false;
            return false;
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#updateListOfProblematicColumns
         *
         * @description
         * It maintains the list of columns which is having problem.
         */
        function updateListOfProblematicColumns() {
          var uplodedJobsArray = scope.misc.dataTableObj.list;
          var occuranceOfIssues = {};
          scope.columnsWithProblem = [];

          for (
            var i = 0, lengthOfArray = uplodedJobsArray.length;
            i < lengthOfArray;
            i++
          ) {
            var job = uplodedJobsArray[i];

            if (cmnSvc.isObjPresent(job)) {
              for (var key in job) {
                if (key.endsWith("_error") && job[key]) {
                  var jobColumnName = key.split("_error")[0];
                  var actualColumnName = jobColumnsAndMappedUI[jobColumnName];
                  if (actualColumnName in occuranceOfIssues) {
                    occuranceOfIssues[actualColumnName] += 1;
                  } else {
                    occuranceOfIssues[actualColumnName] = 1;
                  }
                }
              }
            }
          }

          for (key in occuranceOfIssues) {
            if (occuranceOfIssues[key] > 0) {
              if (scope.columnsWithProblem.indexOf(key) == -1) {
                scope.columnsWithProblem.push(key);
              }
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#showErrorModal
         *
         * @param {Array} jobsArray Contains list of validated jobs
         *
         * @description
         * It combines all the errors, if any in each jobs and show in a modal
         */
        function showErrorModal(jobsArray) {
          var errorList = [];

          for (var index = 0, len = jobsArray.length; index < len; index++) {
            var jobObj = jobsArray[index];
            if (cmnSvc.isObjPresent(jobObj.error)) {
              errorList = errorList.concat(jobObj.error);
            }
          }

          if (cmnSvc.isObjPresent(errorList)) {
            var errorListObj = {
              type: "errorList",
              errorMsgList: errorList
            };
            var dataObj = {
              type: "modalWithErrorMsg",
              msgList: [
                currentLangObj.JOB_UPLOAD.VALIDATED_FILE_ERROR_MESSAGE,
                errorListObj
              ]
            };
            cmnSvc.openModal("error", undefined, dataObj);
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#getUnhandledJobRequestsInfo
         *
         * @description
         * Populates the file info for which the user has not taken any action after its validated from scheduler.
         */
        function getUnhandledJobRequestsInfo() {
          cmnSvc.loadingMode(true);
          svc.getValidatedJobsFromSchedulerSvc().then(
            function(rs) {
              cmnSvc.loadingMode(false);
              scope.misc.unhandledUploadJobsDataTableObj.list = rs.uploadJobs;
              scope.misc.unhandledTemplateJobsDataTableObj.list =
                rs.jobTemplate;
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [
                  currentLangObj.JOB_UPLOAD.FETCH_ERROR_MESSAGE,
                  err.message || ""
                ]
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#removeRequestDetailsFromList
         *
         * @param {Number} unhandledReqId Contains schedule id for unhandled job requests
         *
         * @description
         * It checks the current active view and takes the unhandled job list related to the view
         * and calls the `updateUnhandledList` method to delete the info related to passed schedule info
         */
        function removeRequestDetailsFromList(unhandledReqId) {
          if (scope.activeView == "multiple_job_upload") {
            var unhandledReqList =
              scope.misc.unhandledUploadJobsDataTableObj.list;
            updateUnhandledList(unhandledReqList, unhandledReqId);
          } else if (scope.activeView == "job_template_upload") {
            var unhandledReqList =
              scope.misc.unhandledTemplateJobsDataTableObj.list;
            updateUnhandledList(unhandledReqList, unhandledReqId);
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#updateUnhandledList
         *
         * @param {Array} array Contains list of unhandled jobs
         * @param {Number} reqId Contains schedule id for unhandled job requests
         *
         * @description
         * It updates the contents of `array` removing the info of `reqId` provided in attribute.
         */
        function updateUnhandledList(array, reqId) {
          var length = array.length;
          for (var i = length - 1; i >= 0; i--) {
            if (array[i].id == reqId) {
              array.splice(i, 1);
              break;
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsJobsUpload#init
         *
         * @description
         * Initializes tsJobsUpload directive's controller properties based on initial object.
         */
        function init() {
          scope.misc.dataTableObj.priorities = jobSvc.priorities;
          scope.misc.dataTableObj.locationTypeList = angular.copy(
            // Filter EEP Carpark from location types
            rootSvc.allStaticResources.location_types.filter(l_type => l_type.name !== 'EEP Carpark') 
          );
          scope.misc.dataTableObj.locationTypeList.unshift({
            id: "",
            name: ""
          });
          angular
            .element(document.querySelector("body"))
            .addClass("forceOverflowHidden");

          scope.checkIfJobsToBeLoadedFromScheduledResponse();

          getUnhandledJobRequestsInfo();

          //TODO: Watcher called multiple times as we change the list for error! Needs to investigate
          scope.$watch(
            "misc.dataTableObj.list",
            function(newValue, oldValue) {
              if (
                cmnSvc.isObjPresent(newValue) &&
                isValidJobsArray() &&
                createJobsBtnClicked
              ) {
                saveValidatedJobsArray();
              } else if (!cmnSvc.isObjPresent(newValue)) {
                scope.misc.dataTableObj.showJobCreationBtn = false;
              }
            },
            true
          );

          scope.$on("$destroy", function() {
            angular
              .element(document.querySelector("body"))
              .removeClass("forceOverflowHidden");
          });
        }

        init();
      }
    };
  }
})();
