(function() {
  "use strict";

  angular.module("root", []).config(function($stateProvider) {
    $stateProvider.state("root", {
      // This does not use 'abstract: true' because it is configured to reroute the user to login if not logged in and to dashboard if logged in
      url: "/",
      views: {
        main: {
          templateUrl: "views/root/root.html",
          controller: "rootController",
          controllerAs: "vm"
        }
      },
      resolve: {
        staticResources: function(rootService, sessionService) {
          if (sessionService.isUserLoggedIn()) {
            return rootService.getAllStaticResourcesSvc();
          }
        }
      }
    });
  });
})();
