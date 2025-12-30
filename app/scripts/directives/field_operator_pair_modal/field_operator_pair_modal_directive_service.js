(function() {
  "use strict";

  angular
    .module("directives")
    .service(
      "fieldOperatorPairModalDirectiveService",
      fieldOperatorPairModalDirectiveService
    );

  fieldOperatorPairModalDirectiveService.$inject = ["commonService"];

  function fieldOperatorPairModalDirectiveService(commonService) {
    /* jshint validthis: true */
    var service = this;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;

    /* ======================================== Public Methods ========================================= */

    /* ======================================== Private Methods ======================================== */
  }
})();
