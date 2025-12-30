(function () {
    "use strict";

    angular.module("core").directive("tabIndex", function ($timeout) {
        return {
            restrict: "A",
            link: function ($scope, $element, $attr) {
                var selectors = "input, select, textarea";
                var index = parseInt($attr.tabIndex) || 0;
                var isTabForButton = $attr.buttonIndex == "";

                if (isTabForButton) {
                    selectors = "button.btn"
                }

                $timeout(function () {
                    var items = $element[0].querySelectorAll(selectors);

                    if (isTabForButton) {
                        items.forEach(function (elem, i, items) {
                            elem = items[items.length - 1 - i];
                            elem.setAttribute("tabIndex", (index + 1));
                            index++;
                        });
                    } else {
                        items.forEach(function (elem) {
                            elem.setAttribute("tabIndex", (index + 1));
                            index++;
                        });
                    }

                }, 1000);
            }
        }
    });
})();
