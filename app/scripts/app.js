/* ======================================== Test Error Logging (DEV ONLY) ========================================= */
// Global test functions - available immediately in browser console
// Usage: testErrorLog(), testErrorLogDirect(), testRateLimiter()
window.testErrorLog = function() {
  console.log("[TEST] Triggering test error in 100ms...");
  // Use setTimeout to make the error asynchronous - this ensures window.onerror catches it
  setTimeout(function() {
    throw new Error("TEST ERROR: This is a test error to verify error logging");
  }, 100);
};

window.testErrorLogDirect = function(message) {
  try {
    var logHelper = angular.element(document.body).injector().get("logHelper");
    var msg = message || "TEST: Direct error log test at " + new Date().toISOString();
    console.log("[TEST] Sending direct error log:", msg);
    logHelper.logErrorToBackend(msg, window.location.href, { test: true }, "/test/endpoint", "test-file.js", 42);
  } catch (e) {
    console.error("[TEST] App not ready yet. Try again after page loads.", e);
  }
};

window.testRateLimiter = function() {
  try {
    console.log("[TEST] Testing rate limiter - sending 15 requests rapidly...");
    var logHelper = angular.element(document.body).injector().get("logHelper");
    for (var i = 1; i <= 15; i++) {
      logHelper.logErrorToBackend("Rate limit test #" + i, window.location.href, {}, "");
    }
    console.log("[TEST] Done. Check console for rate limit warnings after request #10");
  } catch (e) {
    console.error("[TEST] App not ready yet. Try again after page loads.", e);
  }
};

// Global error handler for errors outside Angular context
window.onerror = function(message, source, lineno, colno, error) {
  console.log("[Global Error Handler] Caught error:", message);
  try {
    var logHelper = angular.element(document.body).injector().get("logHelper");
    var errorMessage = "JS: Global Error: " + message;
    // Extract the file path from the full source URL (remove http://localhost:9000 prefix)
    var fileName = "";
    if (source) {
      var pathMatch = source.match(/(?:https?:\/\/[^\/]+)?\/?(.*)/);
      fileName = pathMatch ? pathMatch[1] : source;
    }
    logHelper.logErrorToBackend(errorMessage, window.location.href, {
      source: source,
      column: colno
    }, "", fileName, lineno);
  } catch (e) {
    console.warn("[Global Error Handler] Could not send to backend:", e);
  }
  return false; // Let the error propagate
};
/* ======================================== End: Test Error Logging ========================================= */

