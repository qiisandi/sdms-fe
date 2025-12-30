/**
 * @ngdoc service
 * @name enforcementLocationService
 * @module enforcementLocation
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `enforcementLocation` module
 */

(function () {
  "use strict";

  angular
    .module("enforcementLocation")
    .service("enforcementLocationService", enforcementLocationService);

  enforcementLocationService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name enforcementLocationService#enforcementLocationService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the enforcement location page functionality
   */
  function enforcementLocationService(httpRequestService, commonService) {
    var service = this;
    service.getRegularEnforcementLocationsListSvc = getRegularEnforcementLocationsListSvc;
    service.updateExistingCarParksSvc = updateExistingCarParksSvc;

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name enforcementLocationService#getRegularEnforcementLocationsListSvc
     *
     * @param {Object} locationTypeObj Query param for `GET /locations` API call
     *
     * @description
     * Invokes `http` function to make `GET /locations` API call to retrieve all car parks location list
     *
     * @returns {promise} Promise object containing the processed and resolved car parks location list or rejected error object
     */
    function getRegularEnforcementLocationsListSvc(locationTypeObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc.http("get_locations", undefined, locationTypeObj, true).then(
        function (rs) {
          deferred.resolve(processRegularEnforcementLocationsList(rs));
        },
        function (err) {
          deferred.reject(err);
        }
      );

      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name enforcementLocationService#updateExistingCarParksSvc
     *
     * @param {Object} locationTypeObj Request object for `POST locations/update_automatic_job_carparks/` API call
     *
     * @description
     * Invokes `http` function to make `POST locations/update_automatic_job_carparks/` API call to retrieve all car parks location list
     *
     * @returns {promise} Promise object containing the resolved or rejected error object
     */
    function updateExistingCarParksSvc(locationListObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("update_existing_carparks", undefined, locationListObj, true)
        .then(
          function (rs) {
            deferred.resolve(rs);
          },
          function (err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */

    /**
     * @private
     * @ngdoc method
     * @name enforcementLocationService#processRegularEnforcementLocationsList
     *
     * @param {Object} enforcementObj Response object returned by `GET /get_locations` API call containing enforcement location list
     *
     * @description
     * Process the enforcement locations list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed enforcement locations list
     */
    function processRegularEnforcementLocationsList(enforcementObj) {
        var regularEnforcementLocationList = [];
        var enforcementLocationList = enforcementObj.data;
        enforcementLocationList = JSON.parse(enforcementLocationList);
        //Format the days appended with a single space so that css style gets applied properly
        var formatEnforcementDays = function (days) {
            var daysArray = days.split(",").map(function (item) {
                item = item.trim();
                return " " + item;
            });
            return daysArray.join();
        };

        if (cmnSvc.isObjPresent(enforcementLocationList)) {
            for (
                var i = 0, length = enforcementLocationList.length; i < length; i++
            ) {
                regularEnforcementLocationList.push({
                    id: enforcementLocationList[i].id,
                    geometry: enforcementLocationList[i].geometry,
                    name: enforcementLocationList[i].name,
                    latitude: enforcementLocationList[i].latitude,
                    longitude: enforcementLocationList[i].longitude,
                    isJobCarPark: enforcementLocationList[i].is_automatic_job_carpark,
                    carparkCode: cmnSvc.isObjPresent(
                            enforcementLocationList[i].carpark_code
                        ) ?
                        enforcementLocationList[i].carpark_code : "",
                    visitCount_1: cmnSvc.isObjPresent(
                            enforcementLocationList[i].visit_count_1
                        ) ?
                        enforcementLocationList[i].visit_count_1 : "",
                    startEnfWindow_1: cmnSvc.isObjPresent(
                            enforcementLocationList[i].start_enf_window_1
                        ) ?
                        enforcementLocationList[i].start_enf_window_1 : "",
                    endEnfWindow_1: cmnSvc.isObjPresent(
                            enforcementLocationList[i].end_enf_window_1
                        ) ?
                        enforcementLocationList[i].end_enf_window_1 : "",
                    visitCount_2: cmnSvc.isObjPresent(
                            enforcementLocationList[i].visit_count_2
                        ) ?
                        enforcementLocationList[i].visit_count_2 : "",
                    startEnfWindow_2: cmnSvc.isObjPresent(
                            enforcementLocationList[i].start_enf_window_2
                        ) ?
                        enforcementLocationList[i].start_enf_window_2 : "",
                    endEnfWindow_2: cmnSvc.isObjPresent(
                            enforcementLocationList[i].end_enf_window_2
                        ) ?
                        enforcementLocationList[i].end_enf_window_2 : "",
                    visitCount_3: cmnSvc.isObjPresent(
                            enforcementLocationList[i].visit_count_3
                        ) ?
                        enforcementLocationList[i].visit_count_3 : "",
                    startEnfWindow_3: cmnSvc.isObjPresent(
                            enforcementLocationList[i].start_enf_window_3
                        ) ?
                        enforcementLocationList[i].start_enf_window_3 : "",
                    endEnfWindow_3: cmnSvc.isObjPresent(
                            enforcementLocationList[i].end_enf_window_3
                        ) ?
                        enforcementLocationList[i].end_enf_window_3 : "",
                    carparkEnfBegin_1: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_1_begin
                        ) ?
                        enforcementLocationList[i].cp_enf_time_1_begin : "",
                    carparkEnfEnd_1: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_1_end
                        ) ?
                        enforcementLocationList[i].cp_enf_time_1_end : "",
                    carparkEnfBegin_2: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_2_begin
                        ) ?
                        enforcementLocationList[i].cp_enf_time_2_begin : "",
                    carparkEnfEnd_2: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_2_end
                        ) ?
                        enforcementLocationList[i].cp_enf_time_2_end : "",
                    carparkEnfBegin_3: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_3_begin
                        ) ?
                        enforcementLocationList[i].cp_enf_time_3_begin : "",
                    carparkEnfEnd_3: cmnSvc.isObjPresent(
                            enforcementLocationList[i].cp_enf_time_3_end
                        ) ?
                        enforcementLocationList[i].cp_enf_time_3_end : "",
                    enforcementDays: cmnSvc.isObjPresent(
                            enforcementLocationList[i].enforcement_days
                        ) ?
                        formatEnforcementDays(
                            enforcementLocationList[i].enforcement_days
                        ) : "",
                    locationType: cmnSvc.isObjPresent(
                            enforcementLocationList[i].location_type_name
                        ) ?
                        enforcementLocationList[i].location_type_name : ""
                });
            }
        }
        return {
            totalCount: enforcementObj.message.total_count,
            offset: enforcementObj.message.offset,
            isAllSelected: enforcementObj.message.all_checked,
            list: regularEnforcementLocationList
        };
    }
  }
})();
