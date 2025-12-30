/**
 * @ngdoc service
 * @name tsDataTableDirectiveService
 * @module directives
 *
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsDataTable directive
 */

(function() {
  "use strict";

  angular
    .module("directives")
    .service("tsDataTableDirectiveService", tsDataTableDirectiveService);

  tsDataTableDirectiveService.$inject = ["commonService"];

  /**
   * @ngdoc method
   * @name tsDataTableDirectiveService#tsDataTableDirectiveService
   *
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsDataTable directive
   */
  function tsDataTableDirectiveService(commonService) {
    /* jshint validthis: true */
    var service = this;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;

    /* ======================================== Public Methods ========================================= */

    /* ======================================== Private Methods ======================================== */
  }
})();
