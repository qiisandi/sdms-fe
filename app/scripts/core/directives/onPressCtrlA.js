/**
 * @ngdoc directive
 * @name onPressCtrlA
 * @module core
 *
 * @scope
 * @param {Object} ngModel Contains 2-way binding with ng-model
 *
 *
 * @description
 * It receives the `ng-model` and user event of pressing Ctrl+A and select all options in multiselect dropdown.
 **/
(function() {
  "use strict";

  angular.module("core").directive("onPressCtrlA", function() {
    return {
      scope: {
        ngModel: "="
      },
      link: function(scope, element, attrs) {
        scope.isCtrlKeyPressed = false;
        element.bind("keyup", function(event) {
          if (event.which === 17) {
            scope.isCtrlKeyPressed = false;
          }
        });

        element.bind("keydown", function(event) {
          if (event.which == 17) {
            scope.isCtrlKeyPressed = true;
          }
          if (event.which == 65 && scope.isCtrlKeyPressed == true) {
            var selectedOptions = [];
            var options = event.target.options;
            var optionsLength = event.target.options.length;
            for (var i = 0; i < optionsLength; i++) {
              if (options[i].value.indexOf(":") > -1) {
                selectedOptions.push(
                  parseInt(
                    options[i].value.substr(options[i].value.indexOf(":") + 1)
                  )
                );
              } else {
                selectedOptions.push(options[i].value);
              }
            }
            scope.$evalAsync(function() {
              scope.ngModel = selectedOptions;
            });
          }
        });
      }
    };
  });
})();
