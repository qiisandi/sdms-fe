/**
 * @ngdoc service
 * @name assetService
 * @module asset
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `asset` module
 */

(function() {
  "use strict";

  angular.module("asset").service("assetService", assetService);

  assetService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name assetService#assetService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the asset page functionality
   */
  function assetService(httpRequestService, commonService) {
    var service = this;
    service.getMevsSvc = getMevsSvc;
    service.getFieldOperatorsSvc = getFieldOperatorsSvc;
    service.getEhtsSvc = getEhtsSvc;
    service.getPairsSvc = getPairsSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name assetService#getMevsSvc
     *
     * @param {Object} getMevsDataObj Request object for `GET /mevs` API call
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Invokes `http` function to make `GET /mevs` API call to retrieve MEV list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved-and-processed MEV list or rejected error object
     */
    function getMevsSvc(getMevsDataObj, specialMode) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_mevs", undefined, getMevsDataObj, true).then(
        function(rs) {
          deferred.resolve(processMevsList(rs.data, specialMode));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name assetService#getFieldOperatorsSvc
     *
     * @param {Object} getFieldOperatorsDataObj Request object for `GET /field_operators` API call
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Invokes `http` function to make `GET /field_operators` API call to retrieve Field Operator list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved-and-processed Field Operator list or rejected error object
     */
    function getFieldOperatorsSvc(getFieldOperatorsDataObj, specialMode) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_field_operators", undefined, getFieldOperatorsDataObj, true)
        .then(
          function(rs) {
            deferred.resolve(processFieldOperatorsList(rs.data, specialMode));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name assetService#getEhtsSvc
     *
     * @param {Object} getEhtsDataObj Request object for `GET /ehts` API call
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Invokes `http` function to make `GET /ehts` API call to retrieve EHT list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved-and-processed EHT list or rejected error object
     */
    function getEhtsSvc(getEhtsDataObj, specialMode) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_ehts", undefined, getEhtsDataObj, true).then(
        function(rs) {
          deferred.resolve(processEhtsList(rs.data, specialMode));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name assetService#getPairsSvc
     *
     * @param {Object} getPairsDataObj Request object for `GET /pairs` API call
     *
     * @description
     * Invokes `http` function to make `GET /pairs` API call to retrieve Pair list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved-and-processed Pair list or rejected error object
     */
    function getPairsSvc(getPairsDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_pairs", undefined, getPairsDataObj, true).then(
        function(rs) {
          deferred.resolve(processPairsList(rs.data));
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
     * @name assetService#processMevsList
     *
     * @param {Object} mevsListRespObj Response object returned by `GET /mevs` API call containing MEV list
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Process the MEV list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed MEV list
     */
    function processMevsList(mevsListRespObj, specialMode) {
      var tmpObjlist = [];

      if (cmnSvc.isObjPresent(specialMode)) {
        for (
          var index = 0, len = mevsListRespObj.length;
          index < len;
          index++
        ) {
          var element = mevsListRespObj[index];
          var assetObj = {};
          specialMode.forEach(function(el) {
            assetObj[el] = element[el];
          });
          tmpObjlist.push(assetObj);
        }
        return tmpObjlist;
      }

      for (var index = 0, len = mevsListRespObj.length; index < len; index++) {
        var element = mevsListRespObj[index];
        var fieldOperators = [],
          eht = {},
          baseLocation = {};
        if (cmnSvc.isObjPresent(element.paired_fos)) {
          for (var i = 0, l = element.paired_fos.length; i < l; i++) {
            var fieldOperatorElement = element.paired_fos[i];
            fieldOperators.push({
              id: fieldOperatorElement.id,
              name: fieldOperatorElement.name
            });
          }
        }
        if (cmnSvc.isObjPresent(element.eht)) {
          eht = {
            id: element.eht.id,
            name: element.eht.name
          };
        }
        if (cmnSvc.isObjPresent(element.location)) {
          baseLocation = {
            id: element.location.id,
            name: element.location.name
          };
        }
        tmpObjlist.push({
          id: element.id,
          name: element.mev_name,
          plateNumber: element.plate_number,
          imageUrl: element.image_url,
          status: Number(element.status),
          statusLbl:
            Number(element.status) == 1
              ? "ASSETS.MISC.OK_STATUS"
              : Number(element.status) == 2
              ? "ASSETS.MISC.IDLE_STATUS"
              : Number(element.status) == 3
              ? "ASSETS.MISC.NOK_STATUS"
              : "ASSETS.MISC.UNAVAILABLE_STATUS",
          baseLocation: baseLocation,
          zone: element.zone,
          fieldOperators: fieldOperators,
          eht: eht,
          mileage: (element.mileage || 0) / 1000,
          index: index
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name assetService#processFieldOperatorsList
     *
     * @param {Object} fieldOperatorsListRespObj Response object returned by `GET /field_operators` API call containing Field Operator list
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Process the Field Operator list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed Field Operator list
     */
    function processFieldOperatorsList(fieldOperatorsListRespObj, specialMode) {
      var tmpObjlist = [];

      if (cmnSvc.isObjPresent(specialMode)) {
        for (
          var index = 0, len = fieldOperatorsListRespObj.length;
          index < len;
          index++
        ) {
          var element = fieldOperatorsListRespObj[index];
          var assetObj = {};
          specialMode.forEach(function(el) {
            assetObj[el] = element[el];
          });
          tmpObjlist.push(assetObj);
        }
        return tmpObjlist;
      }

      for (
        var index = 0, len = fieldOperatorsListRespObj.length;
        index < len;
        index++
      ) {
        var element = fieldOperatorsListRespObj[index];
        var mevs = [];
        if (cmnSvc.isObjPresent(element.paired_mevs)) {
          for (var i = 0, l = element.paired_mevs.length; i < l; i++) {
            var mevElement = element.paired_mevs[i];
            mevs.push({
              id: mevElement.id,
              name: mevElement.name
            });
          }
        }
        tmpObjlist.push({
          id: element.id,
          name: element.name,
          status: element.status,
          statusLbl:
            element.status == 1
              ? "ASSETS.MISC.ONLINE_STATUS"
              : "ASSETS.MISC.OFFLINE_STATUS",
          phoneNumber: element.phone_number,
          imageUrl: element.image_url,
          mevs: mevs,
          index: index
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name assetService#processEhtsList
     *
     * @param {Object} ehtsListRespObj Response object returned by `GET /ehts` API call containing EHT list
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Process the EHT list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed EHT list
     */
    function processEhtsList(ehtsListRespObj, specialMode) {
      var tmpObjlist = [];

      if (cmnSvc.isObjPresent(specialMode)) {
        for (
          var index = 0, len = ehtsListRespObj.length;
          index < len;
          index++
        ) {
          var element = ehtsListRespObj[index];
          var assetObj = {};
          specialMode.forEach(function(el) {
            assetObj[el] = element[el];
          });
          tmpObjlist.push(assetObj);
        }
        return tmpObjlist;
      }

      for (var index = 0, len = ehtsListRespObj.length; index < len; index++) {
        var element = ehtsListRespObj[index];
        var mev = {},
          baseLocation = {};
        if (cmnSvc.isObjPresent(element.location)) {
          baseLocation = {
            id: element.location.id,
            name: element.location.name
          };
        }
        if (cmnSvc.isObjPresent(element.mevs)) {
          mev = {
            id: element.mevs.id,
            name: element.mevs.name
          };
        }
        tmpObjlist.push({
          id: element.id,
          name: element.name,
          status: element.status,
          statusLbl:
            element.status == 1
              ? "ASSETS.MISC.OK_STATUS"
              : element.status == 2
              ? "ASSETS.MISC.IDLE_STATUS"
              : element.status == 3
              ? "ASSETS.MISC.NOK_STATUS"
              : "ASSETS.MISC.UNAVAILABLE_STATUS",
          imageUrl: element.image_url,
          baseLocation: baseLocation,
          mev: mev,
          index: index
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name assetService#processPairsList
     *
     * @param {Object} pairsListRespObj Response object returned by `GET /pairs` API call containing Pair list
     *
     * @description
     * Process the Pair list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed Pair list
     */
    function processPairsList(pairsListRespObj) {
      var tmpObjlist = [];
      for (var index = 0, len = pairsListRespObj.length; index < len; index++) {
        var element = pairsListRespObj[index];
        var mev = {},
          fieldOperator = {},
          eht = {},
          jobs = [];
        if (cmnSvc.isObjPresent(element.mev)) {
          mev = {
            id: element.mev.id,
            name: element.mev.name,
            zoneId: element.mev.zone_id,
            zone: element.mev.zone,
            plateNumber: element.mev.plate_number,
          };
        }
        if (cmnSvc.isObjPresent(element.field_operator)) {
          fieldOperator = {
            id: element.field_operator.id,
            name: element.field_operator.name
          };

          if (cmnSvc.isObjPresent(element.field_operator.fo_working_hours)) {
            var foWorkingHours = [];
            for (
              var i = 0, l = element.field_operator.fo_working_hours.length;
              i < l;
              i++
            ) {
              var foElem = element.field_operator.fo_working_hours[i];
              foWorkingHours.push({
                workStartTime: foElem.work_start_time,
                workEndTime: foElem.work_end_time
                //break hours don't need during computation
              });
            }

            fieldOperator["workingHours"] = foWorkingHours;
          }
        }
        if (cmnSvc.isObjPresent(element.eht)) {
          eht = {
            id: element.eht.id,
            name: element.eht.name
          };
        }
        if (cmnSvc.isObjPresent(element.jobs)) {
          for (var i = 0, l = element.jobs.length; i < l; i++) {
            var jobElement = element.jobs[i];
            jobs.push({
              id: jobElement.id,
              name: jobElement.name
            });
          }
        }
        tmpObjlist.push({
          id: element.id,
          status: element.status,
          statusLbl:
            element.status == 1
              ? "ASSETS.MISC.OK_STATUS"
              : element.status == 3
              ? "ASSETS.MISC.NOK_STATUS"
              : "ASSETS.MISC.UNAVAILABLE_STATUS",
          mev: mev,
          fieldOperator: fieldOperator,
          eht: eht,
          startDate: element.start_date,
          endDate: element.end_date,
          index: index,
          scheduleTime: element.scheduled_date_time,
          jobs: jobs
        });
      }
      return tmpObjlist;
    }
  }
})();
