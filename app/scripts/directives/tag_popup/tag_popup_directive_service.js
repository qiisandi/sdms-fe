/**
 * @ngdoc service
 * @name tagPopupDirectiveService
 * @module directives
 *
 * @requires sessionService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsTagModal directive
 */
(function() {
  "use strict";

  angular
    .module("directives")
    .service("tagPopupDirectiveService", tagPopupDirectiveService);

  tagPopupDirectiveService.$inject = ["sessionService", "commonService"];

  /**
   * @ngdoc method
   * @name tagPopupDirectiveService#tagPopupDirectiveService
   *
   * @param {service} sessionService Service that facilitates session interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsTagPopup directive
   */
  function tagPopupDirectiveService(sessionService, commonService) {
    var service = this;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var sessionSvc = sessionService;

    /* ======================================== Public Methods ========================================= */

    /* ======================================== Private Methods ======================================== */
  }
})();
