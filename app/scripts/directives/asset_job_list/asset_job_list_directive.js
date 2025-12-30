/**
 * @ngdoc directive
 * @name tsAssetJobList
 * @module directives
 *
 * @requires commonService
 * @requires rootService
 * @requires jobsService
 * @requires configHelper
 * @requires eventsService
 *
 * @restrict E
 * @scope
 * @param {Object} data Data object containing the details of asset type and Id to fetch related job information
 *
 * @description
 * Directive definition for tsAssetJobList.
 * Supports listing of jobs assigned to a given asset on basis of the current job status viz. Assigned, Pending, Driving, Arrived, Started
 * Completed, Missed. It also provides the option of search and sort on selected table headers.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsAssetJobList", tsAssetJobList);

  tsAssetJobList.$inject = [
    "commonService",
    "rootService",
    "jobsService",
    "configHelper",
    "eventsService",
    "$timeout"
  ];

  /**
   * @ngdoc method
   * @name tsAssetJobList#tsAssetJobList
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
   * @param {service} jobsService Contains service functions that facilitate  API interactions for jobs page.
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   * @param {service} eventsService Contains service functions that facilitate API interactions related to events
   * @param {service} $timeout Built in service by Angular to provide functions that facilitate set timeout for angular.
   *
   * @description
   * Defines the element directive `tsAssetJobList` to support listing of jobs with attribute details and functionalities like search and sort
   *
   * @returns {Object} Object containing the directive definition for tsAssetJobList
   */
  function tsAssetJobList(
    commonService,
    rootService,
    jobsService,
    configHelper,
    eventsService,
    $timeout
  ) {
    return {
      restrict: "E",
      scope: {
        data: "="
      },
      templateUrl:
        "views/directives/asset_job_list/asset_job_list.directive.html",
      link: function(scope) {
        scope.displayJobsByStatus = displayJobsByStatus;
        scope.toggleDateAccordion = toggleDateAccordion;
        scope.loadMoreJobs = loadMoreJobs;
        scope.goToPage = goToPage;
        scope.sortJobsByCol = sortJobsByCol;
        scope.openSearchCol = openSearchCol;
        scope.closeSearchCol = closeSearchCol;

        /* ======================================== Var ==================================================== */
        scope.jobs = {};
        scope.misc = {
          accordion: {
            assigned: null,
            inProgress: null,
            pending: false,
            completed: null,
            missed: null
          },
          isListViewJobStatusTabActive: {
            assigned: true,
            inProgress: false,
            pending: false,
            completed: false,
            missed: false
          },
          currentSelectedStatusTab: "assigned",
          loadMoreJobs: {
            isLoadingMoreJobs: false,
            loadMoreJobsLbl: "MISC.LOAD_MORE",
            isVisible: {
              assigned: true,
              pending: true,
              inProgress: true,
              completed: true,
              missed: true
            },
            loadMoreStartDate: {
              assigned: null,
              pending: null,
              inProgress: null,
              completed: null,
              missed: null
            },
            loadMoreJobID: {
              assigned: null,
              pending: null,
              inProgress: null,
              completed: null,
              missed: null
            },
            loadMorescheduledTime: {
              assigned: null,
              pending: null,
              inProgress: null,
              completed: null,
              missed: null
            }
          },
          sortCol: {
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
            completed: {
              colName: "jobId",
              order: 0
            },
            missed: {
              colName: "jobId",
              order: 0
            }
          },
          searchCol: {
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
              pairLabel: {
                isSearchOpen: false,
                searchTerm: ""
              }
            },
            completed: {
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
              pairLabel: {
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
              locationLbl: {
                isSearchOpen: false,
                searchTerm: ""
              },
              pairLabel: {
                isSearchOpen: false,
                searchTerm: ""
              }
            }
          },
          showColumn: {
            assigned: {
              status: true,
              priority: true,
              jobName: true,
              jobId: true,
              locationLbl: false,
              enforcementDate: true,
              scheduledTime: true,
              pairLabel: true
            },
            pending: {
              status: true,
              priority: true,
              jobName: true,
              jobId: true,
              locationLbl: false,
              enforcementDate: true,
              scheduledTime: true,
              pairLabel: true
            },
            inProgress: {
              status: true,
              priority: true,
              jobName: true,
              jobId: true,
              locationLbl: false,
              enforcementDate: true,
              scheduledTime: true,
              pairLabel: true
            },
            completed: {
              status: true,
              priority: true,
              jobName: true,
              jobId: true,
              locationLbl: true,
              enforcementDate: true,
              scheduledTime: true,
              pairLabel: true
            },
            missed: {
              status: true,
              priority: true,
              jobName: true,
              jobId: true,
              locationLbl: false,
              enforcementDate: true,
              scheduledTime: true,
              pairLabel: true
            }
          }
        };

        var statusConfig = configHelper.statusCode;
        var paginationLimitConfig = configHelper.limitPerPage;
        var jobStatusGroupMap = {
          assigned: statusConfig.assigned,
          pending: statusConfig.pending,
          inProgress:
            statusConfig.driving +
            "," +
            statusConfig.arrived +
            "," +
            statusConfig.started,
          completed: statusConfig.completed,
          missed: statusConfig.missed
        };

        var jobStatus = {};
        jobStatus[statusConfig.assigned] = "assigned";
        jobStatus[statusConfig.pending] = "pending";
        jobStatus[statusConfig.driving] = "inProgress";
        jobStatus[statusConfig.arrived] = "inProgress";
        jobStatus[statusConfig.started] = "inProgress";
        jobStatus[statusConfig.completed] = "completed";
        jobStatus[statusConfig.missed] = "missed";

        var currentDay = moment().format("YYYY-MM-DD");
        var assetAndTypeMapping = {
          mev: "mev_id",
          fieldOperator: "field_operator_id",
          eht: "eht_id",
          pair: "pair_id"
        };
        scope.service = rootService;

        /* ======================================== Services =============================================== */
        var svc = jobsService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        var evntSvc = eventsService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsAssetJobList#displayJobsByStatus
         *
         * @param {string} status Contains the status of the jobs to display
         *
         * @description
         * Filter all jobs based on status and list under "completed" tab
         */
        function displayJobsByStatus(status) {
          scope.misc.currentSelectedStatusTab = status;

          for (var item in scope.misc.isListViewJobStatusTabActive) {
            if (item == status) {
              scope.misc.isListViewJobStatusTabActive[item] = true;
            } else {
              scope.misc.isListViewJobStatusTabActive[item] = false;
            }
          }

          if (
            scope.misc.loadMoreJobs.loadMoreStartDate[
              scope.misc.currentSelectedStatusTab
            ] == null &&
            scope.misc.loadMoreJobs.loadMorescheduledTime[
              scope.misc.currentSelectedStatusTab
            ] == null
          ) {
            scope.misc.loadMoreJobs.loadMoreStartDate[
              scope.misc.currentSelectedStatusTab
            ] = currentDay;
            scope.misc.loadMoreJobs.loadMorescheduledTime[
              scope.misc.currentSelectedStatusTab
            ] = currentDay;
            var currentSelectedStatusList =
              jobStatusGroupMap[scope.misc.currentSelectedStatusTab];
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
         * @name tsAssetJobList#toggleDateAccordion
         *
         * @param {string} key Contains accordian date tab unique key
         *
         * @description
         * Function toggles view status of accordion of date section under job status tab
         */
        function toggleDateAccordion(key) {
          if (
            scope.misc.accordion[scope.misc.currentSelectedStatusTab] != key
          ) {
            scope.misc.accordion[scope.misc.currentSelectedStatusTab] = key;
          } else {
            scope.misc.accordion[scope.misc.currentSelectedStatusTab] = null;
          }
        }

        /**
         * @ngdoc method
         * @name tsAssetJobList#goToPage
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
              rootSvc.goToPage(
                "root.mev_detail",
                undefined,
                undefined,
                id,
                true
              );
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
         * @name tsAssetJobList#sortJobsByCol
         *
         * @param {string} colName Contains the column name of a job e.g - status, priority, job id, job name etc
         *
         * @description
         * This function is to sort the jobs in selected tab based on column
         */
        function sortJobsByCol(colName) {
          if (
            scope.misc.sortCol[scope.misc.currentSelectedStatusTab].colName ==
            colName
          ) {
            scope.misc.sortCol[
              scope.misc.currentSelectedStatusTab
            ].order = !scope.misc.sortCol[scope.misc.currentSelectedStatusTab]
              .order;
          } else {
            scope.misc.sortCol[scope.misc.currentSelectedStatusTab].order = 0;
          }
          scope.misc.sortCol[
            scope.misc.currentSelectedStatusTab
          ].colName = colName;
        }

        /**
         * @ngdoc method
         * @name tsAssetJobList#openSearchCol
         *
         * @param {string} colName Contains the column name of a job
         *
         * @description
         * This function is to open search box on top of column head
         */
        function openSearchCol(colName) {
          scope.misc.searchCol[scope.misc.currentSelectedStatusTab][
            colName
          ].isSearchOpen = true;
        }

        /**
         * @ngdoc method
         * @name tsAssetJobList#closeSearchCol
         *
         * @param {string} colName Contains the column name of a job
         *
         * @description
         * This function is to close search box on top of column head
         */
        function closeSearchCol(colName) {
          if (
            scope.misc.searchCol[scope.misc.currentSelectedStatusTab][colName]
              .searchTerm == "" ||
            scope.misc.searchCol[scope.misc.currentSelectedStatusTab][colName]
              .searchTerm == null
          ) {
            scope.misc.searchCol[scope.misc.currentSelectedStatusTab][
              colName
            ].isSearchOpen = false;
          }
        }

        /**
         * @ngdoc method
         * @name tsAssetJobList#loadMoreJobs
         *
         * @description
         * This functions is to load more jobs in a selected tab, It populates the start date/ job id/scheduled date time and
         * status list, while requesting next set of jobs. The value for start date/ job id and scheduled date time will be populated
         * based on the last job index in the previous slot of jobs fetched
         */
        function loadMoreJobs() {
          if (scope.misc.loadMoreJobs.loadMoreJobsLbl != "MISC.LOADING") {
            var loadMoreStartDate =
              scope.misc.loadMoreJobs.loadMoreStartDate[
                scope.misc.currentSelectedStatusTab
              ];
            var loadMoreJobID =
              scope.misc.loadMoreJobs.loadMoreJobID[
                scope.misc.currentSelectedStatusTab
              ];
            var loadMorescheduledTime =
              scope.misc.loadMoreJobs.loadMorescheduledTime[
                scope.misc.currentSelectedStatusTab
              ];
            var currentSelectedStatusList =
              jobStatusGroupMap[scope.misc.currentSelectedStatusTab];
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
         * @name tsAssetJobList#getJobs
         *
         * @param {string} date Contains enforcement date of job
         * @param {integer} jobId Contains the id of the last job received in the previous batch of jobs
         * @param {string} scheduledTime Contains the time stamp of schedule time which will help to filter job list based on before or after that schedule time
         * @param {array} statusList List of status codes by which to filter/retrieve jobs
         *
         * @description
         * Function to get a number of jobs from services based on enforcement date or schedule time and status and last JobId param
         */
        function getJobs(date, jobId, scheduledTime, statusList) {
          var assetName, assetId;
          var getJobsDataObj = {
            start_scheduled_date_time: moment(date, "YYYY-MM-DD").unix(),
            end_scheduled_date_time: scheduledTime,
            status: statusList,
            include: "pair",
            "offset[job_id]": jobId,
            "offset[limit]": paginationLimitConfig.jobs
          };

          if (
            cmnSvc.isObjPresent(scope.data.type) &&
            cmnSvc.isObjPresent(scope.data.dataId)
          ) {
            assetId = scope.data.dataId;
            assetName = assetAndTypeMapping[scope.data.type];
            getJobsDataObj[assetName] = assetId;
          }

          if (
            scope.misc.currentSelectedStatusTab == "completed" ||
            scope.misc.currentSelectedStatusTab == "missed"
          ) {
            delete getJobsDataObj.start_scheduled_date_time;
          } else {
            delete getJobsDataObj.end_scheduled_date_time;
          }

          scope.misc.loadMoreJobs.isLoadingMoreJobs = true;
          scope.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOADING";

          svc.getJobsDataObj(getJobsDataObj).then(
            function(jobsRes) {
              scope.misc.loadMoreJobs.isLoadingMoreJobs = false;
              scope.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
              var dataLength = jobsRes.length;
              var heighestJobIndex = dataLength - 1;

              if (dataLength == 0) {
                scope.misc.loadMoreJobs.isVisible[
                  scope.misc.currentSelectedStatusTab
                ] = false;
              } else {
                if (
                  !scope.misc.accordion[scope.misc.currentSelectedStatusTab]
                ) {
                  scope.misc.accordion[scope.misc.currentSelectedStatusTab] =
                    jobsRes[heighestJobIndex].date;
                }
                scope.misc.loadMoreJobs.loadMoreStartDate[
                  scope.misc.currentSelectedStatusTab
                ] = jobsRes[heighestJobIndex].date;
                scope.misc.loadMoreJobs.loadMoreJobID[
                  scope.misc.currentSelectedStatusTab
                ] = jobsRes[heighestJobIndex].jobId;
                scope.misc.loadMoreJobs.loadMorescheduledTime[
                  scope.misc.currentSelectedStatusTab
                ] = jobsRes[heighestJobIndex].scheduledTime;
              }
              populateJobsObj(jobsRes);
            },
            function(err) {
              scope.misc.loadMoreJobs.isLoadingMoreJobs = false;
              scope.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssetJobList#populateJobsObj
         *
         * @param {array} jobsRes The array object of unformatted jobs
         *
         * @description
         * This function is to format jobs object and arrange jobs by status and group by date.
         */
        function populateJobsObj(jobsRes) {
          for (var status in jobStatusGroupMap) {
            if (jobStatusGroupMap.hasOwnProperty(status)) {
              if (!cmnSvc.isObjPresent(scope.jobs[status])) {
                scope.jobs[status] = [];
              }
            }
          }
          for (var i = 0; i < jobsRes.length; i++) {
            var formattedJob = jobsRes[i];
            formattedJob.statusLbl =
              jobStatus[formattedJob.status.id.toString()];

            if (!!formattedJob.statusLbl) {
              var dateStr = moment(formattedJob.date, "YYYY-MM-DD")
                .unix()
                .toString();
              var dateIndex = scope.jobs[formattedJob.statusLbl]
                .map(function(obj) {
                  return obj.key;
                })
                .indexOf(dateStr);

              if (dateIndex < 0) {
                dateIndex =
                  scope.jobs[formattedJob.statusLbl].push({
                    key: dateStr,
                    data: []
                  }) - 1;
              }
              var jobIndex = scope.jobs[formattedJob.statusLbl][
                dateIndex
              ].data.findIndex(function(elem) {
                return elem.jobId == formattedJob.jobId;
              });

              if (jobIndex < 0) {
                scope.jobs[formattedJob.statusLbl][dateIndex].data.push(
                  formattedJob
                );
              }
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssetJobList#refreshAssetsJobsListView
         *
         * @param {Object} data The object passed by websocket server
         *
         * @description
         * Update the view of jobs on any real time update
         */
        function refreshAssetsJobsListView(data) {
          $timeout(function() {
            var isJobFound = false,
              response;
            svc.getJobByIdForRealTimePushSvc(data.dataId).then(
              function(rs) {
                for (var key in scope.jobs) {
                  for (var chldKey in scope.jobs[key]) {
                    for (var jobKey in scope.jobs[key][chldKey].data) {
                      if (
                        scope.jobs[key][chldKey].data[jobKey].jobId ==
                        data.dataId
                      ) {
                        isJobFound = true;
                        scope.jobs[key][chldKey].data.splice(jobKey, 1);
                        if (scope.jobs[key][chldKey].data.length < 1) {
                          scope.jobs[key].splice(chldKey, 1);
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
              },
              function(err) {}
            );
          });
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssetJobList#refreshJobListViewOnBulk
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
                  for (var key in scope.jobs) {
                    for (var chldKey in scope.jobs[key]) {
                      for (var jobKey in scope.jobs[key][chldKey].data) {
                        for (
                          var index = jobIds.length - 1;
                          index > 0;
                          index--
                        ) {
                          var jobId = jobIds[index];
                          //Checks if the passed job id is already present in Job list, if so - splice it up from list
                          if (
                            scope.jobs[key][chldKey].data[jobKey].jobId == jobId
                          ) {
                            scope.jobs[key][chldKey].data.splice(jobKey, 1);
                            if (scope.jobs[key][chldKey].data.length < 1) {
                              scope.jobs[key].splice(chldKey, 1);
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
         * @name tsAssetJobList#init
         *
         * @description
         * Initializes tsAssetJobList directive's controller properties based on the current active page and tab.
         * Sets default sorting column and order.
         */
        function init() {
          if (rootSvc.isStaticResourcesLoaded) {
            scope.displayJobsByStatus("assigned");
          } else {
            var stopJobStatusListWatcher = scope.$watch(
              "service.isStaticResourcesLoaded",
              function(newValue) {
                if (rootSvc.isStaticResourcesLoaded) {
                  jobStatusGroupMap = {
                    assigned: statusConfig.assigned,
                    pending: statusConfig.pending,
                    inProgress:
                      statusConfig.driving +
                      "," +
                      statusConfig.arrived +
                      "," +
                      statusConfig.started,
                    completed: statusConfig.completed,
                    missed: statusConfig.missed
                  };

                  jobStatus[statusConfig.assigned] = "assigned";
                  jobStatus[statusConfig.pending] = "pending";
                  jobStatus[statusConfig.driving] = "inProgress";
                  jobStatus[statusConfig.arrived] = "inProgress";
                  jobStatus[statusConfig.started] = "inProgress";
                  jobStatus[statusConfig.completed] = "completed";
                  jobStatus[statusConfig.missed] = "missed";

                  scope.displayJobsByStatus("assigned");
                  stopJobStatusListWatcher();
                }
              }
            );
          }

          evntSvc.on_pageContentChange(scope, function(data) {
            //may be we need to include $scope
            if (data.type == "job") {
              $timeout(function() {
                refreshAssetsJobsListView(data);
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
    };
  }
})();
