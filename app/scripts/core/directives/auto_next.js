/**
 * @ngdoc directive
 * @name autoNext
 * @module core
 *
 * @requires autoNext
 *
 * @restrict A
 *
 * @description
 * It check the input length on keyup and check if its maches or exced with maxlength property then focused on next input field
 **/
(function() {
  "use strict";

  angular.module("core").directive("autoNext", function() {
    return function(scope, element, attrs) {
      element.bind("keyup", function(event) {
        var maxLength = parseInt(element[0].attributes["maxlength"].value, 10);
        var myLength = element[0].value.length;
        if (
          event.keyCode != 9 &&
          event.keyCode != 16 &&
          myLength >= maxLength
        ) {
          //excluding Shift and Tab key
          var next = element[0];
          while ((next = next.nextElementSibling)) {
            if (next == null) break;
            if (next.tagName.toLowerCase() == "input") {
              next.focus();
              break;
            }
          }
        }
      });
    };
  });
})();
