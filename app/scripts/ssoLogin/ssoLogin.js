(function() {
  "use strict";

  angular.module("ssoLogin", []).config(function($stateProvider) {
    $stateProvider.state("sso_login", {
      url: "/sso_login",
      role: "public",
      views: {
        main: {
          templateUrl: "views/ssoLogin/ssoLogin.html",
          controller: "ssoLoginController",
          controllerAs: "vm"
        }
      }
    });
  });
})();
