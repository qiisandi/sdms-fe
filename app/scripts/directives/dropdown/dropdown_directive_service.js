(function() {
  "use strict";

  angular
    .module("directives")
    .service("dropdownDirectiveService", dropdownDirectiveService);

  dropdownDirectiveService.$inject = ["httpRequestService", "commonService"];

  function dropdownDirectiveService(httpRequestService, commonService) {
    /* jshint validthis: true */
    var service = this;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */

    /* ======================================== Private Methods ======================================== */
  }
})();
