/**
 * @ngdoc directive
 * @name tsAssignJobList
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires tsAssignJobListDirectiveService
 *
 * @restrict E
 * @scope
 * @param {Object} obj Contains the details of selection criteria to populate unassign job list
 * @param {Object} callbackObj Reference to the function to be executed on assign-popup button functions
 *
 * @description
 * Directive definition for AssignJob UI and functionality.
 * Supports to open a UI for displaying job details to assign.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsAssignJobList", tsAssignJobList);

  tsAssignJobList.$inject = [
    "$timeout",
    "commonService",
    "tsAssignJobListDirectiveService"
  ];

  /**
   * @ngdoc method
   * @name tsAssignJobList#tsAssignJobList
   *
   * @param {service} $timeout AngularJS's wrapper for window.setTimeout
   * @param {service} commonService Contains common utility service functions.
   * @param {service} tsAssignJobListDirectiveService Contains service functions that facilitate API interactions for tsAssignJobList directive
   *
   * @description
   * Directive definition for AssignPair UI and functionality.
   * Supports to open a UI for displaying pair dropdown and job details to assign.
   * The directive has to be configured with these pre-determined values corresponding to job.
   *
   * @returns {Object} Object containing the directive definition for tsAssignJobList
   */
  function tsAssignJobList(
    $timeout,
    commonService,
    tsAssignJobListDirectiveService
  ) {
    return {
      restrict: "E",
      scope: {
        obj: "=",
        callbackObj: "&?"
      },
      templateUrl:
        "views/directives/assign_job_list/assign_job_list.directive.html",
      link: function(scope) {
        scope.assign = assign;
        scope.close = close;
        scope.createJob = createJob;
        scope.selectJob = selectJob;

        /* ======================================== Var ==================================================== */

        scope.jobList = [];
        scope.job = null;

        /* ======================================== Services =============================================== */
        var svc = tsAssignJobListDirectiveService;
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsAssignJobList#assign
         *
         * @description
         * It calls the `PUT /jobs` API call to update job object, and assign a pair and schedule time to it if manual scheduling is chosen,
         * in case of Urgent or Ad-hoc jobs if user choose to autoschedule, this method will auto-schedule the jobs as per the method chosen.
         */
        function assign() {
          scope.callbackObj().close();
          scope.job.resourceId = scope.obj.resourceId;
          scope.job.scheduled_date_time = scope.obj.start;
          scope.callbackObj().assignBtn(scope.job);
        }

        /**
         * @ngdoc method
         * @name tsAssignJobList#close
         *
         * @description
         * This function calls the the reference of popup close function to close the popup
         */
        function close() {
          scope.callbackObj().close();
        }

        /**
         * @ngdoc method
         * @name tsAssignJobList#createJob
         *
         * @description
         * This function calls the the reference of popup close function to createJob the popup
         */
        function createJob() {
          scope.callbackObj().close();
          scope.callbackObj().createBtn();
        }

        /**
         * @ngdoc method
         * @name tsAssignJobList#selectJob
         *
         * @description
         * This function calls the the reference of popup close function to createJob the popup
         */
        function selectJob(jObj) {
          scope.job = jObj;
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsAssignJobList#getUnassignedJobsSvc
         *
         * @description
         * Find nearest assets info.
         */
        function getUnassignedJobsSvc(getJobDataObj) {
          cmnSvc.loadingMode(true);
          svc.getUnassignedJobsSvc(getJobDataObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              scope.jobList = rs.data.filter(function(elem) {
                return (
                  scope.obj.alreadyAssignedButNotSavedJobs.indexOf(elem.id) < 0
                );
              });
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(err.message))]
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsAssignJobList#init
         *
         * @description
         * Initializes tsAssignJobList directive's controller properties based on the current job gets the pairs for pair dropdown.
         * This also registers watchers on selected pair info and autoschedule mode to watch changes by user.
         */
        function init() {
          var obj = scope.obj;
          var getJobDataObj = {
            start_time: moment(obj.start * 1000).format("YYYY-MM-DD HH:mm"),
            end_time: moment(obj.end * 1000).format("YYYY-MM-DD HH:mm"),
            zone_id: obj.pairZoneId,

            date: obj.enforcementDate,
            status: obj.status,
            pair_id: obj.resourceId
          };
          getUnassignedJobsSvc(getJobDataObj);
        }

        init();
      }
    };
  }
})();
