/**
 * @ngdoc module
 * @name jobs
 * @module jobs
 *
 * @description
 * This is the jobs module and contains the state definition for jobs page.
 * State definition sets the following
 * - State to `root.jobs`
 * - Url to `/jobs`
 * - Side menu position to 2nd
 * - Icon to *jobs*
 * - Template to `jobs/jobs.html`
 * - Controller to `jobsController`
 *
 * State definition for create job sets the following
 * - State to `root.create_job`
 * - Url to `jobs/create`
 * - Icon to *tag*
 * - isTab to *true*
 * - Template to `jobs/job_create.html`
 * - Controller to `jobCreateController`
 *
 * State definition for edit job sets the following
 * - State to `root.edit_job`
 * - Url to `jobs/:dataId/edit`
 * - Icon to *tag*
 * - isTab to *true*
 * - Template to `jobs/job_create.html`
 * - Controller to `jobCreateController`
 *
 * State definition for details job sets the following
 * - State to `root.job_detail`
 * - Url to `jobs/:dataId`
 * - Icon to *tag*
 * - isTab to *true*
 * - Template to `jobs/job_detail.html`
 * - Controller to `jobsDetailController`
 **/
(function() {
  "use strict";
  angular.module("jobs", []).config(function($stateProvider) {
    $stateProvider
      .state("root.jobs", {
        url: "jobs?active_job_status",
        label: "SIDE_MENU.ACTIVE_JOBS",
        weight: 2,
        isActive: false,
        icon: "jobs",
        role: "something",
        views: {
          body: {
            templateUrl: "views/jobs/jobs.html",
            controller: "jobsController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.create_job", {
        url: "jobs/create",
        label: "New Job",
        isActive: false,
        icon: "jobs",
        role: "something",
        isTab: true,
        params: {
          dataId: null
        },
        views: {
          body: {
            templateUrl: "views/jobs/job_create.html",
            controller: "jobCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.edit_job", {
        url: "jobs/:dataId/edit",
        label: "Edit Job",
        isActive: false,
        icon: "jobs",
        role: "something",
        isTab: true,
        params: {
          isEdit: true
        },
        views: {
          body: {
            templateUrl: "views/jobs/job_create.html",
            controller: "jobCreateController",
            controllerAs: "vm"
          }
        }
      })
      .state("root.job_detail", {
        url: "jobs/:dataId",
        label: "",
        isActive: false,
        icon: "jobs",
        role: "something",
        isTab: true,
        views: {
          body: {
            templateUrl: "views/jobs/job_detail.html",
            controller: "jobsDetailController",
            controllerAs: "vm"
          }
        }
      });
  });
})();
