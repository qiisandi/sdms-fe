/**
 * @ngdoc service
 * @name ehtService
 * @module eht
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `eht` module
 */
(function() {
  "use strict";

  angular.module("eht").service("ehtService", ehtService);

  ehtService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name ehtService#ehtService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the EHT page functionality
   */
  function ehtService(httpRequestService, commonService) {
    var service = this;
    service.getEhtByIdSvc = getEhtByIdSvc;
    service.updateEhtSvc = updateEhtSvc;

    /* ======================================== Var ==================================================== */
    service.eht = {};
    var newJobObj = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name ehtService#getEhtByIdSvc
     *
     * @param {number} ehtId Id of the EHT whose details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `GET eht/:ehtId` API call to retrieve eht object
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved EHT API response or rejected error object
     */
    function getEhtByIdSvc(ehtId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_this_eht", undefined, undefined, true, ehtId).then(
        function(rs) {
          if (cmnSvc.isObjPresent(rs.data)) {
            processEhtDetails(rs);
          }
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
     * @name ehtService#updateEhtSvc
     *
     * @param {Object} ehtObj Request object for `PUT /ehts/:ehtId` API call
     * @param {number} ehtId Id of the EHT whose details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `PUT eht/:ehtId` API call to update EHT object
     *
     * @returns {Promise} Promise object containing the resolved API success response or error response object
     */
    function updateEhtSvc(ehtObj, ehtId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("update_eht", undefined, ehtObj, true, ehtId).then(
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
    /**
     * @private
     * @ngdoc method
     * @name ehtService#processEhtDetails
     *
     * @param {Object} ehtDetailsRespObj Response object returned by `GET eht/:ehtId` API call containing a EHT object
     *
     * @description
     * Process the eht object returned by server to populate the corresponding front-end object
     */
    function processEhtDetails(ehtDetailsRespObj) {
      var mevs = [],
        notes = [],
        jobs = [],
        ehtGroups = [];
      if (cmnSvc.isObjPresent(ehtDetailsRespObj.data.mevs)) {
        ehtDetailsRespObj.data.mevs.forEach(function(mev, index) {
          mevs.push({
            id: mev.id,
            name: mev.name,
            plateNumber: mev.number_plate
          });
        });
      }
      if (cmnSvc.isObjPresent(ehtDetailsRespObj.data.notes)) {
        ehtDetailsRespObj.data.notes.forEach(function(note, index) {
          notes.push({
            id: note.id,
            message: note.message,
            createdBy: note.created_by,
            createdAt: !!note.created_at
              ? cmnSvc.getEpochTimeInMs(note.created_at)
              : ""
          });
        });
      }
      service.eht[ehtDetailsRespObj.data.id] = {
        id: ehtDetailsRespObj.data.id,
        name: ehtDetailsRespObj.data.name,
        baseLocation: ehtDetailsRespObj.data.location,
        imageUrl: ehtDetailsRespObj.data.image_url,
        availability: ehtDetailsRespObj.data.availability,
        unavailabilityStart: !!ehtDetailsRespObj.data.unavailability_start_date
          ? cmnSvc.getEpochTimeInMs(
              ehtDetailsRespObj.data.unavailability_start_date
            )
          : "",
        unavailabilityEnd: !!ehtDetailsRespObj.data.unavailability_end_date
          ? cmnSvc.getEpochTimeInMs(
              ehtDetailsRespObj.data.unavailability_end_date
            )
          : "",
        status: ehtDetailsRespObj.data.status,
        healthStatus: ehtDetailsRespObj.data.health_status,
        statusString:
          ehtDetailsRespObj.data.status == 1
            ? "ASSETS.MISC.OK_STATUS"
            : ehtDetailsRespObj.data.status == 2
            ? "ASSETS.MISC.IDLE_STATUS"
            : ehtDetailsRespObj.data.status == 3
            ? "ASSETS.MISC.NOK_STATUS"
            : "ASSETS.MISC.UNAVAILABLE_STATUS",
        contractor: ehtDetailsRespObj.data.contractor_name,
        contractorNumber: ehtDetailsRespObj.data.contractor_phone_number,
        contractStartDate: !!ehtDetailsRespObj.data.contract_start_date
          ? cmnSvc.getEpochTimeInMs(ehtDetailsRespObj.data.contract_start_date)
          : "",
        contractEndDate: !!ehtDetailsRespObj.data.contract_end_date
          ? cmnSvc.getEpochTimeInMs(ehtDetailsRespObj.data.contract_end_date)
          : "",
        contractPeriod:
          !!ehtDetailsRespObj.data.contract_start_date &&
          !!ehtDetailsRespObj.data.contract_end_date
            ? moment(
                cmnSvc.getEpochTimeInMs(
                  ehtDetailsRespObj.data.contract_start_date
                )
              ).format("DD MMM YYYY HH:mm:ss") +
              " - " +
              moment(
                cmnSvc.getEpochTimeInMs(
                  ehtDetailsRespObj.data.contract_end_date
                )
              ).format("DD MMM YYYY HH:mm:ss")
            : "",
        contractSupervisor: ehtDetailsRespObj.data.contract_supervisor,
        contractSupervisorPhoneNumber:
          ehtDetailsRespObj.data.contract_supervisor_phone,
        mevs: mevs,
        notes: notes,
        jobs: jobs,
        ehtGroups: ehtDetailsRespObj.data.tags,
        currentPosition: ehtDetailsRespObj.data.current_position,
        lastOnline: !!ehtDetailsRespObj.data.last_online
          ? cmnSvc.getEpochTimeInMs(ehtDetailsRespObj.data.last_online)
          : ""
      };
    }
  }
})();
