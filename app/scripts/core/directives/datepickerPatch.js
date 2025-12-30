(function() {
  "use strict";

  angular.module("core").directive("datepicker", function clock($timeout) {
    return {
      link: function(scope, el, attrs) {
        var input = el.find("input");
        input.attr("autocomplete", "off");
        var elem;
        var isClickOnOutside = true;
        var calClick = function($event) {
          isClickOnOutside = false;

          if ($(elem).hasClass("_720kb-datepicker-open")) {
            $(input).focus();
          }
        };

        $timeout(function() {
          elem = $(input)
            .closest("datepicker")
            .find("._720kb-datepicker-calendar")[0];
          $(elem).bind("click", calClick);
        }, 200);
        input.bind("blur", function($event) {
          $timeout(function() {
            if (isClickOnOutside) {
              var element = angular.element(elem).scope();
              if (element) {
                element.hideCalendar();
              }
            } else {
              isClickOnOutside = true;
            }
          }, 500);
        });

        // Patch the drag & drop in datepicker.
        $timeout(function() {
          elem = $(input)
            .closest("datepicker")
            .find("._720kb-datepicker-calendar").on('dragstart drop', function(e){
              e.preventDefault();
              return false;
            });
        }, 200);
      }
    };
  });
})();
