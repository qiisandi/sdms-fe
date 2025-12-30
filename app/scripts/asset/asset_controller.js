/**
 * @ngdoc type
 * @name assetController
 * @module asset
 *
 * @requires commonService
 * @requires assetService
 * @requires eventsService
 * @requires $scope
 * @requires $timeout
 * @requires $state
 * @requires rootService
 * @requires sessionService
 *
 * @description
 * This defines the constructor for assetController and stores object details to pass to tsDataTableDirective
 * depending on the type of asset listing view currently active tab.
 */

(function () {
    "use strict";

    angular.module("asset").controller("assetController", assetController);

    assetController.$inject = [
    "commonService",
    "assetService",
    "eventsService",
    "$scope",
    "$timeout",
    "$state",
    "rootService",
    "sessionService"
  ];

    /**
     * @ngdoc method
     * @name assetController#assetController
     *
     * @param {service} commonService Contains common utility service functions.
     * @param {service} assetService Contains service functions that facilitate API interactions for asset page
     * @param {service} eventsService Contains service functions that facilitate API interactions related to events
     * @param {Object} $scope Built in service by Angular that refers to the application model
     * @param {Object} $timeout Built in service by Angular to provide setTimeout support
     * @param {Object} $state Built in service by Angular to provide state support
     * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template.
     * @param {service} sessionService Contains service functions that facilitate session related utilities
     *
     * @description
     * Defines constructor function for the asset page controller
     */
    function assetController(
        commonService,
        assetService,
        eventsService,
        $scope,
        $timeout,
        $state,
        rootService,
        sessionService
    ) {
        var vm = this;
        vm.switchView = switchView;
        vm.refresh = refresh;
        vm.loadMoreAssets = loadMoreAssets;
        vm.resetScroll = resetScroll;

        /* ======================================== Var ==================================================== */
        vm.records = {
            // TODO: To Optimize. Doing it this way takes up too much space on the object. Perhaps we can do a filter instead.
            allMevs: {
                title: "ASSETS.MEV.MEV_LABEL",
                state: "root.asset.mev"
            },
            allFieldOperators: {
                title: "ASSETS.FIELD_OPERATOR.FIELD_OPERATOR_LABEL",
                state: "root.asset.field_operator"
            },
            allEhts: {
                title: "ASSETS.EHT.EHT_LABEL",
                state: "root.asset.eht"
            },
            allPairs: {
                title: "ASSETS.PAIR.PAIR_LABEL",
                state: "root.asset.pair"
            }
        };
        vm.misc = {
            list: vm.records,
            tagObj: {
                label: "",
                typeCode: 1,
                list: []
            },
            dataTableObj: {
                titleList: "",
                type: "assets",
                currentTab: "", // Eg: All users
                hasLoadMore: false,
                list: [],
                loadMoreData: {
                    isLoadingMore: false,
                    loadMoreLbl: "MISC.LOAD_MORE"
                },
                permissions: {
                    create: sessionService.userData.permissions["manage_assets"],
                    pairDelete: sessionService.userData.permissions["manage_assets"]
                }
            }
        };
        var offsetId = 0;
        var OFFSET_LIMIT = 50;
        var isMevLoadInProgress = false;
        var isFoLoadInProgress = false;
        var isEhtLoadInProgress = false;
        var isPairLoadInProgress = false;

        /* ======================================== Services =============================================== */
        var svc = assetService;
        var cmnSvc = commonService;
        var evntSvc = eventsService;
        var rootSvc = rootService;

        /* ======================================== Public Methods ========================================= */

        /**
         * @ngdoc method
         * @name assetController#refresh
         *
         * @description
         * Calls `switchView` method to refresh the contents of the current active asset-tab
         */
        function refresh() {
            if (vm.misc.dataTableObj.currentTab === "allMevs" && isMevLoadInProgress) {
                return;
            }
            if (vm.misc.dataTableObj.currentTab === "allFieldOperators" && isFoLoadInProgress) {
                return;
            }
            if (vm.misc.dataTableObj.currentTab === "allEhts" && isEhtLoadInProgress) {
                return;
            }
            if (vm.misc.dataTableObj.currentTab === "allPairs" && isPairLoadInProgress) {
                return;
            }
            vm.switchView(vm.misc.dataTableObj.currentTab);
        }

        /**
         * @ngdoc method
         * @name assetController#switchView
         *
         * @param {string} key Name of the currently selected asset tab to which the view has to be switched
         *
         * @description
         * Updates the title, current tab name and records of the controller data object with the
         * currently selected view's details based on the `key` param
         */
        function switchView(key) {
            if (cmnSvc.isObjPresent(key)) {
                if (vm.records.hasOwnProperty(key)) {
                    vm.misc.dataTableObj.titleList = [vm.records[key].title];
                    vm.misc.dataTableObj.currentTab = key;
                    vm.resetDataTableScrollPosition && vm.resetDataTableScrollPosition();
                    getDataTableDataFromSvc(key);
                    rootSvc.goToPage(
                        vm.records[key].state,
                        undefined,
                        undefined,
                        undefined,
                        undefined,
                        false
                    );
                }
            }
        }

        /**
         * @ngdoc method
         * @name assetController#loadMoreAssets
         *
         * @description
         * It helps to load next set of records using load more functionality.
         */
        function loadMoreAssets() {
            if (vm.misc.dataTableObj.loadMoreData.loadMoreLbl != "MISC.LOADING") {
                if (vm.misc.dataTableObj.currentTab == "allPairs") {
                    vm.misc.dataTableObj.loadMoreData.isLoadingMore = true;
                    vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOADING";
                    var offsetObj = {
                        page: offsetId + 1,
                        limit: OFFSET_LIMIT
                    };
                    svc.getPairsSvc(offsetObj).then(
                        function (assetPairResp) {
                            vm.misc.dataTableObj.loadMoreData.isLoadingMore = false;
                            vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOAD_MORE";
                            if (assetPairResp.length > 0) {
                                offsetId += 1;
                                vm.misc.dataTableObj.list = vm.misc.dataTableObj.list.concat(
                                    assetPairResp
                                );
                            }
                        },
                        function (err) {
                            vm.misc.dataTableObj.loadMoreData.isLoadingMore = false;
                            vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOAD_MORE";
                        }
                    );
                }
            }
        }
        
        /**
         * @ngdoc method
         * @name assetController#resetScroll
         *
         * @description
         * It will assign the reference of scroll position reset method to a function, so that we can invoke
         * resetting the scroll position at directive level.
         */
        function resetScroll(scrollFnRef) {
            vm.resetDataTableScrollPosition = scrollFnRef;
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name assetController#getDataTableDataFromSvc
         *
         * @param {string} key Name of the currently selected asset tab whose records need to be retrieved
         *
         * @description
         * Invokes the corresponding service function to get the currently selected asset tab's records list
         */
        function getDataTableDataFromSvc(key) {
            vm.misc.dataTableObj.hasLoadMore = false;
            cmnSvc.loadingMode(true);
            if (key === "allMevs") {
                isMevLoadInProgress = true;
                svc.getMevsSvc().then(
                    function (rs) {
                        cmnSvc.loadingMode(false);
                        isMevLoadInProgress = false;
                        angular.copy(rs, vm.misc.dataTableObj.list);
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            } else if (key === "allFieldOperators") {
                isFoLoadInProgress = true;
                svc.getFieldOperatorsSvc().then(
                    function (rs) {
                        cmnSvc.loadingMode(false);
                        isFoLoadInProgress = false;
                        angular.copy(rs, vm.misc.dataTableObj.list);
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            } else if (key === "allEhts") {
                isEhtLoadInProgress = true;
                svc.getEhtsSvc().then(
                    function (rs) {
                        cmnSvc.loadingMode(false);
                        isEhtLoadInProgress = false;
                        angular.copy(rs, vm.misc.dataTableObj.list);
                    },
                    function (err) {
                        cmnSvc.loadingMode(false);
                    }
                );
            } else if (key === "allPairs") {
                isPairLoadInProgress = true;
                offsetId = 0;
                var offsetObj = {
                    page: offsetId,
                    limit: OFFSET_LIMIT
                };
                svc.getPairsSvc(offsetObj).then(
                    function (rs) {
                        cmnSvc.loadingMode(false);
                        isPairLoadInProgress = false;
                        vm.misc.dataTableObj.hasLoadMore = true;
                        angular.copy(rs, vm.misc.dataTableObj.list);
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
         * @name assetController#init
         *
         * @description
         * Initialization function for `assetController`.
         * Sets the default asset tab selection to MEV.
         */
        function init() {
            if ($state.current.name == "root.asset.field_operator") {
                vm.switchView("allFieldOperators");
            } else if ($state.current.name == "root.asset.eht") {
                vm.switchView("allEhts");
            } else if ($state.current.name == "root.asset.pair") {
                vm.switchView("allPairs");
            } else {
                vm.switchView("allMevs");
            }

            evntSvc.on_pageContentChange($scope, function (data) {
                if (
                    ((data.type == "pair" || data.type == "pair_status_update") &&
                        $state.current.name == "root.asset.pair") ||
                    ((data.type == "eht" || data.type == "eht_status_update") &&
                        $state.current.name == "root.asset.eht") ||
                    ((data.type == "mev" || data.type == "mev_status_update") &&
                        $state.current.name == "root.asset.mev") ||
                    (data.type == "fo" &&
                        $state.current.name == "root.asset.field_operator")
                ) {
                    if (
                        data.type == "pair_status_update" &&
                        $state.current.name == "root.asset.pair"
                    ) {
                        var isPairInView = false;
                        for (
                            var i = 0, length = vm.misc.dataTableObj.list.length; i < length; i++
                        ) {
                            var pairEl = vm.misc.dataTableObj.list[i];
                            if (data.dataIdList.indexOf(pairEl.id) > -1) {
                                isPairInView = true;
                                break;
                            }
                        }

                        if (!isPairInView) {
                            //No need to refresh the page if the related pair is not shown in page
                            return;
                        }
                    }

                    $timeout(function () {
                        refresh();
                    });
                } else if ((data.type == 'mev' || data.type == 'fo' || data.type == 'eht') && $state.current.name == 'root.asset.pair') {
                    // #78057
                    refresh();
                }
            });
        }

        init();
    }
})();
