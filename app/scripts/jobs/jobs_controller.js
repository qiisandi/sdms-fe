/**
 * @ngdoc type
 * @name jobsController
 * @module jobs
 *
 * @requires $translate
 * @requires translationHelper
 * @requires $timeout
 * @requires eventsService
 * @requires commonService
 * @requires rootService
 * @requires ModalFactory
 * @requires $scope
 * @requires jobsService
 * @requires configHelper
 * @requires sessionService
 * @requires $state
 * @requires $rootScope
 *
 * @description
 * This defines the constructor for jobsController and list object details all jobs
 * Depending on the status of jobs they will be grouped.
 **/
(function() {
  "use strict";

  angular.module("jobs").controller("jobsController", jobsController);

  jobsController.$inject = [
    "$translate",
    "translationHelper",
    "$timeout",
    "eventsService",
    "commonService",
    "rootService",
    "ModalFactory",
    "$scope",
    "jobsService",
    "configHelper",
    "sessionService",
    "$state",
    "$rootScope"
  ];

  /**
   * @ngdoc method
   * @name jobsController#jobsController
   *
   * @param {service} $translate Built in service by Angular to provide functions that facilitate translation.
   * @param {provider} translationHelper Contains translations for all text used in the application.
   * @param {service} $timeout Built in service by Angular to provide functions that facilitate set timeout for angular.
   * @param {service} eventsService Contains service functions that facilitate state changes for root template.
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
   * @param {service} ModalFactory Contains service functions that facilitate Foundation popup utility.
   * @param {service} $scope Contains angular scope.
   * @param {service} jobsService Contains service functions that facilitate  API interactions for jobs page.
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   * @param {service} sessionService Contains service function that facilitate session related utilities
   * @param {service} $state Built in service provided by Angular UI Router to support state related functionalities
   * @param {service} $rootScope Built in service provided by Angular that holds root level scope object
   *
   * @description
   * Defines constructor function for the jobs page controller
   */
  function jobsController(
    $translate,
    translationHelper,
    $timeout,
    eventsService,
    commonService,
    rootService,
    ModalFactory,
    $scope,
    jobsService,
    configHelper,
    sessionService,
    $state,
    $rootScope
  ) {
    var vm = this;
    vm.activateViewTab = activateViewTab;
    vm.displayJobsByStatus = displayJobsByStatus;
    vm.toggleDateAccordion = toggleDateAccordion;
    vm.openCancelJobModal = openCancelJobModal;
    vm.openUnAssignJobModal = openUnAssignJobModal;
    vm.openAssignJobModal = openAssignJobModal;
    vm.loadMoreJobs = loadMoreJobs;
    vm.goToPage = goToPage;
    vm.sortJobsByCol = sortJobsByCol;
    vm.openSearchCol = openSearchCol;
    vm.closeSearchCol = closeSearchCol;
    vm.newXXX = newXXX;

    /* ======================================== Var ==================================================== */
    vm.jobs = {};
    var statusConfig = configHelper.statusCode;
    var paginationLimitConfig = configHelper.limitPerPage;
    vm.misc = {
      accordion: {
        unassigned: null,
        assigned: null,
        pending: null,
        inProgress: null,
        processing: null
      },
      isViewTabActive: {
        listView: true,
        calendarView: false,
        mapView: false
      },
      isListViewJobStatusTabActive: {
        unassigned: true,
        assigned: false,
        pending: false,
        inProgress: false,
        processing: false
      },
      currentSelectedStatusTab: "unassigned",
      loadMoreJobs: {
        isLoadingMoreJobs: false,
        loadMoreJobsLbl: "MISC.LOAD_MORE",
        isVisible: {
          unassigned: true,
          assigned: true,
          pending: true,
          inProgress: true,
          processing: true
        },
        loadMoreStartDate: {
          unassigned: null,
          assigned: null,
          pending: null,
          inProgress: null,
          processing: null
        },
        loadMoreJobID: {
          unassigned: null,
          assigned: null,
          pending: null,
          inProgress: null,
          processing: null
        },
        loadMoreScheduleTime: {
          unassigned: null,
          assigned: null,
          pending: null,
          inProgress: null,
          processing: null
        }
      },
      sortCol: {
        unassigned: {
          colName: "jobId",
          order: 0
        },
        assigned: {
          colName: "jobId",
          order: 0
        },
        pending: {
          colName: "jobId",
          order: 0
        },
        inProgress: {
          colName: "jobId",
          order: 0
        },
        processing: {
          colName: "jobId",
          order: 0
        }
      },
      searchCol: {
        unassigned: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        assigned: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        pending: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        inProgress: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        processing: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          },
          scheduledBy: {
            isSearchOpen: false,
            searchTerm: ""
          }
        }
      },
      showColumn: {
        unassigned: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          locationLbl: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduleTime: false,
          driveStart: false,
          actualStart: false,
          scheduledOn: false,
          scheduledBy: false,
          assignBtn: true,
          cancelBtn: true,
          unassignBtn: false
        },
        assigned: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          locationLbl: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduleTime: true,
          driveStart: false,
          actualStart: false,
          scheduledOn: false,
          scheduledBy: false,
          pairLabel: true,
          assignBtn: false,
          cancelBtn: true,
          unassignBtn: true
        },
        pending: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          locationLbl: false,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduleTime: true,
          driveStart: false,
          actualStart: false,
          pairLabel: true,
          scheduledOn: false,
          scheduledBy: false,
          assignBtn: false,
          cancelBtn: true,
          unassignBtn: false
        },
        inProgress: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          locationLbl: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduleTime: true,
          driveStart: true,
          actualStart: true,
          pairLabel: true,
          scheduledOn: false,
          scheduledBy: false,
          assignBtn: false,
          cancelBtn: false,
          unassignBtn: false
        },
        processing: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          locationLbl: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduleTime: true,
          driveStart: false,
          actualStart: false,
          pairLabel: true,
          scheduledOn: true,
          scheduledBy: true,
          assignBtn: false,
          cancelBtn: false,
          unassignBtn: false
        }
      }
    };
    vm.mapDataObj = {};
    vm.permission = {
      isAssignedAllowed:
        sessionService.userData.permissions["schedule_generation"],
      isCancellationAllowed:
        sessionService.userData.permissions["cancellation"],
      isNewJobAvailable:
        sessionService.userData.permissions["manual_job_creation"] ||
        sessionService.userData.permissions["enforcement_backlog_generation"]
    };

    var jobStatusGroupMap = {
      unassigned: statusConfig.unassigned,
      assigned: statusConfig.assigned,
      pending: statusConfig.pending,
      inProgress:
        statusConfig.driving +
        "," +
        statusConfig.arrived +
        "," +
        statusConfig.started,
      processing: statusConfig.processing
    };

    var jobStatus = {};

    jobStatus[statusConfig.unassigned] = "unassigned";
    jobStatus[statusConfig.assigned] = "assigned";
    jobStatus[statusConfig.pending] = "pending";
    jobStatus[statusConfig.driving] = "inProgress";
    jobStatus[statusConfig.arrived] = "inProgress";
    jobStatus[statusConfig.started] = "inProgress";
    jobStatus[statusConfig.processing] = "processing";

    var cancelJobModal = {};
    var unAssignJobModal = {};
    var assignJobModal = {};
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    var currentDay = moment().format("YYYY-MM-DD");
    $scope.service = rootService;

    /* ======================================== Services =============================================== */
    var svc = jobsService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name jobsController#activateViewTab
     *
     * @param {string} tabName Contains the tab name of jobs view
     *
     * @description
     * This function activates a specific job tab view. It navigate between different views like list view, map view and calendar view
     */
    function activateViewTab(tabName) {
      if (tabName == "listView") {
        rootSvc.goToPage(
          "root.jobs",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      } else if (tabName == "calendarView") {
        rootSvc.goToPage(
          "root.calendarView",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      } else if (tabName == "mapView") {
        rootSvc.goToPage(
          "root.mapView",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      } else if (tabName == "autoScheduleView") {
        rootSvc.goToPage(
          "root.autoScheduleView",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      }
      for (var item in vm.misc.isViewTabActive) {
        if (vm.misc.isViewTabActive.hasOwnProperty(item)) {
          if (item == tabName) {
            vm.misc.isViewTabActive[item] = true;
          } else {
            vm.misc.isViewTabActive[item] = false;
          }
        }
      }
    }

    /**
     * @ngdoc method
     * @name jobsController#newXXX
     *
     * @description
     * Redirects to create job page
     */
    function newXXX() {
      rootSvc.goToPage(
        "root.create_job",
        undefined,
        undefined,
        undefined,
        undefined,
        false
      );
    }

    /**
     * @ngdoc method
     * @name jobsController#displayJobsByStatus
     *
     * @param {string} status Status to filter jobs display by
     *
     * @description
     * Filter all job based on status and list under tab
     */
    function displayJobsByStatus(status) {
      vm.misc.currentSelectedStatusTab = status;
      for (var item in vm.misc.isListViewJobStatusTabActive) {
        if (item == status) {
          vm.misc.isListViewJobStatusTabActive[item] = true;
          $rootScope.pageHistoryObj = {
            active_job_status: status
          };
          $state.transitionTo(
            "root.jobs",
            {
              active_job_status: status
            },
            {
              notify: false
            }
          );
        } else {
          vm.misc.isListViewJobStatusTabActive[item] = false;
        }
      }
      if (
        vm.misc.loadMoreJobs.loadMoreStartDate[
          vm.misc.currentSelectedStatusTab
        ] == null &&
        vm.misc.loadMoreJobs.loadMoreScheduleTime[
          vm.misc.currentSelectedStatusTab
        ] == null
      ) {
        vm.misc.loadMoreJobs.loadMoreStartDate[
          vm.misc.currentSelectedStatusTab
        ] = currentDay;
        vm.misc.loadMoreJobs.loadMoreScheduleTime[
          vm.misc.currentSelectedStatusTab
        ] = moment(currentDay, "YYYY-MM-DD").unix();
        var currentSelectedStatusList =
          jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(
          currentDay,
          undefined,
          moment(currentDay, "YYYY-MM-DD").unix(),
          currentSelectedStatusList
        );
      }
    }

    /**
     * @ngdoc method
     * @name jobsController#toggleDateAccordion
     *
     * @param {string} key Key is date tab unique key
     *
     * @description
     * Function toggles accordion of date section under status tab
     */
    function toggleDateAccordion(key) {
      if (vm.misc.accordion[vm.misc.currentSelectedStatusTab] != key) {
        vm.misc.accordion[vm.misc.currentSelectedStatusTab] = key;
      } else {
        vm.misc.accordion[vm.misc.currentSelectedStatusTab] = null;
      }
    }

    /**
     * @ngdoc method
     * @name jobsController#openCancelJobModal
     *
     * @param {integer} jobId Unique ID of the job whose cancel modal will be triggered
     *
     * @description
     * Open a modal popup confirmation for canceling a job
     */
    function openCancelJobModal(job) {
      var cancelJobModalObj = {
        icon: "icon-circle-with-crossline",
        iconClass: "cancelJobIcon",
        msgHeader: "Cancel Job #" + job.jobId,
        msgList: [
          currentLangObj.CASE_SENSITIVE_TEXT.CANCELLED_JOBS_CANNOT_BE_REOPEN
        ],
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
              var updateJobDataObj,
                dataObj,
                isCancelledDuetoSpecialEvent = cancelJobModalObj.checkboxValue;
              if (isCancelledDuetoSpecialEvent) {
                updateJobDataObj = {
                  job_status_id: statusConfig.skipped
                };
              } else {
                updateJobDataObj = {
                  job_status_id: statusConfig.cancelled
                };
              }

              setTimeout(function() {
                cancelJobModal.destroy();
              }, 60);

              svc.updateJobStatusSvc(job.jobId, updateJobDataObj).then(
                function(rs) {
                  //TODO: Check if the list updates correctly or not!

                  if (isCancelledDuetoSpecialEvent) {
                    dataObj = {
                      msgList: [
                        "Congratulations!",
                        "JOB #" + job.jobId + " skipped successfully"
                      ]
                    };
                  } else {
                    dataObj = {
                      msgList: [
                        "Congratulations!",
                        "JOB #" + job.jobId + " cancelled successfully"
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
          }
        ]
      };
      cancelJobModal = cmnSvc.openModal("confirmation", cancelJobModalObj);
    }

    /**
     * @ngdoc method
     * @name jobsController#openUnAssignJobModal
     *
     * @param {integer} jobId Job Id is the job unique id
     *
     * @description
     * Open a modal popup confirmation for unassigning a job
     */
    function openUnAssignJobModal(job) {
      var dataObj = {
        icon: "icon-unassign",
        iconClass: "cancelJobIcon",
        msgHeader:
          currentLangObj.JOB_DETAILS.UNASSIGN_JOB_MODAL_HEADER_MSG + job.jobId,
        msgList: [
          currentLangObj.JOB_DETAILS.UNASSIGN_JOB_CONFIRMATION_MSG_PART1 +
            " " +
            job.pairLabel +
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
              var jobId = job.jobId;
              var updateJobDataObj = {
                job_status_id: statusConfig.unassigned
              };
              cmnSvc.loadingMode(true);
              svc.updateJobStatusSvc(jobId, updateJobDataObj).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  //TODO: Check if the list updates correctly or not!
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
     * @name jobsController#openAssignJobModal
     *
     * @param {integer} jobId Job Id is the job unique id
     *
     * @description
     * Open a modal popup confirmation for assigning a job
     */
    function openAssignJobModal(job) {
      var assignJobModalObj = new ModalFactory({
        class: "large un-assign-job-modal",
        overlay: true,
        overlayClose: "false",
        template:
          '<ts-assign-pair callback-obj="callbackObj" job-obj="job"></ts-assign-pair>',
        contentScope: {
          job: job,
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
     * @name jobsController#goToPage
     *
     * @param {string} page Page is the name of page where it will redirect
     * @param {integer} id Contains the id of asset or job
     *
     * @description
     * Navigate to job detail page
     */
    function goToPage(page, id) {
      if (cmnSvc.isObjPresent(page) && cmnSvc.isObjPresent(id)) {
        if (page == "job") {
          rootSvc.goToPage("root.job_detail", id, undefined, id, true);
        } else if (page == "mev") {
          rootSvc.goToPage("root.mev_detail", undefined, undefined, id, true);
        } else if (page == "fo") {
          rootSvc.goToPage(
            "root.fieldOperator_detail",
            undefined,
            undefined,
            id,
            true
          );
        }
      }
    }

    /**
     * @ngdoc method
     * @name jobsController#sortJobsByCol
     *
     * @param {string} colName ColName is the column name of a job
     *
     * @description
     * This function is to sort the jobs in a open tab based on column
     */
    function sortJobsByCol(colName) {
      if (
        vm.misc.sortCol[vm.misc.currentSelectedStatusTab].colName == colName
      ) {
        vm.misc.sortCol[vm.misc.currentSelectedStatusTab].order = !vm.misc
          .sortCol[vm.misc.currentSelectedStatusTab].order;
      } else {
        vm.misc.sortCol[vm.misc.currentSelectedStatusTab].order = 0;
      }
      vm.misc.sortCol[vm.misc.currentSelectedStatusTab].colName = colName;
    }

    /**
     * @ngdoc method
     * @name jobsController#openSearchCol
     *
     * @param {string} colName ColName is the column name of a job
     *
     * @description
     * This function is to open search box on top of column head
     */
    function openSearchCol(colName) {
      vm.misc.searchCol[vm.misc.currentSelectedStatusTab][
        colName
      ].isSearchOpen = true;
    }

    /**
     * @ngdoc method
     * @name jobsController#closeSearchCol
     *
     * @param {string} colName ColName is the column name of a job
     *
     * @description
     * This function is to close search box on top of column head
     */
    function closeSearchCol(colName) {
      if (
        vm.misc.searchCol[vm.misc.currentSelectedStatusTab][colName]
          .searchTerm == "" ||
        vm.misc.searchCol[vm.misc.currentSelectedStatusTab][colName]
          .searchTerm == null
      ) {
        vm.misc.searchCol[vm.misc.currentSelectedStatusTab][
          colName
        ].isSearchOpen = false;
      }
    }

    /**
     * @ngdoc method
     * @name jobsController#loadMoreJobs
     *
     * @description
     * This functions is to load more jobs in a particular tab
     */
    function loadMoreJobs() {
      if (vm.misc.loadMoreJobs.loadMoreJobsLbl != "MISC.LOADING") {
        //If jobs are not already getting loaded
        var loadMoreStartDate =
          vm.misc.loadMoreJobs.loadMoreStartDate[
            vm.misc.currentSelectedStatusTab
          ];
        var loadMoreJobID =
          vm.misc.loadMoreJobs.loadMoreJobID[vm.misc.currentSelectedStatusTab];
        var loadMoreScheduleTime =
          cmnSvc.getEpochTimeInMs(
            vm.misc.loadMoreJobs.loadMoreScheduleTime[
              vm.misc.currentSelectedStatusTab
            ]
          ) / 1000; //BE expects epoch
        var currentSelectedStatusList =
          jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(
          loadMoreStartDate,
          loadMoreJobID,
          loadMoreScheduleTime,
          currentSelectedStatusList
        );
      }
    }

    /* ======================================== Private Methods ======================================== */

    /**
     * @private
     * @ngdoc method
     * @name jobsController#getJobs
     *
     * @param {string} date Date of job need to display
     * @param {integer} jobId The id of job
     * @param {string} scheduleTime The time stamp of schedule time
     * @param {array} statusList The array object of status code
     *
     * @description
     * function to get a number of jobs from services based on enforcement date or schedule time and status and last JobId param
     */
    function getJobs(date, jobId, scheduleTime, statusList) {
      var getJobsDataObj = {
        start_enforcement_date: date,
        start_scheduled_date_time: scheduleTime,
        status: statusList,
        include: "pair",
        "fields[location]": "id,name,location_type",
        "offset[job_id]": jobId,
        "offset[limit]": paginationLimitConfig.jobs
      };
      if (
        vm.misc.currentSelectedStatusTab != "unassigned" &&
        vm.misc.currentSelectedStatusTab != "processing"
      ) {
        delete getJobsDataObj.start_enforcement_date;
      } else {
        delete getJobsDataObj.start_scheduled_date_time;
      }
      vm.misc.loadMoreJobs.isLoadingMoreJobs = true;
      vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOADING";

      svc.getJobsDataObj(getJobsDataObj).then(
        (function(getJobsDataObj, currentSelectedStatusTab) {
          return function(jobsRes) {
            vm.misc.loadMoreJobs.isLoadingMoreJobs = false;
            vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
            var dataLength = jobsRes.length;
            var heighestJobIndex = dataLength - 1; //change if ascending order

            if (dataLength == 0) {
              vm.misc.loadMoreJobs.isVisible[currentSelectedStatusTab] = false;
            } else {
              if (!vm.misc.accordion[vm.misc.currentSelectedStatusTab]) {
                vm.misc.accordion[vm.misc.currentSelectedStatusTab] =
                  jobsRes[heighestJobIndex].date;
              }
              vm.misc.loadMoreJobs.loadMoreStartDate[currentSelectedStatusTab] =
                jobsRes[heighestJobIndex].date;
              vm.misc.loadMoreJobs.loadMoreJobID[currentSelectedStatusTab] =
                jobsRes[heighestJobIndex].jobId;
              vm.misc.loadMoreJobs.loadMoreScheduleTime[
                currentSelectedStatusTab
              ] = !jobsRes[heighestJobIndex].scheduledTime
                ? moment(currentDay, "YYYY-MM-DD").unix()
                : jobsRes[heighestJobIndex].scheduledTime;
            }
            populateJobsObj(jobsRes);
          };
        })(getJobsDataObj, vm.misc.currentSelectedStatusTab),
        function(err) {
          vm.misc.loadMoreJobs.isLoadingMoreJobs = false;
          vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#populateJobsObj
     *
     * @param {object} jobsRes The array object of unformatted jobs
     *
     * @description
     * This function is to format jobs object and arrange jobs by status and group by date. also maintaining a jobs array by index
     */
    function populateJobsObj(jobsRes) {
      for (var status in jobStatusGroupMap) {
        if (jobStatusGroupMap.hasOwnProperty(status)) {
          if (!cmnSvc.isObjPresent(vm.jobs[status])) {
            vm.jobs[status] = [];
          }
        }
      }
      for (var i = 0; i < jobsRes.length; i++) {
        var formattedJob = jobsRes[i];
        formattedJob.statusLbl = jobStatus[formattedJob.status.id.toString()];
        if (!!formattedJob.statusLbl) {
          var dateStr = moment(formattedJob.date, "YYYY-MM-DD")
            .unix()
            .toString();
          var dateIndex = vm.jobs[formattedJob.statusLbl]
            .map(function(o) {
              return o.key;
            })
            .indexOf(dateStr);

          if (dateIndex < 0) {
            dateIndex =
              vm.jobs[formattedJob.statusLbl].push({
                key: dateStr,
                data: []
              }) - 1;
          }

          var jobIndex = vm.jobs[formattedJob.statusLbl][
            dateIndex
          ].data.findIndex(function(elem) {
            return elem.jobId == formattedJob.jobId;
          });

          if (jobIndex < 0) {
            vm.jobs[formattedJob.statusLbl][dateIndex].data.push(formattedJob);
          }
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#refreshJobsListView
     *
     * @param {object} data The object passed by websocket server
     *
     * @description
     * Update the view of jobs on any real time update
     */
    function refreshJobsListView(data) {
      $timeout(function() {
        svc.getJobByIdForRealTimePushSvc(data.dataId).then(
          (function(data) {
            return function(rs) {
              var isJobFound = false;
              for (var key in vm.jobs) {
                for (var chldKey in vm.jobs[key]) {
                  for (var jobKey in vm.jobs[key][chldKey].data) {
                    if (
                      vm.jobs[key][chldKey].data[jobKey].jobId == data.dataId
                    ) {
                      isJobFound = true;
                      vm.jobs[key][chldKey].data.splice(jobKey, 1);
                      if (vm.jobs[key][chldKey].data.length < 1) {
                        vm.jobs[key].splice(chldKey, 1);
                      }
                      populateJobsObj(rs);
                      break;
                    }
                  }
                }
              }

              if (!isJobFound) {
                populateJobsObj(rs);
              }
            };
          })(data),
          function(err) {}
        );
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#refreshJobListViewOnBulk
     *
     * @param {Array} jobIds The array of job ids passed
     *
     * @description
     * Update the view of jobs on any real time update
     */
    function refreshJobListViewOnBulk(jobIds) {
      $timeout(function() {
        var requestObj = {
          job_ids: jobIds.join()
        };

        svc.getJobsByIdSvc(requestObj).then(
          (function(data) {
            return function(rs) {
              var isJobFound = false;
              for (var key in vm.jobs) {
                for (var chldKey in vm.jobs[key]) {
                  for (var jobKey in vm.jobs[key][chldKey].data) {
                    for (var index = jobIds.length - 1; index > 0; index--) {
                      var jobId = jobIds[index];
                      //Checks if the passed job id is already present in Job list, if so - splice it up from list
                      if (vm.jobs[key][chldKey].data[jobKey].jobId == jobId) {
                        vm.jobs[key][chldKey].data.splice(jobKey, 1);
                        if (vm.jobs[key][chldKey].data.length < 1) {
                          vm.jobs[key].splice(chldKey, 1);
                        }
                      }
                    }
                  }
                }
              }

              //Populate job list table with response received
              populateJobsObj(rs);
            };
          })(jobIds),
          function(err) {}
        );
      });
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#init
     *
     * @description
     * Initialization function for Jobs controller. Setting current active jobs view to list view and Current active job status tab to unassigned
     */
    function init() {
      if (rootSvc.isStaticResourcesLoaded) {
        var jobStatusKeys = Object.keys(jobStatusGroupMap);
        var jobStatusToLoad =
          jobStatusKeys.indexOf($state.params.active_job_status) > -1
            ? $state.params.active_job_status
            : "unassigned";
        vm.activateViewTab("listView");
        vm.displayJobsByStatus(jobStatusToLoad);
      }

      evntSvc.on_pageContentChange($scope, function(data) {
        if (data.type == "job") {
          $timeout(function() {
            refreshJobsListView(data);
          });
        } else if (data.type == "job_list") {
          $timeout(function() {
            refreshJobListViewOnBulk(data.dataIds);
          });
        }
      });
    }

    init();
  }
})();
