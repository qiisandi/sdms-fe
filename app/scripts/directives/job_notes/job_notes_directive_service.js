/**
 * @ngdoc service
 * @name tsJobNotesDirectiveService
 * @module directives
 *
 * @requires commonService
 * @requires httpRequestService
 *
 * @description
 * Defines the service factory function for tsJobNotes directive
 */

(function() {
  "use strict";

  angular
    .module("directives")
    .service("tsJobNotesDirectiveService", tsJobNotesDirectiveService);

  tsJobNotesDirectiveService.$inject = ["commonService", "httpRequestService"];

  /**
   * @ngdoc method
   * @name tsJobNotesDirectiveService#tsJobNotesDirectiveService
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} httpRequestService Service that facilitates API interactions
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsJobNotes directive
   */
  function tsJobNotesDirectiveService(commonService, httpRequestService) {
    var service = this;
    service.addNoteSvc = addNoteSvc;
    service.deleteNoteSvc = deleteNoteSvc;
    service.updateNoteSvc = updateNoteSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name tsJobNotesDirectiveService#addNoteSvc
     *
     * @param {Object} noteObj Request object for `POST /notes` API call
     *
     * @description
     * Invokes `http` function to make `POST /notes` API call to add notes for the job
     *
     * @returns {promise} Promise object containing the resolved success reponse or rejected error object
     */
    function addNoteSvc(noteObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("add_note", undefined, noteObj, true).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsJobNotesDirectiveService#updateNoteSvc
     *
     * @param {Object} noteObj Request object for `PUT /notes/:noteId` API call
     * @param {Integer} noteId Note ID for `PUT /notes/:noteId` API call
     *
     * @description
     * Invokes `http` function to make `PUT /notes:noteId` API call to update notes for the job
     *
     * @returns {promise} Promise object containing the resolved success reponse or rejected error object
     */
    function updateNoteSvc(noteObj, noteId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("update_note", undefined, noteObj, true, noteId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsJobNotesDirectiveService#deleteNoteSvc
     *
     * @param {Object} noteId Request object for `DELETE /notes/:id` API call
     *
     * @description
     * Invokes `http` function to make `DELETE /notes/:id` API call to delete notes for the job
     *
     * @returns {promise} Promise object containing the resolved success reponse or rejected error object
     */
    function deleteNoteSvc(noteId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("delete_note", undefined, undefined, true, noteId).then(
        function(rs) {
          deferred.resolve(rs);
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */
  }
})();
