/**
 * @ngdoc directive
 * @name tsSessionTimeout
 * @module directives
 *
 * @requires $timeout
 * @requires $interval
 * @requires commonService
 *
 * @restrict E
 * @scope
 * @param {Object} callbackObj Reference to the function to be executed on assign-popup button functions
 *
 * @description
 * Directive definition for session timeout related activity during user inactivity.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsSessionTimeout", tsSessionTimeout);

  tsSessionTimeout.$inject = ["$timeout", "$interval", "commonService"];

  /**
   * @ngdoc method
   * @name tsSessionTimeout#tsSessionTimeout
   *
   * @param {service} $timeout AngularJS's wrapper for window.setTimeout
   * @param {service} $interval AngularJS's wrapper for window.set
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Directive definition for session timeout related activity during user inactivity.
   *
   * @returns {Object} Object containing the directive definition for tsSessionTimeout
   */
  function tsSessionTimeout($timeout, $interval, commonService) {
    return {
      restrict: "E",
      scope: {
        callbackObj: "&?"
      },
      templateUrl:
        "views/directives/session_timeout/session_timeout.directive.html",
      link: function(scope) {
        scope.cancelLogout = cancelLogout;
        scope.proceedLogout = proceedLogout;

        /* ======================================== Var ==================================================== */
        scope.timeLeftValue = 15;
        scope.timeOutLimit = 15 * 1000;
        var userInputIdleTimeout;

        /* ======================================== Services =============================================== */
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsSessionTimeout#cancelLogout
         *
         * @description
         * This function calls the the reference of modal close function to close the modal
         */
        function cancelLogout() {
          $timeout.cancel(userInputIdleTimeout);
          scope.callbackObj().close();
        }

        /**
         * @ngdoc method
         * @name tsSessionTimeout#proceedLogout
         *
         * @description
         * This function calls the the reference of modal proceed function to close the modal and logout the user
         */
        function proceedLogout() {
          $timeout.cancel(userInputIdleTimeout);
          scope.callbackObj().proceed();
        }
        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsSessionTimeout#startTimer
         *
         * @description
         * Start a timer to show countdown of 15s
         */
        function startTimer() {
          $interval(function() {
            scope.timeLeftValue -= 1;
            scope.timeLeftValue =
              scope.timeLeftValue < 10 && scope.timeLeftValue >= 0
                ? "0" + scope.timeLeftValue
                : scope.timeLeftValue < 0
                ? 0
                : scope.timeLeftValue;
          }, 1000);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsSessionTimeout#init
         *
         * @description
         * Initializes tsSessionTimeout directive's controller properties with user inactivity loops.
         */
        function init() {
          startTimer();
          userInputIdleTimeout = $timeout(function() {
            scope.proceedLogout();
          }, scope.timeOutLimit);
        }

        init();
      }
    };
  }
})();
