/**
 * @ngdoc type
 * @name closedJobsController
 * @module closedJobs
 *
 * @requires $scope
 * @requires $translate
 * @requires translationHelper
 * @requires commonService
 * @requires rootService
 * @requires closedJobsService
 * @requires configHelper
 * @requires eventsService
 * @requires $timeout
 * @requires jobsService
 * @requires $state
 * @requires $rootScope
 *
 * @description
 * This defines the constructor for closedJobsController and list object details all closed jobs e.g - completed, cancelled and missed
 * Depending on the status of jobs they will be grouped.
 **/
(function() {
  "use strict";

  angular
    .module("closedJobs")
    .controller("closedJobsController", closedJobsController);

  closedJobsController.$inject = [
    "$scope",
    "$translate",
    "translationHelper",
    "commonService",
    "rootService",
    "closedJobsService",
    "configHelper",
    "eventsService",
    "$timeout",
    "jobsService",
    "$state",
    "$rootScope"
  ];

  /**
   * @ngdoc method
   * @name closedJobsController#closedJobsController
   *
   * @param {Object} $scope Built in service by Angular that refers to the application model
   * @param {service} $translate Built in service by Angular to provide functions that facilitate translation.
   * @param {provider} translationHelper Contains translations for all text used in the application.
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
   * @param {service} closedJobsService Contains service functions that facilitate  API interactions for completed jobs page.
   * @param {service} configHelper Contains the configuration related to job status code.
   * @param {service} eventsService Contains service functions that facilitate state changes for root template.
   * @param {service} $timeout Built in service by Angular to provide functions that facilitate set timeout for angular.
   * @param {service} jobsService Contains service functions that facilitate  API interactions for jobs page.
   * @param {service} $state Built in service provided by Angular UI Router to support state related functionalities
   * @param {service} $rootScope Built in service provided by Angular that holds root level scope object
   *
   * @description
   * Defines constructor function for the closed jobs page controller
   */
  function closedJobsController(
    $scope,
    $translate,
    translationHelper,
    commonService,
    rootService,
    closedJobsService,
    configHelper,
    eventsService,
    $timeout,
    jobsService,
    $state,
    $rootScope
  ) {
    var vm = this;
    vm.displayJobsByStatus = displayJobsByStatus;
    vm.toggleDateAccordion = toggleDateAccordion;
    vm.loadMoreJobs = loadMoreJobs;
    vm.goToPage = goToPage;
    vm.sortJobsByCol = sortJobsByCol;
    vm.openSearchCol = openSearchCol;
    vm.closeSearchCol = closeSearchCol;

    /* ======================================== Var ==================================================== */
    vm.jobs = {};
    vm.misc = {
      accordion: {
        completed: null,
        cancelled: null,
        missed: null,
        expired: null
      },
      isListViewJobStatusTabActive: {
        completed: true,
        cancelled: false,
        missed: false,
        expired: false
      },
      currentSelectedStatusTab: "completed",
      loadMoreJobs: {
        isLoadingMoreJobs: false,
        loadMoreJobsLbl: "MISC.LOAD_MORE",
        isVisible: {
          completed: true,
          cancelled: true,
          missed: true,
          expired: true
        },
        loadMoreStartDate: {
          completed: null,
          cancelled: null,
          missed: null,
          expired: null
        },
        loadMoreJobID: {
          completed: null,
          cancelled: null,
          missed: null,
          expired: null
        },
        loadMorescheduledTime: {
          completed: null,
          cancelled: null,
          missed: null,
          expired: null
        }
      },
      sortCol: {
        completed: {
          colName: "jobId",
          order: 0
        },
        cancelled: {
          colName: "jobId",
          order: 0
        },
        missed: {
          colName: "jobId",
          order: 0
        },
        expired: {
          colName: "jobId",
          order: 0
        }
      },
      searchCol: {
        completed: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          location: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        cancelled: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          location: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          },
          cancelledBy: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        missed: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          location: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pairLabel: {
            isSearchOpen: false,
            searchTerm: ""
          }
        },
        expired: {
          jobId: {
            isSearchOpen: false,
            searchTerm: ""
          },
          jobName: {
            isSearchOpen: false,
            searchTerm: ""
          },
          zoneLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          location: {
            isSearchOpen: false,
            searchTerm: ""
          },
          locationType: {
            isSearchOpen: false,
            searchTerm: ""
          }
        }
      },
      showColumn: {
        completed: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          location: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduledTime: true,
          driveStart: true,
          actualStart: true,
          actualEnd: true,
          cancelledOn: false,
          cancelledBy: false,
          missedOn: false,
          expiredOn: false,
          pairLabel: true
        },
        cancelled: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          location: false,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduledTime: true,
          driveStart: false,
          actualStart: false,
          actualEnd: false,
          cancelledOn: true,
          cancelledBy: true,
          missedOn: false,
          expiredOn: false,
          pairLabel: true
        },
        missed: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          location: false,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduledTime: true,
          driveStart: false,
          actualStart: false,
          actualEnd: false,
          cancelledOn: false,
          cancelledBy: false,
          missedOn: true,
          expiredOn: false,
          pairLabel: true
        },
        expired: {
          status: true,
          priority: true,
          jobType: true,
          jobName: true,
          jobId: true,
          zoneLbl: false,
          location: true,
          locationType: true,
          duration: true,
          enforcementDate: true,
          scheduledTime: false,
          driveStart: false,
          actualStart: false,
          actualEnd: false,
          cancelledOn: false,
          cancelledBy: false,
          missedOn: false,
          expiredOn: true,
          pairLabel: false
        }
      }
    };

    var statusConfig = configHelper.statusCode;
    var paginationLimitConfig = configHelper.limitPerPage;
    var jobStatusGroupMap = {
      completed: statusConfig.completed,
      cancelled: statusConfig.cancelled + "," + statusConfig.skipped,
      missed: statusConfig.missed,
      expired: statusConfig.expired
    };

    var jobStatus = {};
    jobStatus[statusConfig.completed] = "completed";
    jobStatus[statusConfig.cancelled] = "cancelled";
    jobStatus[statusConfig.skipped] = "cancelled";
    jobStatus[statusConfig.missed] = "missed";
    jobStatus[statusConfig.expired] = "expired";

    var currentLangObj = translationHelper.getTranslationType($translate.use());
    var currentDay = moment().format("YYYY-MM-DD");
    $scope.service = rootService;

    /* ======================================== Services =============================================== */
    var svc = closedJobsService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;
    var jobsSvc = jobsService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name closedJobsController#displayJobsByStatus
     *
     * @param {string} status Contains the status of the jobs to display
     *
     * @description
     * Filter all jobs based on status and list under "completed" tab
     */
    function displayJobsByStatus(status) {
      vm.misc.currentSelectedStatusTab = status;

      for (var item in vm.misc.isListViewJobStatusTabActive) {
        if (item == status) {
          vm.misc.isListViewJobStatusTabActive[item] = true;
          $rootScope.pageHistoryObj = { closed_job_status: status };
          $state.transitionTo(
            "root.closedJobs",
            { closed_job_status: status },
            { notify: false }
          );
        } else {
          vm.misc.isListViewJobStatusTabActive[item] = false;
        }
      }

      if (
        vm.misc.loadMoreJobs.loadMoreStartDate[
          vm.misc.currentSelectedStatusTab
        ] == null &&
        vm.misc.loadMoreJobs.loadMorescheduledTime[
          vm.misc.currentSelectedStatusTab
        ] == null
      ) {
        vm.misc.loadMoreJobs.loadMoreStartDate[
          vm.misc.currentSelectedStatusTab
        ] = currentDay;
        vm.misc.loadMoreJobs.loadMorescheduledTime[
          vm.misc.currentSelectedStatusTab
        ] = moment(currentDay, "YYYY-MM-DD")
          .endOf("day")
          .unix();
        var currentSelectedStatusList =
          jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(
          currentDay,
          undefined,
          moment(currentDay, "YYYY-MM-DD")
            .endOf("day")
            .unix(),
          currentSelectedStatusList
        );
      }
    }

    /**
     * @ngdoc method
     * @name closedJobsController#toggleDateAccordion
     *
     * @param {string} key Contains accordian date tab unique key
     *
     * @description
     * Function toggles view status of accordion of date section under job status tab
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
     * @name closedJobsController#goToPage
     *
     * @param {string} page Page is the name of page where it will redirect
     * @param {integer} id Contains the id of asset or job
     *
     * @description
     * Navigates to job detail page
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
     * @name closedJobsController#sortJobsByCol
     *
     * @param {string} colName Contains the column name of a job e.g - status, priority, job id, job name etc
     *
     * @description
     * This function is to sort the jobs in selected tab based on column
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
     * @name closedJobsController#openSearchCol
     *
     * @param {string} colName Contains the column name of a job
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
     * @name closedJobsController#closeSearchCol
     *
     * @param {string} colName Contains the column name of a job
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
     * @name closedJobsController#loadMoreJobs
     *
     * @description
     * This functions is to load more jobs in a selected tab
     */
    function loadMoreJobs() {
      if (vm.misc.loadMoreJobs.loadMoreJobsLbl != "MISC.LOADING") {
        var loadMoreStartDate =
          vm.misc.loadMoreJobs.loadMoreStartDate[
            vm.misc.currentSelectedStatusTab
          ];
        var loadMoreJobID =
          vm.misc.loadMoreJobs.loadMoreJobID[vm.misc.currentSelectedStatusTab];
        var loadMorescheduledTime =
          cmnSvc.getEpochTimeInMs(
            vm.misc.loadMoreJobs.loadMorescheduledTime[
              vm.misc.currentSelectedStatusTab
            ]
          ) / 1000;
        var currentSelectedStatusList =
          jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(
          loadMoreStartDate,
          loadMoreJobID,
          loadMorescheduledTime,
          currentSelectedStatusList
        );
      }
    }

    /* ======================================== Private Methods ======================================== */

    /**
     * @private
     * @ngdoc method
     * @name closedJobsController#getJobs
     *
     * @param {string} date Contains enforcement date of job
     * @param {integer} jobId Contains the id of job
     * @param {string} scheduledTime Contains the time stamp of schedule time
     * @param {array} statusList List of status codes by which to filter/retrieve jobs
     *
     * @description
     * Function to get a number of jobs from services based on enforcement date or schedule time and status and last JobId param
     */
    function getJobs(date, jobId, scheduledTime, statusList) {
      var getJobsDataObj = {
        sort_by: "enforcement_date|DESC",
        end_scheduled_date_time: scheduledTime,
        status: statusList,
        include: "pair",
        "offset[job_id]": jobId,
        "offset[limit]": paginationLimitConfig.jobs
      };

      if (vm.misc.currentSelectedStatusTab == "expired") {
        delete getJobsDataObj.include;
        delete getJobsDataObj.end_scheduled_date_time;
      } else {
        delete getJobsDataObj.end_scheduled_date_time;
      }
      vm.misc.loadMoreJobs.isLoadingMoreJobs = true;
      vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOADING";

      svc.getClosedJobsSvc(getJobsDataObj).then(
        function(jobsRes) {
          vm.misc.loadMoreJobs.isLoadingMoreJobs = false;
          vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
          var dataLength = jobsRes.length;
          var heighestJobIndex = dataLength - 1;

          if (dataLength == 0) {
            vm.misc.loadMoreJobs.isVisible[
              vm.misc.currentSelectedStatusTab
            ] = false;
          } else {
            if (!vm.misc.accordion[vm.misc.currentSelectedStatusTab]) {
              vm.misc.accordion[vm.misc.currentSelectedStatusTab] =
                jobsRes[heighestJobIndex].date;
            }
            vm.misc.loadMoreJobs.loadMoreStartDate[
              vm.misc.currentSelectedStatusTab
            ] = jobsRes[heighestJobIndex].date;
            vm.misc.loadMoreJobs.loadMoreJobID[
              vm.misc.currentSelectedStatusTab
            ] = jobsRes[heighestJobIndex].jobId;
            vm.misc.loadMoreJobs.loadMorescheduledTime[
              vm.misc.currentSelectedStatusTab
            ] = !jobsRes[heighestJobIndex].scheduledTime
              ? moment(currentDay, "YYYY-MM-DD")
                  .endOf("day")
                  .unix()
              : jobsRes[heighestJobIndex].scheduledTime;
          }
          populateJobsObj(jobsRes);
        },
        function(err) {
          vm.misc.loadMoreJobs.isLoadingMoreJobs = false;
          vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name closedJobsController#populateJobsObj
     *
     * @param {array} jobsRes The array object of unformatted jobs
     *
     * @description
     * This function is to format jobs object and arrange jobs by status and group by date.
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
            .map(function(obj) {
              return obj.key;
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
     * @name closedJobsController#refreshJobsListView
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
     * @name closedJobsController#refreshJobListViewOnBulk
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
     * @name closedJobsController#init
     *
     * @description
     * Initialization function for completed jobs controller. Setting current active job status tab to 'completed'.
     * The watcher watches if the job status list is successfully retrived from DB and updates the related configuration in controller.
     */
    function init() {
      if (rootSvc.isStaticResourcesLoaded) {
        var jobStatusKeys = Object.keys(jobStatusGroupMap);
        var jobStatusToLoad =
          jobStatusKeys.indexOf($state.params.closed_job_status) > -1
            ? $state.params.closed_job_status
            : "completed";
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
