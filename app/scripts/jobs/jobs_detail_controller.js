/**
 * @ngdoc type
 * @name jobsDetailController
 * @module jobs
 *
 * @requires $translate
 * @requires translationHelper
 * @requires rootService
 * @requires $timeout
 * @requires eventsService
 * @requires $scope
 * @requires $stateParams
 * @requires commonService
 * @requires ModalFactory
 * @requires jobsService
 * @requires $interval
 * @requires sessionService
 *
 * @description
 * This defines the constructor for jobsDetailController and fetches JOB details to show on front-end.
 * It also provides user with the option to cancel the job with status as cancelled.
 * It provides functionality for assigning and unassigning the job.
 */
(function() {
  "use strict";

  angular
    .module("jobs")
    .controller("jobsDetailController", jobsDetailController);

  jobsDetailController.$inject = [
    "$translate",
    "translationHelper",
    "rootService",
    "$timeout",
    "eventsService",
    "$scope",
    "$stateParams",
    "commonService",
    "ModalFactory",
    "jobsService",
    "configHelper",
    "$interval",
    "sessionService"
  ];
  /**
   * @ngdoc method
   * @name jobsDetailController#jobsDetailController
   *
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} $timeout Built in service by Angular to provide timeout functionalities
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered.
   * @param {object} $scope Built in service by Angular that refers to the application model
   * @param {object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} jobsService Contains service functions that facilitate API interactions for job page
   * @param {service} $interval Built in service by Angular to provide setInterval functionalities
   * @param {service} sessionService Contains service functionalities related to session
   *
   * @description
   * Defines constructor function for the job details view controller
   */
  function jobsDetailController(
    $translate,
    translationHelper,
    rootService,
    $timeout,
    eventsService,
    $scope,
    $stateParams,
    commonService,
    ModalFactory,
    jobsService,
    configHelper,
    $interval,
    sessionService
  ) {
    var vm = this;
    vm.openCancelJobModal = openCancelJobModal;
    vm.cancelJob = cancelJob;
    vm.openAssignJobModal = openAssignJobModal;
    vm.openUnAssignJobModal = openUnAssignJobModal;
    vm.goToPage = goToPage;
    vm.openEventLogsModal = openEventLogsModal;

    /* ======================================== Var ==================================================== */
    vm.mapDataObj = {
      job: []
    };
    vm.jobDetails = {
      isDone: false,
      isAssignAllowed: true,
      isUnassignAllowed: true,
      isCancelAllowed: true,
      isEditAllowed: true
    };
    vm.isRealEnforcementStarted = false;
    vm.isRealEnforcementEnded = false;
    vm.permission = {
      isAssignedAllowed:
        sessionService.userData.permissions["schedule_generation"],
      isCancellationAllowed:
        sessionService.userData.permissions["cancellation"],
      isEditAllowed: sessionService.userData.permissions["manual_job_creation"]
    };

    var jobStatusList = configHelper.statusCode;
    var assignJobModal = {};
    var dataObj = {};
    var intervalPromise;
    var closedJobStatusList = [
      jobStatusList.started,
      jobStatusList.completed,
      jobStatusList.cancelled,
      jobStatusList.missed,
      jobStatusList.skipped,
      jobStatusList.expired,
      jobStatusList.processing
    ];
    var inProgressJobStatusList = [
      jobStatusList.driving,
      jobStatusList.arrived
    ];
    var unassignedJobStatusList = [
      jobStatusList.assigned,
      jobStatusList.pending
    ];

    /* ======================================== Services =============================================== */
    var svc = jobsService;
    var cmnSvc = commonService;
    var evntSvc = eventsService;
    var stateParams = $stateParams;
    var rootSvc = rootService;
    $scope.service = rootService;
    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name jobsDetailController#goToPage
     *
     * @param {string} pageName Contains page name where to redirect
     * @param {number} dataId Contains id of
     *
     * @description
     * It opens the modal for the cancellation of a job.
     */
    function goToPage(pageName, dataId) {
      if (cmnSvc.isObjPresent(pageName) && cmnSvc.isObjPresent(dataId)) {
        if (pageName === "mev_detail") {
          rootSvc.goToPage(
            "root.mev_detail",
            undefined,
            undefined,
            dataId,
            true
          );
        } else if (pageName === "fieldOperator_detail") {
          rootSvc.goToPage(
            "root.fieldOperator_detail",
            undefined,
            undefined,
            dataId,
            true
          );
        } else if (pageName === "eht_detail") {
          rootSvc.goToPage(
            "root.eht_detail",
            undefined,
            undefined,
            dataId,
            true
          );
        } else if (pageName === "edit_job") {
          rootSvc.goToPage("root.edit_job", undefined, undefined, dataId, true);
        }
      }
    }

    /**
     * @ngdoc method
     * @name jobsDetailController#openCancelJobModal
     *
     * @description
     * It opens the modal for the cancellation of a job.
     */
    function openCancelJobModal() {
      var cancelJobModalObj = {
        icon: "icon-circle-with-crossline",
        iconClass: "cancelJobIcon",
        msgHeader:
          currentLangObj.JOB_DETAILS.CANCEL_JOB_MODAL_HEADER_MSG +
          "" +
          vm.jobDetails.jobId,
        msgList: [currentLangObj.JOB_DETAILS.JOB_CANCELLATION_MESSAGE],
        showCheckbox: true,
        checkboxValue: false,
        checkboxMsg: currentLangObj.JOB_DETAILS.SKIPPED_CONFIRMATION_MSG,
        btnList: [
          {
            icon: "icon-circle-with-cross",
            label: "No",
            class: "btn btnSecondary",
            fn: function() {
              cancelJobModal.deactivate();
              setTimeout(function() {
                cancelJobModal.destroy();
              }, 60);
            }
          },
          {
            icon: "icon-circle-with-tick",
            label: "Yes",
            class: "btn btnPrimary",
            fn: function() {
              vm.cancelJob(
                vm.jobDetails.jobId,
                cancelJobModalObj.checkboxValue
              );
              cancelJobModal.deactivate();
              setTimeout(function() {
                cancelJobModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var cancelJobModal = cmnSvc.openModal("confirmation", cancelJobModalObj);
    }

    /**
     * @ngdoc method
     * @name jobsDetailController#cancelJob
     *
     * @param {number} jobId ID of the job which is to be cancelled.
     *
     * @description
     * It updates the status of the job as cancelled using jobsService.
     */
    function cancelJob(jobId, isCancelledDuetoSpecialEvent) {
      var updateJobDataObj;

      if (isCancelledDuetoSpecialEvent) {
        updateJobDataObj = {
          job_status_id: jobStatusList.skipped
        };
      } else {
        updateJobDataObj = {
          job_status_id: jobStatusList.cancelled
        };
      }

      cmnSvc.loadingMode(true);
      svc.updateJobStatusSvc(jobId, updateJobDataObj).then(
        function(rs) {
          var dataObj;
          cmnSvc.loadingMode(false);
          vm.jobDetails.jobStatus.name = isCancelledDuetoSpecialEvent
            ? "Skipped"
            : "Cancelled";
          vm.jobDetails.isDone = true;
          delete svc.jobs[stateParams.dataId];
          if (isCancelledDuetoSpecialEvent) {
            dataObj = {
              msgList: [
                "Congratulations!",
                "JOB #" + jobId + " skipped successfully"
              ]
            };
          } else {
            dataObj = {
              msgList: [
                "Congratulations!",
                "JOB #" + jobId + " cancelled successfully"
              ]
            };
          }
          cmnSvc.openModal("success", undefined, dataObj);
        },
        function(err) {
          cmnSvc.loadingMode(false);
          cmnSvc.processErrorAndShowModal(err);
        }
      );
    }

    /**
     * @ngdoc method
     * @name jobsDetailController#openAssignJobModal
     *
     * @description
     * It opens the modal for the assignment of the job.
     */
    function openAssignJobModal() {
      var assignJobModalObj = new ModalFactory({
        class: "large un-assign-job-modal",
        overlay: true,
        overlayClose: "false",
        template:
          '<ts-assign-pair callback-obj="callbackObj" job-obj="job"></ts-assign-pair>',
        contentScope: {
          job: vm.jobDetails,
          callbackObj: {
            close: function() {
              assignJobModalObj.deactivate();
              setTimeout(function() {
                assignJobModalObj.destroy();
              }, 60);
            },
            cancelBtn: function() {
              assignJobModalObj.deactivate();
              setTimeout(function() {
                assignJobModalObj.destroy();
              }, 60);
            },
            assignBtn: function() {}
          }
        }
      });
      assignJobModalObj.activate();
    }

    /**
     * @ngdoc method
     * @name jobsDetailController#openUnAssignJobModal
     *
     * @description
     * It opens the modal for the unassignment of the job.
     */
    function openUnAssignJobModal() {
      var dataObj = {
        icon: "icon-unassign",
        iconClass: "unassignIcon",
        msgHeader:
          currentLangObj.JOB_DETAILS.UNASSIGN_JOB_MODAL_HEADER_MSG +
          vm.jobDetails.jobId,
        msgList: [
          currentLangObj.JOB_DETAILS.UNASSIGN_JOB_CONFIRMATION_MSG_PART1 +
            " " +
            vm.jobDetails.mev.name +
            "-" +
            vm.jobDetails.fieldOperator.name +
            " ?"
        ],
        btnList: [
          {
            icon: "icon-circle-with-cross",
            label: "No",
            class: "btn btnSecondary",
            fn: function() {
              unassignJobModal.deactivate();
              setTimeout(function() {
                unassignJobModal.destroy();
              }, 60);
            }
          },
          {
            icon: "icon-circle-with-tick",
            label: "Yes",
            class: "btn btnPrimary",
            fn: function() {
              setTimeout(function() {
                unassignJobModal.destroy();
              }, 60);
              var jobId = vm.jobDetails.jobId;
              var updateJobDataObj = {
                job_status_id: jobStatusList.unassigned
              };
              cmnSvc.loadingMode(true);
              svc.updateJobStatusSvc(jobId, updateJobDataObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  vm.jobDetails.jobStatus.name = "Unassigned";
                  vm.jobDetails.isAssignAllowed = true;
                  if (cmnSvc.isObjPresent(svc.jobs[jobId]) == true) {
                    delete svc.jobs[jobId].scheduledDateTime;
                    delete svc.jobs[jobId].mev;
                    delete svc.jobs[jobId].fieldOperator;
                    delete svc.jobs[jobId].eht;
                    vm.jobDetails.mev = "--";
                    vm.jobDetails.fieldOperator = "--";
                    vm.jobDetails.eht = "--";
                    vm.jobDetails.scheduledDateTime = "--";
                    delete svc.jobs[stateParams.dataId];
                  }
                  var dataObj = {
                    msgList: [
                      "Congratulations!",
                      "JOB #" + jobId + " unassigned successfully"
                    ]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  cmnSvc.processErrorAndShowModal(err);
                }
              );
            }
          }
        ]
      };
      var unassignJobModal = cmnSvc.openModal("confirmation", dataObj);
    }

    /**
     * @ngdoc method
     * @name jobsDetailController#openEventLogsModal
     *
     * @description
     * It opens the modal to show list of events triggered by the selected job
     */
    function openEventLogsModal() {
      cmnSvc.loadingMode(true);
      svc.getEventsByJobIdSvc(vm.jobDetails.jobId).then(
        function(rs) {
          cmnSvc.loadingMode(false);
          var eventLogsModalObj = new ModalFactory({
            class: "large event-logs-modal",
            overlay: true,
            overlayClose: "false",
            templateUrl: "views/jobs/job_event_log.html",
            contentScope: {
              events: rs, //contains event logs info
              close: function() {
                eventLogsModalObj.deactivate();
                setTimeout(function() {
                  eventLogsModalObj.destroy();
                }, 60);
              }
            }
          });
          eventLogsModalObj.activate();
        },
        function(err) {
          cmnSvc.loadingMode(false);
          cmnSvc.processErrorAndShowModal(err);
        }
      );
    }

    /* ======================================== Private Methods ======================================== */

    /**
     * @private
     * @ngdoc method
     * @name jobsDetailController#getJobDetail
     *
     * @param {number} id ID of the job whose details are to be displayed in the job details tab.
     *
     * @description
     * Retrieves the job's details to be displayed in the tab.
     * If job details already loaded (in case of already-open tab), details are loaded from service.
     */
    function getJobDetail(id) {
      if (cmnSvc.isObjPresent(svc.jobs[id])) {
        vm.jobDetails = svc.jobs[id];
        populateMapDataObj();
        var obj = {
          lbl: cmnSvc.isObjPresent(vm.jobDetails.jobId)
            ? "Job " + vm.jobDetails.jobId
            : "-",
          dataId: id
        };
        evntSvc.event_stateModified(5, obj);
        checkJobStatus(vm.jobDetails.jobStatus.id);
        computeEnforcementStatus();
      } else {
        cmnSvc.loadingMode(true);
        svc.getJobByIdSvc(id).then(
          function(rs) {
            cmnSvc.loadingMode(false);
            vm.jobDetails = svc.jobs[id];
            populateMapDataObj();
            var obj = {
              lbl: cmnSvc.isObjPresent(vm.jobDetails.jobId)
                ? "Job " + vm.jobDetails.jobId
                : "-",
              dataId: id
            };
            checkJobStatus(vm.jobDetails.jobStatus.id);
            computeEnforcementStatus();
            evntSvc.event_stateModified(5, obj);
          },
          function(err) {
            cmnSvc.loadingMode(false);
            var dataObj = {
              msgList: [JSON.parse(JSON.stringify(err.message))],
              okBtn: function() {
                rootSvc.goToPage(
                  "root.jobs",
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  false
                );
              }
            };
            cmnSvc.openModal("error", undefined, dataObj);
          }
        );
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsDetailController#checkJobStatus
     *
     * @param {number} jobStatus Contains job status of selected job
     *
     * @description
     * It checks checks - if the job status is in Completed/Cancelled/Skipped/Missed then it hides 'Cancel' or 'Assign Job' action buttons,
     * if the job status is in Assigned/Pending then it shows 'Unassign' action button in the place of 'Assign' action button,
     * if the job status is in Driving/Arrived then it shows only 'Unassign' action button, no 'Cancel' button.
     */
    function checkJobStatus(jobStatus) {
        vm.jobDetails.isDone = false;
        vm.jobDetails.isUnassignAllowed = false;
        vm.jobDetails.isAssignAllowed = true;
        vm.jobDetails.isCancelAllowed = true;
        vm.jobDetails.isEditAllowed = true;

        if (closedJobStatusList.indexOf(jobStatus) > -1) {
            vm.jobDetails.isDone = true;
        }

        if (inProgressJobStatusList.indexOf(jobStatus) > -1) {
            vm.jobDetails.isAssignAllowed = false;
            vm.jobDetails.isUnassignAllowed = false; //#77989
            //vm.jobDetails.isCancelAllowed = false; //#67344
        }

        if (unassignedJobStatusList.indexOf(jobStatus) > -1) {
            vm.jobDetails.isAssignAllowed = false;
            vm.jobDetails.isUnassignAllowed = true;
        }

        if (svc.disableUpdateJobStatusIdList.indexOf(jobStatus) > -1) {
            vm.jobDetails.isEditAllowed = false;
        }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsDetailController#computeEnforcementStatus
     *
     * @description
     * It checks if the real enforcement start/end time is available and accordingly it will set `true` to corresponding controller varibale
     */
    function computeEnforcementStatus() {
      if (cmnSvc.isObjPresent(vm.jobDetails.realEnforcementStartTime)) {
        vm.isRealEnforcementStarted = true;
        vm.jobDetails.realEnforcementStartTime = !isNaN(
          vm.jobDetails.realEnforcementStartTime
        )
          ? moment(
              cmnSvc.getEpochTimeInMs(vm.jobDetails.realEnforcementStartTime),
              "x"
            ).format("HH:mm")
          : vm.jobDetails.realEnforcementStartTime;
      }
      if (cmnSvc.isObjPresent(vm.jobDetails.realEnforcementEndTime)) {
        vm.isRealEnforcementEnded = true;
        vm.jobDetails.realEnforcementEndTime = !isNaN(
          vm.jobDetails.realEnforcementEndTime
        )
          ? moment(
              cmnSvc.getEpochTimeInMs(vm.jobDetails.realEnforcementEndTime),
              "x"
            ).format("HH:mm")
          : vm.jobDetails.realEnforcementEndTime;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsDetailController#populateMapDataObj
     *
     * @description
     * Populates the mapDataObj to be passed in to the ts-map directive
     */
    function populateMapDataObj() {
      vm.mapData = {
        job: [vm.jobDetails],
        zone: vm.jobDetails.zones
      };

      vm.mapData.job[0].id = vm.jobDetails.jobId;
      if (
        vm.jobDetails.location &&
        vm.jobDetails.location.latitude &&
        vm.jobDetails.location.longitude
      ) {
        vm.mapData.job[0].location.lat = vm.jobDetails.location.latitude;
        vm.mapData.job[0].location.lon = vm.jobDetails.location.longitude;
        vm.mapData.job[0].alerts = vm.jobDetails.alerts;
      }
      if (vm.jobDetails.pair) {
        var asset = vm.jobDetails.pair;
        asset["assetType"] = "pair";
        vm.mapData["asset"] = [asset];
        vm.mapData["hideCurrentPosition"] =
          closedJobStatusList.indexOf(vm.jobDetails.jobStatus.id) > -1 ||
          moment(vm.jobDetails.enforcementDate, "YYYY-MM-DD") > moment();
      } else {
        vm.mapData["hideCurrentPosition"] = true;
        vm.mapData["asset"] = [];
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsDetailController#init
     *
     * @description
     * Initialization function for `jobsDetailController`.
     * Populates the job details form with job info.
     */
    function init() {
      var jobId = stateParams.dataId;
      if (rootSvc.isStaticResourcesLoaded) {
        getJobDetail(parseInt(jobId));
      }

      evntSvc.on_pageContentChange($scope, function(data) {
        if (
          parseInt(data.dataId) == parseInt(stateParams.dataId) &&
          data.type == "job"
        ) {
          $timeout(function() {
            getJobDetail(parseInt(stateParams.dataId));
          });
        } else if (data.type == "job_list") {
          $timeout(function() {
            for (
              var index = 0, len = data.dataIds.length;
              index < len;
              index++
            ) {
              var jobId = data.dataIds[index];
              if (jobId == parseInt(stateParams.dataId)) {
                getJobDetail(parseInt(stateParams.dataId));
              }
            }
          });
        }
      });

      intervalPromise = $interval(
        function() {
          if (!!vm.jobDetails.updatedAt) {
            vm.jobDetails.lastUpdatedAtString = cmnSvc.getUserFriendlyDateFormat(
              vm.jobDetails.updatedAt
            );
          }
        },
        50 * 1000,
        0,
        false
      );

      $scope.$on("$destroy", function() {
        $interval.cancel(intervalPromise);
      });
    }

    init();
  }
})();