(function() {
  "use strict";

  angular
    .module("app", [
      "core",
      "directives",
      "ssoLogin",
      "dashboard",
      "jobs",
      "root",
      "specialEvent",
      "history",
      "asset",
      "mev",
      "fieldOperator",
      "eht",
      "pair",
      "enforcementLocation",
      "report",
      "settings",
      "calendarView",
      "closedJobs",
      "autoScheduleView",
      "mapView"
    ])
    .config(function(
      logHelperProvider,
      $provide,
      translationHelperProvider,
      $stateProvider,
      $urlRouterProvider,
      $compileProvider,
      $locationProvider,
      $translateProvider,
      $qProvider
    ) {
      $qProvider.errorOnUnhandledRejections(false);
      $urlRouterProvider.otherwise(function ($injector, $location) {
          localStorage.setItem("urlPathNotFound", true);
          $location.path('/dashboard');
      });

      // use the HTML5 History API
      $locationProvider
        .html5Mode({
          enabled: false,
          requireBase: false
        })
        .hashPrefix("");

      /* ======================================== Translation ========================================= */
      var translationSvc = translationHelperProvider.$get();

      $translateProvider.translations(
        "en_uk",
        translationSvc.getTranslationType("en_uk")
      );

      // $translateProvider.useStaticFilesLoader({
      //     prefix: "./core/locale/locale_",
      //     suffix: ".json"
      // });

      $translateProvider.preferredLanguage("en_uk");
      $translateProvider.useSanitizeValueStrategy("sanitize"); // Refer http://angular-translate.github.io/docs/#/guide/19_security for security on Angular-translate
      // $compileProvider.debugInfoEnabled(false); // This is to remove the debugging info of AngularJS that is used by tools like protractor, batarang and etc
      /* ======================================== End: Translation ========================================= */

      /* ======================================== Global Exception Handler ========================================= */
      $provide.decorator("$exceptionHandler", [
        "$delegate",
        "$injector",
        function($delegate, $injector) {
          return function(exception, cause) {
            var originalStack = exception.stack || "";
            exception.message = "JS: " + exception.message;
            exception.stack = "Stack: " + originalStack;

            // Extract file name and line number from stack trace
            var fileName = "";
            var lineNumber = 0;
            if (originalStack) {
              // Match patterns like "at http://localhost:9000/scripts/dashboard/dashboard_controller.js:670:15"
              // or "at functionName (http://...file.js:123:45)"
              var stackLines = originalStack.split("\n");
              for (var i = 0; i < stackLines.length; i++) {
                // Look for .js file with line number - pattern: /path/to/file.js:lineNumber:columnNumber
                var match = stackLines[i].match(/([^\s()]+\.js):(\d+)(?::\d+)?/);
                if (match) {
                  // Extract just the file path after the domain/port
                  var fullPath = match[1];
                  // Remove http://localhost:9000 or similar prefix
                  var pathMatch = fullPath.match(/(?:https?:\/\/[^\/]+)?\/?(.*)/);
                  fileName = pathMatch ? pathMatch[1] : fullPath;
                  lineNumber = parseInt(match[2], 10) || 0;
                  break;
                }
              }
            }
            
            // Maintain existing console logging behavior
            var logSvc = logHelperProvider.$get();
            logSvc.logErrorToConsole(
              exception.message,
              location.href,
              "No param",
              "No request url",
              exception.stack
            );
            
            // Send error to backend API (Requirements: 1.1, 1.2, 3.1, 3.2)
            // Use $injector to get logHelper service with $http properly injected
            try {
              var logHelper = $injector.get("logHelper");
              logHelper.logErrorToBackend(
                exception.message,
                location.href,
                {},  // empty params object for JS exceptions
                "",  // empty request URL for JS exceptions
                fileName,
                lineNumber
              );
            } catch (e) {
              // Fail silently if logHelper is not available
              console.warn("[exceptionHandler] Could not send error to backend:", e);
            }
          };
        }
      ]);

      $provide.decorator("dateFilter", [
        "$delegate",
        function($delegate) {
          var directive = $delegate;

          var extendsFilter = function() {
            var mainArguments = Array.prototype.slice.call(arguments);
            if (arguments && !arguments[2] && moment()) {
              mainArguments.push(moment().format("ZZ"));
            }
            var g = directive.apply(this, mainArguments);
            return g;
          };
          return extendsFilter;
        }
      ]);

      /* ======================================== End: Global Exception Handler ========================================= */
    })
    .run(function(
      FoundationApi,
      $timeout,
      eventsService,
      rootService,
      commonService,
      editableOptions,
      $rootScope,
      $location,
      $state,
      sessionService,
      configHelper,
      $document,
      ModalFactory,
      $window
    ) {
      /**
       * Configuration for xeditable
       */
      editableOptions.theme = "default";
      var sessionSvc = sessionService;
      var cmnSvc = commonService;
      var rootSvc = rootService;
      var evntSvc = eventsService;
      var sessionTimeoutLimit = configHelper.defaultSessionTimeoutValue;

      /**
       * allStates show all the states that can be accessed and the role who can access
       * Format:
       * allStates: {
       *     state.name: role that can access (if public means all can access without any authorization. Else, need login)
       * }
       * @type Object
       */
      var allStates = sessionSvc.allStates;

      $rootScope.iconPath = function(iconId, isIconTagPresent) {
        if (isIconTagPresent) {
          return (
            SDMS.basePath + "/ng-assets/iconSprite/icons.svg#icon-" + iconId
          );
        } else {
          return SDMS.basePath + "/ng-assets/iconSprite/icons.svg#" + iconId;
        }
      };

      $rootScope.$on("$stateChangeStart", function(
        evnt,
        toState,
        toParams,
        fromState,
        fromParams
      ) {
        FoundationApi.closeActiveElements("dialogModal");
        $rootScope.previousState = fromState;
        $rootScope.currentState = toState;
        if (
          toState.url === SDMS.basePath ||
          toState.url === SDMS.basePath + "/"
        ) {
          if (sessionSvc.isUserLoggedIn()) {
            evnt.preventDefault();
            $state.go("root.dashboard");
          } else {
            evnt.preventDefault();
            $state.go("sso_login");
          }
        } else {
          if (
            toState.role === undefined ||
            toState.role === null ||
            toState.role === ""
          ) {
            // Redirect to homepage
            evnt.preventDefault();
            $state.go("sso_login");
          } else if (toState.role != "public") {
            if (!sessionSvc.isUserLoggedIn()) {
              evnt.preventDefault();
              $state.go("sso_login");
            } else {
              if (cmnSvc.isObjPresent(toParams.dataId) == true) {
                if ($rootScope.rootCtrlLoaded) {
                  $timeout(function() {
                    var tabObj = {
                      dataId: toParams.dataId,
                      stateName: toState.name,
                      title: "-",
                      icon: toState.icon,
                      isActive: true,
                      isUpdateRequired: toParams.isUpdateRequired
                    };
                    evntSvc.event_stateModified(1, tabObj);
                  });
                } else {
                  var tabObj = {
                    dataId: toParams.dataId,
                    stateName: toState.name,
                    title: "-",
                    icon: toState.icon,
                    isActive: true,
                    isUpdateRequired: toParams.isUpdateRequired
                  };

                  var stopRootCtrlWatcher = $rootScope.$watch(
                    "rootCtrlLoaded",
                    (function(tabObj) {
                      return function(newValue) {
                        if (newValue) {
                          evntSvc.event_stateModified(1, tabObj);
                          stopRootCtrlWatcher();
                        }
                      };
                    })(tabObj)
                  );
                }
              } else {
                if (toState.isTab == true) {
                  evnt.preventDefault();
                  rootSvc.goToPage(
                    toState.name,
                    undefined,
                    undefined,
                    undefined,
                    toState.isTab
                  );
                } else {
                  $rootScope.pageHistory = toState.name;
                  $rootScope.pageHistoryObj = {};
                }
              }
            }
          }
        }
      });

      /* Session timeout by monitoring user activity :: START */
      var sessionTimeoutThread = $timeout(function() {
        performLogout();
      }, sessionTimeoutLimit);

      var bodyElement = angular.element($document);

      angular.forEach(
        [
          "keydown",
          "keyup",
          "keypress",
          "click",
          "mousemove",
          "DOMMouseScroll",
          "mousewheel",
          "mousedown",
          "scroll",
          "focus"
        ],
        function(eventName) {
          bodyElement.bind(eventName, function(e) {
            resetSessionTimeout(e);
          });
        }
      );

      function performLogout() {
        sessionSvc.redirectToSsoLogout().then(
          function(rs) {
            var ssoRedirectionObj = rs;
            if (
              cmnSvc.isObjPresent(ssoRedirectionObj) &&
              cmnSvc.isObjPresent(ssoRedirectionObj.url)
            ) {
              var sessionTimeoutModalObj = new ModalFactory({
                class: "sessionTimeOutModal",
                overlay: true,
                overlayClose: "false",
                template:
                  '<ts-session-timeout callback-obj="callbackObj"></ts-session-timeout>',
                contentScope: {
                  callbackObj: {
                    close: function() {
                      sessionTimeoutModalObj.deactivate();
                      setTimeout(function() {
                        sessionTimeoutModalObj.destroy();
                      }, 60);
                    },
                    proceed: function() {
                      sessionTimeoutModalObj.deactivate();
                      setTimeout(function() {
                        sessionTimeoutModalObj.destroy();
                      }, 60);
                      localStorage.clear();
                      $window.open(ssoRedirectionObj.url, "_self");
                    }
                  }
                }
              });
              sessionTimeoutModalObj.activate();
            }
          },
          function(err) {
            cmnSvc.loadingMode(false);
          }
        );
      }

      function resetSessionTimeout(e) {
        $timeout.cancel(sessionTimeoutThread);
        sessionTimeoutThread = $timeout(function() {
          performLogout();
        }, sessionTimeoutLimit);
      }

      /* Session timeout by monitoring user activity :: END */
    });
})();
