/**
 * @ngdoc type
 * @name jobsHistoryController
 * @module history
 *
 * @requires $translate
 * @requires translationHelper
 * @requires commonService
 * @requires rootService
 * @requires ModalFactory
 * @requires $scope
 * @requires jobsHistoryService
 * @requires jobsService
 * @requires configHelper
 * @requires trackingHistoryService
 *
 * @description
 * This defines the constructor for jobsHistoryController .This holds all the related functionalities needed, to show and interact with job history.
 */
(function() {
  "use strict";

  angular
    .module("history")
    .controller("jobsHistoryController", jobsHistoryController);

  jobsHistoryController.$inject = [
    "$translate",
    "translationHelper",
    "commonService",
    "rootService",
    "ModalFactory",
    "$scope",
    "jobsHistoryService",
    "jobsService",
    "configHelper",
    "trackingHistoryService"
  ];

  /**
   * @ngdoc method
   * @name jobsHistoryController#jobsHistoryController
   *
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} commonService Contains common utility service functions
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} $scope Built in service by Angular to provide scope support
   * @param {service} jobsHistoryService contains service functions that facilitate interaction for job history
   * @param {service} jobsService contains service functions related to job module
   * @param {service} configHelper Contains the configuration related to calendar view implementation
   * @param {service} trackingHistoryService contains service functions that facilitate interaction for tracking history
   *
   * @description
   * Defines constructor function for the job History view page controller
   */
  function jobsHistoryController(
    $translate,
    translationHelper,
    commonService,
    rootService,
    ModalFactory,
    $scope,
    jobsHistoryService,
    jobsService,
    configHelper,
    trackingHistoryService
  ) {
    var vm = this;
    vm.getJobsClick = getJobsClick;
    vm.displayJobsByStatus = displayJobsByStatus;
    vm.toggleDateAccordion = toggleDateAccordion;
    vm.loadMoreJobs = loadMoreJobs;
    vm.goToPage = goToPage;
    vm.sortJobsByCol = sortJobsByCol;
    vm.openSearchCol = openSearchCol;
    vm.closeSearchCol = closeSearchCol;
    vm.isEmptyValidation = isEmptyValidation;
    vm.checkDateValidation = checkDateValidation;
    vm.resetToDate = resetToDate;
    vm.checkDateRange = checkDateRange;

    /* ======================================== Var ==================================================== */
    vm.filterObj = {
      startDate: {
        maxLimit: moment().format("YYYY-MM-DD"),
        val: "",
        isDisable: false
      },
      endDate: {
        maxLimit: moment().format("YYYY-MM-DD"),
        val: "",
        minLimit: "",
        isDisable: false
      },
      jobType: {
        val: null,
        isDisable: false,
        list: getKeyValueAsArray("jobTypeCode")
      },
      locationType: {
        val: null,
        isDisable: false,
        list: getKeyValueAsArray("locationTypeCode")
      },
      assetType: {
        val: null,
        isDisable: false,
        list: [
          {
            value: "EHT",
            text: "EHT"
          },
          {
            value: "MEV",
            text: "MEV"
          },
          {
            value: "FO",
            text: "FO"
          }
        ]
      },
      asset: {
        val: null,
        isDisable: true,
        list: []
      }
    };
    vm.jobs = {};
    vm.misc = {
      accordion: {
        completed: null,
        cancelled: null
      },
      isListViewJobStatusTabActive: {
        completed: true,
        cancelled: false
      },
      currentSelectedStatusTab: "completed",
      loadMoreJobs: {
        isLoadingMoreJobs: false,
        loadMoreJobsLbl: "MISC.LOAD_MORE",
        isVisible: {
          completed: true,
          cancelled: true
        },
        loadMoreStartDate: {
          completed: null,
          cancelled: null
        },
        loadMoreJobID: {
          completed: null,
          cancelled: null
        },
        loadMoreScheduleTime: {
          completed: null,
          cancelled: null
        },
        pageNumber: {
          completed: 0,
          cancelled: 0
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
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pair: {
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
          locationLbl: {
            isSearchOpen: false,
            searchTerm: ""
          },
          pair: {
            isSearchOpen: false,
            searchTerm: ""
          }
        }
      },
      showColumn: {
        completed: {
          status: true,
          priority: true,
          jobName: true,
          jobId: true,
          locationLbl: true,
          enforcementDate: true,
          scheduleTime: false,
          pair: true,
          assignBtn: true,
          cancelBtn: true,
          unassignBtn: false
        },
        cancelled: {
          status: true,
          priority: true,
          jobName: true,
          jobId: true,
          locationLbl: false,
          enforcementDate: true,
          scheduleTime: true,
          pair: true,
          assignBtn: false,
          cancelBtn: true,
          unassignBtn: true
        }
      }
    };

    var statusConfig = configHelper.statusCode;
    var paginationLimitConfig = configHelper.limitPerPage;
    var jobStatusGroupMap = {
      completed: statusConfig.completed,
      cancelled: statusConfig.cancelled + "," + statusConfig.skipped
    };
    var jobStatus = {};
    var isLoadJobsClicked = false;

    jobStatus[statusConfig.completed] = "completed";
    jobStatus[statusConfig.cancelled] = "cancelled";
    jobStatus[statusConfig.skipped] = "cancelled";

    var currentLangObj = translationHelper.getTranslationType($translate.use());
    var currentDay = moment()
      .startOf("day")
      .unix();
    var isValidDate = false;
    var isFutureDate = false;

    /* ======================================== Services =============================================== */
    var svc = jobsHistoryService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var jobsSvc = jobsService;
    var trackingHistorySvc = trackingHistoryService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name jobsHistoryController#getJobsClick
     *
     * @description
     * This function call getJobs on clicking loads jobs based on filter paramiter
     */
    function getJobsClick() {
      isLoadJobsClicked = true;

      if (
        cmnSvc.isObjPresent(vm.filterObj.startDate.val) &&
        cmnSvc.isObjPresent(vm.filterObj.endDate.val) &&
        (!checkDateValidation(vm.filterObj.startDate.val) &&
          !checkDateValidation(vm.filterObj.endDate.val)) &&
        checkDateRange()
      ) {
        $scope.isViewTabActive = true;
        vm.jobs = {};
        vm.misc.accordion.completed = null;
        vm.misc.accordion.cancelled = null;
        vm.misc.loadMoreJobs.loadMoreStartDate.completed = null;
        vm.misc.loadMoreJobs.loadMoreStartDate.cancelled = null;
        vm.misc.loadMoreJobs.loadMoreScheduleTime.completed = null;
        vm.misc.loadMoreJobs.loadMoreScheduleTime.cancelled = null;
        vm.misc.loadMoreJobs.loadMoreJobID.completed = null;
        vm.misc.loadMoreJobs.loadMoreJobID.cancelled = null;
        vm.misc.loadMoreJobs.pageNumber.completed = null;
        vm.misc.loadMoreJobs.pageNumber.cancelled = null;
        var startDate = vm.filterObj.startDate.val;
        var pageNumber = 0;
        vm.misc.loadMoreJobs.loadMoreStartDate[
          vm.misc.currentSelectedStatusTab
        ] = vm.filterObj.startDate.val;
        vm.misc.loadMoreJobs.loadMoreScheduleTime[
          vm.misc.currentSelectedStatusTab
        ] = moment(vm.filterObj.startDate.val, "YYYY-MM-DD")
          .startOf("day")
          .unix();
        var statusList = jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(startDate, pageNumber, statusList);
      }
    }

    /**
     * @ngdoc method
     * @name jobsHistoryController#displayJobsByStatus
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
        ] = vm.filterObj.startDate.val;
        vm.misc.loadMoreJobs.loadMoreScheduleTime[
          vm.misc.currentSelectedStatusTab
        ] = moment(vm.filterObj.startDate.val, "YYYY-MM-DD")
          .startOf("day")
          .unix();
        var currentSelectedStatusList =
          jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(vm.filterObj.startDate.val, 0, currentSelectedStatusList);
      }
    }

    /**
     * @ngdoc method
     * @name jobsHistoryController#toggleDateAccordion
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
     * @name jobsHistoryController#goToPage
     *
     * @param {string} page Page is the name of page where it will redirect
     * @param {integer} id Contains job/asset id
     *
     * @description
     * Navigate to job history detail tab
     */
    function goToPage(page, id) {
      if (cmnSvc.isObjPresent(page) && cmnSvc.isObjPresent(id)) {
        if (page == "job") {
          rootSvc.goToPage("root.job_hisory_detail", id, undefined, id, true);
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
     * @name jobsHistoryController#sortJobsByCol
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
     * @name jobsHistoryController#openSearchCol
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
     * @name jobsHistoryController#closeSearchCol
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
     * @name jobsHistoryController#loadMoreJobs
     *
     * @description
     * This functions is to load more jobs in a particular tab
     */
    function loadMoreJobs() {
      if (vm.misc.loadMoreJobs.loadMoreJobsLbl != "MISC.LOADING") {
        var startDate =
          vm.misc.loadMoreJobs.loadMoreStartDate[
            vm.misc.currentSelectedStatusTab
          ];
        var pageNumber =
          vm.misc.loadMoreJobs.pageNumber[vm.misc.currentSelectedStatusTab];
        var statusList = jobStatusGroupMap[vm.misc.currentSelectedStatusTab];
        getJobs(startDate, pageNumber, statusList);
      }
    }

    function isEmptyValidation(attr) {
      if (isLoadJobsClicked) {
        return !cmnSvc.isObjPresent(attr);
      }
    }

    function checkDateValidation(attr) {
      if (isLoadJobsClicked && cmnSvc.isObjPresent(attr)) {
        isValidDate = cmnSvc.validateDateTimeFormat(attr, "YYYY-MM-DD");
        if (isValidDate) {
          isFutureDate = moment(attr, "YYYY-MM-DD").isAfter(
            moment().format("YYYY-MM-DD")
          );
        }
        return !isValidDate || isFutureDate;
      }
      return false;
    }

    function resetToDate() {
      vm.filterObj.endDate.val = "";
    }

    function checkDateRange() {
      if (
        isLoadJobsClicked &&
        cmnSvc.isObjPresent(vm.filterObj.startDate.val) &&
        cmnSvc.isObjPresent(vm.filterObj.endDate.val)
      ) {
        return cmnSvc.validateDateRange(
          vm.filterObj.startDate.val,
          vm.filterObj.endDate.val
        );
      }
      return true;
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name jobsHistoryController#getKeyValueAsArray
     *
     * @param {string} configKey is the string value of entity on based list will be return
     *
     * @description
     * This function return the list of a particular entity with key value
     *
     * @returns {Array} Contains text value for dropdown
     */
    function getKeyValueAsArray(configKey) {
      var list = [];
      for (var key in configHelper[configKey]) {
        list.push({
          value: configHelper[configKey][key],
          text: key.replace(/_/g, " ")
        });
      }
      return list;
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsHistoryController#watchOnFilter
     *
     * @description
     * This function initiate watch on asset type and based on that load asset dropdown list
     */
    function watchOnFilter() {
      $scope.$watch("vm.filterObj.assetType.val", function(newValue) {
        vm.jobs = [];
        $scope.isViewTabActive = false;
        if (newValue == "" || newValue == null) {
          vm.filterObj.asset.val = null;
          vm.filterObj.asset.list = [];
          vm.filterObj.asset.isDisable = true;
        } else {
          vm.filterObj.asset.isDisable = false;
          vm.filterObj.asset.val = null;
          vm.filterObj.asset.list = [];
          var reqObj = {
            asset_type: vm.filterObj.assetType.val,
            include_deleted: true,
            fields: "id,name,deleted_at"
          };
          var listOfProps = ["id", "name"];
          cmnSvc.loadingMode(true);
          trackingHistorySvc.getAssetsForTrackHistory(reqObj, listOfProps).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.filterObj.asset.list = rs;
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [JSON.stringify(err.message)],
                okBtn: function() {}
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }
      });

      $scope.$watchGroup(
        [
          "vm.filterObj.startDate.val",
          "vm.filterObj.endDate.val",
          "vm.filterObj.asset.val",
          "vm.filterObj.jobType.val",
          "vm.filterObj.locationType.val"
        ],
        function(newValue, oldValue) {
          vm.jobs = [];
          vm.filterObj.endDate.minLimit = moment(vm.filterObj.startDate.val)
            .subtract(1, "day")
            .format("YYYY-MM-DD");
          $scope.isViewTabActive = false;
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#getJobs
     *
     * @param {string} startDate Date of job need to display from
     * @param {integer} jobId The id of job you want get details
     * @param {array} statusList The array object of status code
     *
     * @description
     * function to get a number of jobs from services based on schedule time and status and last JobId and filter param
     */
    function getJobs(startDate, pageNumber, statusList) {
      var getJobsDataObj = {
        //will be change on loadmore
        start_enforcement_date: startDate,
        "offset[limit]": paginationLimitConfig.jobs,
        "offset[page]": pageNumber,
        //mandatory
        end_enforcement_date: vm.filterObj.endDate.val,
        status: statusList,
        include: "pair",
        //optional
        job_type_id: vm.filterObj.jobType.val,
        location_type_id: vm.filterObj.locationType.val
      };

      switch (vm.filterObj.assetType.val) {
        case "FO":
          getJobsDataObj["field_operator_id"] = vm.filterObj.asset.val;
          break;
        case "EHT":
          getJobsDataObj["eht_id"] = vm.filterObj.asset.val;
          break;
        case "MEV":
          getJobsDataObj["mev_id"] = vm.filterObj.asset.val;
          break;
      }
      vm.misc.loadMoreJobs.isLoadingMoreJobs = true;
      vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOADING";

      jobsSvc.getJobsDataObj(getJobsDataObj).then(
        (function(getJobsDataObj, currentSelectedStatusTab) {
          return function(jobsRes) {
            vm.misc.loadMoreJobs.isLoadingMoreJobs = false;
            vm.misc.loadMoreJobs.loadMoreJobsLbl = "MISC.LOAD_MORE";
            var dataLength = jobsRes.length;

            if (dataLength == 0) {
              vm.misc.loadMoreJobs.isVisible[currentSelectedStatusTab] = false;
            } else {
              if (!vm.misc.accordion[vm.misc.currentSelectedStatusTab]) {
                vm.misc.accordion[vm.misc.currentSelectedStatusTab] =
                  jobsRes[0].enforcement_date;
              }
              vm.misc.loadMoreJobs.pageNumber[currentSelectedStatusTab] =
                vm.misc.loadMoreJobs.pageNumber[currentSelectedStatusTab] + 1;
              //vm.misc.loadMoreJobs.loadMoreStartDate[currentSelectedStatusTab] = jobsRes[dataLength - 1].date;
              //vm.misc.loadMoreJobs.loadMoreJobID[currentSelectedStatusTab] = jobsRes[dataLength - 1].jobId;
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
        if (formattedJob.statusLbl) {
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
          vm.jobs[formattedJob.statusLbl][dateIndex].data.push(formattedJob);
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobsController#init
     *
     * @description
     * Initialization function for `jobsController`.
     * Sets the default tab to completed.
     */
    function init() {
      watchOnFilter();
    }

    init();
  }
})();
