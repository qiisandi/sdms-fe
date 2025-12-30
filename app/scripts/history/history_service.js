/**
 * @ngdoc service
 * @name historyService
 * @module history
 *
 * @description
 * Defines the service factory function for `history` module
 */

(function() {
  "use strict";

  angular.module("history").service("historyService", historyService);

  historyService.$inject = [];

  /**
   * @ngdoc method
   * @name historyService#historyService
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the history page functionality
   */
  function historyService() {
    var service = this;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */

    /* ======================================== Public Methods ========================================= */

    /* ======================================== Private Methods ======================================== */
  }
})();
