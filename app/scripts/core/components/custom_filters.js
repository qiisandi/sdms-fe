(function() {
  "use strict";

  /*     index FILTER
    This filter will solve the problem of indexing problem after default sort
    which can be used this way:
    <tr ng-repeat="item in items | index | orderBy:'Store.storeName'">
    and then in HTML you can use item.index instead of $index.
    */
  angular.module("core").filter("index", function() {
    return function(array, index) {
      if (!index) index = "index";
      for (var i = 0; i < array.length; ++i) {
        array[i][index] = i;
      }
      return array;
    };
  });

  angular.module("core").filter("ifEmpty", function() {
    return function(input, defaultValue) {
      if (
        angular.isUndefined(input) ||
        input === null ||
        input === "" ||
        input === "null" ||
        input.toString() == "Invalid Date"
      ) {
        return defaultValue;
      }

      return input;
    };
  });
})();
