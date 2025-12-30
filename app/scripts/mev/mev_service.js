/**
 * @ngdoc service
 * @name mevService
 * @module mev
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `mev` module
 */
(function() {
  "use strict";

  angular.module("mev").service("mevService", mevService);

  mevService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name mevService#mevService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the mev page functionality
   */
  function mevService(httpRequestService, commonService) {
    var service = this;
    service.getMevByIdSvc = getMevByIdSvc;
    service.updateMevSvc = updateMevSvc;
    service.getZonesSvc = getZonesSvc;
    service.createZoneSvc = createZoneSvc;
    service.updateZoneSvc = updateZoneSvc;
    service.deleteZoneSvc = deleteZoneSvc;

    /* ======================================== Var ==================================================== */
    service.mev = {
      // This will hold all the mev detail information opened in the tabs (those that are being edit / seeing the details)
    };
    service.newZoneAdded = false;
    service.zoneDeleted = false;
    service.zoneCoordinates = [];
    var newJobObj = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name mevService#getMevByIdSvc
     *
     * @param {number} mevId ID of the MEV whose details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `GET mevs/:mevId` API call to retrieve MEV object
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved MEV API response or rejected error object
     */
    function getMevByIdSvc(mevId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_this_mev", undefined, undefined, true, mevId).then(
        function(rs) {
          if (cmnSvc.isObjPresent(rs.data)) {
            processMevDetails(rs);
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
     * @name mevService#updateMevSvc
     *
     * @param {Object} mevObj Request object for `PUT mevs/` API call
     * @param {number} mevId ID of the MEV whose assigned job details are to be retrieved
     *
     * @description
     * Invokes `http` function to make `PUT mevs/:mevId` API call to update MEV object
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function updateMevSvc(mevObj, mevId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("update_mev", undefined, mevObj, true, mevId).then(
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
     * @name mevService#getZonesSvc
     *
     * @description
     * Invokes `http` function to make `GET zones/` API call to retrieve all zones
     *
     * @returns {Promise} Promise object containing the resolved zones object or rejected error object
     */
    function getZonesSvc() {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_zones", undefined, undefined, true, undefined).then(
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
     * @name mevService#createZoneSvc
     *
     * @param {Object} zoneObj Request object for `POST zones/` API call
     *
     * @description
     * Invokes `http` function to make `POST zones/` API call to create new zone
     *
     * @returns {Promise} Promise object containing the resolved API success response or error response object
     */
    function createZoneSvc(zoneObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("create_new_zone", undefined, zoneObj, true, undefined).then(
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
     * @name mevService#updateZoneSvc
     *
     * @param {Object} zoneObj Request object for `GET mevs/:id` API call
     * @param {number} zoneId ID of the zone to be updated
     *
     * @description
     * Invokes `http` function to make `PATCH zones/:zoneId` API call to update zone object
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function updateZoneSvc(zoneObj, zoneId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("update_zone", undefined, zoneObj, true, zoneId).then(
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
     * @name mevService#deleteZoneSvc
     *
     * @param {Object} zoneDeleteConfirmationObj Contains info if the zone to be forcefully deleted or not
     * @param {number} zoneId ID of the zone to be updated
     *
     * @description
     * Invokes `http` function to make `DELETE zones/:zoneId` API call to update zone object
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function deleteZoneSvc(zoneDeleteConfirmationObj, zoneId) {
      var deferred = cmnSvc.$q.defer();
      zoneDeleteConfirmationObj = cmnSvc.isObjPresent(zoneDeleteConfirmationObj)
        ? zoneDeleteConfirmationObj
        : undefined;

      httpSvc
        .http("delete_zone", undefined, zoneDeleteConfirmationObj, true, zoneId)
        .then(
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
     * @name mevService#processMevDetails
     *
     * @param {Object} mevDetailsRespObj Response object returned by `GET mevs/:mevId` API call containing a MEV object
     *
     * @description
     * Process the MEV object returned by server to populate the corresponding front-end service object
     */
    function processMevDetails(mevDetailsRespObj) {
      var eht = {},
        baseLocation = {},
        notes = [],
        jobs = [],
        mevGroups = [],
        zone = {},
        contractPeriodDates = "";

      if (cmnSvc.isObjPresent(mevDetailsRespObj.data.eht)) {
        eht = {
          id: mevDetailsRespObj.data.eht.id,
          name: mevDetailsRespObj.data.eht.name
        };
      }
      if (cmnSvc.isObjPresent(mevDetailsRespObj.data.location)) {
        baseLocation = {
          id: mevDetailsRespObj.data.location.id,
          name: mevDetailsRespObj.data.location.name.toUpperCase(),
          longitude: mevDetailsRespObj.data.location.longitude,
          latitude: mevDetailsRespObj.data.location.latitude,
          locationType: mevDetailsRespObj.data.location.attributes.location_type,
          geometry: mevDetailsRespObj.data.location.geometry
        };
      }
      if (cmnSvc.isObjPresent(mevDetailsRespObj.data.notes)) {
        mevDetailsRespObj.data.notes.forEach(function(note, index) {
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
      if (cmnSvc.isObjPresent(mevDetailsRespObj.data.zone)) {
        zone = {
          id: mevDetailsRespObj.data.zone.id,
          name: mevDetailsRespObj.data.zone.name,
          geometry: mevDetailsRespObj.data.zone.geometry
        };
      }
      if (cmnSvc.isObjPresent(mevDetailsRespObj.data.contract_period)) {
        var contractPeriod = mevDetailsRespObj.data.contract_period;
        var splittedPeriod = contractPeriod.split(" - ");
        try {
          contractPeriodDates =
            moment(cmnSvc.getEpochTimeInMs(splittedPeriod[0])).format(
              "DD MMM YYYY HH:mm:ss"
            ) +
            " - " +
            moment(cmnSvc.getEpochTimeInMs(splittedPeriod[1])).format(
              "DD MMM YYYY HH:mm:ss"
            );
        } catch (err) {}
      }

      service.mev[mevDetailsRespObj.data.id] = {
        id: mevDetailsRespObj.data.id,
        name: mevDetailsRespObj.data.name,
        plateNumber: mevDetailsRespObj.data.plate_number,
        status: mevDetailsRespObj.data.status,
        statusString:
          mevDetailsRespObj.data.status == 1
            ? "ASSETS.MISC.OK_STATUS"
            : mevDetailsRespObj.data.status == 2
            ? "ASSETS.MISC.IDLE_STATUS"
            : mevDetailsRespObj.data.status == 3
            ? "ASSETS.MISC.NOK_STATUS"
            : "ASSETS.MISC.UNAVAILABLE_STATUS",
        mileage: (mevDetailsRespObj.data.mileage || 0) / 1000,
        brand: mevDetailsRespObj.data.brand,
        model: mevDetailsRespObj.data.model,
        imageUrl: mevDetailsRespObj.data.image_url,
        eht: eht,
        availability: mevDetailsRespObj.data.availability,
        unavailabilityStart: !!mevDetailsRespObj.data.unavailability_start_date
          ? cmnSvc.getEpochTimeInMs(
              mevDetailsRespObj.data.unavailability_start_date
            )
          : "",
        unavailabilityEnd: !!mevDetailsRespObj.data.unavailability_end_date
          ? cmnSvc.getEpochTimeInMs(
              mevDetailsRespObj.data.unavailability_end_date
            )
          : "",
        contractor: mevDetailsRespObj.data.contractor_name,
        contractorPhoneNumber: mevDetailsRespObj.data.contractor_phone_number,
        contractPeriod: contractPeriodDates,
        contractStart: !!mevDetailsRespObj.data.contract_start_date
          ? cmnSvc.getEpochTimeInMs(mevDetailsRespObj.data.contract_start_date)
          : "",
        contractEnd: !!mevDetailsRespObj.data.contract_end_date
          ? cmnSvc.getEpochTimeInMs(mevDetailsRespObj.data.contract_end_date)
          : "",
        contractSupervisor: mevDetailsRespObj.data.contract_supervisor,
        contractSupervisorPhoneNumber:
          mevDetailsRespObj.data.contract_supervisor_phone,
        mevGroups: mevDetailsRespObj.data.tags,
        notes: notes,
        jobs: jobs,
        baseLocation: baseLocation,
        bearing: mevDetailsRespObj.data.bearing,
        engineStatus: mevDetailsRespObj.data.engine_status,
        healthStatus: mevDetailsRespObj.data.health_status,
        lastOnline: !!mevDetailsRespObj.data.last_online
          ? cmnSvc.getEpochTimeInMs(mevDetailsRespObj.data.last_online)
          : "",
        fixedCost: mevDetailsRespObj.data.fixed_cost,
        hourlyCost: mevDetailsRespObj.data.hourly_cost,
        perKmCost: mevDetailsRespObj.data.per_km_cost,
        zone: zone,
        currentPosition: mevDetailsRespObj.data.current_position
      };
    }
  }
})();
