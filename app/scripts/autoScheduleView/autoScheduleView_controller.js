/**
 * @ngdoc type
 * @name autoScheduleViewController
 * @module autoScheduleView
 *
 * @requires rootService
 * @requires autoScheduleViewService
 * @requires configHelper
 * @requires $translate
 * @requires translationHelper
 * @requires commonService
 * @requires $scope
 * @requires $timeout
 * @requires sessionService
 *
 * @description
 * This defines the constructor for autoScheduleViewController.
 * Retrieves resource and job list for a date range and sends to scheduling engine for generating optimal schedule.
 * This also gives user to perform batch actions on set of jobs like cancel, change in priority, change in lock status.
 */
(function () {
    "use strict";

    angular
        .module("autoScheduleView")
        .controller("autoScheduleViewController", autoScheduleViewController);

    autoScheduleViewController.$inject = [
    "rootService",
    "autoScheduleViewService",
    "configHelper",
    "$translate",
    "translationHelper",
    "commonService",
    "$scope",
    "$timeout",
    "sessionService"
  ];

    /**
     * @ngdoc method
     * @name autoScheduleViewController#autoScheduleViewController
     *
     * @param {service} rootService Contains service functions that facilitate interaction for overall the application.
     * @param {service} autoScheduleViewService Contains service functions that facilitate API interactions for auto schedule view
     * @param {service} configHelper Contains the configuration related to job priorities and job status.
     * @param {Object} $translate Built in service by Angular to provide language support
     * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
     * @param {service} commonService Contains common utility service functions.
     * @param {service} $scope Built in service by Angular that refers to the application model
     * @param {service} $timeout Built in service by Angular to provide timeout functionalities
     * @param {service} sessionService Contains session related utility services
     *
     * @description
     * Defines constructor function for the auto schedule view controller
     */
    function autoScheduleViewController(
        rootService,
        autoScheduleViewService,
        configHelper,
        $translate,
        translationHelper,
        commonService,
        $scope,
        $timeout,
        sessionService
    ) {
        var vm = this;
        vm.activateViewTab = activateViewTab;
        vm.newXXX = newXXX;
        vm.toggleDateAccordion = toggleDateAccordion;
        vm.openSearchCol = openSearchCol;
        vm.closeSearchCol = closeSearchCol;
        vm.showPriorityMenu = showPriorityMenu;
        vm.changePriorities = changePriorities;
        vm.unlockJobs = unlockJobs;
        vm.lockJobs = lockJobs;
        vm.cancelJobs = cancelJobs;
        vm.sortJobsByCol = sortJobsByCol;
        vm.populateResourcesList = populateResourcesList;
        vm.selectAllJobsByDate = selectAllJobsByDate;
        vm.optionToggled = optionToggled;
        vm.autoscheduleJobs = autoscheduleJobs;
        vm.goToAutoscheduleView = goToAutoscheduleView;
        vm.goToResourceView = goToResourceView;
        vm.togglePairResourceSelection = togglePairResourceSelection;
        vm.selectAllPairResources = selectAllPairResources;
        vm.fetchAutoscheduleHistoryCounts = fetchAutoscheduleHistoryCounts;
        vm.displayTab = displayTab;
        vm.gotoJobDetails = gotoJobDetails;
        vm.fetchReason = fetchReason;
        vm.fetchJobListForOptimiseHistory = fetchJobListForOptimiseHistory;
        vm.fetchJobListForProcessedHistory = fetchJobListForProcessedHistory;

        /* ======================================== Var ==================================================== */
        vm.jobs = [];
        vm.isAllJobsSelected = {};
        vm.indivSelectedJobs = [];
        vm.indivSelectedDateGroupForJobs = [];
        vm.isActionAllowed = false;
        vm.menuOpened = false;
        vm.isResourceSelectionViewActive = true;
        vm.isJobSelectionViewActive = false;
        vm.fromDate = "";
        vm.toDate = "";
        vm.noPairsAvailable = "";
        vm.noJobsAvailable = "";
        vm.isDateRangeValid = true;
        vm.isFromDateFormatValid = true;
        vm.isToDatePresent = true;
        vm.isToDateFormatValid = true;
        vm.isValidDateSelected = true;
        vm.isDateDiffPositive = true;
        vm.isFilterBtnDisabled = true;
        vm.resourceTableColumnList = [];
        vm.resourceList = [];
        vm.selectedPairList = [];
        vm.allPairResourcesChecked = false;
        vm.isNextSelectJobsButtonDisabled = true;
            vm.perfromOptimisationBtnClicked = false;
            vm.optmisationHistoryBtnClicked = false;

        vm.misc = {
            accordion: null,
            searchCol: {
                jobId: {
                    isSearchOpen: false,
                    searchTerm: ""
                },
                location: {
                    isSearchOpen: false,
                    searchTerm: ""
                },
                zoneNames: {
                    isSearchOpen: false,
                    searchTerm: ""
                }
            },
            sortCol: {
                colName: "jobId",
                order: 0
            },
            isViewTabActive: {
                listView: false,
                calendarView: false,
                mapView: false,
                autoScheduleView: true
            },
            isListViewActive: {
                autoscheduleView: true,
                autoscheduleHistoryView: false
            },
            isPriorityMenuOpen: false
        };

        vm.optimiseJobHistory = {
            processing: [],
            solved: [],
            failed: []
        };

        vm.optimiseHistorySectionBlock = {
            failed: false,
            solved: false
        };

        vm.reason = {};
        vm.loadReasonsForReq = {};
        vm.showAssignedSection = false;

        vm.permission = {
            optimise: sessionService.userData.permissions["schedule_generation"],
            isNewJobAvailable: sessionService.userData.permissions["manual_job_creation"] ||
                sessionService.userData.permissions["enforcement_backlog_generation"]
        };

        /* Date Related Vars */
        vm.requiredDiffDateRange = 7;
        const ELIGIBLE_MAX_DATE_RANGE = 15; //14+1

        var currentDate = moment();
        var defaultMinDateLimit,
            defaultMaxDateLimit = "";
        var workingHourUnitWidth;
        currentDate = currentDate.add(1, "day");
        defaultMinDateLimit = currentDate.toString();
        //        defaultMaxDateLimit = (moment().add(ELIGIBLE_MAX_DATE_RANGE, 'day')).toString();
        vm.toMaxDateLimit = "";
        vm.toMinDateLimit = defaultMinDateLimit;
        vm.fromMinDateLimit = defaultMinDateLimit;
        vm.fromMaxDateLimit = defaultMaxDateLimit;
        vm.defaultDatepickerMonth = moment()
            .add(2, "day")
            .format("YYYY-MM-DD");
        vm.resetToDate = resetToDate;

        var jobStatus = configHelper.statusCode;
        var currentLangObj = translationHelper.getTranslationType($translate.use());
        var jobListResp = null;
        var validJobStatusForAutoSchedule =
            jobStatus.unassigned + "," + jobStatus.assigned + "," + jobStatus.pending;

        var optimiseJobHistoryObj = {
            processing: [],
            solved: [],
            failed: []
        };

        /* ======================================== Services =============================================== */
        var service = autoScheduleViewService;
        var rootSvc = rootService;
        var cmnSvc = commonService;
        $scope.service = rootService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name autoScheduleViewController#goToResourceView
         *
         * @description
         * This will show the resource list view.
         */
        function goToResourceView() {
            vm.isResourceSelectionViewActive = true;
            vm.isJobSelectionViewActive = false;
            vm.jobs = [];
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#goToAutoscheduleView
         *
         * @description
         * This will show the autoschedule jobs list view.
         */
        function goToAutoscheduleView() {
            vm.isResourceSelectionViewActive = false;
            vm.isJobSelectionViewActive = true;
            vm.isAllJobsSelected = {};
            vm.indivSelectedJobs = [];
            vm.indivSelectedDateGroupForJobs = [];
            vm.isActionAllowed = false;
            getDatewiseJobCount(vm.fromDate, vm.toDate);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#activateViewTab
         *
         * @param {string} tabName Contains the tab name user wish to see
         *
         * @description
         * It changes the state and view as per the choice of tab by user.
         * This will allow user to redirect to -
         * - Jobs list view
         * - Calendar View
         * - Map View
         * - Autoschedule view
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
         * @name autoScheduleViewController#newXXX
         *
         * @description
         * It redirects to create job tab.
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
         * @name autoScheduleViewController#toggleDateAccordion
         *
         * @param {string} key Contains the key of accordion i.e enforcement date
         *
         * @description
         * It toggles the date accordion view state.
         */
        function toggleDateAccordion(key) {
            if (vm.misc.accordion != key) {
                vm.misc.accordion = key;

                for (var i = 0, length = vm.jobs.length; i < length; i++) {
                    var jobInfo = vm.jobs[i];
                    if (jobInfo.key == key && !cmnSvc.isObjPresent(jobInfo.data)) {
                        getJobs(jobInfo.actualDate, jobInfo.actualDate);
                        break;
                    }
                }
            } else {
                vm.misc.accordion = null;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#openSearchCol
         *
         * @param {string} colName Contains the column name whose search input is to be opened
         *
         * @description
         * It opens the search section for a specific column passed as an argument
         */
        function openSearchCol(colName) {
            vm.misc.searchCol[colName].isSearchOpen = true;
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#closeSearchCol
         *
         * @param {string} colName Contains the column name whose search input is to be closed
         *
         * @description
         * It closes the search section for a specific column passed as an argument if the input search box is empty
         */
        function closeSearchCol(colName) {
            if (
                vm.misc.searchCol[colName].searchTerm == "" ||
                vm.misc.searchCol[colName].searchTerm == null
            ) {
                vm.misc.searchCol[colName].isSearchOpen = false;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#sortJobsByCol
         *
         * @param {string} colName Contains the column name
         *
         * @description
         * It sorts the values for a specific column passed as an argument. This sets the sort column to `colName` and reverses
         * the sort order if `colName` is the column the list is currently sorted by, otherwise sets the sort order to ascending.
         */
        function sortJobsByCol(colName) {
            if (vm.misc.sortCol.colName == colName) {
                vm.misc.sortCol.order = !vm.misc.sortCol.order;
            } else {
                vm.misc.sortCol.order = 0;
            }
            vm.misc.sortCol.colName = colName;
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#showPriorityMenu
         *
         * @description
         * Toggles the display of jobs priority list in autoschedule view
         */
        function showPriorityMenu() {
            vm.misc.isPriorityMenuOpen = !vm.misc.isPriorityMenuOpen;
            if (vm.misc.isPriorityMenuOpen) {
                vm.menuOpened = true;
            } else {
                vm.menuOpened = false;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#changePriorities
         *
         * @param {string} priority Contains the priority name selected from list
         *
         * @description
         * This is for changing the priority for selected jobs. It shows the confirmation modal to user, to confirm if the changed priority
         * on selected jobs is final to proceed, upon positive response batch update API is invoked to update the priority for the selected jobs.
         */
        function changePriorities(priority) {
            var priorityName = priority.toLowerCase();
            var dataObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgHeader: currentLangObj.OPTIMIZE_JOBS.MODAL.CHANGE_PRIORITY_HEADER,
                msgList: [
          currentLangObj.OPTIMIZE_JOBS.MODAL
            .CHANGE_PRIORITY_CONFIRMATION_PART1 +
            " " +
            priority +
            " " +
            currentLangObj.OPTIMIZE_JOBS.MODAL
              .CHANGE_PRIORITY_CONFIRMATION_PART2
        ],
                btnList: [
                    {
                        icon: "icon-circle-with-cross",
                        label: currentLangObj.COMMON.ACTIONS.NO,
                        class: "btn btnSecondary",
                        fn: function () {
                            priorityActionModal.deactivate();
                            $timeout(function () {
                                priorityActionModal.destroy();
                            }, 60);
                        }
          },
                    {
                        icon: "icon-circle-with-tick",
                        label: currentLangObj.COMMON.ACTIONS.YES,
                        class: "btn btnPrimary",
                        fn: function () {
                            cmnSvc.loadingMode(true);
                            var dataObj = {
                                actionValue: priorityName,
                                typeOfAction: "priority"
                            };
                            performBatchAction(dataObj);
                            priorityActionModal.deactivate();
                            $timeout(function () {
                                priorityActionModal.destroy();
                            }, 60);
                        }
          }
        ]
            };
            var priorityActionModal = cmnSvc.openModal("confirmation", dataObj);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#unlockJobs
         *
         * @description
         * It shows the confirmation modal to user, to confirm if the unlock action on selected jobs is final to proceed,
         * upon positive response  a batch update API is called to update the same in DB.
         */
        function unlockJobs() {
            var dataObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgHeader: currentLangObj.OPTIMIZE_JOBS.MODAL.CHANGE_UNLOCK_HEADER,
                msgList: [
          currentLangObj.OPTIMIZE_JOBS.MODAL.UNLOCK_JOBS_CONFIRMATION_MSG
        ],
                btnList: [
                    {
                        icon: "icon-circle-with-cross",
                        label: currentLangObj.COMMON.ACTIONS.NO,
                        class: "btn btnSecondary",
                        fn: function () {
                            unlockJobsModal.deactivate();
                            $timeout(function () {
                                unlockJobsModal.destroy();
                            }, 60);
                        }
          },
                    {
                        icon: "icon-circle-with-tick",
                        label: currentLangObj.COMMON.ACTIONS.YES,
                        class: "btn btnPrimary",
                        fn: function () {
                            cmnSvc.loadingMode(true);
                            var dataObj = {
                                typeOfAction: "unlock"
                            };
                            performBatchAction(dataObj);
                            unlockJobsModal.deactivate();
                            $timeout(function () {
                                unlockJobsModal.destroy();
                            }, 60);
                        }
          }
        ]
            };
            var unlockJobsModal = cmnSvc.openModal("confirmation", dataObj);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#lockJobs
         *
         * @description
         * It shows the confirmation modal to user, to confirm if the lock action on selected jobs is final to proceed,
         * upon positive response  a batch update API is called to update the same in DB.
         */
        function lockJobs() {
            var dataObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgHeader: currentLangObj.OPTIMIZE_JOBS.MODAL.CHANGE_LOCK_HEADER,
                msgList: [
                    currentLangObj.OPTIMIZE_JOBS.MODAL.LOCK_JOBS_CONFIRMATION_MSG
                ],
                btnList: [
                    {
                        icon: "icon-circle-with-cross",
                        label: currentLangObj.COMMON.ACTIONS.NO,
                        class: "btn btnSecondary",
                        fn: function () {
                            lockJobsModal.deactivate();
                            $timeout(function () {
                                lockJobsModal.destroy();
                            }, 60);
                        }
                    },
                    {
                        icon: "icon-circle-with-tick",
                        label: currentLangObj.COMMON.ACTIONS.YES,
                        class: "btn btnPrimary",
                        fn: function () {
                            cmnSvc.loadingMode(true);
                            var dataObj = {
                                typeOfAction: "lock"
                            };
                            performBatchAction(dataObj);
                            lockJobsModal.deactivate();
                            $timeout(function () {
                                lockJobsModal.destroy();
                            }, 60);
                        }
                    }
                ]
            };
            var lockJobsModal = cmnSvc.openModal("confirmation", dataObj);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#cancelJobs
         *
         * @description
         * It shows the confirmation modal to user, to confirm if the cancel action on selected jobs is final to proceed,
         * upon positive response a batch update API is called to update the same in DB.
         */
        function cancelJobs() {
            var dataObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgHeader: currentLangObj.OPTIMIZE_JOBS.MODAL.CHANGE_CANCEL_HEADER,
                msgList: [
                  currentLangObj.OPTIMIZE_JOBS.MODAL.CANCEL_JOBS_CONFIRMATION_MSG
                ],
                btnList: [
                    {
                        icon: "icon-circle-with-cross",
                        label: currentLangObj.COMMON.ACTIONS.NO,
                        class: "btn btnSecondary",
                        fn: function () {
                            cancelJobsModal.deactivate();
                            $timeout(function () {
                                cancelJobsModal.destroy();
                            }, 60);
                        }
                    },
                    {
                        icon: "icon-circle-with-tick",
                        label: currentLangObj.COMMON.ACTIONS.YES,
                        class: "btn btnPrimary",
                        fn: function () {
                            cmnSvc.loadingMode(true);
                            var dataObj = {
                                typeOfAction: "cancel"
                            };
                            performBatchAction(dataObj);
                            cancelJobsModal.deactivate();
                            $timeout(function () {
                                cancelJobsModal.destroy();
                            }, 60);
                        }
          }
        ]
            };
            var cancelJobsModal = cmnSvc.openModal("confirmation", dataObj);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#populateResourcesList
         *
         * @description
         * Upon valid date input this will populate the available resources for that date range.
         */
        function populateResourcesList() {
            vm.resourceList = [];
            vm.selectedPairList = [];
            vm.noPairsAvailable = "";
            vm.isNextSelectJobsButtonDisabled = true;
            vm.allPairResourcesChecked = false;
            vm.perfromOptimisationBtnClicked = true;
            if (isDateFilterInputValid()) {
                var getPairsResourceObj = {
                    start_date: vm.fromDate,
                    end_date: vm.toDate,
                    include: "mev,field_operator",
                    "fields[field_operator]": "id,name,working_hours"
                };
                setResourceTableHeaders();
                cmnSvc.loadingMode(true);
                service.getPairsListSvc(getPairsResourceObj).then(
                    function (pairResourceRes) {
                        cmnSvc.loadingMode(false);
                        for (var i = 0; i < pairResourceRes.length; i++) {
                            resourcesWorkingHoursStyle(pairResourceRes[i]);
                        }
                        if (pairResourceRes.length == 0) {
                            vm.noPairsAvailable =
                                currentLangObj.OPTIMIZE_JOBS.NO_PAIRS_AVAIALBLE_MSG;
                        }
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#selectAllPairResources
         *
         * @description
         * Selects all resources in resource list view of Optimize jobs view.
         */
        function selectAllPairResources() {
            vm.allPairResourcesChecked = !vm.allPairResourcesChecked;

            if (vm.allPairResourcesChecked) {
                for (var i = 0; i < vm.resourceList.length; i++) {
                    vm.resourceList[i].isChecked = vm.allPairResourcesChecked;
                    vm.selectedPairList.push(vm.resourceList[i].pairId);
                }
                vm.isNextSelectJobsButtonDisabled = false;
            } else {
                for (var i = 0; i < vm.resourceList.length; i++) {
                    vm.resourceList[i].isChecked = vm.allPairResourcesChecked;
                }
                vm.selectedPairList = [];
                vm.isNextSelectJobsButtonDisabled = true;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#togglePairResourceSelection
         *
         * @param {Object} pairResource Contains the resource object
         *
         * @description
         * Toggles the checked state of passed resource in the argument in resource list view of Optimize jobs view.
         */
        function togglePairResourceSelection(pairResource) {
            pairResource.isChecked = !pairResource.isChecked;

            vm.allPairResourcesChecked = vm.resourceList.every(function (itm) {
                return itm.isChecked;
            });

            if (
                pairResource.isChecked &&
                vm.selectedPairList.indexOf(pairResource.pairId) < 0
            ) {
                vm.selectedPairList.push(pairResource.pairId);
            } else if (!pairResource.isChecked) {
                var index = vm.selectedPairList.indexOf(pairResource.pairId);
                vm.selectedPairList.splice(index, 1);
            }

            if (vm.selectedPairList.length > 0) {
                vm.isNextSelectJobsButtonDisabled = false;
            } else {
                vm.isNextSelectJobsButtonDisabled = true;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#selectAllJobsByDate
         *
         * @param {string} dateKey Contains the date key on which jobs are grouped under accordions
         *
         * @description
         * Selects all jobs for a particular date, grouped in an accordion.
         */
        function selectAllJobsByDate(dateKey) {
            $timeout(function () {
                var toggleStatus = vm.isAllJobsSelected[dateKey];

                //Deletes the hash from object if its not checked
                if (!toggleStatus) {
                    delete vm.isAllJobsSelected[dateKey];
                    var dateInMs = cmnSvc.getEpochTimeInMs(dateKey);
                    var dateString = moment(dateInMs).format("YYYY-MM-DD");
                    var dateIndex = vm.indivSelectedDateGroupForJobs.findIndex(function (
                        el
                    ) {
                        return el == dateString;
                    });
                    if (dateIndex > -1) {
                        vm.indivSelectedDateGroupForJobs.splice(dateIndex, 1);
                    }
                } else {
                    var selectedDate = cmnSvc.getEpochTimeInMs(dateKey);
                    var stringifiedDate = moment(selectedDate).format("YYYY-MM-DD");
                    vm.indivSelectedDateGroupForJobs.push(stringifiedDate);
                }

                //Update individual jobs selection status
                for (var index in vm.jobs) {
                    if (vm.jobs[index].key == dateKey) {
                        var jobsList = vm.jobs[index].data;
                        break;
                    }
                }
                for (var index = 0, len = jobsList.length; index < len; index++) {
                    var jobObj = jobsList[index];
                    jobObj.isSelected = toggleStatus;
                    if (toggleStatus) {
                        vm.indivSelectedJobs.push({
                            jobId: jobObj.jobId
                        });
                    } else {
                        var jobIndex = vm.indivSelectedJobs.findIndex(function (prop) {
                            return prop.jobId == jobObj.jobId;
                        });
                        if (jobIndex > -1) {
                            vm.indivSelectedJobs.splice(jobIndex, 1);
                        }
                    }
                }

                if (Object.keys(vm.isAllJobsSelected).length > 0) {
                    vm.isActionAllowed = true;
                } else {
                    vm.isActionAllowed = false;
                }
            })
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#optionToggled
         *
         * @param {string} dateKey Contains the date key on which the jobs are grouped under accordions
         * @param {Object} job Contains the job for which the selection is to be toggled
         * @param {boolean} isClickedOnJobRow Contains if user has clicked on row to select job
         *
         * @description
         * Toggles the selection of a job within an accordion, if all the jobs within an accordion is selected,
         * this will update the select all status for that accordion, similarly, if all the jobs of an accordion is selected,
         * and user toggles the checked status of on job this will update the status of select all.
         */
        function optionToggled(dateKey, job, isClickedOnJobRow) {
            $timeout(function () {
                if (isClickedOnJobRow && cmnSvc.isObjPresent(job)) {
                    job.isSelected = !job.isSelected;
                }

                for (var index in vm.jobs) {
                    if (vm.jobs[index].key == dateKey) {
                        var jobData = vm.jobs[index].data;
                        //Updates select all checkbox
                        vm.isAllJobsSelected[dateKey] = jobData.every(function (itm) {
                            return itm.isSelected;
                        });

                        if (!vm.isAllJobsSelected[dateKey]) {
                            var dateInMs = cmnSvc.getEpochTimeInMs(dateKey);
                            var dateString = moment(dateInMs).format("YYYY-MM-DD");
                            var dateIndex = vm.indivSelectedDateGroupForJobs.findIndex(function (
                                el
                            ) {
                                return el == dateString;
                            });
                            if (dateIndex > -1) {
                                vm.indivSelectedDateGroupForJobs.splice(dateIndex, 1);
                            }
                        }
                        //Updates individual selection
                        for (var index = jobData.length - 1; index >= 0; index--) {
                            var itm = jobData[index];
                            if (itm.isSelected) {
                                var selectedJobs = {};
                                selectedJobs.jobId = itm.jobId;

                                var jobIndex = vm.indivSelectedJobs.findIndex(function (prop) {
                                    return prop.jobId == itm.jobId;
                                });
                                //Checks if the job is already present in array
                                if (jobIndex < 0) {
                                    vm.indivSelectedJobs.push(selectedJobs);
                                }
                            } else {
                                var jobIndex = vm.indivSelectedJobs.findIndex(function (prop) {
                                    return prop.jobId == itm.jobId;
                                });
                                if (jobIndex > -1) {
                                    vm.indivSelectedJobs.splice(jobIndex, 1);
                                }
                            }
                        }
                        break;
                    }
                }

                if (vm.indivSelectedJobs.length > 0) {
                    vm.isActionAllowed = true;
                } else {
                    vm.isActionAllowed = false;
                }
            })
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#autoscheduleJobs
         *
         * @description
         * It shows the confirmation modal to user, to confirm if the autoschedule action for all the jobs is final to proceed,
         * upon positive response a batch update API is called.
         * If user has a selection of jobs, this method will show confirmation modal to check if the user is willing to perform any
         * batch action or the autoscheduling.
         */
        function autoscheduleJobs() {
            if (vm.isActionAllowed) {
                var dataObj = {
                    msgList: [
            currentLangObj.OPTIMIZE_JOBS.MODAL
              .AUTOSCHEDULE_WITH_SELECTED_JOBS_CONFIRMATION_MSG
          ],
                    noBtn: function () {
                        unselectAll();
                        isAllJobsAreLocked();
                    }
                };
                cmnSvc.openModal("alert", undefined, dataObj);
            } else {
                isAllJobsAreLocked();
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#resetToDate
         *
         * @description
         * Resets date limits and TO date value and mark the filter button as disabled.
         */
        function resetToDate() {
            var isValidDate = cmnSvc.validateDateTimeFormat(vm.fromDate, 'YYYY-MM-DD');
            vm.isFilterBtnDisabled = true;
            if (isValidDate) {
                vm.toMinDateLimit = defaultMinDateLimit;
                vm.fromMinDateLimit = defaultMinDateLimit;
                vm.fromMaxDateLimit = defaultMaxDateLimit;
                vm.toMaxDateLimit = "";
                vm.toDate = "";
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#documentClickHandler
         *
         * @description
         * This method is triggered upon click event and hides the menu overlay if the click event occurred outside of the priority selection dropdown
         */
        var documentClickHandler = function (event) {
            var element = document.querySelector(".priorityMenu");
            var reasonElementCSS = ["fetchFailedReasons", "fetchSolvedReasons"];
            var eventOutsideTarget =
                element !== event.target && 0 === $(element).find(event.target).length;
            if (eventOutsideTarget) {
                $timeout(function () {
                    vm.menuOpened = false;
                    vm.misc.isPriorityMenuOpen = false;
                });
            }
            if (!!event.target.parentNode) {
                var eventElementCSSArray = event.target.parentNode.className.split(" ");
                var isClickedToFetchReason = reasonElementCSS.every(function (elem) {
                    return elem.indexOf(eventElementCSSArray) >= 0;
                });
                if (!isClickedToFetchReason) {
                    vm.reason = {};
                }
            }
        };

        /**
         * @ngdoc method
         * @name autoScheduleViewController#displayTab
         *
         * @param {string} tabName Contains the tab name user wish to see
         *
         * @description
         * It changes the view between performing optimisation and optimisation history view.
         */
        function displayTab(tabName) {
            for (var item in vm.misc.isListViewActive) {
                if (vm.misc.isListViewActive.hasOwnProperty(item)) {
                    if (item == tabName) {
                        vm.misc.isListViewActive[item] = true;
                        vm.misc.currentSelectedStatusTab = item;
                        vm.optimiseJobHistory = {
                            processing: [],
                            solved: [],
                            failed: []
                        };
                        var optimiseJobHistoryObj = {
                            processing: [],
                            solved: [],
                            failed: []
                        };
                        vm.defaultDatepickerMonth = moment().add(2, "day").format("YYYY-MM-DD");
                    } else {
                        vm.misc.isListViewActive[item] = false;
                    }
                }
            }
            resetAutoscheduleSelection();
            if (tabName == "autoscheduleHistoryView") {
                vm.fetchAutoscheduleHistoryCounts("processing");
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#fetchJobListForOptimiseHistory
         *
         * @param {string} key Contains the key of accordion i.e enforcement date
         * @param {string} requestStatus Contains optimisation request status
         *
         * @description
         * It toggles the date accordion view state and calls API to fetch list of job ids.
         */
        function fetchJobListForOptimiseHistory(key, requestStatus) {
            if (vm.misc.accordion != key) {
                vm.misc.accordion = key;
                var dateObjs = vm.optimiseJobHistory[requestStatus];

                for (var dateKey in dateObjs) {
                    if (key == dateObjs[dateKey].accordionKey) {
                        var index = vm.optimiseJobHistory[requestStatus].findIndex(function (
                            el
                        ) {
                            return el.actualDate == dateObjs[dateKey].actualDate;
                        });

                        if (!cmnSvc.isObjPresent(
                                vm.optimiseJobHistory[requestStatus][index].data
                            )) {
                            fetchAutoscheduleHistoryJobs(
                                requestStatus,
                                dateObjs[dateKey].actualDate
                            );
                        }
                        break;
                    }
                }
            } else {
                vm.misc.accordion = null;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#fetchJobListForProcessedHistory
         *
         * @param {string} key Contains the key of accordion i.e enforcement date
         * @param {string} requestStatus Contains optimisation request status
         * @param {string} sectionName Contains history section name
         *
         * @description
         * It fetches the job list for already processed optimisation history. It lists the Assigned and Unassigned jobs according to the section specified.
         */
        function fetchJobListForProcessedHistory(key, requestStatus, sectionName) {
            if (vm.misc.accordion != key) {
                vm.misc.accordion = key;
                var dateObjs = vm.optimiseJobHistory[requestStatus];

                for (var dateKey in dateObjs) {
                    if (key == dateObjs[dateKey].accordionKey) {
                        var index = vm.optimiseJobHistory[requestStatus].findIndex(function (
                            el
                        ) {
                            return el.actualDate == dateObjs[dateKey].actualDate;
                        });

                        if (!cmnSvc.isObjPresent(
                                vm.optimiseJobHistory[requestStatus][index].data
                            )) {
                            fetchProcessedAutoscheduleHistoryJobs(
                                dateObjs[dateKey].actualDate,
                                sectionName
                            );
                        }
                        break;
                    }
                }
            } else {
                vm.misc.accordion = null;
            }
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#fetchAutoscheduleHistoryCounts
         *
         * @param {string} autoscheduleType Contains the autoschedule type
         * @param {boolean} isDateFilterPresent Contains if date filter to consider
         *
         * @description
         * It fetches the optimisation history for the specified date range, if any, with the job status names passed.
         */
        function fetchAutoscheduleHistoryCounts(autoscheduleType, isDateFilterPresent) {
            var fetchObjDetails = {
                status: autoscheduleType
            };

            if (!isDateFilterPresent) {
                fetchObjDetails["count_only"] = true;
            }

            //Validation for date
            if (isDateFilterPresent && isOptimisationHistoryDatesValid()) {
                vm.optmisationHistoryBtnClicked = true;
                fetchObjDetails["start_date"] = vm.fromDate;
                fetchObjDetails["end_date"] = vm.toDate;
            } else if(isDateFilterPresent){
                vm.optmisationHistoryBtnClicked = true;
                return;
            }

            autoscheduleType.split(",").forEach(function (elem) {
                vm.optimiseJobHistory[elem] = [];
                optimiseJobHistoryObj[elem] = [];
                vm.optimiseHistorySectionBlock[elem] = true;
            });

            cmnSvc.loadingMode(true);
            service.getAutoscheduleHistoryCountSvc(fetchObjDetails).then(
                function (jobsRes) {
                    cmnSvc.loadingMode(false);
                    for (var jobStatus in jobsRes) {
                        populateJobsCountInfo(vm.optimiseJobHistory[jobStatus], jobsRes[jobStatus]);
                    }

                    for (var objKey in vm.optimiseJobHistory) {
                        vm.optimiseJobHistory[objKey].forEach(function (obj) {
                            obj["accordionKey"] = obj.key + objKey;
                        });
                    }
                },
                function (err) {
                    cmnSvc.loadingMode(false);
                    cmnSvc.processErrorAndShowModal(err);
                }
            );
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#gotoJobDetails
         *
         * @param {integer} jobId Contains job id
         *
         * @description
         * Opens the specified job details in a tab.
         */
        function gotoJobDetails(jobId) {
            rootSvc.goToPage("root.job_detail", jobId, undefined, jobId, true);
        }

        /**
         * @ngdoc method
         * @name autoScheduleViewController#fetchReason
         *
         * @param {integer} autoscheduleReqId Contains autoschedule record id
         * @param {integer} jobId Contains job ids
         *
         * @description
         * Opens the specified job details in a tab.
         */
        function fetchReason(autoscheduleReqId, jobIds, event) {
            vm.loadReasonsForReq[autoscheduleReqId] = {};
            vm.loadReasonsForReq[autoscheduleReqId].isLoading = true;
            service.getAutoscheduleJobReasonSvc(autoscheduleReqId).then(
                function (rs) {
                    vm.reason = {};
                    vm.reason[autoscheduleReqId] = rs;
                    vm.loadReasonsForReq[autoscheduleReqId].isLoading = false;
                },
                function (err) {
                    vm.loadReasonsForReq[autoscheduleReqId].isLoading = false;
                    vm.reason[autoscheduleReqId] = "";
                }
            );
        }
        /* ======================================== Private Methods ========================================= */
        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#getJobs
         *
         * @param {string} fromDate Contains start enforcement date of job
         * @param {string} toDate Contains end enforcement date of job
         *
         * @description
         * Function to get jobs list from server based on start enforcement date and end enforcement date
         */
        function getDatewiseJobCount(fromDate, toDate) {
            if (cmnSvc.isObjPresent(fromDate) && cmnSvc.isObjPresent(toDate)) {
                vm.noJobsAvailable = "";
                var getJobsDataObj = {
                    status: validJobStatusForAutoSchedule,
                    start_enforcement_date: moment(vm.fromDate).format("YYYY-MM-DD"),
                    end_enforcement_date: moment(vm.toDate).format("YYYY-MM-DD")
                };
                cmnSvc.loadingMode(true);
                service.getDatewiseJobsCountSvc(getJobsDataObj).then(
                    function (jobsRes) {
                        cmnSvc.loadingMode(false);
                        vm.jobs = []; //Removes all existing jobs from controller variable
                        populateJobsCountInfo(vm.jobs, jobsRes);

                        if (!cmnSvc.isObjPresent(jobsRes)) {
                            vm.noJobsAvailable =
                                currentLangObj.OPTIMIZE_JOBS.NO_JOBS_AVAIALBLE_MSG;
                        }
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#getJobs
         *
         * @param {string} fromDate Contains start enforcement date of job
         * @param {string} toDate Contains end enforcement date of job
         *
         * @description
         * Function to get jobs list from server based on start enforcement date and end enforcement date
         */
        function getJobs(fromDate, toDate) {
            if (cmnSvc.isObjPresent(fromDate) && cmnSvc.isObjPresent(toDate)) {
                vm.noJobsAvailable = "";
                var getJobsDataObj = {
                    status: validJobStatusForAutoSchedule,
                    start_enforcement_date: fromDate,
                    end_enforcement_date: toDate,
                    include: "pair,auto_scheduled,zone",
                    "fields[location]": "id,name,location_type"
                };
                cmnSvc.loadingMode(true);
                service.getJobsListSvc(getJobsDataObj).then(
                    function (jobsRes) {
                        cmnSvc.loadingMode(false);
                        jobListResp = jobsRes;
                        populateJobsObj(jobsRes);
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#fetchAutoscheduleHistoryJobs
         *
         * @param {string} optimisationStatus Contains the status of optimisation, e.g - processing
         * @param {string} optimisationDate Contains date of optimisation
         *
         * @description
         * Function to fetch list of Processing jobs.
         */
        function fetchAutoscheduleHistoryJobs(
            optimisationStatus,
            optimisationDate
        ) {
            var fetchObjDetails = {
                status: optimisationStatus,
                created_date: optimisationDate
            };

            cmnSvc.loadingMode(true);
            service.getAutoscheduleHistorySvc(fetchObjDetails).then(
                function (rs) {
                    cmnSvc.loadingMode(false);
                    for (var key in rs) {
                        for (var index = 0, len = rs[key].length; index < len; index++) {
                            var jobObj = rs[key][index];

                            var objIndex = vm.optimiseJobHistory[
                                optimisationStatus
                                ].findIndex(function (el) {
                                return el.actualDate == optimisationDate;
                            });

                            vm.optimiseJobHistory[optimisationStatus][objIndex].data.push(
                                jobObj
                            );
                        }
                    }
                },
                function (err) {
                    cmnSvc.loadingMode(false);
                    cmnSvc.processErrorAndShowModal(err);
                }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#fetchProcessedAutoscheduleHistoryJobs
         *
         * @param {string} optimisationDate Contains date of optimisation
         * @param {string} sectionName Contains the name of section e.g - Assigned, Unassigned
         *
         * @description
         * Function to fetch list of jobs according to the user choice of section.
         */
        function fetchProcessedAutoscheduleHistoryJobs(
            optimisationDate,
            sectionName
        ) {
            var fetchObjDetails = {
                status: "solved,failed",
                section: sectionName,
                created_date: optimisationDate
            };
            var optimisationStatus = sectionName == "assigned" ? "solved" : "failed";

            cmnSvc.loadingMode(true);
            service.getAutoscheduleHistorySvc(fetchObjDetails).then(
                function (rs) {
                    cmnSvc.loadingMode(false);
                    for (var key in rs) {
                        for (var index = 0, len = rs[key].length; index < len; index++) {
                            var jobObj = rs[key][index];

                            var objIndex = vm.optimiseJobHistory[
                                optimisationStatus
                                ].findIndex(function (el) {
                                return el.actualDate == optimisationDate;
                            });

                            vm.optimiseJobHistory[optimisationStatus][objIndex].data.push(
                                jobObj
                            );
                        }
                    }
                },
                function (err) {
                    cmnSvc.loadingMode(false);
                    cmnSvc.processErrorAndShowModal(err);
                }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#populateJobsCountInfo
         *
         * @param {Object} jobsRes Contains jobs list retrieved from server
         *
         * @description
         * Function to group jobs according to date and number of count
         */
        function populateJobsCountInfo(list, jobsRes) {
            if (cmnSvc.isObjPresent(jobsRes)) {
                vm.isJobsPresent = true;
                for (var key in jobsRes) {
                    var dateStr = moment(key, "YYYY-MM-DD")
                        .unix()
                        .toString();
                    list.push({
                        key: dateStr,
                        count: jobsRes[key],
                        actualDate: key,
                        data: []
                    });
                }
            } else {
                vm.isJobsPresent = false;
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#populateJobsObj
         *
         * @param {Object} jobsRes Contains jobs list retrieved from server
         *
         * @description
         * Function to group jobs according to date and process the jobs and populate controller jobs variable
         */
        function populateJobsObj(jobsRes) {
            if (jobsRes.length > 0) {
                vm.isJobsPresent = true;
            } else {
                vm.isJobsPresent = false;
            }

            for (var i = 0; i < jobsRes.length; i++) {
                var formattedJob = jobsRes[i];
                var dateStr = moment(formattedJob.date, "YYYY-MM-DD")
                    .unix()
                    .toString();
                for (
                    var jobIndex = 0, length = vm.jobs.length; jobIndex < length; jobIndex++
                ) {
                    var jobInfo = vm.jobs[jobIndex];
                    if (
                        vm.indivSelectedDateGroupForJobs.indexOf(formattedJob.date) > -1
                    ) {
                        formattedJob.isSelected = true;
                    }
                    if (jobInfo.key == dateStr) {
                        jobInfo.data.push(formattedJob);
                    }
                }
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#getFormattedJobIdList
         *
         * @param {Array} jobList Contains selected job ids
         *
         * @description
         * Processes the jobs list array passed in arguments to retrive only job ids as an array
         *
         * @returns {Array} The comma separated job ids in an array
         */
        function getFormattedJobIdList(jobList) {
            var processedJobList = [];
            for (var index = 0, len = jobList.length; index < len; index++) {
                var jobObj = jobList[index];
                processedJobList.push(jobObj.jobId);
            }
            return processedJobList;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#isAllJobsAreLocked
         *
         * @description
         * This will call an API to check if all the jobs within selected date range are locked or not.
         */
        function isAllJobsAreLocked() {
            if (cmnSvc.isObjPresent(vm.fromDate) && cmnSvc.isObjPresent(vm.toDate)) {
                var jobsDetails = {
                    start_enforcement_date: moment(vm.fromDate).format("YYYY-MM-DD"),
                    end_enforcement_date: moment(vm.toDate).format("YYYY-MM-DD")
                };

                service.checkJobsLockStatusSvc(jobsDetails).then(
                    function (resp) {
                        if (resp.locked) {
                            var dataObj = {
                                msgList: [
                  currentLangObj.OPTIMIZE_JOBS.MODAL.ALL_LOCKED_JOBS_MSG
                ]
                            };
                            cmnSvc.openModal("information", undefined, dataObj);
                        } else {
                            confirmAndSendToAutoscheduler();
                        }
                    },
                    function (err) {
                        confirmAndSendToAutoscheduler();
                    }
                );
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#confirmAndSendToAutoscheduler
         *
         * @description
         * This will show confirmation modal to confirm autoschedule of all the jobs, and calls BE API to autoschedule
         */
        function confirmAndSendToAutoscheduler() {
            if (cmnSvc.isObjPresent(vm.fromDate) && cmnSvc.isObjPresent(vm.toDate)) {
                var dataObj = {
                    icon: "icon-alert",
                    iconClass: "changeModeIcon",
                    msgHeader: currentLangObj.OPTIMIZE_JOBS.MODAL.CHANGE_OPTIMIZE_HEADER,
                    msgList: [
            currentLangObj.OPTIMIZE_JOBS.MODAL.AUTOSCHEDULE_CONFIRMATION_MSG
          ],
                    btnList: [
                        {
                            icon: "icon-circle-with-cross",
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: "btn btnSecondary",
                            fn: function () {
                                autoscheduleActionModal.deactivate();
                                $timeout(function () {
                                    autoscheduleActionModal.destroy();
                                }, 60);
                            }
            },
                        {
                            icon: "icon-circle-with-tick",
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: "btn btnPrimary",
                            fn: function () {
                                autoscheduleActionModal.deactivate();
                                $timeout(function () {
                                    autoscheduleActionModal.destroy();
                                }, 60);
                                cmnSvc.loadingMode(true);
                                var jobsDetails = {
                                    start_enforcement_date: moment(vm.fromDate).format(
                                        "YYYY-MM-DD"
                                    ),
                                    end_enforcement_date: moment(vm.toDate).format("YYYY-MM-DD"),
                                    pair_ids: vm.selectedPairList,
                                    status: validJobStatusForAutoSchedule
                                };
                                service.autoscheduleJobsSvc(jobsDetails).then(
                                    function (resp) {
                                        cmnSvc.loadingMode(false);
                                        var dataObj = {
                                            msgList: ["Congratulations!", resp.message],
                                            okBtn: function () {
                                                activateViewTab("listView");
                                            }
                                        };
                                        cmnSvc.openModal("success", undefined, dataObj);
                                    },
                                    function (err) {
                                        var dataObj;
                                        cmnSvc.loadingMode(false);
                                        if (
                                            cmnSvc.isObjPresent(err.failureCount) &&
                                            cmnSvc.isObjPresent(err.successCount)
                                        ) {
                                            var invalidJobs = getErrorJobIds(err.errors);
                                            var dataObj = {
                                                type: "modalWithErrorMsg",
                                                msgList: [
                          JSON.stringify(err.message),
                          currentLangObj.OPTIMIZE_JOBS.MODAL
                            .TOTAL_ERROR_JOBS_COUNT_MSG +
                            " " +
                            err.failureCount +
                            ", ",
                          currentLangObj.OPTIMIZE_JOBS.MODAL
                            .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                            " " +
                            err.successCount,
                          currentLangObj.OPTIMIZE_JOBS.MODAL
                            .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                          invalidJobs
                        ],
                                                okBtn: function () {}
                                            };
                                        } else {
                                            //FOR ANY OTHER ERROR
                                            var dataObj = {
                                                msgList: [JSON.parse(JSON.stringify(err.message))],
                                                okBtn: function () {}
                                            };
                                        }
                                        cmnSvc.openModal("error", undefined, dataObj);
                                    }
                                );
                            }
            }
          ]
                };
                var autoscheduleActionModal = cmnSvc.openModal("confirmation", dataObj);
            } else {
                var dataObj = {
                    msgList: [
            currentLangObj.OPTIMIZE_JOBS.MODAL.SELECT_DATES_VALIDATION_MSG
          ]
                };
                cmnSvc.openModal("alert", undefined, dataObj);
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#performBatchAction
         *
         * @param {Object} dataObj Contains the object which holds job ids and actions chosen
         *
         * @description
         * This will perform the batch action selected on jobs selected from list
         */
        function performBatchAction(batchActionDataObj) {
            var requestObj = {
                job_ids: getFormattedJobIdList(vm.indivSelectedJobs),
                batch_action: {},
                enforcement_dates: vm.indivSelectedDateGroupForJobs,
                status: validJobStatusForAutoSchedule
            };
            var batchActionMsgObj = {
                priority: {
                    actionName: "priority",
                    actionVal: batchActionDataObj.actionValue,
                    modalSuccessMsg: currentLangObj.OPTIMIZE_JOBS.MODAL.PRIORITY_CHANGE_SUCCESS_MSG +
                        batchActionDataObj.actionValue
                },
                unlock: {
                    actionName: "unlock",
                    actionVal: 0,
                    modalSuccessMsg: currentLangObj.OPTIMIZE_JOBS.MODAL.JOBS_UNLOCKED_SUCCESS_MSG
                },
                lock: {
                    actionName: "lock",
                    actionVal: 1,
                    modalSuccessMsg: currentLangObj.OPTIMIZE_JOBS.MODAL.JOBS_LOCKED_SUCCESS_MSG
                },
                cancel: {
                    actionName: "cancel",
                    actionVal: configHelper.statusCode.cancelled,
                    modalSuccessMsg: currentLangObj.OPTIMIZE_JOBS.MODAL.JOBS_CANCELLED_SUCCESS_MSG
                }
            };

            if (
                batchActionMsgObj[batchActionDataObj.typeOfAction].actionName ==
                "priority"
            ) {
                var priorityName = batchActionDataObj.actionValue;
                requestObj.batch_action = {
                    job_priority_id: configHelper.jobPriorityCode[priorityName]
                };
            } else if (
                batchActionMsgObj[batchActionDataObj.typeOfAction].actionName ==
                "unlock"
            ) {
                requestObj.batch_action = {
                    assigned_locked: 0
                };
            } else if (
                batchActionMsgObj[batchActionDataObj.typeOfAction].actionName == "lock"
            ) {
                requestObj.batch_action = {
                    assigned_locked: 1
                };
            } else if (
                batchActionMsgObj[batchActionDataObj.typeOfAction].actionName ==
                "cancel"
            ) {
                requestObj.batch_action = {
                    job_status_id: configHelper.statusCode.cancelled
                };
            } else {
                cmnSvc.loadingMode(false);
                var dataObj = {
                    msgList: [currentLangObj.OPTIMIZE_JOBS.MODAL.INVALID_SELECTION],
                    okBtn: function () {}
                };
                cmnSvc.openModal("error", undefined, dataObj);
                return;
            }

            service.updateJobsListSvc(requestObj).then(
                function (resp) {
                    cmnSvc.loadingMode(false);
                    if (resp.failureCount == 0) {
                        updateJobsAfterBatchAction(
                            vm.indivSelectedJobs,
                            batchActionMsgObj[batchActionDataObj.typeOfAction].actionName,
                            batchActionMsgObj[batchActionDataObj.typeOfAction].actionVal
                        );
                        var dataObj = {
                            msgList: [
                "Congratulations!",
                batchActionMsgObj[batchActionDataObj.typeOfAction]
                  .modalSuccessMsg
              ]
                        };
                        cmnSvc.openModal("success", undefined, dataObj);
                        unselectAll();
                    } else if (resp.failureCount > 0) {
                        var invalidJobs = getErrorJobIds(resp.errors);
                        var validJobs = getSuccessJobIds(
                            vm.indivSelectedJobs,
                            resp.successCount,
                            resp.errors
                        );
                        updateJobsAfterBatchAction(
                            validJobs,
                            batchActionMsgObj[batchActionDataObj.typeOfAction].actionName,
                            batchActionMsgObj[batchActionDataObj.typeOfAction].actionVal
                        );
                        var dataObj = {
                            type: "modalWithErrorMsg",
                            msgList: [
                JSON.stringify(resp.message),
                currentLangObj.OPTIMIZE_JOBS.MODAL.TOTAL_ERROR_JOBS_COUNT_MSG +
                  " " +
                  resp.failureCount + ", ",
                currentLangObj.OPTIMIZE_JOBS.MODAL
                  .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                  " " +
                  resp.successCount,
                currentLangObj.OPTIMIZE_JOBS.MODAL
                  .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                invalidJobs
              ],
                            okBtn: function () {
                                unselectAll();
                            }
                        };
                        cmnSvc.openModal("error", undefined, dataObj);
                    }
                },
                function (err) {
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
                currentLangObj.OPTIMIZE_JOBS.MODAL.TOTAL_ERROR_JOBS_COUNT_MSG +
                  " " +
                  err.failureCount +
                  ", ",
                currentLangObj.OPTIMIZE_JOBS.MODAL
                  .TOTAL_SUCCESS_JOBS_COUNT_MSG +
                  " " +
                  err.successCount,
                currentLangObj.OPTIMIZE_JOBS.MODAL
                  .FOLLOWING_JOBS_HAVE_ERROR_MSG,
                invalidJobs
              ],
                            okBtn: function () {}
                        };
                    } else {
                        //FOR ANY OTHER ERROR
                        var dataObj = {
                            msgList: [JSON.parse(JSON.stringify(err.message))],
                            okBtn: function () {}
                        };
                    }
                    cmnSvc.openModal("error", undefined, dataObj);
                }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#updateJobsAfterBatchAction
         *
         * @param {Array} selectedJobsList Contains selected list of jobs
         * @param {String} typeOfAction Contains type of action chosen by user
         * @param {String} actionChosen Contains action chosen from the set of batch action tab
         *
         * @description
         * This will update the reference of selected jobs as per the batch action chosen
         */
        function updateJobsAfterBatchAction(
            selectedJobsList,
            typeOfAction,
            actionChosen
        ) {
            if (typeOfAction == "priority") {
                for (var index in vm.jobs) {
                    var jobsList = vm.jobs[index].data;
                    for (
                        var jobIndex = 0, len = jobsList.length; jobIndex < len; jobIndex++
                    ) {
                        var jobObj = jobsList[jobIndex];
                        for (
                            var selectedJobIndex = 0, l = selectedJobsList.length; selectedJobIndex < l; selectedJobIndex++
                        ) {
                            var selectedJobObj = selectedJobsList[selectedJobIndex];
                            if (selectedJobObj.jobId == jobObj.jobId) {
                                jobObj.priority = actionChosen;
                            }
                        }
                    }
                }
            } else if (typeOfAction == "lock" || typeOfAction == "unlock") {
                for (var index in vm.jobs) {
                    var jobsList = vm.jobs[index].data;
                    for (
                        var jobIndex = 0, len = jobsList.length; jobIndex < len; jobIndex++
                    ) {
                        var jobObj = jobsList[jobIndex];
                        for (
                            var selectedJobIndex = 0, l = selectedJobsList.length; selectedJobIndex < l; selectedJobIndex++
                        ) {
                            var selectedJobObj = selectedJobsList[selectedJobIndex];
                            if (selectedJobObj.jobId == jobObj.jobId) {
                                jobObj.lock = actionChosen == 0 ? false : true;
                            }
                        }
                    }
                }
            } else if (typeOfAction == "cancel") {
                for (var index in vm.jobs) {
                    var jobsList = vm.jobs[index].data;
                    for (
                        var jobIndex = 0, len = jobsList.length; jobIndex < len; jobIndex++
                    ) {
                        var jobObj = jobsList[jobIndex];
                        for (
                            var selectedJobIndex = 0, l = selectedJobsList.length; selectedJobIndex < l; selectedJobIndex++
                        ) {
                            var selectedJobObj = selectedJobsList[selectedJobIndex];
                            if (selectedJobObj.jobId == jobObj.jobId) {
                                jobObj.status = "Cancelled";
                            }
                        }
                    }
                }
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#getErrorJobIds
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
            for (var errIndex in errMsg) {
                var errObj = errMsg[errIndex];
                jobListString = "#" + errObj.id + "- " + errObj.message;
                jobListObject.errorMsgList.push(jobListString);
            }
            return jobListObject;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#getSuccessJobIds
         *
         * @param {Array} selectedJobs Contains list of selected jobs in accordion
         * @param {Number} successCount Contains number of successful actions performed
         * @param {Array} errorList Contains list of error messages
         *
         * @description
         * This traverses on the error message and selected jobs to filter the jobs which are successful
         *
         * @returns {Array} Array containing the successful job ids
         */
        function getSuccessJobIds(selectedJobs, successCount, errorList) {
            var selectedJobList = angular.copy(selectedJobs);
            angular.forEach(errorList, function (errorJob) {
                var indexOfErrorJob = selectedJobs.findIndex(function (jobObj) {
                    return jobObj.jobId == errorJob.id;
                });
                selectedJobList.splice(indexOfErrorJob, 1);
            });
            return selectedJobList;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#unselectAll
         *
         * @description
         * This unchecks all the jobs selected in the accordion
         */
        function unselectAll() {
            vm.isAllJobsSelected = {};
            vm.indivSelectedJobs = [];
            vm.indivSelectedDateGroupForJobs = [];
            vm.isActionAllowed = false;

            for (var index in vm.jobs) {
                var jobData = vm.jobs[index].data;
                for (
                    var jobIndex = 0, len = jobData.length; jobIndex < len; jobIndex++
                ) {
                    var itm = jobData[jobIndex];
                    itm.isSelected = false;
                }
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#setDateFilterWatcher
         *
         * @description
         * Sets watcher on fromDate and toDate group
         */
        function setDateFilterWatcher() {
            $scope.$watchGroup(["vm.fromDate", "vm.toDate"], function (
                newFilterDateValues,
                oldFilterDateValues,
                scope
            ) {
                setFilterDateRange(newFilterDateValues);
                
                if(vm.misc.isListViewActive.autoscheduleView && vm.perfromOptimisationBtnClicked) {
                    isDateFilterInputValid();
                    vm.resourceList = [];
                } else if (vm.misc.isListViewActive.autoscheduleHistoryView && vm.optmisationHistoryBtnClicked) {
                    isOptimisationHistoryDatesValid();
                }
            });
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#setFilterDateRange
         *
         * @param {Array} newFilterDateValues Contains the date values of from and to date
         *
         * @description
         * Enables the valid date range on the basis of required difference between date range.
         */
        function setFilterDateRange(newFilterDateValues) {
            var fromDateMomentObj, toDateMomentObj;
            var isValidFromDate = cmnSvc.validateDateTimeFormat(vm.fromDate, 'YYYY-MM-DD');

            if (!isValidFromDate) {
                vm.isFilterBtnDisabled = true;
                return;
            }

            if (
                cmnSvc.isObjPresent(newFilterDateValues[0]) &&
                !cmnSvc.isObjPresent(newFilterDateValues[1])
            ) {
                //Only from date value given set to date value filter
                fromDateMomentObj = moment(vm.fromDate, "YYYY-MM-DD");
                toDateMomentObj = fromDateMomentObj.add(
                    vm.requiredDiffDateRange - 1,
                    "day"
                );
                vm.toMaxDateLimit = toDateMomentObj.toString();
                vm.toMinDateLimit = moment(vm.fromDate, "YYYY-MM-DD").toString();
                //Change the default month as per start date selection
                vm.defaultDatepickerMonth = vm.fromDate;
            } else if (!cmnSvc.isObjPresent(newFilterDateValues[0]) &&
                !cmnSvc.isObjPresent(newFilterDateValues[1])
            ) {
                vm.toMinDateLimit = defaultMinDateLimit;
                vm.fromMinDateLimit = defaultMinDateLimit;
                vm.fromMaxDateLimit = defaultMaxDateLimit;
                vm.toMaxDateLimit = "";
            }

            if (
                cmnSvc.isObjPresent(newFilterDateValues[0]) &&
                cmnSvc.isObjPresent(newFilterDateValues[1])
            ) {
                vm.isFilterBtnDisabled = false;
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#isOptimisationHistoryDatesValid
         *
         * @description
         * Validates the date range if the date range has been selected within required difference between date range 
         * in optimisation history page.
         */
        function isOptimisationHistoryDatesValid() {
            var filterDatesDiffCount, fromDateMomentObj, toDateMomentObj;
            vm.isFilterBtnDisabled = true;
            
            if (!cmnSvc.isObjPresent(vm.toDate)) {
                vm.isToDatePresent = false;
                return false;
            } else {
                vm.isToDatePresent = true;
            }

            toDateMomentObj = moment(vm.toDate);
            fromDateMomentObj = moment(vm.fromDate);
            filterDatesDiffCount = toDateMomentObj.diff(fromDateMomentObj, "days");

            if (!moment(vm.fromDate, "YYYY-MM-DD", true).isValid()) {
                vm.isFromDateFormatValid = false;
                return false;
            } else {
                vm.isFromDateFormatValid = true;
            }

            if (!moment(vm.toDate, "YYYY-MM-DD", true).isValid()) {
                vm.isToDateFormatValid = false;
                return false;
            } else {
                vm.isToDateFormatValid = true;
            }

            if (filterDatesDiffCount < 0) {
                vm.isDateDiffPositive = false;
                return false;
            } else {
                vm.isDateDiffPositive = true;
            }
            
            vm.isFilterBtnDisabled = false;
            return true;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#isDateFilterInputValid
         *
         * @description
         * Validates the date range if the date range has been selected within required difference between date range
         * or the dates format are valid or not, and accordingly this will show error messages or disables the actions.
         */
        function isDateFilterInputValid() {
            var isValid = true;
            if (cmnSvc.isObjPresent(vm.fromDate) && cmnSvc.isObjPresent(vm.toDate)) {
                var filterDatesDiffCount, fromDateMomentObj, toDateMomentObj;
                vm.isToDatePresent = true;

                toDateMomentObj = moment(vm.toDate);
                fromDateMomentObj = moment(vm.fromDate);
                filterDatesDiffCount = toDateMomentObj.diff(fromDateMomentObj, "days");

                if (
                    fromDateMomentObj.isAfter(currentDate) &&
                    toDateMomentObj.isAfter(currentDate)
                ) {
                    vm.isValidDateSelected = true;
                    if (filterDatesDiffCount > vm.requiredDiffDateRange - 1) {
                        vm.isDateRangeValid = false;
                        isValid = false;
                    } else {
                        vm.isDateRangeValid = true;
                    }

                    if (filterDatesDiffCount < 0) {
                        vm.isDateDiffPositive = false;
                        isValid = false;
                    } else {
                        vm.isDateDiffPositive = true;
                    }
                } else {
                    vm.isValidDateSelected = false;
                    isValid = false;
                }

                if (!moment(vm.fromDate, "YYYY-MM-DD", true).isValid()) {
                    vm.isFromDateFormatValid = false;
                    isValid = false;
                } else {
                    vm.isFromDateFormatValid = true;
                }

                if (!moment(vm.toDate, "YYYY-MM-DD", true).isValid()) {
                    vm.isToDateFormatValid = false;
                    isValid = false;
                } else {
                    vm.isToDateFormatValid = true;
                }
            } else {
                isValid = false;
                vm.isFilterBtnDisabled = true;
                if (!cmnSvc.isObjPresent(vm.toDate)) {
                    vm.isToDatePresent = false;
                    vm.isToDateFormatValid = true;
                    vm.isDateRangeValid = true;
                    vm.isDateDiffPositive = true;
                }
            }
            
            vm.isFilterBtnDisabled = !isValid;
            return isValid;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#setResourceTableHeaders
         *
         * @description
         * It creates the resource table headers along with required css width.
         */
        function setResourceTableHeaders() {
            var numberOfDates, fromDateMomentObj, toDateMomentObj;
            vm.resourceTableColumnList = [];

            toDateMomentObj = moment(vm.toDate, "YYYY-MM-DD");
            fromDateMomentObj = moment(vm.fromDate, "YYYY-MM-DD");
            numberOfDates = toDateMomentObj.diff(fromDateMomentObj, "days") + 1;
            workingHourUnitWidth = 100 / 24;

            for (var i = 0; i < numberOfDates; i++) {
                fromDateMomentObj = moment(vm.fromDate, "YYYY-MM-DD");
                var headerDate = fromDateMomentObj.add(i, "day").format("YYYY-MM-DD");
                vm.resourceTableColumnList.push(headerDate);
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#resourcesWorkingHoursStyle
         *
         * @param {Object} resourceObj Contains available resource object
         *
         * @description
         * It populates FE object for resource object with required style changes for position of working hours block
         */
        function resourcesWorkingHoursStyle(resourceObj) {
            var fromDateStartDateDiff,
                startDate,
                WorkingHoursStyle,
                fromDateMomentObj,
                marginLeft,
                workingHoursWidth,
                workingHours,
                startTime;
            var originTime = moment("00:00", "hh:mm");
            var resourceData = angular.copy(resourceObj);

            for (
                var enforcementDateIndex = 0, len = vm.resourceTableColumnList.length; enforcementDateIndex < len; enforcementDateIndex++
            ) {
                var enforcementDate = vm.resourceTableColumnList[enforcementDateIndex];
                var day = moment(enforcementDate, "YYYY-MM-DD")
                    .format("dddd")
                    .toLowerCase();

                var startTime = moment(
                    resourceObj.fieldOperator.workingHours[day].workStart,
                    "hh:mm"
                );
                var duration = moment.duration(startTime.diff(originTime));
                var hours = parseInt(duration.asHours());
                var minutes = parseInt(duration.asMinutes()) - hours * 60;
                var startTimePosition = hours + minutes / 60;

                var endTime = moment(
                    resourceObj.fieldOperator.workingHours[day].workEnd,
                    "hh:mm"
                );
                var startEndDuration = moment.duration(endTime.diff(startTime));
                var startEndHours = parseInt(startEndDuration.asHours());
                var startEndMinutes =
                    parseInt(startEndDuration.asMinutes()) - startEndHours * 60;
                var workingHoursWidthDuration = startEndHours + startEndMinutes / 60;
                var startDateMomentObj = moment(enforcementDate, "YYYY-MM-DD");

                fromDateMomentObj = moment(vm.fromDate, "YYYY-MM-DD");
                fromDateStartDateDiff = startDateMomentObj.diff(
                    fromDateMomentObj,
                    "days"
                );
                marginLeft = startTimePosition * workingHourUnitWidth;
                if (workingHoursWidthDuration < 0) {
                    workingHoursWidthDuration = workingHoursWidthDuration + 24;
                }
                workingHoursWidth = workingHoursWidthDuration * workingHourUnitWidth;
                resourceData[enforcementDate] = {
                    workingHours: {
                        starTime: resourceObj.fieldOperator.workingHours[day].workStart || "",
                        endTime: resourceObj.fieldOperator.workingHours[day].workEnd || ""
                    },
                    workingHoursStyle: {
                        width: workingHoursWidth + "%",
                        left: marginLeft + "%"
                    }
                };

                if (!cmnSvc.isObjPresent(
                        resourceObj.fieldOperator.workingHours[day].workStart
                    ) &&
                    !cmnSvc.isObjPresent(
                        resourceObj.fieldOperator.workingHours[day].workEnd
                    )
                ) {
                    resourceData[enforcementDate] = {
                        workingHoursStyle: {
                            display: "none"
                        }
                    };
                }
            }
            vm.resourceList.push(resourceData);
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#resetAutoscheduleSelection
         *
         * @description
         * Resets the variable used in scope.
         */
        function resetAutoscheduleSelection() {
            vm.jobs = [];
            vm.isAllJobsSelected = {};
            vm.indivSelectedJobs = [];
            vm.indivSelectedDateGroupForJobs = [];
            vm.isActionAllowed = false;
            vm.menuOpened = false;
            vm.isResourceSelectionViewActive = true;
            vm.isJobSelectionViewActive = false;
            vm.fromDate = "";
            vm.toDate = "";
            vm.noPairsAvailable = "";
            vm.noJobsAvailable = "";
            vm.isDateRangeValid = true;
            vm.isFromDateFormatValid = true;
            vm.isToDatePresent = true;
            vm.isToDateFormatValid = true;
            vm.isValidDateSelected = true;
            vm.isDateDiffPositive = true;
            vm.isFilterBtnDisabled = true;
            vm.resourceTableColumnList = [];
            vm.resourceList = [];
            vm.selectedPairList = [];
            vm.allPairResourcesChecked = false;
            vm.isNextSelectJobsButtonDisabled = true;
            vm.optimiseJobHistory = {
                processing: [],
                solved: [],
                failed: []
            };
            optimiseJobHistoryObj = {
                processing: [],
                solved: [],
                failed: []
            };
            vm.optimiseHistorySectionBlock = {
                failed: false,
                solved: false
            };
            vm.reason = {};
            vm.loadReasonsForReq = {};
            vm.perfromOptimisationBtnClicked = false;
            vm.optmisationHistoryBtnClicked = false;
        }

        /**
         * @private
         * @ngdoc method
         * @name autoScheduleViewController#init
         *
         * @description
         * Initialization function for auto schedule view controller.
         */
        function init() {
            setDateFilterWatcher();

            $timeout(function () {
                angular
                    .element(document)
                    .find("body")
                    .on("click", documentClickHandler);
                angular
                    .element(document)
                    .find("aside")
                    .on("click", documentClickHandler);
            }, 1000);

            $scope.$on("$destroy", function () {
                angular
                    .element(document)
                    .find("body")
                    .off("click", documentClickHandler);
                angular
                    .element(document)
                    .find("aside")
                    .off("click", documentClickHandler);
            });
        }

        init();
    }
})();
