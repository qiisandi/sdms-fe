(function() {
  "use strict";

  angular
    .module("directives")
    .directive("tsFieldOperatorPairModal", tsFieldOperatorPairModal);

  tsFieldOperatorPairModal.$inject = [
    "tagsService",
    "$timeout",
    "rootService",
    "commonService",
    "fieldOperatorPairModalDirectiveService"
  ];
  function tsFieldOperatorPairModal(
    tagsService,
    $timeout,
    rootService,
    commonService,
    fieldOperatorPairModalDirectiveService
  ) {
    return {
      restrict: "E",
      scope: {
        mevId: "@"
      },
      templateUrl:
        "directives/field_operator_pair_modal/field_operator_pair_modal.directive.html",
      link: function(scope) {
        scope.goToPage = goToPage;

        /* ======================================== Var ==================================================== */

        /* ======================================== Services =============================================== */
        var svc = fieldOperatorPairModalDirectiveService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        var tagSvc = tagsService;

        /* ======================================== Public Methods ========================================= */

        function goToPage(
          pageName,
          pageId,
          unwantedStateDataId,
          wantedStateId,
          toOpenAsTab
        ) {
          rootSvc.goToPage(
            pageName,
            pageId,
            unwantedStateDataId,
            wantedStateId,
            toOpenAsTab
          );
        }

        /* ======================================== Private Methods ======================================== */

        function init() {
        }

        init();
      }
    };
  }
})();
