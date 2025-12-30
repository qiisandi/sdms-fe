/**
 * @ngdoc type
 * @name reportController
 * @module report
 *
 * @requires $scope
 * @requires $timeout
 * @requires commonService
 * @requires ModalFactory
 * @requires reportService
 * @requires eventsService
 * @requires assetService
 * @requires jobsService
 * @requires translationHelper
 * @requires $translate
 * @requires enforcementLocationService
 * @requires sessionService
 * @requires newAssetFormDirectiveService
 *
 * @description
 * This defines the constructor for reportController.
 * It Retrives the existing reports list and facilitates the option to create new reports on the page.
 */
(function () {
    "use strict";

    angular.module("report").controller("reportController", reportController);

    reportController.$inject = [
    "$scope",
    "$timeout",
    "commonService",
    "ModalFactory",
    "reportService",
    "eventsService",
    "assetService",
    "jobsService",
    "translationHelper",
    "$translate",
    "enforcementLocationService",
    "sessionService",
    "newAssetFormDirectiveService",
    "$interval"
  ];

    /**
     * @ngdoc method
     * @name reportController#reportController
     *
     * @param {service} $scope Built in service by Angular that refers to the application model
     * @param {service} $timeout Built in service by Angular to provide timeout functionalities
     * @param {service} commonService Contains common utility service functions.
     * @param {service} ModalFactory Contains service functions that facilitate Foundation popup utility.
     * @param {service} reportService Contains service functions that facilitate interaction for report related functionalities.
     * @param {service} eventsService Contains service functions that facilitate state changes for root template.
     * @param {service} assetService Contains service functions that facilitate API interactions for asset related info
     * @param {service} jobsService Contains service functions that facilitate  API interactions for jobs related info.
     * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
     * @param {Object} $translate Built in service by Angular to provide language support
     * @param {service} enforcementLocationService Contains service functions that facilitate API interactions related to enforcement location
     * @param {service} sessionService Contains service functions that facilitate session related info
     * @param {service} newAssetFormDirectiveService Contains service functions that facilitate location related service without misc locations.
     *
     * @description
     * Defines constructor function for the report controller.
     */
    function reportController(
        $scope,
        $timeout,
        commonService,
        ModalFactory,
        reportService,
        eventsService,
        assetService,
        jobsService,
        translationHelper,
        $translate,
        enforcementLocationService,
        sessionService,
        newAssetFormDirectiveService,
        $interval
    ) {
        var vm = this;
        vm.getStoredReports = getStoredReports;
        vm.deleteReport = deleteReport;
        vm.generateNewReport = generateNewReport;
        vm.sortRecordsByCol = sortRecordsByCol;
        vm.openSearchCol = openSearchCol;
        vm.closeSearchCol = closeSearchCol;
        vm.loadMoreReports = loadMoreReports;

        /* ======================================== Var ==================================================== */
        vm.storedReports = [];
        vm.misc = {
            title: "",
            btnList: [],
            sortCol: {
                colName: "generatedOn",
                order: -1
            },
            searchFilterQuery: {},
            headerList: [
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "REPORT.HEADERS.NAME_LABEL",
                    class: "nameLabel",
                    attrName: "name"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "REPORT.HEADERS.DATE_GENERATED_LABEL",
                    class: "generatedOnLabel",
                    attrName: "generatedOn"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "REPORT.HEADERS.DATE_RANGE_LABEL",
                    class: "dateRangeLabel",
                    attrName: "dateRange"
                },
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "REPORT.HEADERS.TYPE_LABEL",
                    class: "typeLabel",
                    attrName: "reportType"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "REPORT.HEADERS.FILE_SIZE_LABEL",
                    class: "fileSizeLabel",
                    attrName: "fileSize"
                },
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "REPORT.HEADERS.SCOPE_LABEL",
                    class: "fileScopeLabel",
                    attrName: "reportFor"
                },
                {
                    class: "actionBar"
                }
          ],
            loadMoreReports: {
                isLoadingMoreJobs: false,
                loadMoreReportsLbl: "MISC.LOAD_MORE"
            }
        };
        vm.permission = {
            create: sessionService.userData.permissions["manage_reports"],
            delete: sessionService.userData.permissions["manage_reports"]
        };

        var stopWatchingSearchTerms = {};
        var reportTypeList = [],
            updatedSelectionCriterionList = [],
            selectionCriterionListFromResponse = [],
            additionalSelectionCriterionListFromResponse = [],
            sortingCriterionListFromResponse = [],
            updatedSortingCriterionList = [],
            updatedAdditionalSelectionCriterionList = [];
        var mevList = [],
            foList = [],
            ehtList = [],
            locationList = [],
            jobTypeList = [];
        var offsetId = 0;
        var isReportConfigDataCached = false;
        var REPORT_GENERATION_TIMEFRAME = 1;
        var currentLangObj = translationHelper.getTranslationType($translate.use());

        /* ======================================== Services =============================================== */
        var svc = reportService;
        var cmnSvc = commonService;
        var evntSvc = eventsService;
        var assetSvc = assetService;
        var jobsSvc = jobsService;
        var enfLocationSvc = enforcementLocationService;
        var newAssetFormDirectiveSvc = newAssetFormDirectiveService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name reportController#sortRecordsByCol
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
         * @name reportController#openSearchCol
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
         * @name reportController#closeSearchCol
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
         * @name reportController#updateSearchFilterQuery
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
         * @ngdoc method
         * @name reportController#loadMoreReports
         *
         * @description
         * This functions is to load more reports in a particular tab
         */
        function loadMoreReports() {
            vm.misc.loadMoreReports.isLoadingMoreJobs = true;
            vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOADING";
            var offsetObj = {
                offset_id: offsetId
            };
            svc.getStoredReportsSvc(offsetObj).then(
                function (storedReportsRes) {
                    vm.misc.loadMoreReports.isLoadingMoreJobs = false;
                    vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOAD_MORE";
                    offsetId = storedReportsRes.offsetId;
                    if (storedReportsRes.reports.length > 0) {
                        vm.storedReports = vm.storedReports.concat(
                            storedReportsRes.reports
                        );
                    }
                },
                function (err) {
                    vm.misc.loadMoreReports.isLoadingMoreJobs = false;
                    vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOAD_MORE";
                }
            );
        }

        /**
         * @ngdoc method
         * @name reportController#getStoredReports
         *
         * @description
         * This functions is to fetch list of existing reports.
         */
        function getStoredReports() {
            vm.storedReports = [];
            vm.misc.loadMoreReports.isLoadingMoreJobs = true;
            vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOADING";
            svc.getStoredReportsSvc().then(
                function (storedReportsRes) {
                    if (vm.storedReports.length > 0) {
                        vm.storedReports = [];
                    }

                    vm.misc.loadMoreReports.isLoadingMoreJobs = false;
                    vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOAD_MORE";
                    offsetId = storedReportsRes.offsetId;
                    if (storedReportsRes.reports.length > 0) {
                        vm.storedReports = vm.storedReports.concat(
                            storedReportsRes.reports
                        );
                    }
                },
                function (err) {
                    vm.misc.loadMoreReports.isLoadingMoreJobs = false;
                    vm.misc.loadMoreReports.loadMoreReportsLbl = "MISC.LOAD_MORE";
                }
            );
        }

        /**
         * @ngdoc method
         * @name reportController#deleteReport
         *
         * @param {Object} report Contains the report object to be deleted
         *
         * @description
         * This functions is to delete existing report passed in the argument.
         */
        function deleteReport(report) {
            var deleteReportConfirmationObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgList: [
          currentLangObj.REPORT.STORED_REPORTS.DELETE_REPORT_CONFIRMATION_MSG
        ],
                btnList: [
                    {
                        icon: "icon-circle-with-cross",
                        label: currentLangObj.COMMON.ACTIONS.NO,
                        class: "btn btnSecondary",
                        fn: function () {
                            deleteReportConfirmationModal.deactivate();
                            $timeout(function () {
                                deleteReportConfirmationModal.destroy();
                            }, 60);
                        }
          },
                    {
                        icon: "icon-circle-with-tick",
                        label: currentLangObj.COMMON.ACTIONS.YES,
                        class: "btn btnPrimary",
                        fn: function () {
                            deleteReportConfirmationModal.deactivate();
                            $timeout(function () {
                                deleteReportConfirmationModal.destroy();
                            }, 60);
                            cmnSvc.loadingMode(true);
                            svc.deleteReportSvc(report.id).then(
                                function (rs) {
                                    cmnSvc.loadingMode(false);
                                    var dataObj = {
                                        msgList: [
                      currentLangObj.REPORT.STORED_REPORTS
                        .DELETE_REPORT_SUCCESS_MSG
                    ]
                                    };
                                    cmnSvc.openModal("success", undefined, dataObj);
                                },
                                function (err) {
                                    cmnSvc.loadingMode(false);
                                    cmnSvc.processErrorAndShowModal(err);
                                }
                            );
                        }
          }
        ]
            };

            var deleteReportConfirmationModal = cmnSvc.openModal(
                "confirmation",
                deleteReportConfirmationObj
            );
        }

        /**
         * @ngdoc method
         * @name reportController#generateNewReport
         *
         * @description
         * This functions opens a new modal to generate a new report.
         */
        function generateNewReport() {
            if (
                cmnSvc.isObjPresent(reportTypeList) &&
                cmnSvc.isObjPresent(selectionCriterionListFromResponse) &&
                cmnSvc.isObjPresent(sortingCriterionListFromResponse)
            ) {
                isReportConfigDataCached = true;
            } else {
                var reportResp = getNewReportConfigDetails();
                var criteriaRespList = getCriterionsAssetsAndJobTypeList();
                var promiseList = criteriaRespList.concat(reportResp);
            }

            if (isReportConfigDataCached) {
                generateReport();
            } else {
                cmnSvc.loadingMode(true);
                cmnSvc.$q.all(promiseList).then(function (rs) {
                    cmnSvc.loadingMode(false);
                    generateReport();
                });
            }
        }

        /* ======================================== Private Methods ======================================== */
        function generateReport() {
            var reportObj = {};
            var interdependentFields = [
                {
                    primaryField: "sortingCriterion",
                    secondaryField: "sortOptn"
                },
                {
                    primaryField: "additionalCriterion",
                    secondaryField: "selectedAdditionalCriterionList"
                }
              ];
            var isGenerateReportBtnClicked = false,
                sortType = [
                    {
                        id: "asc",
                        name: "Asc"
                    },
                    {
                        id: "desc",
                        name: "Desc"
                    }
                ];
            updatedSelectionCriterionList = [];
            updatedSortingCriterionList = [];
            updatedAdditionalSelectionCriterionList = [];

            var updateScrollPositionOfSelectionCriterion = function () {
                //Reset the position of scroll to top
                angular.element(
                    document.querySelector("#selectionCriterionBlock select")
                )[0].scrollTop = 0;
            };

            var generateReportConfigObj = {
                reportTypeList: reportTypeList,
                selectionCriterionList: updatedSelectionCriterionList,
                sortingCriterionList: updatedSortingCriterionList,
                reportSortingCriteriaList: '',
                sortType: sortType,
                reportType: null,
                selectionCriterion: null,
                sortingCriterion: null,
                sortOptn: null,
                isResponseTimeReportSelected: false,
                isJobTypeSelectionCriteriaSelected: false,
                today: moment().toString(),
                fromDateSelected: "",
                toDateSelected: "",
                selectedIds: [],
                multiSelectOptions: [],
                showAdditionalSelectionBlock: false,
                additionalCriterion: null,
                additionalSelectionList: updatedAdditionalSelectionCriterionList,
                selectedAdditionalCriterionList: null,
                resetToDate: function () {
                    this.toDateSelected = "";
                    this.toDateMinLimit = moment(
                        this.fromDateSelected,
                        "YYYY-MM-DD"
                    ).toString();
                    var maxDateLimit = moment(this.fromDateSelected, "YYYY-MM-DD").add(
                        REPORT_GENERATION_TIMEFRAME,
                        "months"
                    );
                    this.defaultDatepickerMonth = moment(this.fromDateSelected).format(
                        "YYYY-MM-DD"
                    );
                    if (maxDateLimit.isAfter(moment())) {
                        this.toDateMaxLimit = this.today;
                    } else {
                        this.toDateMaxLimit = maxDateLimit.toString();
                    }
                },
                resetCriterions: function (selectedReportType) {
                    var ref = this;
                    this.selectionCriterion = null;
                    this.sortingCriterion = null;
                    this.multiSelectOptions = [];
                    this.selectedIds = [];
                    this.additionalCriterion = null;
                    this.selectedAdditionalCriterionList = null;
                    this.showAdditionalSelectionBlock = false;
                    this.isResponseTimeReportSelected = false;

                    if (selectedReportType == "response_time_report") {
                        this.isResponseTimeReportSelected = true;
                    }

                    selectionCriterionListFromResponse.forEach(function (obj) {
                        if (obj.reportType == selectedReportType) {
                            updatedSelectionCriterionList = obj.selectionCriterions;
                            ref.selectionCriterionList = updatedSelectionCriterionList;
                        }
                    });

                    sortingCriterionListFromResponse.forEach(function (obj) {
                        if (obj.reportType == selectedReportType) {
                            updatedSortingCriterionList = obj.sortingCriterions;
                            ref.reportSortingCriteriaList = obj.sortingCriterions;
                            if (Array.isArray(updatedSortingCriterionList)) {
                                ref.sortingCriterionList = updatedSortingCriterionList;
                                if (updatedSortingCriterionList.length > 0) {
                                    ref.sortingCriterion = ref.sortingCriterionList[0].id;
                                    ref.sortOptn = ref.sortType[1].id;
                                } else {
                                    ref.sortingCriterion = "";
                                    ref.sortOptn = "";
                                }
                            } else {
                                updatedSortingCriterionList = obj.sortingCriterions[Object.keys(obj.sortingCriterions)[0]];
                                if (Array.isArray(updatedSortingCriterionList)) {
                                    ref.sortingCriterionList = updatedSortingCriterionList;
                                    if (updatedSortingCriterionList.length > 0) {
                                        ref.sortingCriterion = ref.sortingCriterionList[0].id;
                                        ref.sortOptn = ref.sortType[1].id;
                                    } else {
                                        ref.sortingCriterion = "";
                                        ref.sortOptn = "";
                                    }
                                }
                            }
                        }
                    });

                    additionalSelectionCriterionListFromResponse.forEach(function (obj) {
                        if (obj.reportType == selectedReportType) {
                            updatedAdditionalSelectionCriterionList =
                                obj.additionalCriterions;
                            ref.additionalSelectionList = updatedAdditionalSelectionCriterionList;
                            ref.showAdditionalSelectionBlock = true;
                        }
                    });

                    updateScrollPositionOfSelectionCriterion();
                },
                resetAddSelectionCriterion: function () {
                    if(!cmnSvc.isObjPresent(this.additionalCriterion)) {
                        this.selectedAdditionalCriterionList = null;
                    }
                },
                isEmptyValidation: function (attrValue) {
                    if (isGenerateReportBtnClicked) {
                        if (!cmnSvc.isObjPresent(attrValue)) {
                            return true;
                        }
                    }
                    return false;
                },
                isFutureDate: function (attrValue) {
                    if (isGenerateReportBtnClicked && cmnSvc.isObjPresent(attrValue)) {
                        return moment(attrValue, "YYYY-MM-DD").isAfter(
                            moment().format("YYYY-MM-DD")
                        );
                    }
                    return false;
                },
                isValidDate: function (attrValue) {
                    if (isGenerateReportBtnClicked && cmnSvc.isObjPresent(attrValue)) {
                        return cmnSvc.validateDateTimeFormat(attrValue, "YYYY-MM-DD");
                    }
                    return true;
                },
                isEmptyValidationForOptionalFields: function (attrbName, attrbVal) {
                    if (isGenerateReportBtnClicked) {
                        var index = interdependentFields.findIndex(function (obj) {
                            if (
                                obj.primaryField == attrbName ||
                                obj.secondaryField == attrbName
                            ) {
                                return true;
                            }
                        });

                        if (interdependentFields[index].primaryField == attrbName) {
                            if (!cmnSvc.isObjPresent(attrbVal) &&
                                cmnSvc.isObjPresent(
                                    this[interdependentFields[index].secondaryField]
                                )
                            ) {
                                return true;
                            }
                        }

                        if (interdependentFields[index].secondaryField == attrbName) {
                            if (!cmnSvc.isObjPresent(attrbVal) &&
                                cmnSvc.isObjPresent(
                                    this[interdependentFields[index].primaryField]
                                )
                            ) {
                                return true;
                            }
                        }

                        return false;
                    }
                },
                populateLists: function (selectedCriterion) {
                    var ref = this;
                    this.selectedIds = "";
                    this.isJobTypeSelectionCriteriaSelected = false;

                    if (!cmnSvc.isObjPresent(selectedCriterion)) {
                        updateScrollPositionOfSelectionCriterion();
                        return;
                    }

                    if (selectedCriterion.toLowerCase().indexOf("job") != -1) {
                        if (this.isResponseTimeReportSelected) {
                            /*Show only Urgent option when selected type is Response time report. #65255*/
                            this.isJobTypeSelectionCriteriaSelected = true;
                            this.multiSelectOptions = jobTypeList.filter(function (
                                jobTypeObj
                            ) {
                                if (jobTypeObj.name.toLowerCase() == "urgent") {
                                    return jobTypeObj;
                                }
                            });
                        } else {
                            this.multiSelectOptions = jobTypeList;
                        }
                    } else if (selectedCriterion.toLowerCase().indexOf("mev") != -1) {
                        this.multiSelectOptions = mevList;
                    } else if (selectedCriterion.toLowerCase().indexOf("eht") != -1) {
                        this.multiSelectOptions = ehtList;
                    } else if (
                        selectedCriterion.toLowerCase().indexOf("location") != -1
                    ) {
                        this.multiSelectOptions = locationList;
                    } else {
                        this.multiSelectOptions = foList;
                    }

                    //Upon selection change in Selection Criterion, sorting criterion value will be changed
                    if (this.reportSortingCriteriaList && Array.isArray(this.reportSortingCriteriaList)) {
                        updatedSortingCriterionList.forEach(function (obj) {
                            if (
                                obj.name
                                .toLowerCase()
                                .indexOf(selectedCriterion.toLowerCase().replace(/_/g, " ")) !=
                                -1
                            ) {
                                ref.sortingCriterion = obj.id;
                            }
                        });
                    } else {
                        updatedSortingCriterionList = ref.reportSortingCriteriaList[selectedCriterion];
                        if (Array.isArray(updatedSortingCriterionList)) {
                            ref.sortingCriterionList = updatedSortingCriterionList;
                            if (updatedSortingCriterionList.length > 0) {
                                ref.sortingCriterion = ref.sortingCriterionList[0].id;
                                ref.sortOptn = ref.sortType[1].id;
                            } else {
                                ref.sortingCriterion = "";
                                ref.sortOptn = "";
                            }
                        }
                    }

                    updateScrollPositionOfSelectionCriterion();
                },
                generateReport: function () {
                    isGenerateReportBtnClicked = true;
                    if (
                        (cmnSvc.isObjPresent(this.selectionCriterion) ||
                            !cmnSvc.isObjPresent(this.selectionCriterionList)) &&
                        (cmnSvc.isObjPresent(this.fromDateSelected) &&
                            this.isValidDate(this.fromDateSelected) &&
                            !this.isFutureDate(this.fromDateSelected)) &&
                        (cmnSvc.isObjPresent(this.toDateSelected) &&
                            this.isValidDate(this.toDateSelected) &&
                            !this.isFutureDate(this.toDateSelected)) &&
                        cmnSvc.isObjPresent(this.reportType) &&
                        ((cmnSvc.isObjPresent(this.sortingCriterion) &&
                                cmnSvc.isObjPresent(this.sortOptn)) ||
                            (!cmnSvc.isObjPresent(this.sortingCriterion) &&
                                !cmnSvc.isObjPresent(this.sortOptn))) &&
                        ((!cmnSvc.isObjPresent(this.additionalCriterion) ||
                            cmnSvc.isObjPresent(this.selectedAdditionalCriterionList)))
                    ) {
                        //Either both sort criterion and sort optn will be present or none
                        reportObj = {
                            report_for: this.selectionCriterion,
                            from_date: this.fromDateSelected,
                            to_date: this.toDateSelected,
                            metadata: {
                                report_type: this.reportType,
                                ids: this.selectedIds.join()
                            }
                        };
                        if (
                            cmnSvc.isObjPresent(this.sortingCriterion) &&
                            cmnSvc.isObjPresent(this.sortOptn)
                        ) {
                            reportObj.metadata["sorting_criterion"] =
                                this.sortingCriterion + " " + this.sortOptn;
                        }
                        if (
                            cmnSvc.isObjPresent(this.additionalCriterion) &&
                            cmnSvc.isObjPresent(this.selectedAdditionalCriterionList)
                        ) {
                            reportObj.metadata[
                                this.additionalCriterion
                                ] = this.selectedAdditionalCriterionList.join();
                        }
                        cmnSvc.loadingMode(true);
                        svc.generateReportSvc(reportObj).then(
                            function (rs) {
                                cmnSvc.loadingMode(false);
                                var dataObj = {
                                    msgList: ["Congratulations!", rs.message],
                                    okBtn: function () {
                                        generateNewReportModal.deactivate();
                                        setTimeout(function () {
                                            generateNewReportModal.destroy();
                                        }, 60);
                                    }
                                };
                                cmnSvc.openModal("success", undefined, dataObj);
                            },
                            function (err) {
                                cmnSvc.loadingMode(false);
                                var dataObj = {
                                    msgList: [JSON.parse(JSON.stringify(err.message))],
                                    okBtn: function () {}
                                };
                                cmnSvc.openModal("error", undefined, dataObj);
                            }
                        );
                    }
                }
            };

            var generateNewReportModal = new ModalFactory({
                class: "dialog large generateNewReportModal",
                overlay: "true",
                overlayClose: "false",
                templateUrl: "views/report/report_generate.html",
                contentScope: {
                    obj: generateReportConfigObj,
                    close: function () {
                        generateNewReportModal.deactivate();
                        setTimeout(function () {
                            generateNewReportModal.destroy();
                        }, 60);
                    }
                }
            });
            generateNewReportModal.activate();
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name reportController#watchSearchTerms
         *
         * @param {string} colName Contains the column name of stored report table
         *
         * @description
         * Starts a watcher to listen for changes in the given column's search term and update the search filter query when the watcher is triggered
         */
        function watchSearchTerms(colName) {
            stopWatchingSearchTerms[colName.attrName] = $scope.$watch(
                function (vm) {
                    return colName.searchTerm;
                },
                function (newValue, oldValue) {
                    updateSearchFilterQuery(colName);
                }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name reportController#getNewReportConfigDetails
         *
         * @description
         * Populates the various configs of different types of reports when user visits Reports page. This includes the selection criteria,
         * addition selection criteria, sorting criteria etc.
         */
        function getNewReportConfigDetails() {
            var reportResp = svc.getNewReportConfigSvc().then(
                function (rs) {
                    rs.forEach(function (element) {
                        reportTypeList.push({
                            id: element.id,
                            name: element.name
                        });
                        selectionCriterionListFromResponse.push({
                            reportType: element.id,
                            selectionCriterions: element.selectionCriterion
                        });
                        sortingCriterionListFromResponse.push({
                            reportType: element.id,
                            sortingCriterions: element.sortingCriterion
                        });
                        if (cmnSvc.isObjPresent(element.additionalSelectionCriterions)) {
                            additionalSelectionCriterionListFromResponse.push({
                                reportType: element.id,
                                additionalCriterions: element.additionalSelectionCriterions
                            });
                        }
                    });
                },
                function (err) {}
            );

            return reportResp;
        }

        /**
         * @private
         * @ngdoc method
         * @name reportController#getCriterionsAssetsAndJobTypeList
         *
         * @description
         * Populates the assets, job type and list of locations, when user visits Reports page.
         */
        function getCriterionsAssetsAndJobTypeList() {
            var promiseList = [];
            var locationTypeObj = {
                enf_type: "enforcement_location",
                fields: "id,name,location_type"
            };
            var assetTypeObj = {
                fields: "id,name"
            };
            var listOfProps = ["id", "name"];

            var mevResp = assetSvc.getMevsSvc(assetTypeObj, listOfProps).then(
                function (rs) {
                    angular.copy(rs, mevList);
                },
                function (err) {}
            );

            var foResp = assetSvc
                .getFieldOperatorsSvc(assetTypeObj, listOfProps)
                .then(
                    function (rs) {
                        angular.copy(rs, foList);
                    },
                    function (err) {}
                );

            var ehtResp = assetSvc.getEhtsSvc(assetTypeObj, listOfProps).then(
                function (rs) {
                    angular.copy(rs, ehtList);
                },
                function (err) {}
            );

            var jobTypeResp = jobsSvc.getJobTypeSvc().then(
                function (rs) {
                    angular.copy(rs, jobTypeList);
                },
                function (err) {}
            );

            var locationResp = newAssetFormDirectiveSvc
                .getLocationsSvc(locationTypeObj)
                .then(
                    function (rs) {
                        angular.copy(rs, locationList);
                    },
                    function (err) {}
                );

            promiseList.push(mevResp, foResp, ehtResp, jobTypeResp, locationResp);

            return promiseList;
        }

        /**
         * @private
         * @ngdoc method
         * @name reportController#init
         *
         * @description
         * Initialization function for report controller.
         */
        function init() {
            vm.getStoredReports();
            // var reportReloadPromise = $interval(function() {vm.getStoredReports()}, 60000);

            evntSvc.on_pageContentChange($scope, function (data) {
                if (data.type == "report") {
                    if (data.event == "destroy") {
                        var reportIndex = vm.storedReports.findIndex(function (reportElem) {
                            return reportElem.id == data.dataId;
                        });

                        vm.storedReports.splice(reportIndex, 1);
                    } else {
                        $timeout(function () {
                            vm.getStoredReports();
                        });
                    }
                }
            });

            // $scope.$on('$destroy',function(){
            //   $interval.cancel(reportReloadPromise);
            // });
        }

        init();
    }
})();
