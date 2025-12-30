(function() {
  "use strict";

  angular.module("core").service("eventsService", eventsService);

  eventsService.$inject = ["$rootScope"];
  function eventsService($rootScope) {
    var service = this;
    service.event_stateModified = event_stateModified;
    service.on_leftMenuStateModified = on_leftMenuStateModified;
    service.on_toOpenStateAsTab = on_toOpenStateAsTab;
    service.on_bodySizeModified = on_bodySizeModified;
    service.on_tabStateModified = on_tabStateModified;
    service.on_deactivateOtherTabs = on_deactivateOtherTabs;
    service.on_tabNameChange = on_tabNameChange;
    service.on_pageContentChange = on_pageContentChange;
    service.on_tabContentChange = on_tabContentChange;

    /* ======================================== Events & Triggers ==================================================== */
    var rootEventEnum = {
      0: "LEFT_SIDE_MENU_STATE_MODIFIED",
      1: "STATE_TO_OPEN_TAB",
      2: "BODY_SIZE_MODIFIED",
      3: "TAB_STATE_MODIFIED",
      4: "DEACTIVATE_OTHER_TABS",
      5: "TAB_NAME_CHANGE",
      6: "PAGE_CONTENT_CHANGE",
      7: "TAB_CONTENT_CHANGE"
    };

    /* ======================================== Var ==================================================== */
    service.misc = {};

    /* ======================================== Services =============================================== */

    /* ======================================== Public Methods ========================================= */
    function on_tabContentChange($scope, callbackFn) {
      $scope.$on(rootEventEnum[7], function(event, data) {
        callbackFn(data);
      });
    }

    function on_pageContentChange($scope, callbackFn) {
      $scope.$on(rootEventEnum[6], function(event, data) {
        callbackFn(data);
      });
    }

    function on_tabNameChange($scope, callbackFn) {
      $scope.$on(rootEventEnum[5], function(event, data) {
        callbackFn(data);
      });
    }

    function on_deactivateOtherTabs($scope, callbackFn) {
      $scope.$on(rootEventEnum[4], function(event, data) {
        callbackFn(data);
      });
    }

    function on_tabStateModified($scope, callbackFn) {
      $scope.$on(rootEventEnum[3], function(event, data) {
        callbackFn(data);
      });
    }

    function on_bodySizeModified($scope, callbackFn) {
      $scope.$on(rootEventEnum[2], function(event, data) {
        // callbackFn(service.misc.bodyContainerSize);
        callbackFn(data);
      });
    }

    function on_toOpenStateAsTab($scope, callbackFn) {
      $scope.$on(rootEventEnum[1], function(event, data) {
        callbackFn(data);
      });
    }

    function on_leftMenuStateModified($scope, callbackFn) {
      $scope.$on(rootEventEnum[0], function(event, data) {
        callbackFn(data);
      });
    }

    // This function is to invoke the required listener (Key for rootEventNum)
    function event_stateModified(arrIndex, data) {
      $rootScope.$broadcast(rootEventEnum[arrIndex], data);
    }

    /* ======================================== Private Methods ======================================== */
  }
})();
