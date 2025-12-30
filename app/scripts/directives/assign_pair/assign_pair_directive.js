/**
 * @ngdoc directive
 * @name tsAssignPair
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires assetService
 * @requires jobsService
 * @requires tsAssignPairDirectiveService
 * @requires $translate
 * @requires translationHelper
 * @requires configHelper
 * @requires autoScheduleViewService
 * @requires sessionService
 *
 * @restrict E
 * @scope
 * @param {Object} jobObj Contains the details of job to be shown in pop up
 * @param {Object} modalObj Contains the assign-popup related functions to be executed on trigger of popup's action buttons
 * @param {Object} callbackObj Reference to the function to be executed on assign-popup close
 *
 * @description
 * Directive definition for AssignPair UI and functionality.
 * Supports to open a UI for displaying pair dropdown and job details to assign.
 * The directive has to be configured with these pre-determined values corresponding to job.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsAssignPair", tsAssignPair);

  tsAssignPair.$inject = [
    "$timeout",
    "commonService",
    "assetService",
    "jobsService",
    "tsAssignPairDirectiveService",
    "$translate",
    "translationHelper",
    "configHelper",
    "autoScheduleViewService",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name tsAssignPair#tsAssignPair
   *
   * @param {service} $timeout AngularJS's wrapper for window.setTimeout
   * @param {service} commonService Contains common utility service functions.
   * @param {service} assetService Contains service functions that faciliate API interactions for 'root.asset' state
   * @param {service} jobsService Contains service functions that faciliate API interactions for job-related states
   * @param {service} tsAssignPairDirectiveService Contains service functions that facilitate API interactions for tsAssignPair directive
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   * @param {service} autoScheduleViewService Contains the function that facilitate API interactions for batch update
   * @param {service} sessionService Contains the function that facilitate session related functionalities
   *
   * @description
   * Directive definition for AssignPair UI and functionality.
   * Supports to open a UI for displaying pair dropdown and job details to assign.
   * The directive has to be configured with these pre-determined values corresponding to job.
   *
   * @returns {Object} Object containing the directive definition for tsAssignPair
   */
  function tsAssignPair(
    $timeout,
    commonService,
    assetService,
    jobsService,
    tsAssignPairDirectiveService,
    $translate,
    translationHelper,
    configHelper,
    autoScheduleViewService,
    sessionService
  ) {
    return {
      restrict: "E",
      scope: {
        jobObj: "=",
        modalObj: "&?",
        callbackObj: "&?"
      },
      templateUrl: "views/directives/assign_pair/assign_pair.directive.html",
      link: function(scope) {
        scope.assign = assign;
        scope.assignBtnDisable = assignBtnDisable;
        scope.close = close;
        scope.isInvalidTime = isInvalidTime;
        scope.isLessThanCurrentTime = isLessThanCurrentTime;
        scope.isOutsideOfEnforcementTime = isOutsideOfEnforcementTime;
        scope.unassignJob = unassignJob;
        scope.cancelJob = cancelJob;
        scope.confirmActionOnJob = confirmActionOnJob;
        scope.toggleJobSelection = toggleJobSelection;
        scope.goBackToAssignment = goBackToAssignment;

        /* ======================================== Var ==================================================== */
        const MANUAL = "Manual";
        const AUTOSCHEDULE = "Auto-schedule";
        const RESCHEDULE = "Reschedule";
        const FIT_IN_EXISTING = "Fit_in_existing";
        const FIT_IN_ASSETS = "Fit_in_assets";
        const FIND_NEAREST_ASSETS = "Find_nearest_assets";
        var LIST_OF_PAIRS = []; //will treat this as immutable

        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        scope.schedule = {};
        scope.isAssgnBtnClicked = false;
        scope.isAutoscheduleOptnVisible = true;
        scope.isUrgentJob = false;
        scope.isNearestAssetOptnSelected = false;
        scope.pairJobs = [];
        scope.pairList = [];
        scope.pairInfo = {};
        scope.selectedJobs = {};
        scope.isConflictedJobsSelected = false;
        scope.isFindNearestAssetRequestCompleted = false;
        scope.isPairsAvailable = true;
        scope.permission = {
          isAdhocAutoscheduleAllowed:
            sessionService.userData.permissions["schedule_generation"]
        };

        var conflictedJobsInPair = [];
        var autoscheduleTypeMap = {
          Reschedule: configHelper.autoscheduleTypes.reschedule,
          Fit_in_existing:
            configHelper.autoscheduleTypes.fit_in_existing_schedule,
          Fit_in_assets: configHelper.autoscheduleTypes.fit_in_asset_schedule
        };
        /* ======================================== Services =============================================== */
        var svc = tsAssignPairDirectiveService;
        var cmnSvc = commonService;
        var assetSvc = assetService;
        var jobsSvc = jobsService;
        var autoScheduleSvc = autoScheduleViewService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsAssignPair#assign
         *
         * @description
         * It calls the `PUT /jobs` API call to update job object, and assign a pair and schedule time to it if manual scheduling is chosen,
         * in case of Urgent or Ad-hoc jobs if user choose to autoschedule, this method will auto-schedule the jobs as per the method chosen.
         */
        function assign() {
          scope.isAssgnBtnClicked = true;
          if (scope.assignmentMethod == MANUAL) {
            if (
              isLessThanCurrentTime(
                scope.schedule.timeHr,
                scope.schedule.timeMin
              ) ||
              isInvalidTime(scope.schedule.timeHr, scope.schedule.timeMin) ||
              isOutsideOfEnforcementTime(
                scope.schedule.timeHr,
                scope.schedule.timeMin
              )
            ) {
              return;
            }
            cmnSvc.loadingMode(true);
            jobsSvc
              .updateJobSvc(
                {
                  scheduled_date_time:
                    cmnSvc.formatTimeFieldWithPadding(scope.schedule.timeHr) +
                    ":" +
                    cmnSvc.formatTimeFieldWithPadding(scope.schedule.timeMin),
                  pair_id: scope.selectedPair,
                  job_status_id: configHelper.statusCode.assigned,
                  check_travel_time_validation: true
                },
                scope.job.jobId
              )
              .then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [JSON.parse(JSON.stringify(rs.message))]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                  scope.callbackObj().close();
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  if (
                    cmnSvc.isObjPresent(err.message) &&
                    cmnSvc.isObjPresent(err.data)
                  ) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        err.data instanceof Array
                          ? err.data
                          : JSON.parse("[" + err.data + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        JSON.parse(JSON.stringify(err.message)),
                        currentLangObj.ASSETS.MISC.ERROR_MSG,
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
          } else if (
            scope.assignmentMethod == AUTOSCHEDULE &&
            !scope.isNearestAssetOptnSelected
          ) {
            cmnSvc.loadingMode(true);
            svc
              .adhocAutoScheduleSvc({
                start_enforcement_date: scope.job.enforcementDate,
                end_enforcement_date: scope.job.enforcementDate,
                pair_id:
                  scope.autoscheduleMode == FIT_IN_ASSETS
                    ? scope.selectedPair
                    : null,
                job_id: scope.job.jobId,
                autoschedule_types: autoscheduleTypeMap[scope.autoscheduleMode]
              })
              .then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [JSON.parse(JSON.stringify(rs.message))]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                  scope.callbackObj().close();
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  if (
                    cmnSvc.isObjPresent(err.message) &&
                    cmnSvc.isObjPresent(err.data)
                  ) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        err.data instanceof Array
                          ? err.data
                          : JSON.parse("[" + err.data + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        JSON.parse(JSON.stringify(err.message)),
                        currentLangObj.ASSETS.MISC.ERROR_MSG,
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
          } else if (
            scope.assignmentMethod == AUTOSCHEDULE &&
            scope.isNearestAssetOptnSelected
          ) {
            cmnSvc.loadingMode(true);
            jobsSvc
              .updateJobSvc(
                {
                  scheduled_date_time: scope.pairInfo.scheduleTime,
                  pair_id: scope.pairInfo.id,
                  job_status_id: configHelper.statusCode.assigned
                },
                scope.job.jobId
              )
              .then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [JSON.parse(JSON.stringify(rs.message))]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                  scope.callbackObj().close();
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  if (
                    cmnSvc.isObjPresent(err.message) &&
                    cmnSvc.isObjPresent(err.data)
                  ) {
                    var errorListObj = {
                      type: "errorList",
                      errorMsgList:
                        err.data instanceof Array
                          ? err.data
                          : JSON.parse("[" + err.data + "]")
                    };
                    var dataObj = {
                      type: "modalWithErrorMsg",
                      msgList: [
                        JSON.parse(JSON.stringify(err.message)),
                        currentLangObj.ASSETS.MISC.ERROR_MSG,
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

        /**
         * @ngdoc method
         * @name tsAssignPair#close
         *
         * @description
         * This function calls the the reference of popup close function to close the popup
         */
        function close() {
          scope.callbackObj().close();
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#isInvalidTime
         *
         * @param {string} hr Hour value
         * @param {string} min Minute value
         *
         * @description
         * This functions check whether the schedule time is valid time or not
         */
        function isInvalidTime(hr, min) {
          if (!scope.isAssgnBtnClicked) {
            return false;
          }
          if (isNaN(hr) && isNaN(min)) {
            return true;
          }
          if (!isNaN(hr) && (Number(hr) > 23 || Number(hr) < 0)) {
            return true;
          }
          if (!isNaN(min) && (Number(min) > 59 || Number(min) < 0)) {
            return true;
          }
          return false;
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#isLessThanCurrentTime
         *
         * @param {string} hr Hour value
         * @param {string} min Minute value
         *
         * @description
         * This functions check whether the schedule time is less than current time or not
         */
        function isLessThanCurrentTime(hr, min) {
          if (!scope.isAssgnBtnClicked) {
            return false;
          }
          if (isInvalidTime(hr, min)) {
            return false;
          }
          var momentTime = moment(
            scope.job.enforcementDate +
              " " +
              cmnSvc.formatTimeFieldWithPadding(hr) +
              ":" +
              cmnSvc.formatTimeFieldWithPadding(min),
            "YYYY-MM-DD HH:mm"
          );
          if (momentTime < moment()) {
            return true;
          }
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#isOutsideOfEnforcementTime
         *
         * @param {string} hr Hour value
         * @param {string} min Minute value
         *
         * @description
         * This functions check whether the schedule time is outside of enforcement time window or not
         */
        function isOutsideOfEnforcementTime(hr, min) {
          if (!scope.isAssgnBtnClicked) {
            return false;
          }
          if (isInvalidTime(hr, min)) {
            return false;
          }
          if (isLessThanCurrentTime(hr, min)) {
            return false;
          }
          if (
            !scope.job.enforcementStartTime &&
            !scope.job.enforcementStartTime1 &&
            !scope.job.enforcementStartTime2
          ) {
            return false;
          }
          var momentTime = moment(
            scope.job.enforcementDate +
              " " +
              cmnSvc.formatTimeFieldWithPadding(hr) +
              ":" +
              cmnSvc.formatTimeFieldWithPadding(min),
            "YYYY-MM-DD HH:mm"
          );
          if (
            scope.job.enforcementStartTime &&
            momentTime >=
              moment(
                scope.job.enforcementDate +
                  " " +
                  scope.job.enforcementStartTime,
                "YYYY-MM-DD HH:mm"
              ) &&
            momentTime <=
              moment(
                scope.job.enforcementDate + " " + scope.job.enforcementEndTime,
                "YYYY-MM-DD HH:mm"
              ).subtract(scope.job.durationInMinute, "minutes")
          ) {
            return false;
          }
          if (
            scope.job.enforcementStartTime1 &&
            momentTime >=
              moment(
                scope.job.enforcementDate +
                  " " +
                  scope.job.enforcementStartTime1,
                "YYYY-MM-DD HH:mm"
              ) &&
            momentTime <=
              moment(
                scope.job.enforcementDate + " " + scope.job.enforcementEndTime1,
                "YYYY-MM-DD HH:mm"
              ).subtract(scope.job.durationInMinute, "minutes")
          ) {
            return false;
          }
          if (
            scope.job.enforcementStartTime2 &&
            momentTime >=
              moment(
                scope.job.enforcementDate +
                  " " +
                  scope.job.enforcementStartTime2,
                "YYYY-MM-DD HH:mm"
              ) &&
            momentTime <=
              moment(
                scope.job.enforcementDate + " " + scope.job.enforcementEndTime2,
                "YYYY-MM-DD HH:mm"
              ).subtract(scope.job.durationInMinute, "minutes")
          ) {
            return false;
          }
          return true;
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#assignBtnDisable
         *
         * @description
         * This function enable assign or autoschedule btn based on input given in mandatory fields
         */
        function assignBtnDisable() {
          if (
            scope.assignmentMethod == MANUAL &&
            (!(scope.schedule.timeHr || scope.schedule.timeMin) ||
              !scope.selectedPair)
          ) {
            return true;
          } else if (
            scope.assignmentMethod == AUTOSCHEDULE &&
            !scope.isNearestAssetOptnSelected &&
            !(
              (!!scope.autoscheduleMode &&
                scope.autoscheduleMode != FIT_IN_ASSETS) ||
              (scope.autoscheduleMode == FIT_IN_ASSETS && scope.selectedPair)
            )
          ) {
            return true;
          } else if (
            scope.assignmentMethod == AUTOSCHEDULE &&
            scope.isNearestAssetOptnSelected &&
            !scope.scheduleTime
          ) {
            return true;
          }
          return false;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#confirmActionOnJob
         *
         * @param {String} actionName Contains action name performed on the job
         * @param {Number} jobIdObj Contains job ids
         *
         * @description
         * Shows a confirmation modal before proceeding with the action chosen
         */
        function confirmActionOnJob(actionName, jobIdObj) {
          var msgList = [];
          if (actionName == "unassign") {
            msgList.push(
              currentLangObj.ASSIGN_JOB_FORM.UNASSIGN_JOB_CONFIRMATION_MSG
            );
          } else {
            msgList.push(
              currentLangObj.ASSIGN_JOB_FORM.CANCEL_JOB_CONFIRMATION_MSG
            );
          }
          var jobIds = (function(jobIdObj) {
            var jobIdArray = [];
            Object.keys(jobIdObj).forEach(function(key, id) {
              if (jobIdObj[key]) {
                jobIdArray.push(parseInt(key));
              }
            });
            return jobIdArray;
          })(jobIdObj);

          var dataObj = {
            icon: "icon-alert",
            iconClass: "changeModeIcon",
            msgList: msgList,
            btnList: [
              {
                icon: "icon-circle-with-cross",
                label: currentLangObj.COMMON.ACTIONS.NO,
                class: "btn btnSecondary",
                fn: function() {
                  confirmJobActionModal.deactivate();
                  $timeout(function() {
                    confirmJobActionModal.destroy();
                  }, 60);
                }
              },
              {
                icon: "icon-circle-with-tick",
                label: currentLangObj.COMMON.ACTIONS.YES,
                class: "btn btnPrimary",
                fn: function() {
                  $timeout(function() {
                    confirmJobActionModal.destroy();
                  }, 60);

                  if (actionName == "unassign") {
                    unassignJob(jobIds);
                  } else {
                    cancelJob(jobIds);
                  }
                }
              }
            ]
          };
          var confirmJobActionModal = cmnSvc.openModal("confirmation", dataObj);
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#toggleJobSelection
         *
         * @description
         * Checks if any conflicted jobs have been checked or not.
         */
        function toggleJobSelection() {
          scope.isConflictedJobsSelected = false;
          Object.keys(scope.selectedJobs).forEach(function(key, id) {
            if (scope.selectedJobs[key]) {
              scope.isConflictedJobsSelected = true;
            }
          });
        }

        /**
         * @ngdoc method
         * @name tsAssignPair#goBackToAssignment
         *
         * @description
         * This will change the default selection to Autoschedule mode with no options being selected.
         */
        function goBackToAssignment() {
          scope.assignmentMethod = AUTOSCHEDULE;
          scope.isNearestAssetOptnSelected = false;
          scope.autoscheduleMode = "";
          scope.isFindNearestAssetRequestCompleted = false;
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#unassignJob
         *
         * @param {Number} jobId Contains job id
         *
         * @description
         * Unassign the selected job and updates the list of conflicted jobs.
         */
        function unassignJob(jobIds) {
          var updateJobDataObj = {
            job_ids: jobIds
          };
          updateJobDataObj.batch_action = {
            job_status_id: configHelper.statusCode.unassigned
          };
          cmnSvc.loadingMode(true);
          autoScheduleSvc.updateJobsListSvc(updateJobDataObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              if (rs.failureCount == 0) {
                updateConflictedJobList(jobIds, rs.errors);
                var dataObj = {
                  msgList: [
                    "Congratulations!",
                    "JOB #" + jobIds.join() + " unassigned successfully"
                  ]
                };
              } else if (rs.failureCount > 0) {
                var invalidJobs = getErrorJobIds(resp.errors);
                updateConflictedJobList(jobIds, rs.errors);
                var dataObj = {
                  type: "modalWithErrorMsg",
                  msgList: [
                    JSON.stringify(rs.message),
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_ERROR_JOBS_COUNT_MSG +
                      " " +
                      rs.failureCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                      " " +
                      rs.successCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                    invalidJobs
                  ],
                  okBtn: function() {
                    unselectAll();
                  }
                };
              }
              cmnSvc.openModal("success", undefined, dataObj);
            },
            function(err) {
              cmnSvc.loadingMode(false);
              if (
                cmnSvc.isObjPresent(err.failureCount) &&
                cmnSvc.isObjPresent(err.successCount)
              ) {
                var invalidJobs = getErrorJobIds(err.errors);
                var dataObj = {
                  type: "modalWithErrorMsg",
                  msgList: [
                    JSON.parse(JSON.stringify(err.message)),
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_ERROR_JOBS_COUNT_MSG +
                      " " +
                      err.failureCount +
                      ",",
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                      " " +
                      err.successCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                    invalidJobs
                  ],
                  okBtn: function() {}
                };
              } else {
                //FOR ANY OTHER ERROR
                var dataObj = {
                  msgList: [JSON.parse(JSON.stringify(err.message))],
                  okBtn: function() {}
                };
              }
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#cancelJob
         *
         * @param {Number} jobId Contains job id
         *
         * @description
         * Cancels the selected job and updates the list of conflicted jobs.
         */
        function cancelJob(jobIds) {
          var updateJobDataObj = {
            job_ids: jobIds
          };
          updateJobDataObj.batch_action = {
            job_status_id: configHelper.statusCode.cancelled
          };
          cmnSvc.loadingMode(true);
          autoScheduleSvc.updateJobsListSvc(updateJobDataObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              if (rs.failureCount == 0) {
                updateConflictedJobList(jobIds, rs.errors);
                var dataObj = {
                  msgList: [
                    "Congratulations!",
                    "JOB #" + jobIds.join() + " cancelled successfully"
                  ]
                };
              } else if (rs.failureCount > 0) {
                var invalidJobs = getErrorJobIds(resp.errors);
                updateConflictedJobList(jobIds, rs.errors);
                var dataObj = {
                  type: "modalWithErrorMsg",
                  msgList: [
                    JSON.stringify(rs.message),
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_ERROR_JOBS_COUNT_MSG +
                      " " +
                      rs.failureCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                      " " +
                      rs.successCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                    invalidJobs
                  ],
                  okBtn: function() {
                    unselectAll();
                  }
                };
              }
            },
            function(err) {
              cmnSvc.loadingMode(false);
              if (
                cmnSvc.isObjPresent(err.failureCount) &&
                cmnSvc.isObjPresent(err.successCount)
              ) {
                var invalidJobs = getErrorJobIds(err.errors);
                var dataObj = {
                  type: "modalWithErrorMsg",
                  msgList: [
                    JSON.parse(JSON.stringify(err.message)),
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_ERROR_JOBS_COUNT_MSG +
                      " " +
                      err.failureCount +
                      ",",
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                      " " +
                      err.successCount,
                    currentLangObj.OPTIMIZE_JOBS.MODAL
                      .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                    invalidJobs
                  ],
                  okBtn: function() {}
                };
              } else {
                //FOR ANY OTHER ERROR
                var dataObj = {
                  msgList: [JSON.parse(JSON.stringify(err.message))],
                  okBtn: function() {}
                };
              }
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#updateConflictedJobList
         *
         * @param {Array} selectedJobIds Contains list of selected job ids
         * @param {Array} errorJobList Contains list of error jobs ids
         *
         * @description
         * This traverses on the selected jobs and checks if its in error job list or not and updated the actual conflicted jobs array.
         */
        function updateConflictedJobList(selectedJobIds, errorJobList) {
          scope.selectedJobs = {};
          scope.isConflictedJobsSelected = false;
          if (
            errorJobList.length == 0 &&
            scope.pairJobs.length == selectedJobIds.length
          ) {
            //when there is no error and all jobs are selected
            scope.pairJobs = [];
          } else if (
            cmnSvc.isObjPresent(selectedJobIds) &&
            errorJobList.length == 0
          ) {
            selectedJobIds.forEach(function(elem) {
              var index = errorJobList.findIndex(function(jobId) {
                return elem == jobId;
              });
              if (index == -1) {
                //Job update is success so we can delete this
                spliceJobArray(scope.pairJobs, elem);
              }
            });
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#getErrorJobIds
         *
         * @param {Array} errMsg Contains list of error messages
         *
         * @description
         * This traverses on the error message and adds the job ids which have failed
         *
         * @returns {Object} The object containing list of error jobs message
         */
        function getErrorJobIds(errMsg) {
          var jobListObject = {
              type: "errorList",
              errorMsgList: []
            },
            jobListString = "";
          errMsg.forEach(function(errObj) {
            jobListString = "#" + errObj.id + "- " + errObj.message;
            jobListObject.errorMsgList.push(jobListString);
          });
          return jobListObject;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#spliceJobArray
         *
         * @param {Array} jobArray Contains conflicted job array
         * @param {Number} jobId Contains job id
         *
         * @description
         * Removes the job from the conflicted list of jobs.
         */
        function spliceJobArray(jobArray, jobId) {
          var index = jobArray.findIndex(function(job) {
            return job.id == jobId;
          });
          jobArray.splice(index, 1);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#fetchNearestAsset
         *
         * @description
         * Find nearest assets info.
         */
        function fetchNearestAsset() {
          cmnSvc.loadingMode(true);
          assetSvc
            .getPairsSvc({
              nearest: scope.job.location.id,
              job_id: scope.job.jobId
            })
            .then(
              function(rs) {
                cmnSvc.loadingMode(false);
                scope.isFindNearestAssetRequestCompleted = true;
                if (cmnSvc.isObjPresent(rs[0])) {
                  scope.pairInfo = {};
                  scope.scheduleTime = rs[0].scheduleTime;
                  scope.pairInfo.id = rs[0].id;
                  scope.pairInfo.fieldOperator = rs[0].fieldOperator;
                  scope.pairInfo.mev = rs[0].mev;
                  scope.pairInfo.scheduleTime = rs[0].scheduleTime;
                  scope.pairJobs = rs[0].jobs;
                }
              },
              function(err) {
                cmnSvc.loadingMode(false);
                scope.isFindNearestAssetRequestCompleted = true;
                var dataObj = {
                  msgList: [JSON.parse(JSON.stringify(err.message))]
                };
                cmnSvc.openModal("error", undefined, dataObj);
              }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignPair#init
         *
         * @description
         * Initializes tsAssignPair directive's controller properties based on the current job gets the pairs for pair dropdown.
         * This also registers watchers on selected pair info and autoschedule mode to watch changes by user.
         */
        function init() {
          scope.job = scope.jobObj;
          cmnSvc.loadingMode(true);
          scope.assignmentMethod = MANUAL;
          scope.autoscheduleMode = "";

          var getJobByIdSvcPromiseObj = jobsSvc
            .getJobByIdSvc(scope.job.jobId)
            .then(function(rs) {
              rs.durationInMinute = rs.duration;
              rs.duration = cmnSvc.minuteToHm(rs.duration);
              scope.job = rs;
              if (
                rs.scheduledDateTime &&
                moment(rs.scheduledDateTime, "x").isValid()
              ) {
                scope.schedule.timeHr = moment(
                  rs.scheduledDateTime,
                  "x"
                ).format("HH");
                scope.schedule.timeMin = moment(
                  rs.scheduledDateTime,
                  "x"
                ).format("mm");
              }
              scope.selectedPair = scope.job.pair
                ? scope.job.pair.id.toString()
                : "";
              if (rs.jobType.name == "Ad Hoc" || rs.jobType.name == "Urgent") {
                scope.isAutoscheduleOptnVisible = true;
                if (rs.jobType.name == "Urgent") {
                  scope.isUrgentJob = true;
                }
              }
            });
          var getPairsSvcPromiseObj = assetSvc
            .getPairsSvc({
              start_date: scope.job.date || scope.job.enforcementDate,
              end_date: scope.job.date || scope.job.enforcementDate,
              "fields[pair]": "id",
              "fields[mev]": "id,name,zone_id,plate_number",
              job_id: scope.job.id || scope.job.jobId
            })
            .then(function(rs) {
              $timeout(function() {
                scope.pairList = rs;
                if (scope.pairList.length == 0) {
                  scope.isPairsAvailable = false;
                }
                LIST_OF_PAIRS = angular.copy(rs);
                for (var key in scope.pairList) {
                  if (scope.pairList[key].id == scope.selectedPair) {
                    scope.selectedPairDetails = scope.pairList[key];
                  }
                }
              });
            });

          cmnSvc.$q
            .all([getJobByIdSvcPromiseObj, getPairsSvcPromiseObj])
            .then(function() {
              cmnSvc.loadingMode(false);

              var checkIfPairInfoWithinJobTimeWindow = function(
                jobDurationWithPairStart,
                jobEnfStart,
                jobEnfEnd,
                pairEnd,
                duration
              ) {
                var expectedJobEndTime = jobEnfStart.add(duration, "minutes");
                /*
                 * This checks the following, if Job duration w.r.t pair start time is same/before job end time
                 * if Job duration w.r.t pair start time is same/before pair end time
                 * if pair end time is same/before job end time window or expected job end time (Enf Window + duration) is before pair end time
                 */
                return (
                  jobDurationWithPairStart.isSameOrBefore(jobEnfEnd) &&
                  jobDurationWithPairStart.isSameOrBefore(pairEnd) &&
                  (pairEnd.isSameOrAfter(jobEnfEnd) ||
                    expectedJobEndTime.isSameOrBefore(pairEnd))
                );
              };

              $timeout(function() {
                for (
                  var pairIndex = scope.pairList.length - 1;
                  pairIndex >= 0;
                  pairIndex--
                ) {
                  var pairInfo = scope.pairList[pairIndex];
                  var index = 0;
                  var pairWorkHr = pairInfo.fieldOperator.workingHours[index];

                  function checkPairAvailability(pairWorkHr) {
                    var pairStart = moment(pairWorkHr.workStartTime, "HH:mm");
                    var pairEnd = moment(pairWorkHr.workEndTime, "HH:mm");

                    if (
                      cmnSvc.isObjPresent(scope.job.enforcementStartTime) &&
                      cmnSvc.isObjPresent(scope.job.enforcementEndTime)
                    ) {
                      var matchedForEnfWindow1 = false;
                      var matchedForEnfWindow2 = false;
                      var matchedForEnfWindow3 = false;

                      var jobEnfStart = moment(
                        scope.job.enforcementStartTime,
                        "HH:mm"
                      );
                      var jobEnfEnd = moment(
                        scope.job.enforcementEndTime,
                        "HH:mm"
                      );
                      var jobDurationWithPairStart = pairStart.add(
                        scope.job.durationInMinute,
                        "minutes"
                      );
                      if (
                        checkIfPairInfoWithinJobTimeWindow(
                          jobDurationWithPairStart,
                          jobEnfStart,
                          jobEnfEnd,
                          pairEnd,
                          scope.job.durationInMinute
                        )
                      ) {
                        matchedForEnfWindow1 = true;
                      } else {
                        if (
                          cmnSvc.isObjPresent(
                            scope.job.enforcementStartTime1
                          ) &&
                          cmnSvc.isObjPresent(scope.job.enforcementEndTime1)
                        ) {
                          var jobEnfStart1 = moment(
                            scope.job.enforcementStartTime1,
                            "HH:mm"
                          );
                          var jobEnfEnd1 = moment(
                            scope.job.enforcementEndTime1,
                            "HH:mm"
                          );
                          var jobDurationWithPairStart1 = pairStart.add(
                            scope.job.durationInMinute,
                            "minutes"
                          );
                          if (
                            checkIfPairInfoWithinJobTimeWindow(
                              jobDurationWithPairStart1,
                              jobEnfStart1,
                              jobEnfEnd1,
                              pairEnd,
                              scope.job.durationInMinute
                            )
                          ) {
                            matchedForEnfWindow1 = true;
                          } else {
                            if (
                              cmnSvc.isObjPresent(
                                scope.job.enforcementStartTime2
                              ) &&
                              cmnSvc.isObjPresent(scope.job.enforcementEndTime2)
                            ) {
                              var jobEnfStart2 = moment(
                                scope.job.enforcementStartTime2,
                                "HH:mm"
                              );
                              var jobEnfEnd2 = moment(
                                scope.job.enforcementEndTime2,
                                "HH:mm"
                              );
                              var jobDurationWithPairStart2 = pairStart.add(
                                scope.job.durationInMinute,
                                "minutes"
                              );
                              if (
                                checkIfPairInfoWithinJobTimeWindow(
                                  jobDurationWithPairStart2,
                                  jobEnfStart2,
                                  jobEnfEnd2,
                                  pairEnd,
                                  scope.job.durationInMinute
                                )
                              ) {
                                matchedForEnfWindow3 = true;
                              }
                            }
                          }
                        }
                      }

                      if (
                        !matchedForEnfWindow1 &&
                        !matchedForEnfWindow2 &&
                        !matchedForEnfWindow3
                      ) {
                        if (
                          index !=
                          pairInfo.fieldOperator.workingHours.length - 1
                        ) {
                          checkPairAvailability(
                            pairInfo.fieldOperator.workingHours[++index]
                          );
                        } else {
                          //if no window matches remove the pair info from list as it does not match with Job info
                          scope.pairList.splice(pairIndex, 1);
                        }
                      }
                    }
                  }
                  checkPairAvailability(pairWorkHr);
                }
                LIST_OF_PAIRS = angular.copy(scope.pairList);
              });
            });

          scope.$watch("selectedPair", function(newValue, oldValue) {
            try {
              scope.selectedPairDetails = {};
              for (var key in scope.pairList) {
                if (scope.pairList[key].id == newValue) {
                  scope.selectedPairDetails = scope.pairList[key];
                }
              }
            } catch (e) {}
          });

          //This watcher is used for filtering the pair list as per the schedule time provided
          scope.$watchGroup(["schedule.timeHr", "schedule.timeMin"], function(
            newValue,
            oldValue
          ) {
            try {
              var pairListRef = angular.copy(LIST_OF_PAIRS);
              if (
                cmnSvc.isObjPresent(newValue[0]) ||
                cmnSvc.isObjPresent(newValue[1])
              ) {
                for (
                  var pairIndex = pairListRef.length - 1;
                  pairIndex >= 0;
                  pairIndex--
                ) {
                  var pairInfo = pairListRef[pairIndex];
                  var index = 0;
                  var pairWorkHr = pairInfo.fieldOperator.workingHours[index];

                  var withinEnfGrp1 = false;
                  var isEnfGrpAvailable1 = false;

                  var jobDuration = scope.job.durationInMinute;
                  var scheduleTimeHr = cmnSvc.isObjPresent(newValue[0])
                    ? cmnSvc.formatTimeFieldWithPadding(newValue[0])
                    : "00";
                  var scheduleTimeMin = cmnSvc.isObjPresent(newValue[1])
                    ? cmnSvc.formatTimeFieldWithPadding(newValue[1])
                    : "00";
                  var scheduleTime = moment(
                    scheduleTimeHr + ":" + scheduleTimeMin,
                    "HH:mm"
                  );
                  var scheduleTimeWithJobDuration = moment(
                    scheduleTimeHr + ":" + scheduleTimeMin,
                    "HH:mm"
                  ).add(jobDuration, "minutes");

                  //This function will check if the given schedule time falls witin FO working hours. If no FO working hours
                  //matched this will filter out all from the list
                  var checkIfPairWorksWithinScheduleTime = function(
                    pairWorkHr
                  ) {
                    if (
                      cmnSvc.isObjPresent(pairWorkHr.workStartTime) &&
                      cmnSvc.isObjPresent(pairWorkHr.workEndTime)
                    ) {
                      var pairStart = moment(pairWorkHr.workStartTime, "HH:mm");
                      var pairEnd = moment(pairWorkHr.workEndTime, "HH:mm");
                      if (
                        scheduleTime.isSameOrAfter(pairStart) &&
                        scheduleTimeWithJobDuration.isSameOrBefore(pairEnd)
                      ) {
                        withinEnfGrp1 = true;
                      } else {
                        withinEnfGrp1 = false;
                        if (
                          index !=
                          pairInfo.fieldOperator.workingHours.length - 1
                        ) {
                          checkIfPairWorksWithinScheduleTime(
                            pairInfo.fieldOperator.workingHours[++index]
                          );
                        }
                      }
                    }
                  };

                  checkIfPairWorksWithinScheduleTime(pairWorkHr);

                  if (!withinEnfGrp1) {
                    //if no window matches remove the pair info from list as it does not match with Job info
                    pairListRef.splice(pairIndex, 1);

                    //check if the pair deleted was selected by user
                    var selectedPairIndex = pairListRef.findIndex(function(
                      pairObj
                    ) {
                      return pairObj.id == scope.selectedPair;
                    });
                    //If the selected pair doesnot belong to list anymore, reset selection
                    if (selectedPairIndex == -1) {
                      scope.selectedPair = "";
                      scope.selectedPairDetails = {};
                    }
                  }
                }
              }
              scope.pairList = pairListRef;
            } catch (e) {}
          });

          scope.$watch("autoscheduleMode", function(newValue, oldValue) {
            if (scope.autoscheduleMode != FIT_IN_ASSETS) {
              scope.selectedPair = "";
              if (scope.autoscheduleMode == FIND_NEAREST_ASSETS) {
                scope.isNearestAssetOptnSelected = true;
                fetchNearestAsset();
              }
            }
          });
        }

        init();
      }
    };
  }
})();
