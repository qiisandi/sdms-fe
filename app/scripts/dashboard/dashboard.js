(function() {
  "use strict";

  angular.module("dashboard", []).config(function($stateProvider) {
    $stateProvider.state("root.dashboard", {
      url: "dashboard",
      label: "SIDE_MENU.DASHBOARD",
      weight: 1,
      isActive: false,
      icon: "dashboard",
      role: "something",
      views: {
        body: {
          templateUrl: "views/dashboard/dashboard.html",
          controller: "dashboardController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
