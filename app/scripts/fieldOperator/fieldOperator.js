(function() {
  "use strict";

  angular.module("fieldOperator", []).config(function($stateProvider) {
    $stateProvider
      .state("root.edit_fieldOperator", {
        url: "field_operator/:dataId/edit",
        label: "Edit Field Operator",
        isActive: false,
        icon: "key",
        role: "something",
        isTab: true,
        params: {
          isEdit: true
        },
        views: {
          body: {
            templateUrl: "views/fieldOperator/fieldOperator_create.html",
            controller: "fieldOperatorCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.fieldOperator_detail", {
        url: "field_operator/:dataId",
        label: "",
        isActive: false,
        icon: "key",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/fieldOperator/fieldOperator_detail.html",
            controller: "fieldOperatorDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
