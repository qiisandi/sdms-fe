/**
 * @ngdoc service
 * @name newAssetFormDirectiveService
 * @module directives
 *
 * @requires sessionService
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsDataTable directive
 */
(function() {
  "use strict";

  angular
    .module("directives")
    .service("newAssetFormDirectiveService", newAssetFormDirectiveService);

  newAssetFormDirectiveService.$inject = [
    "sessionService",
    "httpRequestService",
    "commonService"
  ];
  /**
   * @ngdoc method
   * @name newAssetFormDirectiveService#newAssetFormDirectiveService
   *
   * @param {service} sessionService Service that facilitates session related interactions
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the new asset form directive.
   */
  function newAssetFormDirectiveService(
    sessionService,
    httpRequestService,
    commonService
  ) {
    var service = this;
    service.getLocationsSvc = getLocationsSvc;
    service.getLocationByIdSvc = getLocationByIdSvc;
    service.addNoteSvc = addNoteSvc;
    service.updateNoteSvc = updateNoteSvc;
    service.deleteNoteSvc = deleteNoteSvc;

    /* ======================================== Var ==================================================== */
    service.formDetails = {
      fieldOperator: {},
      mev: {},
      eht: {},
      job: {}
    };

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;
    var sessionSvc = sessionService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name newAssetFormDirectiveService#getLocationsSvc
     *
     * @param {Object} locationObj Contains type of location to be fetched
     * @param {Boolean} specialMode Contains if the API will send only id, name attribs
     *
     * @description
     * Invokes `http` function to make `GET locations/` API call to retrieve location list
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed location object or rejected error object
     */
    function getLocationsSvc(locationObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("get_locations", undefined, locationObj, true, undefined)
        .then(
          function(rs) {
            deferred.resolve(processLocationList(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }
    
    /**
     * @ngdoc method
     * @name newAssetFormDirectiveService#getLocationByIdSvc
     *
     * @param {number} locationId Contains id of location
     *
     * @description
     * Invokes `http` function to make `GET locations/:id` API call to retrieve location details
     *
     * @returns {Promise} Promise object containing the resolved-and-processed location object or rejected error object
     */
    function getLocationByIdSvc(locationId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_locations", undefined, undefined, true, locationId).then(
        function(rs) {
          deferred.resolve(processLocation(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name newAssetFormDirectiveService#addNoteSvc
     *
     * @param {Object} noteObj Request object for `POST /notes` API call
     *
     * @description
     * Invokes `http` function to make `POST /notes` API call to add notes for the asset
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
     * @name newAssetFormDirectiveService#updateNoteSvc
     *
     * @param {Object} noteObj Request object for `PUT /notes/:noteId` API call
     * @param {Integer} noteId Note ID for `PUT /notes/:noteId` API call
     *
     * @description
     * Invokes `http` function to make `PUT /notes:noteId` API call to update notes for the asset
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
     * @name newAssetFormDirectiveService#deleteNoteSvc
     *
     * @param {Integer} noteId Request object for `DELETE /notes/:noteId` API call
     *
     * @description
     * Invokes `http` function to make `DELETE /notes/:noteId` API call to delete notes for the asset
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
    /**
     * @private
     * @ngdoc method
     * @name newAssetFormDirectiveService#processLocation
     *
     * @param {Object} locationsListRespObj Response object returned by `GET locations/` API call containing locations list
     *
     * @description
     * Process the locations list returned by server to populate the corresponding front-end object
     */
    function processLocation(locationObj) {
      var location = {};

      location = {
        id: locationObj.id,
        geometry: locationObj.geometry,
        name: locationObj.name,
        latitude: locationObj.latitude,
        longitude: locationObj.longitude,
        locationType: cmnSvc.isObjPresent(
            locationObj.attributes.location_type
          ) ?
          locationObj.attributes.location_type.name : "",
        locationTypeId: cmnSvc.isObjPresent(
            locationObj.attributes.location_type
          ) ?
          locationObj.attributes.location_type.id : "",
        carParkEnfWindowStart1: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_1_begin
          ) ?
          locationObj.attributes.cp_enf_time_1_begin : "",
        carParkEnfWindowEnd1: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_1_end
          ) ?
          locationObj.attributes.cp_enf_time_1_end : "",
        carParkEnfWindowStart2: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_2_begin
          ) ?
          locationObj.attributes.cp_enf_time_2_begin : "",
        carParkEnfWindowEnd2: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_2_end
          ) ?
          locationObj.attributes.cp_enf_time_2_end : "",
        carParkEnfWindowStart3: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_3_begin
          ) ?
          locationObj.attributes.cp_enf_time_3_begin : "",
        carParkEnfWindowEnd3: cmnSvc.isObjPresent(
            locationObj.attributes.cp_enf_time_3_end
          ) ?
          locationObj.attributes.cp_enf_time_3_end : "",
        duration: cmnSvc.isObjPresent(
            locationObj.attributes.duration
          ) ?
          locationObj.attributes.duration : ""
      };

      return location;
    }
      
    /**
     * @private
     * @ngdoc method
     * @name newAssetFormDirectiveService#processLocationList
     *
     * @param {Object} locationList Response list returned by `GET locations/` API call containing locations list
     *
     * @description
     * Process the locations list returned by server to populate the corresponding front-end object
     */
    function processLocationList(locationList) {
      var location = [];

      for (var i = 0, len = locationList.length; i < len; i++) {
        var locationObj = locationList[i];

        if (cmnSvc.isObjPresent(locationObj.location_type) && locationObj.location_type.code != "M") {
          location.push({
            id: locationObj.id,
            name: locationObj.name
          })
        }
      }

      return location;
    }
  }
})();
