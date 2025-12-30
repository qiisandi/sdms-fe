/**
 * @ngdoc type
 * @name auditLogDetailController
 * @module settings
 *
 * @requires eventsService
 * @requires auditLogService
 * @requires $stateParams
 * @requires rootService
 * @requires commonService
 *
 * @description
 * This defines the constructor for `auditLogDetailController` to facilitate users to see detailed view of audit logs.
 */
(function() {
  "use strict";

  angular
    .module("settings")
    .controller("auditLogDetailController", auditLogDetailController);

  auditLogDetailController.$inject = [
    "eventsService",
    "auditLogService",
    "$stateParams",
    "rootService",
    "commonService"
  ];

  /**
   * @ngdoc method
   * @name auditLogController#auditLogDetailController
   *
   * @param {service} eventsService Contains service functions that facilitate state changes for root template.
   * @param {service} auditLogService Contains service functions that facilitate audit log related functionalities
   * @param {service} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} commonService Contains common utility service functions
   *
   * @description
   * Defines constructor function for the audit log details controller
   */
  function auditLogDetailController(
    eventsService,
    auditLogService,
    $stateParams,
    rootService,
    commonService
  ) {
    var vm = this;
    vm.goBackToListView = goBackToListView;

    /* ======================================== Var ==================================================== */
    vm.logDetails = {};

    /* ======================================== Services =============================================== */
    var svc = auditLogService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name auditLogDetailController#goBackToListView
     *
     * @description
     * This will redirect to audit log list view page.
     */
    function goBackToListView() {
      rootSvc.goToPage(
        "root.settings.audit_log",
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
     * @name auditLogDetailController#getAuditLogDetails
     *
     * @param {Integer} logId Contains audit log id to open
     *
     * @description
     * This will check if the requested audit log details is available in service already, if not, it will
     * fetch the requested audit log from API and will show in view.
     */
    function getAuditLogDetails(logId) {
      if (cmnSvc.isObjPresent(svc.log[logId])) {
        vm.logDetails = svc.log[logId];
      } else {
        cmnSvc.loadingMode(true);
        svc
          .getAuditLogDetails({
            id: logId
          })
          .then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.logDetails = rs;
              svc.log[logId] = rs;
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(err.message))],
                okBtn: function() {
                  rootSvc.goToPage(
                    "root.settings.audit_log",
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    false
                  );
                }
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name auditLogDetailController#init
     *
     * @description
     * This will initialize the controller, by fetching the details of a particular audit log, passed via url.
     */
    function init() {
      var stateParamProcessed = Number($stateParams.dataId);
      var obj = {
        lbl: "Log #" + stateParamProcessed,
        dataId: stateParamProcessed
      };
      evntSvc.event_stateModified(5, obj);
      getAuditLogDetails(stateParamProcessed);
    }

    init();
  }
})();
