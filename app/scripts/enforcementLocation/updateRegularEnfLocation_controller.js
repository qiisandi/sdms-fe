/**
 * @ngdoc type
 * @name updateRegularEnfLocation
 * @module enforcementLocation
 *
 * @requires commonService
 * @requires enforcementLocationService
 * @requires eventsService
 * @requires $stateParams
 * @requires $translate
 * @requires translationHelper
 * @requires $scope
 * @requires $timeout
 * @requires rootService
 * @requires sessionService
 *
 * @description
 * This defines the constructor for updateRegularEnfLocation and stores object details to pass to tsDataTableDirective
 */

(function () {
    "use strict";

    angular
        .module("enforcementLocation")
        .controller("updateRegularEnfLocation", updateRegularEnfLocation);

    updateRegularEnfLocation.$inject = [
    "commonService",
    "enforcementLocationService",
    "eventsService",
    "$stateParams",
    "$translate",
    "translationHelper",
    "$scope",
    "$timeout",
    "rootService",
    "sessionService"
  ];

    /**
     * @ngdoc method
     * @name updateRegularEnfLocation#updateRegularEnfLocation
     *
     * @param {service} commonService Contains common utility service functions.
     * @param {service} enforcementLocationService Contains service functions that facilitate API interactions for enforcement location page
     * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered.
     * @param {service} $stateParams Built in service by Angular to provide state parameter support
     * @param {Object} $translate Built in service by Angular to provide language support
     * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
     * @param {Object} $scope Built in service by Angular that refers to the application model
     * @param {Object} $timeout Built in service by Angular to provide setTimeout support
     * @param {service} rootService Contains service functions that facilitate interaction for overall the application
     * @param {service} sessionService Contains service functions that facilitate session related interactions for enforcement location page
     *
     * @description
     * Defines constructor function for the enforcement location page controller
     */
    function updateRegularEnfLocation(
        commonService,
        enforcementLocationService,
        eventsService,
        $stateParams,
        $translate,
        translationHelper,
        $scope,
        $timeout,
        rootService,
        sessionService
    ) {
        var vm = this;
        vm.openSearchCol = openSearchCol;
        vm.closeSearchCol = closeSearchCol;
        vm.sortRecordsByCol = sortRecordsByCol;
        vm.selectAllLocations = selectAllLocations;
        vm.cancelSubmission = cancelSubmission;
        vm.submitListOfEnfLocations = submitListOfEnfLocations;
        vm.toggleSelection = toggleSelection;
        vm.editForm = editForm;
        vm.cancelEdit = cancelEdit;
        vm.loadMoreLocations = loadMoreLocations;

        /* ======================================== Var ==================================================== */
        vm.misc = {
            title: "ENFORCEMENT_LOCATIONS.REP_AUTOMATIC_JOB_CONFIGURATION",
            type: "enforcementLocations",
            list: [],
            permissions: {
                create: sessionService.userData.permissions["enforcement_backlog_generation"]
            },
            headerList: [
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "ENFORCEMENT_LOCATIONS.NAME_LABEL",
                    class: "nameLabel",
                    attrName: "name"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "ENFORCEMENT_LOCATIONS.LOCATION_TYPE_LABEL",
                    class: "locationTypeLabel",
                    attrName: "locationType"
                },
                {
                    hasSearch: true,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: true,
                    lbl: "ENFORCEMENT_LOCATIONS.CARPARK_CODE_LABEL",
                    class: "carparkCodeLabel",
                    attrName: "carparkCode"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "ENFORCEMENT_LOCATIONS.VISIT_SLOT_1_LABEL",
                    class: "visitSlot1Label",
                    attrName: "visitSlot1"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "ENFORCEMENT_LOCATIONS.VISIT_SLOT_2_LABEL",
                    class: "visitSlot2Label",
                    attrName: "visitSlot2"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "ENFORCEMENT_LOCATIONS.VISIT_SLOT_3_LABEL",
                    class: "visitSlot3Label",
                    attrName: "visitSlot3"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "ENFORCEMENT_LOCATIONS.ENFORCEMENT_DAYS_LABEL",
                    class: "enforcementDaysLabel",
                    attrName: "enforcementDays"
                },
                {
                    hasSearch: false,
                    isSearchOpen: false,
                    searchTerm: "",
                    hasAscendingDescending: false,
                    lbl: "ENFORCEMENT_LOCATIONS.CARPARK_ENF_WINDOWS_LABEL",
                    class: "carparkEnfWindowsLabel",
                    attrName: "carparkEnfWindows"
                }
            ],
            sortCol: {
                colName: "name",
                order: 0
            },
            searchCol: {
                name: {
                    searchTerm: ""
                },
                carparkCode: {
                    searchTerm: ""
                }
            },
            loadMoreLocations: {
                showLoadMore: false,
                isLoadingMoreLocations: false,
                loadMoreLocationsLbl: "MISC.LOAD_MORE"
            }
        };
        vm.allLocationsChecked = false;
        vm.isEditAllowed = false;
        vm.showAllLocationSelectionConfirmation = false;
        vm.allConfirmedChecked = false;
        vm.totalCount = 0;
        var selectedLocationList = [];
        var stopWatchingSearchTerms = {};
        var originalListOfSelectedLocations = [];
        var currentLangObj = translationHelper.getTranslationType($translate.use());
        var PAGE_SIZE = 150;
        var page_offset = 0;
        var isAllLocationsSelected = false;

        /* ======================================== Services =============================================== */
        var svc = enforcementLocationService;
        var cmnSvc = commonService;
        var evntSvc = eventsService;
        var stateParams = $stateParams;
        var rootSvc = rootService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#editForm
         *
         * @description
         * It enables the editability of the form fields.
         */
        function editForm() {
            vm.isEditAllowed = true;
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#cancelEdit
         *
         * @description
         * Resets the editability of the automatic job config form fields and any selection made by user.
         */
        function cancelEdit() {
            vm.isEditAllowed = false;
            vm.allConfirmedChecked = false;
            vm.showAllLocationSelectionConfirmation = false;
            vm.allLocationsChecked = isAllLocationsSelected;
            resetCheckboxSelections();
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#openSearchCol
         *
         * @param {String} colName Object containing the details of the header whose search feature has been triggered
         *
         * @description
         * Sets the column's search attribute to true so that the search input box is shown.
         * Also sets a watcher on the column's search terms to filter by entered search query
         */
        function openSearchCol(colName) {
            vm.misc.headerList.forEach(function (element) {
                if (element.attrName == colName.attrName) {
                    element.isSearchOpen = true;
                }
            });
            watchSearchTerms(colName);
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#closeSearchCol
         *
         * @requires {Object} colName Object containing the details of the header whose search option should be closed
         *
         * @description
         * If the given column's search input term is empty,
         * - the search attribute is set to false so that the search input box may be closed.
         * - the watcher on the column's search terms is removed
         * Else, the search input box is left to remain open.
         */
        function closeSearchCol(colName) {
            vm.misc.headerList.forEach(function (element) {
                if (
                    element.attrName == colName.attrName &&
                    (element.searchTerm == "" || element.searchTerm == null)
                ) {
                    element.isSearchOpen = false;
                    vm.misc.searchCol[element.attrName].searchTerm = "";
                }
            });

            if (cmnSvc.isObjPresent(stopWatchingSearchTerms[colName.attrName])) {
                stopWatchingSearchTerms[colName.attrName]();
            }
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#sortRecordsByCol
         *
         * @requires {string} colName Name of the column by which data list is to be sorted
         *
         * @descrption
         * Sorts the data list displayed by the given column name.
         * If the records are currently already sorted by the column, the sorting order is reversed.
         * Otherwise, the records are sorted in ascending order of the column.
         */
        function sortRecordsByCol(colName) {
            if (vm.misc.sortCol.colName == colName)
                vm.misc.sortCol.order = +!vm.misc.sortCol.order;
            else vm.misc.sortCol.order = 0;
            vm.misc.sortCol.colName = colName;
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#selectAllLocations
         *
         * @descrption
         * Toggles the select all checkbox for car park locations.
         */
        function selectAllLocations() {
            vm.allConfirmedChecked = false;

            isAllLocationsLoaded({
                isClickedOnSelectionCheckbox: true
            });

            if (vm.allLocationsChecked) {
                for (var i = 0; i < vm.misc.list.length; i++) {
                    vm.misc.list[i].isChecked = vm.allLocationsChecked;
                    if (vm.misc.list[i].isChecked && selectedLocationList.indexOf(vm.misc.list[i].id) < 0) {
                        selectedLocationList.push(vm.misc.list[i].id);
                    }
                }
            } else {
                for (var i = 0; i < vm.misc.list.length; i++) {
                    vm.misc.list[i].isChecked = vm.allLocationsChecked;
                }
                selectedLocationList = [];
            }
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#toggleSelection
         *
         * @param {Object} resource Contains the resource object
         *
         * @descrption
         * Toggles the selection of passed resource. It also checks if all the resources are being selected or not, and updated the select all checkbox accordingly.
         */
        function toggleSelection(resource) {
            resource.isChecked = !resource.isChecked;

            vm.allLocationsChecked = vm.misc.list.every(function (itm) {
                return itm.isChecked;
            });

            if (resource.isChecked && selectedLocationList.indexOf(resource.id) < 0) {
                selectedLocationList.push(resource.id);
            } else if (!resource.isChecked) {
                var index = selectedLocationList.indexOf(resource.id);
                selectedLocationList.splice(index, 1);
            }

            isAllLocationsLoaded();
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#cancelSubmission
         *
         * @descrption
         * It shows an alert modal to confirm if user wants to close the tab or not.
         */
        function cancelSubmission() {
            var dataObj = {
                msgList: [
          currentLangObj.ASSETS.MISC.TAB_CANCELLATION_CONFIRMATION_MESSAGE
        ],
                yesBtn: function () {
                    evntSvc.event_stateModified(3, stateParams.dataId);
                }
            };
            cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#submitListOfEnfLocations
         *
         * @descrption
         * It shows a confirmation modal to confirm, if user wants to save the selection or not. As per the user confirmation, this will save the selection of car park locations.
         */
        function submitListOfEnfLocations() {
            if (vm.misc.list.length != 0) {
                var dataObj = {
                    icon: "icon-alert",
                    iconClass: "changeModeIcon",
                    msgList: [currentLangObj.ENFORCEMENT_LOCATIONS.CONFIRMATION_MODAL_MSG],
                    btnList: [
                        {
                            icon: "icon-circle-with-cross",
                            label: currentLangObj.COMMON.ACTIONS.NO,
                            class: "btn btnSecondary",
                            fn: function () {
                                submitCarparksModal.deactivate();
                                $timeout(function () {
                                    submitCarparksModal.destroy();
                                }, 60);
                            }
                        },
                        {
                            icon: "icon-circle-with-tick",
                            label: currentLangObj.COMMON.ACTIONS.YES,
                            class: "btn btnPrimary",
                            fn: function () {
                                submitCarparksModal.deactivate();
                                $timeout(function () {
                                    submitCarparksModal.destroy();
                                }, 60);
                                if (vm.allConfirmedChecked) {
                                    var locationRequestObj = {
                                        is_all: vm.allLocationsChecked ? 1 : 0
                                    };
                                } else {
                                    var locationRequestObj = {
                                        location_ids: getListOfLocationCheckStatus()
                                    };
                                }
                                cmnSvc.loadingMode(true);
                                svc.updateExistingCarParksSvc(locationRequestObj).then(
                                    function (resp) {
                                        cmnSvc.loadingMode(false);

                                        originalListOfSelectedLocations = [];
                                        angular.copy(
                                            selectedLocationList,
                                            originalListOfSelectedLocations
                                        );

                                        vm.allLocationsChecked = resp.message.all_checked;
                                        isAllLocationsSelected = vm.allLocationsChecked;

                                        vm.isEditAllowed = false;
                                        vm.allConfirmedChecked = false;
                                        vm.showAllLocationSelectionConfirmation = false;

                                        var dataObj = {
                                            msgList: ["Congratulations!", currentLangObj.ENFORCEMENT_LOCATIONS.SUCCESS_MODAL_MSG]
                                        };
                                        cmnSvc.openModal("success", undefined, dataObj);
                                        evntSvc.event_stateModified(3, stateParams.dataId);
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
                var submitCarparksModal = cmnSvc.openModal("confirmation", dataObj);
            }
        }

        /**
         * @ngdoc method
         * @name updateRegularEnfLocation#loadMoreLocations
         *
         * @description
         * This will be called when user clicks on load more button. 
         * If the offset value reaches total number of location, we hide the load more bar.
         */     
        function loadMoreLocations() {
            if (vm.misc.loadMoreLocations.isLoadingMoreLocations) {
                return;
            }
            page_offset += PAGE_SIZE;

            if (page_offset > vm.totalCount) {
                return;
            }

            vm.misc.loadMoreLocations.isLoadingMoreLocations = true;
            vm.misc.loadMoreLocations.loadMoreLocationsLbl = "MISC.LOADING";
            getRegularEnforcementLocationsList();
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#watchSearchTerms
         *
         * @param {Object} header Object containing the details of the header whose column's search term needs to be watched
         *
         * @description
         * Starts a watcher to listen for changes in the given column's search term and update the search filter query when the watcher is triggered
         */
        function watchSearchTerms(header) {
            stopWatchingSearchTerms[header.attrName] = $scope.$watch(
                function ($scope) {
                    return header.searchTerm;
                },
                function (newValue, oldValue) {
                    updateSearchFilterQuery(header);
                }
            );
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#updateSearchFilterQuery
         *
         * @param {Object} header Object containing the details of the header whose search term needs to be factored into search query for data list
         *
         * @descrption
         * Updates the search filter query based on the given column's search term
         */
        function updateSearchFilterQuery(header) {
            // Validate that the modified search term is not empty in order to add it to the search query
            if (
                header.searchTerm != "" &&
                header.searchTerm != null &&
                header.searchTerm != undefined
            ) {
                if (header.attrName == "name") {
                    vm.misc.searchCol.name.searchTerm = header.searchTerm;
                } else if (header.attrName == "carparkCode") {
                    vm.misc.searchCol.carparkCode.searchTerm = header.searchTerm;
                }
            } else {
                header.searchTerm = "";
                vm.misc.searchCol[header.attrName].searchTerm = "";
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#getRegularEnforcementLocationsList
         *
         * @description
         * This will fetch list of car parks and already selected list of car parks.
         */
        function getRegularEnforcementLocationsList() {
            cmnSvc.loadingMode(true);
            var locationTypeObj = {
                enf_type: "regular_enforcement",
                limit: PAGE_SIZE,
                offset: page_offset
            };
            var regularEnforcementLocationsPromiseObj = svc
                .getRegularEnforcementLocationsListSvc(locationTypeObj)
                .then(
                    function (resp) {
                        cmnSvc.loadingMode(false);
                        vm.misc.loadMoreLocations.isLoadingMoreLocations = false;
                        vm.misc.loadMoreLocations.loadMoreLocationsLbl = "MISC.LOAD_MORE";
                        if (cmnSvc.isObjPresent(resp)) {
                            vm.totalCount = resp.totalCount;
                            page_offset = resp.offset;
                            if (vm.misc.list.length == 0) {
                                isAllLocationsSelected = resp.isAllSelected;
                                vm.allLocationsChecked = resp.isAllSelected;
                                vm.misc.list = resp.list;
                            } else {
                                // Update the all selection status if the view is **not** opened in edit mode
                                if (!vm.isEditAllowed) {
                                    isAllLocationsSelected = resp.isAllSelected;
                                    vm.allLocationsChecked = resp.isAllSelected;
                                }
                                for (var i = 0, len = resp.list.length; i < len; i++) {
                                    vm.misc.list.push(resp.list[i])
                                }
                            }
                            updateLocationSelection(resp.list);

                            if (vm.totalCount < page_offset + PAGE_SIZE) {
                                vm.misc.loadMoreLocations.showLoadMore = false;
                            } else if (vm.totalCount > PAGE_SIZE) {
                                vm.misc.loadMoreLocations.showLoadMore = true;
                            }
                        }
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

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#updateLocationSelection
         *
         * @param {Array} locations Contains the list of location objects
         *
         * @description
         * This will traverse the locations object and will check if the location is selected for auto job creation.
         */
        function updateLocationSelection(locations) {
            for (var i = 0, len = locations.length; i < len; i++) {
                var enfObj = locations[i];
                if (enfObj.isJobCarPark) {
                    originalListOfSelectedLocations.push(enfObj.id);
                    selectedLocationList.push(enfObj.id);
                }
            }

            updateCheckboxRef();
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#updateCheckboxRef
         *
         * @description
         * This will update the checkbox selection status as per the selection array maintained in controller.
         */
        function updateCheckboxRef() {
            if (vm.isEditAllowed && vm.showAllLocationSelectionConfirmation) {
                var isSelectAllPerformed = true;
                var isAllSelectedOptionsInEditMode = vm.allLocationsChecked;
            }

            if (isSelectAllPerformed) {
                for (var i = 0, len = vm.misc.list.length; i < len; i++) {
                    var locationElem = vm.misc.list[i];
                    locationElem.isChecked = isAllSelectedOptionsInEditMode;
                }
            } else {
                if (cmnSvc.isObjPresent(selectedLocationList) && cmnSvc.isObjPresent(vm.misc.list)) {
                    for (var i = 0, len = selectedLocationList.length; i < len; i++) {
                        var locationId = selectedLocationList[i];
                        var objIndex = vm.misc.list.findIndex(function (element) {
                            return element.id == locationId;
                        });
                        vm.misc.list[objIndex].isChecked = true;
                    }
                }

                for (var i = 0, len = vm.misc.list.length; i < len; i++) {
                    var locationElem = vm.misc.list[i];
                    if (selectedLocationList.findIndex(function (locationId) {
                            return locationElem.id == locationId;
                        }) == -1) {
                        locationElem.isChecked = false;
                    }
                }
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#resetCheckboxSelections
         *
         * @description
         * This will reset any checkbox selected by user when cancel option is pressed.
         */
        function resetCheckboxSelections() {
            selectedLocationList = [];
            angular.copy(
                originalListOfSelectedLocations,
                selectedLocationList
            );
            updateCheckboxRef();
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#isAllLocationsLoaded
         *
         * @description
         * This will ensure if all the locations are loaded by user by hitting Load More, we don't show the selection message anymore.
         */
        function isAllLocationsLoaded(source) {
            if (vm.misc.loadMoreLocations.showLoadMore && vm.allLocationsChecked) {
                // if load more button is visible that means not all locations are loaded yet
                vm.showAllLocationSelectionConfirmation = true;
            } else if (!vm.allLocationsChecked) {
                vm.showAllLocationSelectionConfirmation = false;
            }

            if (vm.misc.loadMoreLocations.showLoadMore && source && source.isClickedOnSelectionCheckbox) {
                vm.showAllLocationSelectionConfirmation = true;
            }
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#getListOfLocationCheckStatus
         *
         * @description
         * This will populate the location object as required for API call.
         */    
        function getListOfLocationCheckStatus() {
            var locationsObj = {
                selected: [],
                unselected: []
            };

            for (var i = 0, len = vm.misc.list.length; i < len; i++) {
                var location = vm.misc.list[i];
                if (location.isChecked) {
                    locationsObj.selected.push(location.id);
                } else {
                    locationsObj.unselected.push(location.id);
                }
            }

            return locationsObj;
        }

        /**
         * @private
         * @ngdoc method
         * @name updateRegularEnfLocation#init
         *
         * @description
         * Initialization function for `updateRegularEnfLocation`.
         * Triggers the function to retrieve car parks location list.
         */
        function init() {
            var stateParamsProcessed = stateParams.dataId;
            var obj = {
                lbl: currentLangObj.ENFORCEMENT_LOCATIONS.REP_AUTOMATIC_JOB_CONFIGURATION,
                dataId: stateParams.dataId
            };
            evntSvc.event_stateModified(5, obj);
            getRegularEnforcementLocationsList();
        }

        init();
    }
})();
