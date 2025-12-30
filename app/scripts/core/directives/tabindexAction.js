(function () {
    "use strict";

    angular.module("core").directive("tabindexAction", function () {
        return {
            restrict: "A",
            link: function (scope, element, attr) {
                element.bind("focus", function () {
                    element.bind("keydown keypress", function (event) {
                        if (event.which === 13) {
                            element.triggerHandler('click');
                            event.preventDefault();
                        }
                    });
                })
            }
        }
    });
})();
