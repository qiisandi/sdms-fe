/**
 * @ngdoc type
 * @name historyController
 * @module history
 *
 * @requires $state
 * @requires commonService
 * @requires rootService
 *
 * @description
 * This defines the constructor for historyController and loads the the child view based on menu
 */

(function() {
  "use strict";

  angular.module("history").controller("historyController", historyController);

  historyController.$inject = [
    "$state",
    "commonService",
    "rootService",
    "$scope"
  ];

  /**
   * @ngdoc method
   * @name historyController#historyController
   *
   * @param {service} $state Built in service by Angular to provide state support.
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions from rootService
   *
   * @description
   * Defines constructor function for the history page controller
   */
  function historyController($state, commonService, rootService, $scope) {
    var vm = this;
    vm.switchView = switchView;

    /* ======================================== Var ==================================================== */
    vm.historySubMenus = {
      trackingHistory: {
        isCurrentTab: true,
        key: "trackingHistory"
      },
      jobsHistory: {
        isCurrentTab: false,
        key: "jobsHistory"
      }
    };

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var rootSvc = rootService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name historyController#switchView
     *
     * @param {string} key Name of the currently selected history tab to which the view has to be switched
     *
     * @description
     * Updates the title, current tab name and records of the controller data object with the
     * currently selected view's details based on the `key` param
     */
    function switchView(key) {
      if (vm.historySubMenus.trackingHistory.key == key) {
        vm.historySubMenus.trackingHistory.isCurrentTab = true;
        vm.historySubMenus.jobsHistory.isCurrentTab = false;
        rootSvc.goToPage(
          "root.history.trackingHistory",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      }
      if (vm.historySubMenus.jobsHistory.key == key) {
        vm.historySubMenus.trackingHistory.isCurrentTab = false;
        vm.historySubMenus.jobsHistory.isCurrentTab = true;
        rootSvc.goToPage(
          "root.history.jobsHistory",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name historyController#init
     *
     * @description
     * Initialization function for `historyController`.
     * Sets the default history tab selection to jobs history.
     */
    function init() {
      if ($state.current.name == "root.history.jobsHistory") {
        vm.switchView("jobsHistory");
      } else {
        vm.switchView("trackingHistory");
      }

      $scope.$watch(
        function() {
          return $state.current.name;
        },
        function(newValue) {
          if (newValue == "root.history") {
            vm.switchView("trackingHistory");
          }
        }
      );
    }

    init();
  }
})();
