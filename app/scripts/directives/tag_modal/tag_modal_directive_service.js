/**
 * @ngdoc service
 * @name tagModalDirectiveService
 * @module directives
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsTagModal directive
 */
(function() {
  "use strict";

  angular
    .module("directives")
    .service("tagModalDirectiveService", tagModalDirectiveService);

  tagModalDirectiveService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name tagModalDirectiveService#tagModalDirectiveService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsTagModal directive
   */
  function tagModalDirectiveService(httpRequestService, commonService) {
    var service = this;
    service.editTagSvc = editTagSvc;
    service.createTagSvc = createTagSvc;
    service.deleteTagSvc = deleteTagSvc;

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name tagModalDirectiveService#deleteTagSvc
     *
     * @param {Integer} tagId Id of the tag to delete
     *
     * @description
     * Invokes `http` function to make `DELETE /tags/:tagId` API call to delete the tag
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function deleteTagSvc(tagId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("delete_tag", undefined, undefined, true, tagId).then(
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
     * @name tagModalDirectiveService#createTagSvc
     *
     * @param {Object} tagObj Contains the tag object to create
     *
     * @description
     * Invokes `http` function to make `POST /tags` API call to create a new tag
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function createTagSvc(tagObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("create_tag", undefined, tagObj, true).then(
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
     * @name tagModalDirectiveService#editTagSvc
     *
     * @param {Object} tagObj Contains the updated tag object
     * @param {Integer} tagId Id of the tag to update
     *
     * @description
     * Invokes `http` function to make `PUT /tags/:tagId` API call to update an existing tag
     *
     * @returns {Promise} Promise object containing the resolved or rejected error object
     */
    function editTagSvc(tagObj, tagId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("update_tag", undefined, tagObj, true, tagId).then(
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
