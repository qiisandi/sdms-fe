/**
 * @ngdoc type
 * @name specialEventController
 * @module specialEvent
 *
 * @requires commonService
 * @requires specialEventService
 * @requires eventsService
 * @requires $scope
 * @requires $timeout
 * @requires sessionService
 *
 * @description
 * This defines the constructor for specialEventController and stores object details to pass to tsDataTableDirective
 */

(function() {
  "use strict";

  angular
    .module("specialEvent")
    .controller("specialEventController", specialEventController);

  specialEventController.$inject = [
    "commonService",
    "specialEventService",
    "eventsService",
    "$scope",
    "$timeout",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name specialEventController#specialEventController
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} specialEventService Contains service functions that facilitate API interactions for special events page
   * @param {service} eventsService Contains utility functions that facilitate and handles events to change states
   * @param {object} $scope Built in service by Angular that refers to the application model
   * @param {service} $timeout Built in service by Angular to provide timeout functionalities
   * @param {service} sessionService Contains utility functions to provide permission related functionalities
   *
   * @description
   * Defines constructor function for the special events page controller
   */
  function specialEventController(
    commonService,
    specialEventService,
    eventsService,
    $scope,
    $timeout,
    sessionService
  ) {
    var vm = this;
    vm.loadMoreSpecialEvents = loadMoreSpecialEvents;

    /* ======================================== Var ==================================================== */
    vm.misc = {
      dataTableObj: {
        titleList: {
          allSpecialEvents: "SPECIAL_EVENTS.SPECIAL_EVENTS_LABEL"
        },
        type: "specialEvents",
        hasLoadMore: true,
        list: [],
        loadMoreData: {
          isLoadingMore: false,
          loadMoreLbl: "MISC.LOAD_MORE"
        },
        permissions: {
          create: sessionService.userData.permissions["manage_special_events"],
          update: sessionService.userData.permissions["manage_special_events"],
          delete: sessionService.userData.permissions["manage_special_events"]
        }
      }
    };
    var offsetId = 0;
    var OFFSET_LIMIT = 50;

    /* ======================================== Services =============================================== */
    var svc = specialEventService;
    var cmnSvc = commonService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name specialEventController#loadMoreSpecialEvents
     *
     * @description
     * Invokes the `getSpecialEvents` function to get the list of special event records, paginated for the next set of data if any.
     */
    function loadMoreSpecialEvents() {
      if (vm.misc.dataTableObj.loadMoreData.loadMoreLbl != "MISC.LOADING") {
        var offsetObj = {
          page: offsetId,
          limit: OFFSET_LIMIT
        };
        getSpecialEvents(offsetObj);
      }
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name specialEventController#getSpecialEvents
     *
     * @param {Object} specialEventObj Contains pagination related info
     *
     * @description
     * Invokes the `getSpecialEventsSvc` service function to get the list of special event records, paginated.
     */
    function getSpecialEvents(specialEventObj) {
      vm.misc.dataTableObj.loadMoreData.isLoadingMore = true;
      vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOADING";
      svc.getSpecialEventsSvc(specialEventObj).then(
        function(rs) {
          vm.misc.dataTableObj.loadMoreData.isLoadingMore = false;
          vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOAD_MORE";
          if (cmnSvc.isObjPresent(rs)) {
            offsetId += 1;

            for (var i = 0, length = rs.length; i < length; i++) {
              var activePeriod = "";
              var activePeriodTime = "";
              if (cmnSvc.isObjPresent(rs[i].startDate)) {
                activePeriod += "From " + rs[i].startDate.toString() + " ";
              } else {
                activePeriod += "";
              }
              if (cmnSvc.isObjPresent(rs[i].endDate)) {
                activePeriod += "To " + rs[i].endDate.toString() + " ";
              } else {
                activePeriod += "";
              }
              if (cmnSvc.isObjPresent(rs[i].startTime)) {
                activePeriodTime += "From " + rs[i].startTime.toString() + " ";
              } else {
                activePeriodTime += "";
              }
              if (cmnSvc.isObjPresent(rs[i].endTime)) {
                activePeriodTime += "To " + rs[i].endTime.toString();
              } else {
                activePeriodTime += "";
              }
              rs[i].activePeriod = activePeriod;
              rs[i].activePeriodTime = activePeriodTime;
            }
            vm.misc.dataTableObj.list = vm.misc.dataTableObj.list.concat(rs);
          }
        },
        function(err) {
          vm.misc.dataTableObj.loadMoreData.isLoadingMore = false;
          vm.misc.dataTableObj.loadMoreData.loadMoreLbl = "MISC.LOAD_MORE";

          var dataObj = {
            msgList: [JSON.stringify(err)],
            okBtn: function() {}
          };
          cmnSvc.openModal("error", undefined, dataObj);
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name specialEventController#init
     *
     * @description
     * Initialization function for `specialEventController`.
     * Triggers the function to retrieve special events list.
     */
    function init() {
      var offsetObj = {
        page: offsetId,
        limit: OFFSET_LIMIT
      };
      getSpecialEvents(offsetObj);

      evntSvc.on_pageContentChange($scope, function(data) {
        if (data.type == "specialEvent") {
          $timeout(function() {
            offsetId = 0;
            vm.misc.dataTableObj.list = [];
            loadMoreSpecialEvents();
          });
        }
      });
    }

    init();
  }
})();
