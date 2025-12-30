/**
 * @ngdoc type
 * @name mapViewController
 * @module mapView
 *
 * @requires $templateCache
 * @requires configHelper
 * @requires $filter
 * @requires $timeout
 * @requires mapViewService
 * @requires $translate
 * @requires translationHelper
 * @requires eventsService
 * @requires commonService
 * @requires rootService
 * @requires ModalFactory
 * @requires $scope
 * @requires sessionService
 *
 * @description
 * This defines the constructor for mapViewController. This holds all the related functionalities needed, to show and interact with calendar.
 */
(function() {
  "use strict";

  angular.module("mapView").controller("mapViewController", mapViewController);

  mapViewController.$inject = [
    "$templateCache",
    "configHelper",
    "$filter",
    "$compile",
    "$timeout",
    "mapViewService",
    "$translate",
    "translationHelper",
    "eventsService",
    "commonService",
    "rootService",
    "ModalFactory",
    "$scope",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name mapViewController#mapViewController
   *
   * @param {service} $templateCache Contains built in Angular service to hold any object or HTML page in application cache
   * @param {service} configHelper Contains the configuration related to calendar view implementation
   * @param {service} $filter Built in service by Angular to provide filter support
   * @param {Object} $timeout Built in service by Angular to provide setTimeout support
   * @param {service} mapViewService Contains service functions that facilitate interaction for calendar view
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} eventsService Contains service functions that facilitate API interactions related to events
   * @param {service} commonService Contains common utility service functions
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} $scope Built in service by Angular to provide scope support
   * @param {service} sessionService Contains service function that facilitate API interactions for session
   *
   * @description
   * Defines constructor function for the calendar view page controller
   */
  function mapViewController(
    $templateCache,
    configHelper,
    $filter,
    $compile,
    $timeout,
    mapViewService,
    $translate,
    translationHelper,
    eventsService,
    commonService,
    rootService,
    ModalFactory,
    $scope,
    sessionService
  ) {
    var vm = this;

    vm.activateViewTab = activateViewTab;
    vm.newXXX = newXXX;

    /* ======================================== Var ==================================================== */
    vm.misc = {
      isViewTabActive: {
        listView: false,
        mapView: true,
        calendarView: false
      }
    }; //job and resource model to load in calendar
    vm.showRoute = false;
    vm.showTrack = false;
    vm.mapDataObj = {};
    vm.permission = {
      isNewJobAvailable:
        sessionService.userData.permissions["manual_job_creation"] ||
        sessionService.userData.permissions["enforcement_backlog_generation"]
    };
    /* ======================================== Services =============================================== */
    var svc = mapViewService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name mapViewController#activateViewTab
     *
     * @param {string} tabName Contains the tab name
     *
     * @description
     * Helps user to navigate between job list, calendar view or map view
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

    /* ======================================== Private Methods ========================================= */
    /**
     * @private
     * @ngdoc method
     * @name mapViewController#init
     *
     * @description
     * Initialization function for `mapViewController`.
     */
    function init() {
      vm.activateViewTab("mapView");
    }

    init();
  }
})();
