(function() {
  angular.module("core").directive("ngNicescroll", function() {
    return {
      link: function(scope, element, attrs) {
        var niceScrollElem = $(element).scrollbar();

        scope.$on("$destroy", function() {
          niceScrollElem.remove();
        });
      }
    };
  });
})();
