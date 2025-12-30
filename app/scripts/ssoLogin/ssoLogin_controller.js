(function() {
  "use strict";

  angular
    .module("ssoLogin")
    .controller("ssoLoginController", ssoLoginController);

  ssoLoginController.$inject = [
    "rootService",
    "sessionService",
    "ssoLoginService"
  ];

  function ssoLoginController(rootService, sessionService, ssoLoginService) {
    var vm = this;
    /* ======================================== Var ==================================================== */
    vm.isLocked = true;

    /* ======================================== Services =============================================== */
    var svc = ssoLoginService;
    var rootSvc = rootService;
    var sessionSvc = sessionService;

    /* ======================================== Public Methods ========================================= */

    function displayAppVersion() {
      console.log("SDMS-FE Application Version: ", SDMS.appVersion);
    }
    /* ======================================== Private Methods ======================================== */
    function init() {
      displayAppVersion();
      sessionSvc.authenticateSession().then(function() {
        //IMPORTANT:: to give the impression of unlocking after successful authentication
        vm.isLocked = false;

        setTimeout(function() {
          //IMPORTANT: call any redirection using $timeout, so that unlocking state holds for few seconds and provides better UX
          rootSvc.goToPage(
            "root.dashboard",
            undefined,
            undefined,
            undefined,
            false
          );
        }, 10 * 100);
      });
    }

    init();
  }
})();
