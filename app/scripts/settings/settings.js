/**
 * @ngdoc module
 * @name settings
 * @module settings
 *
 * @description
 * This is the settings module and contains the state definition for settings page.
 * State definition sets the following
 * - State to `root.settings`
 * - Url to `settings/`
 * - Side menu position to 8th
 * - Icon to *wheel*
 * - Template to `settings/settings.html`
 * - Controller to `settingsController`
 **/
(function() {
  "use strict";

  angular.module("settings", []).config(function($stateProvider) {
    $stateProvider
      .state("root.settings", {
        url: "settings/",
        label: "SIDE_MENU.SETTINGS",
        weight: 8,
        isActive: false,
        icon: "wheel",
        role: "something",
        views: {
          body: {
            templateUrl: "views/settings/settings.html",
            controller: "settingsController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.settings.profile", {
        url: "profile",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/settings/settings.html",
        controller: "settingsController",
        controllerAs: "vm"
      })
      .state("root.settings.system", {
        url: "system",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/settings/settings.html",
        controller: "settingsController",
        controllerAs: "vm"
      })
      .state("root.settings.permissions", {
        url: "permissions",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/settings/settings.html",
        controller: "settingsController",
        controllerAs: "vm"
      })
      .state("root.settings.alerts", {
        url: "alerts",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/settings/settings.html",
        controller: "settingsController",
        controllerAs: "vm"
      })
      .state("root.settings.audit_log", {
        url: "auditLog",
        label: "",
        isActive: false,
        icon: "truck",
        role: "something",
        isTab: false,
        templateUrl: "views/auditLog/auditLog.html",
        controller: "auditLogController",
        controllerAs: "vm"
      })
      .state("root.audit_log_details", {
        url: "auditLog/:dataId",
        label: "",
        isActive: false,
        icon: "wheel",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/auditLog/auditLogDetails.html",
            controller: "auditLogDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
