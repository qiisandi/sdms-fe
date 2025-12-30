/**
 * @ngdoc type
 * @name auditLogController
 * @module settings
 *
 * @requires rootService
 * @requires $scope
 * @requires commonService
 * @requires auditLogService
 * @requires $rootScope
 * @requires $timeout
 *
 * @description
 * This defines the constructor for `auditLogController` to facilitate users to search existing audit logs based on search parameters.
 */

(function() {
  "use strict";

  angular
    .module("settings")
    .controller("auditLogController", auditLogController);

  auditLogController.$inject = [
    "rootService",
    "$scope",
    "commonService",
    "auditLogService",
    "$rootScope",
    "$timeout"
  ];

  /**
   * @ngdoc method
   * @name auditLogController#auditLogController
   *
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {object} $scope Built in service by Angular that refers to the application model
   * @param {service} commonService Contains common utility service functions
   * @param {service} auditLogService Contains service functions that facilitate audit log related functionalities
   * @param {object} $rootScope Built in service by Angular that holds root level properties
   * @param {service} $timeout Built in service by Angular to facilitate setTimeout related functionalities
   *
   * @description
   * Defines constructor function for the audit log list controller
   */
  function auditLogController(
    rootService,
    $scope,
    commonService,
    auditLogService,
    $rootScope,
    $timeout
  ) {
    var vm = this;
    vm.searchAuditLog = searchAuditLog;
    vm.fetchLogDetails = fetchLogDetails;
    vm.sortRecordsByCol = sortRecordsByCol;
    vm.openSearchCol = openSearchCol;
    vm.closeSearchCol = closeSearchCol;
    vm.loadMoreAuditLogs = loadMoreAuditLogs;

    /* ======================================== Var ==================================================== */
    vm.auditLogList = [];
    vm.loadAuditBtnClicked = false;
    vm.isOngoingRequestCompleted = false;

    vm.filterObj = {
      fromDate: {
        maxLimit: moment().format("YYYY-MM-DD"),
        val: "",
        isPresent: true,
        isDisabled: false,
        isDateInvalid: false,
        isFutureDate: false
      },
      toDate: {
        maxLimit: moment().format("YYYY-MM-DD"),
        val: "",
        isPresent: true,
        isDisabled: false,
        isDateInvalid: false,
        isToDateBeforeFromDate: false,
        isFutureDate: false
      },
      eventType: {
        val: null,
        isDisabled: false,
        list: [
          {
            value: "CREATE",
            text: "Create"
          },
          {
            value: "UPDATE",
            text: "Update"
          },
          {
            value: "DELETE",
            text: "Delete"
          }
        ]
      },
      recordId: {
        val: "",
        isDisabled: false
      },
      jobId: {
        val: "",
        isDisabled: false
      },
      updatedBy: {
        val: null,
        isDisabled: false,
        list: []
      },
      loadAuditBtn: {
        isDisabled: true
      }
    };
    vm.misc = {
      sortCol: {
        colName: "recordId",
        order: -1
      },
      searchFilterQuery: {},
      headerList: [
        {
          hasSearch: true,
          isSearchOpen: false,
          searchTerm: "",
          hasAscendingDescending: true,
          lbl: "AUDIT_LOG.LOG_ID_LABEL",
          class: "recordIdColumn",
          attrName: "recordId"
        },
        {
          hasSearch: true,
          isSearchOpen: false,
          searchTerm: "",
          hasAscendingDescending: true,
          lbl: "AUDIT_LOG.TABLE_NAME_LABEL",
          class: "tableNameColumn",
          attrName: "tableName"
        },
        {
          hasSearch: false,
          isSearchOpen: false,
          searchTerm: "",
          hasAscendingDescending: false,
          lbl: "AUDIT_LOG.CREATED_DATE_LABEL",
          class: "createdDateTimeColumn",
          attrName: "createdDateTime"
        },
        {
          hasSearch: true,
          isSearchOpen: false,
          searchTerm: "",
          hasAscendingDescending: true,
          lbl: "AUDIT_LOG.CREATED_BY_LABEL",
          class: "createdByColumn",
          attrName: "createdBy"
        },
        {
          hasSearch: true,
          isSearchOpen: false,
          searchTerm: "",
          hasAscendingDescending: true,
          lbl: "AUDIT_LOG.EVENT_TYPE_LABEL",
          class: "eventTypeColumn",
          attrName: "eventType"
        }
      ],
      loadMoreAuditLogs: {
        isLoadingMoreLogs: false,
        loadMoreAuditLogsLbl: "MISC.LOAD_MORE"
      }
    };

    var stopWatchingSearchTerms = {};
    var offsetId = 0;
    var OFFSET_LIMIT = 50;

    /* ======================================== Services =============================================== */
    var svc = auditLogService;
    var cmnSvc = commonService;
    var rootSvc = rootService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name auditLogController#sortRecordsByCol
     *
     * @param {string} colName Contains the column name of stored report table
     *
     * @description
     * This function is to sort the report name based on column
     */
    function sortRecordsByCol(colName) {
      if (vm.misc.sortCol.colName == colName)
        vm.misc.sortCol.order = !vm.misc.sortCol.order;
      else vm.misc.sortCol.order = 0;
      vm.misc.sortCol.colName = colName;
    }

    /**
     * @ngdoc method
     * @name auditLogController#openSearchCol
     *
     * @param {string} colName Contains the column name of stored report table
     *
     * @description
     * This function is to open search box on top of column head
     */
    function openSearchCol(colName) {
      colName.isSearchOpen = true;
      watchSearchTerms(colName);
    }

    /**
     * @ngdoc method
     * @name auditLogController#closeSearchCol
     *
     * @param {string} colName Contains the column name of stored report table
     *
     * @description
     * This function is to close search box on top of column head
     */
    function closeSearchCol(colName) {
      if (colName.searchTerm == "") {
        colName.isSearchOpen = false;
        stopWatchingSearchTerms[colName.attrName]();
      }
    }

    /**
     * @ngdoc method
     * @name auditLogController#searchAuditLog
     *
     * @description
     * This function is to search existing audit logs for given criteria provided by user, by hitting `GET /audit_logs`
     */
    function searchAuditLog() {
      vm.loadAuditBtnClicked = true;
      vm.isOngoingRequestCompleted = false;
      offsetId = 0;
      //Resets search inputs
      resetSearchTerm();

      if (!vm.filterObj.loadAuditBtn.isDisabled) {
        var fetchAuditObj = {
          id: vm.filterObj.recordId.val,
          from_date: vm.filterObj.fromDate.val,
          to_date: vm.filterObj.toDate.val,
          updated_by_id: vm.filterObj.updatedBy.val,
          job_id: vm.filterObj.jobId.val,
          transaction_type: vm.filterObj.eventType.val,
          page: offsetId,
          limit: OFFSET_LIMIT
        };

        svc.userInputAndResult["userInput"] = fetchAuditObj;

        vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = true;
        vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOADING";

        cmnSvc.loadingMode(true);
        svc.searchAuditLog(fetchAuditObj).then(
          function(resp) {
            cmnSvc.loadingMode(false);
            vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = false;
            vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOAD_MORE";
            vm.isOngoingRequestCompleted = true;
            offsetId = 0;
            vm.auditLogList = resp;
            svc.userInputAndResult["offset"] = offsetId;
            svc.userInputAndResult["logList"] = vm.auditLogList;
          },
          function(err) {
            cmnSvc.loadingMode(false);
            vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = false;
            vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOAD_MORE";
            cmnSvc.processErrorAndShowModal(err);
          }
        );
      }
    }

    /**
     * @ngdoc method
     * @name auditLogController#loadMoreAuditLogs
     *
     * @description
     * This function is to load existing audit logs in paginated mode.
     */
    function loadMoreAuditLogs() {
      if (!vm.filterObj.loadAuditBtn.isDisabled) {
        var fetchAuditObj = {
          id: vm.filterObj.recordId.val,
          from_date: vm.filterObj.fromDate.val,
          to_date: vm.filterObj.toDate.val,
          updated_by_id: vm.filterObj.updatedBy.val,
          job_id: vm.filterObj.jobId.val,
          transaction_type: vm.filterObj.eventType.val,
          page: offsetId + 1,
          limit: OFFSET_LIMIT
        };

        vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = true;
        vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOADING";

        svc.searchAuditLog(fetchAuditObj).then(
          function(resp) {
            vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = false;
            vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOAD_MORE";
            if (resp.length > 0) {
              offsetId += 1;
              vm.auditLogList = vm.auditLogList.concat(resp);
              svc.userInputAndResult["offset"] = offsetId;
              svc.userInputAndResult["logList"] = vm.auditLogList;
            }
          },
          function(err) {
            vm.misc.loadMoreAuditLogs.isLoadingMoreLogs = false;
            vm.misc.loadMoreAuditLogs.loadMoreAuditLogsLbl = "MISC.LOAD_MORE";
            cmnSvc.processErrorAndShowModal(err);
          }
        );
      }
    }

    /**
     * @ngdoc method
     * @name auditLogController#fetchLogDetails
     *
     * @param {Object} logInfo Contains the audit log object
     *
     * @description
     * This will allow user to goto audit log details view, to see attribute level value changes in details.
     */
    function fetchLogDetails(logInfo) {
      rootSvc.goToPage(
        "root.audit_log_details",
        logInfo.recordId,
        undefined,
        logInfo.recordId,
        true
      );
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name auditLogController#resetSearchTerm
     *
     * @description
     * Resets existing search term input by user.
     */
    function resetSearchTerm() {
      for (var i = 0, length = vm.misc.headerList.length; i < length; i++) {
        var headerObj = vm.misc.headerList[i];
        headerObj.searchTerm = "";
        headerObj.isSearchOpen = false;
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogController#watchSearchTerms
     *
     * @param {string} colName Contains the column name of stored report table
     *
     * @description
     * Starts a watcher to listen for changes in the given column's search term and update the search filter query when the watcher is triggered
     */
    function watchSearchTerms(colName) {
      stopWatchingSearchTerms[colName.attrName] = $scope.$watch(
        function(vm) {
          return colName.searchTerm;
        },
        function(newValue, oldValue) {
          updateSearchFilterQuery(colName);
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogController#updateSearchFilterQuery
     *
     * @param {string} colName Contains the column name of stored report table
     *
     * @description
     * Updates the search filter query based on the given column's search term
     */
    function updateSearchFilterQuery(colName) {
      vm.misc.searchFilterQuery[colName.attrName] = colName.searchTerm;
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogController#watchSearchCriterions
     *
     * @description
     * This will register watchers on From date and To date fields to validate if the value given by user is valid.
     */
    var watchSearchCriterions = function () {
        $scope.$watchGroup(
        ["vm.filterObj.fromDate.val", "vm.filterObj.toDate.val"],
            function (newValue, oldValue) {
                vm.auditLogList = [];
                vm.filterObj.loadAuditBtn.isDisabled = false;
                vm.filterObj.fromDate.isPresent = true;
                vm.filterObj.toDate.isPresent = true;
                vm.isOngoingRequestCompleted = false;

                if (vm.loadAuditBtnClicked && !cmnSvc.isObjPresent(newValue[0])) {
                    vm.filterObj.fromDate.isPresent = false;
                }

                if (vm.loadAuditBtnClicked && !cmnSvc.isObjPresent(newValue[1])) {
                    vm.filterObj.toDate.isPresent = false;
                }

                if (!cmnSvc.isObjPresent(newValue[0]) ||
                    !cmnSvc.isObjPresent(newValue[1])
                ) {
                    vm.filterObj.loadAuditBtn.isDisabled = true;
                } else {
                    //From Date
                    if (!cmnSvc.validateDateTimeFormat(newValue[0], "YYYY-MM-DD")) {
                        vm.filterObj.fromDate.isDateInvalid = true;
                        vm.filterObj.fromDate.isFutureDate = false;
                    } else if (moment().isBefore(newValue[0], "YYYY-MM-DD")) {
                        vm.filterObj.fromDate.isDateInvalid = false;
                        vm.filterObj.fromDate.isFutureDate = true;
                    } else {
                        vm.filterObj.fromDate.isDateInvalid = false;
                        vm.filterObj.fromDate.isFutureDate = false;
                    }

                    //To Date
                    if (!cmnSvc.validateDateTimeFormat(newValue[1], "YYYY-MM-DD")) {
                        vm.filterObj.toDate.isDateInvalid = true;
                        vm.filterObj.toDate.isFutureDate = false;
                        vm.filterObj.toDate.isToDateBeforeFromDate = false;
                    } else if (moment().isBefore(newValue[1], "YYYY-MM-DD")) {
                        vm.filterObj.toDate.isDateInvalid = false;
                        vm.filterObj.toDate.isFutureDate = true;
                        vm.filterObj.toDate.isToDateBeforeFromDate = false;
                    } else {
                        vm.filterObj.toDate.isDateInvalid = false;
                        vm.filterObj.toDate.isFutureDate = false;
                        vm.filterObj.toDate.isToDateBeforeFromDate = false;
                    }

                    if (
                        cmnSvc.isObjPresent(newValue[0]) &&
                        cmnSvc.isObjPresent(newValue[1]) && 
                        !vm.filterObj.fromDate.isDateInvalid &&
                        !vm.filterObj.toDate.isDateInvalid
                    ) {
                        var fromDate = moment(newValue[0], "YYYY-MM-DD");
                        var toDate = moment(newValue[1], "YYYY-MM-DD");

                        if (toDate.isBefore(fromDate)) {
                            vm.filterObj.toDate.isDateInvalid = false;
                            vm.filterObj.toDate.isFutureDate = false;
                            vm.filterObj.toDate.isToDateBeforeFromDate = true;
                        }
                    }

            ["fromDate", "toDate"].some(function (attrName) {
                        if (
                            vm.filterObj[attrName].isDateInvalid ||
                            vm.filterObj[attrName].isFutureDate ||
                            vm.filterObj.toDate.isToDateBeforeFromDate
                        ) {
                            vm.filterObj.loadAuditBtn.isDisabled = true;
                            return true;
                        }
                    });
                }
            }
        );

        $scope.$watchGroup(
        [
          "vm.filterObj.recordId.val",
          "vm.filterObj.jobId.val",
          "vm.filterObj.updatedBy.val",
          "vm.filterObj.eventType.val"
        ],
            function (newValue, oldValue) {
                vm.auditLogList = [];
                vm.loadAuditBtnClicked = false;
            }
        );
    };
    /**
     * @private
     * @ngdoc method
     * @name auditLogController#getListOfUsers
     *
     * @description
     * This will fetch the list of users for the current company.
     */
    var getListOfUsers = function() {
      svc.getCompanyUsers().then(
        function(resp) {
          vm.filterObj.updatedBy.list = resp;
        },
        function(err) {
          cmnSvc.processErrorAndShowModal(err);
        }
      );
    };

    /**
     * @private
     * @ngdoc method
     * @name auditLogController#populateAuditLogSearchCriteria
     *
     * @description
     * This will populate the audit log with previous search input and result by user.
     */
    var populateAuditLogSearchCriteria = function() {
      if (
        $rootScope.previousState.name == "root.audit_log_details" &&
        cmnSvc.isObjPresent(svc.userInputAndResult["userInput"])
      ) {
        //Autopopulate Search Criteria
        var userInput = svc.userInputAndResult["userInput"];
        vm.filterObj.recordId.val = userInput.id;
        vm.filterObj.fromDate.val = userInput.from_date;
        vm.filterObj.toDate.val = userInput.to_date;
        vm.filterObj.updatedBy.val = userInput.updated_by_id;
        vm.filterObj.jobId.val = userInput.job_id;
        vm.filterObj.eventType.val = userInput.transaction_type;
        //Autopopulate Loglist and set offset value
        $timeout(
          function() {
            offsetId = svc.userInputAndResult["offset"];
            vm.auditLogList = svc.userInputAndResult["logList"];

            if (vm.auditLogList.length > 0) {
              vm.loadAuditBtnClicked = true;
            }
          },
          0,
          false
        );
      } else {
        svc.userInputAndResult["userInput"] = {};
        svc.userInputAndResult["offset"] = 0;
        svc.userInputAndResult["logList"] = [];
      }
    };

    /**
     * @private
     * @ngdoc method
     * @name auditLogController#init
     *
     * @description
     * This will initialize the controller, by fetching the list of users in the company and registering watchers on the system.
     */
    function init() {
      getListOfUsers();
      watchSearchCriterions();
      populateAuditLogSearchCriteria();
    }

    init();
  }
})();
