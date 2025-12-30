/**
 * @ngdoc directive
 * @name formatDate
 * @module core
 *
 * @requires dateFilter
 *
 * @restrict A
 *
 * @description
 * It receives the `ng-model` value and parse the value to following date format : `dd MMM yyyy h:mm:ss a` if its a valid unix timestamp
 **/
(function() {
  "use strict";
  angular.module("core").directive("formatDate", function(dateFilter) {
    return {
      require: "ngModel",
      link: function(scope, element, attrs, ngModelController) {
        ngModelController.$formatters.push(function(data) {
          if (!!data && !isNaN(data)) {
            //convert data from model format to view format. converts 1489654322 to 16 Mar 2017 08:52:02 AM
            return dateFilter(data, "dd MMM yyyy HH:mm:ss");
          } else {
            return data;
          }
        });
      }
    };
  });
})();
