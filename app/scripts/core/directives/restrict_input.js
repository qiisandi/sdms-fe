(function () {
  "use strict";

  angular.module("core").directive("restrictInput", function ($timeout) {
    return {
      restrict: "A",
      require: "ngModel",
      link: function (scope, element, attrs, ngModel) {
        var ele = element[0];
        var regex = RegExp(attrs.restrictInput);
        var value = ele.value;
        var blankRegex = RegExp("^\\s*$");

        var unbindScopeWatcher = scope.$watch(
          attrs.ngModel,
          function (newValue, oldValue) {
            if (newValue && (regex.test(ele.value) || blankRegex.test(ele.value))) {
              value = newValue;
              unbindScopeWatcher();
            }
          }
        );

        ele.addEventListener("keyup", function (e) {
          if (regex.test(ele.value) || blankRegex.test(ele.value)) {
            value = ele.value;
          } else {
            ele.value = value;
            ngModel.$setViewValue(value);
            ngModel.$render();
          }
        });
      }
    };
  });
})();