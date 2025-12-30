/**
 * @ngdoc service
 * @name tsMapService
 * @module directives
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for tsMap directive
 */

(function() {
  "use strict";

  angular.module("directives").service("tsMapService", tsMapService);

  tsMapService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name tsMapService#tsMapService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tsMap directive
   */
  function tsMapService(httpRequestService, commonService) {
    var service = this;
    service.getLocationsSvc = getLocationsSvc;
    service.getFEESvc = getFEESvc;
    service.getJobsSvc = getJobsSvc;
    service.getSpecialEventsSvc = getSpecialEventsSvc;
    service.getZonesSvc = getZonesSvc;
    service.getPairsSvc = getPairsSvc;
    service.getCurrentPositionsSvc = getCurrentPositionsSvc;
    service.getTrackData = getTrackData;
    service.getRouteData = getRouteData;
    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var httpSvc = httpRequestService;
    var cmnSvc = commonService;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name tsMapService#getLocationsSvc
     *
     * @param {Object} getLocationsSvcDataObj Request object for `GET /locations` API call
     *
     * @description
     * Invokes `http` function to make `GET /locations` API call to retrieve list of enforcement locations
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed enforcement locations list or rejected error object
     */
    function getLocationsSvc(getLocationsSvcDataObj) {
      var deferred = cmnSvc.$q.defer();
      var includeField =
        "id,name,code,location_type,road_category,ownership,latitude,longitude";
      if (!getLocationsSvcDataObj) {
        getLocationsSvcDataObj = {};
      }
      getLocationsSvcDataObj["fields"] = includeField;
      if (service.locationsList) {
        deferred.resolve(angular.copy(service.locationsList));
      } else {
        httpSvc
          .http("get_locations", undefined, getLocationsSvcDataObj, true)
          .then(
            function(rs) {
              service.locationsList = processLocationsList(rs.data);
              deferred.resolve(angular.copy(service.locationsList));
            },
            function(err) {
              deferred.reject(err);
            }
          );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsMapService#getFEESvc
     *
     * @param {Object} getFEESvcDataObj Request object for `GET /fee` API call
     *
     * @description
     * Invokes `http` function to make `GET /fee` API call to retrieve fixed enforcement equipment list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed fixed enforcement equipment list or rejected error object
     */
    function getFEESvc(getFEESvcDataObj) {
      var deferred = cmnSvc.$q.defer();
      var includeField = "id,subsystem_name,type,latitude,longitude";
      if (!getFEESvcDataObj) {
        getFEESvcDataObj = {};
      }
      getFEESvcDataObj["fields"] = includeField;
      if (service.fEEList) {
        deferred.resolve(angular.copy(service.fEEList));
      } else {
        httpSvc.http("get_fee", undefined, getFEESvcDataObj, true).then(
          function(rs) {
            service.fEEList = processFEEList(rs.data);
            deferred.resolve(angular.copy(service.fEEList));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsMapService#getJobsSvc
     *
     * @param {Object} getJobsSvcDataObj Request object for `GET /job` API call
     *
     * @description
     * Invokes `http` function to make `GET /jobs` API call to retrieve jobs list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed jobs list or rejected error object
     */
    function getJobsSvc(getJobsSvcDataObj) {
      var deferred = cmnSvc.$q.defer();
      var includeField = "id,name,location,job_type,job_status,alerts";
      getJobsSvcDataObj["map_view"] = true;
      if (!getJobsSvcDataObj) {
        getJobsSvcDataObj = {};
      }
      getJobsSvcDataObj["fields"] = includeField;
      if (service.jobList) {
        deferred.resolve(angular.copy(service.jobList));
      } else {
        httpSvc.http("get_jobs", undefined, getJobsSvcDataObj, true).then(
          function(rs) {
            service.jobList = processJobsList(rs.data);
            deferred.resolve(angular.copy(service.jobList));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsMapService#getSpecialEventsSvc
     *
     * @param {Object} getSpecialEventsDataObj Request object for `GET /special_events` API call
     *
     * @description
     * Invokes `http` function to make `GET /special_events` API call to retrieve special events list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed special events list or rejected error object
     */
    function getSpecialEventsSvc(getSpecialEventsDataObj) {
      var deferred = cmnSvc.$q.defer();
      var includeField = "id,name,event_type,geometry,active_date_start,active_date_end,active_time_start,active_time_end";
      if (!getSpecialEventsDataObj) {
        getSpecialEventsDataObj = {};
      }
      getSpecialEventsDataObj["fields"] = includeField;
      if (service.specialEventsList) {
        deferred.resolve(angular.copy(service.specialEventsList));
      } else {
        httpSvc
          .http("get_special_events", undefined, getSpecialEventsDataObj, true)
          .then(
            function(rs) {
              service.specialEventsList = processSpecialEventsList(rs.data);
              deferred.resolve(angular.copy(service.specialEventsList));
            },
            function(err) {
              deferred.reject(err);
            }
          );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsMapService#getZonesSvc
     *
     *
     * @description
     * Invokes `http` function to make `GET /zones` API call to retrieve zone list
     *
     * @returns {Promise} Promise object containing the resolved-and-processed zone list or rejected error object
     */
    function getZonesSvc(getZoneDataObj) {
      var deferred = cmnSvc.$q.defer();
      var includeField = "id,name,geometry";
      if (!getZoneDataObj) {
        getZoneDataObj = {};
      }
      getZoneDataObj["fields"] = includeField;
      if (service.zoneDataList) {
        deferred.resolve(angular.copy(service.zoneDataList));
      } else {
        httpSvc
          .http("get_zones", undefined, getZoneDataObj, true, undefined)
          .then(
            function(rs) {
              service.zoneDataList = rs.data;
              deferred.resolve(angular.copy(service.zoneDataList));
            },
            function(err) {
              deferred.reject(err);
            }
          );
      }
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name tsMapService#getPairsSvc
     *
     * @param {Object} getPairsDataObj Request object for `GET /pairs` API call
     *
     * @description
     * Invokes `http` function to make `GET /pairs` API call to retrieve pairs list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed pairs list or rejected error object
     */
    function getPairsSvc(getPairsDataObj) {
      var deferred = cmnSvc.$q.defer();
      /*Refactor - maintain catche and push*/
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

    /**
     * @ngdoc method
     * @name tsMapService#getCurrentPositionsSvc
     *
     * @param {Object} getCurrentPositionDataObj Request object for `GET /current_positions` API call
     *
     * @description
     * Invokes `http` function to make `GET /current_positions` API call to retrieve latest current position for given MEV/EHT
     * indicated by mev_id or eht_id in the request object.
     *
     * @returns {Promise} Promise object containing the resolved-and-processed current positions list or rejected error object
     */
    function getCurrentPositionsSvc(getCurrentPositionDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http(
          "get_current_positions",
          undefined,
          getCurrentPositionDataObj,
          true
        )
        .then(
          function(rs) {
            deferred.resolve(processCurrentPositions(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function getRouteData(obj) {
      var deferred = cmnSvc.$q.defer();
      if (obj.assetType == "mev") {
        httpSvc.http("get_mev_routes", undefined, obj, true).then(
          function(rs) {
            deferred.resolve(processMevRoutes(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else if (obj.assetType == "eht") {
        deferred.resolve([]); //api not present
        httpSvc.http("get_eht_routes", undefined, obj, true).then(
          function(rs) {
            deferred.resolve(processEhtRoutes(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else if (obj.assetType == "fo") {
        httpSvc.http("get_fo_routes", undefined, obj, true).then(
          function(rs) {
            deferred.resolve(processFoRoutes(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else if (obj.assetType == "pair") {
        httpSvc.http("get_pair_routes", undefined, obj, true).then(
          function(rs) {
            deferred.resolve(processPairRoutes(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else {
        deferred.resolve([]);
      }
      return deferred.promise;
    }

    function getTrackData(obj, assetsObj) {
      obj["map_view"] = true;
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_track_history", undefined, obj, true).then(
        function(rs) {
          deferred.resolve(processTrackHistoryObj(rs.data, assetsObj));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */
    function processTrackHistoryObj(arrayObj, assetsObj) {
      var rArray = [];
      arrayObj.forEach(function(obj) {
        var rObj = {
          assetType: assetsObj[obj.asset_type + obj.asset_id].assetType,
          id: assetsObj[obj.asset_type + obj.asset_id].id,
          pos: []
        };
        if (obj.tracks) {
          for (var i = 0; i < obj.tracks.length; i++) {
            rObj.pos.push({
              id: obj.tracks[i].id,
              lat: Number(obj.tracks[i].latitude),
              long: Number(obj.tracks[i].longitude),
              type: "latLon"
            });
          }
        }
        if (obj.alerts) {
          for (var i = 0; i < obj.alerts.length; i++) {
            if (
              !(
                obj.alerts[i].type == "Response Time" ||
                obj.alerts[i].type == "Missed Job" ||
                obj.alerts[i].type == "Job Delay"
              )
            ) {
              rObj.pos.push({
                id: obj.alerts[i].id,
                lat: Number(obj.alerts[i].start_latitude),
                long: Number(obj.alerts[i].start_longitude),
                type: "alert",
                alertType: obj.alerts[i].type,
                alertTime: obj.alerts[i].start_time
              });
                
            rObj.pos.sort(function (elemA, elemB) {
                if (elemA.alertTime < elemB.alertTime) {
                    return -1;
                }
                if (elemB.alertTime < elemA.alertTime) {
                    return 1;
                }
                return 0;
            })
            }
          }
        }
        rArray.push(rObj);
      });
      return rArray;
    }

    function processMevRoutes(obj) {
      var rArray = [];

      if (obj && obj.length > 0) {
        for (var i = 0; i < obj.length; i++) {
          var rObj = {
            assetId: obj[i].mev_id,
            assetType: "mev",
            totalRouteInfo: {},
            routes: []
          };
          var pairs = obj[i].pairs;
          if (pairs && pairs.length > 0) {
            for (var j = 0; j < pairs.length; j++) {
              var routes = pairs[j].routes;
              if (routes && routes.length > 0) {
                for (var k = 0; k < routes.length; k++) {
                  var routeObj = {
                    routeInfo: {
                      originLocationCode: null,
                      mileage: Math.floor(
                        (Math.floor(routes[k].route_info.distance || 0) * 60) /
                          1000 /
                          (routes[k].route_info.travel_time || 1)
                      ),
                      duration: routes[k].route_info.travel_time || 1,
                      distance:
                        Math.floor(routes[k].route_info.distance || 0) / 1000,
                      startLocation: routes[k].route_info.start_location,
                      startTime: routes[k].route_info.start_time,
                      endLocation: routes[k].route_info.end_location,
                      endTime: routes[k].route_info.end_time
                    },
                    points: []
                  };
                  if (routes[k].route_info && routes[k].route_info.geometry) {
                    var latLongStr = routes[k].route_info.geometry;
                    latLongStr = latLongStr.substring(
                      latLongStr.indexOf("(") + 1,
                      latLongStr.indexOf(")")
                    );
                    var latLongArr = latLongStr.split(",");
                    for (var m = 0, len = latLongArr.length; m < len; m++) {
                      var latLong = latLongArr[m];
                      routeObj.points.push({
                        long: Number(latLong.split(" ")[0]),
                        lat: Number(latLong.split(" ")[1])
                      });
                    }
                  }
                  rObj.routes.push(routeObj);
                }
              }
            }
          }
          rArray.push(rObj);
        }
      }

      return rArray;
    }

    function processEhtRoutes(obj) {
      return [
        {
          totalRouteInfo: {},
          routes: []
        }
      ]; //api not present
    }

    function processFoRoutes(obj) {
      var rArray = [];

      if (obj && obj.length > 0) {
        for (var i = 0; i < obj.length; i++) {
          var pairs = obj[i].pairs;
          var rObj = {
            assetId: obj[i].field_operator_id,
            assetType: "fo",
            totalRouteInfo: {},
            routes: []
          };
          if (pairs && pairs.length > 0) {
            for (var j = 0; j < pairs.length; j++) {
              var routes = pairs[j].routes;
              if (routes && routes.length > 0) {
                for (var k = 0; k < routes.length; k++) {
                  var routeObj = {
                    routeInfo: {
                      originLocationCode: null,
                      mileage: Math.floor(
                        (Math.floor(routes[k].route_info.distance || 0) * 60) /
                          1000 /
                          (routes[k].route_info.travel_time || 1)
                      ),
                      duration: routes[k].travel_time || 1,
                      distance:
                        Math.floor(routes[k].route_info.distance || 0) / 1000,
                      startLocation: routes[k].route_info.start_location,
                      startTime: routes[k].route_info.start_time,
                      endLocation: routes[k].route_info.end_location,
                      endTime: routes[k].route_info.end_time
                    },
                    points: []
                  };
                  if (routes[k].route_info && routes[k].route_info.geometry) {
                    var latLongStr = routes[k].route_info.geometry;
                    latLongStr = latLongStr.substring(
                      latLongStr.indexOf("(") + 1,
                      latLongStr.indexOf(")")
                    );
                    var latLongArr = latLongStr.split(",");
                    for (var m = 0, len = latLongArr.length; m < len; m++) {
                      var latLong = latLongArr[m];
                      routeObj.points.push({
                        long: Number(latLong.split(" ")[0]),
                        lat: Number(latLong.split(" ")[1])
                      });
                    }
                  }
                  rObj.routes.push(routeObj);
                }
              }
            }
          }
          rArray.push(rObj);
        }
      }
      return rArray;
    }

    function processPairRoutes(obj) {
      var rArray = [];
      if (obj && obj.length > 0) {
        for (var i = 0; i < obj.length; i++) {
          var rObj = {
            assetId: obj[i].pair_id,
            assetType: "pair",
            totalRouteInfo: {},
            routes: []
          };
          var routes = obj[i].routes;
          if (routes && routes.length > 0) {
            for (var k = 0; k < routes.length; k++) {
              var routeObj = {
                routeInfo: {
                  originLocationCode: null,
                  mileage: Math.floor(
                    (Math.floor(routes[k].route_info.distance || 0) * 60) /
                      1000 /
                      (routes[k].route_info.travel_time || 1)
                  ),
                  duration: routes[k].route_info.travel_time || 1,
                  distance:
                    Math.floor(routes[k].route_info.distance || 0) / 1000,
                  startLocation: routes[k].route_info.start_location,
                  startTime: routes[k].route_info.start_time,
                  endLocation: routes[k].route_info.end_location,
                  endTime: routes[k].route_info.end_time
                },
                points: []
              };
              if (routes[k].route_info && routes[k].route_info.geometry) {
                if (routes[k].origin_location_code) {
                  routeObj.routeInfo.originLocationCode =
                    routes[k].origin_location_code;
                }
                var latLongStr = routes[k].route_info.geometry;
                latLongStr = latLongStr.substring(
                  latLongStr.indexOf("(") + 1,
                  latLongStr.indexOf(")")
                );
                var latLongArr = latLongStr.split(",");
                for (var m = 0, len = latLongArr.length; m < len; m++) {
                  var latLong = latLongArr[m];
                  routeObj.points.push({
                    long: Number(latLong.split(" ")[0]),
                    lat: Number(latLong.split(" ")[1])
                  });
                }
              }
              rObj.routes.push(routeObj);
            }
          }
          rArray.push(rObj);
        }
      }
      return rArray;
    }
    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processLocationsList
     *
     * @param {Object} locationsListRespObj Response object returned by `GET locations/` API call containing locations list
     *
     * @description
     * Process the locations list returned by server to populate the corresponding front-end object
     */
    function processLocationsList(locationsListRespObj) {
      var locationsList = [];
      if (cmnSvc.isObjPresent(locationsListRespObj)) {
        for (var i = 0, length = locationsListRespObj.length; i < length; i++) {
          var locationType = {},
            roadCategory = {};
          if (cmnSvc.isObjPresent(locationsListRespObj[i].location_type)) {
            locationType = {
              id: locationsListRespObj[i].location_type.id,
              code: locationsListRespObj[i].location_type.code,
              name: locationsListRespObj[i].location_type.name,
              ownership: locationsListRespObj[i].ownership
            };
          }
          if (cmnSvc.isObjPresent(locationsListRespObj[i].road_category)) {
            roadCategory = {
              id: locationsListRespObj[i].road_category.id,
              name: locationsListRespObj[i].road_category.name,
              description: locationsListRespObj[i].road_category.description
            };
          }
          locationsList.push({
            id: locationsListRespObj[i].id,
            name: locationsListRespObj[i].name,
            code: locationsListRespObj[i].code,
            locationType: locationType,
            lat: locationsListRespObj[i].latitude,
            lon: locationsListRespObj[i].longitude
          });
        }
      }
      return locationsList;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processFEEList
     *
     * @param {Object} fEEListRespObj Response object returned by `GET /fee` API call containing list of fixed enforcement equipment
     *
     * @description
     * Process the list of fixed enforcement equipment returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed fixed enforcement equipment list
     */
    function processFEEList(fEEListRespObj) {
      var fEEList = [];
      try {
        if (cmnSvc.isObjPresent(fEEListRespObj)) {
          for (var i = 0, length = fEEListRespObj.length; i < length; i++) {
            var equipmentType = {};
            if (cmnSvc.isObjPresent(fEEListRespObj[i].type)) {
              equipmentType = {
                id: fEEListRespObj[i].type.toLowerCase(),
                name: fEEListRespObj[i].type
              };
            }
            fEEList.push({
              id: fEEListRespObj[i].id,
              name: fEEListRespObj[i].subsystem_name,
              equipmentType: equipmentType,
              lat: Number(fEEListRespObj[i].latitude),
              lon: Number(fEEListRespObj[i].longitude)
            });
          }
        }
      } catch (e) {}
      return fEEList;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processJobsList
     *
     * @param {Object} jobsRespObj Response object returned by `GET /jobs` API call containing jobs list
     *
     * @description
     * Process the jobs list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed jobs list
     */
    function processJobsList(jobsRespObj) {
      var jobsList = [];
      if (cmnSvc.isObjPresent(jobsRespObj)) {
        for (var i = 0, length = jobsRespObj.length; i < length; i++) {
          var location = {},
            jobType = {},
            jobStatus = {};
          var alerts = [];

          if (jobsRespObj[i].alerts) {
            for (var j = 0; j < jobsRespObj[i].alerts.length; j++) {
              if (
                jobsRespObj[i].alerts[j].type == "Response Time" ||
                jobsRespObj[i].alerts[j].type == "Missed Job" ||
                jobsRespObj[i].alerts[j].type == "Job Delay"
              ) {
                alerts.push({
                  id: jobsRespObj[i].alerts[j].id,
                  lat: Number(jobsRespObj[i].alerts[j].start_latitude),
                  long: Number(jobsRespObj[i].alerts[j].start_longitude),
                  type: "jobAlert",
                  alertType: jobsRespObj[i].alerts[j].type,
                  alertTime: jobsRespObj[i].alerts[j].start_time
                });
              }
            }
          }
          if (cmnSvc.isObjPresent(jobsRespObj[i].location)) {
            location = {
              id: jobsRespObj[i].location.id,
              name: jobsRespObj[i].location.name,
              lat: jobsRespObj[i].location.latitude,
              lon: jobsRespObj[i].location.longitude
            };
          }
          if (cmnSvc.isObjPresent(jobsRespObj[i].job_type)) {
            jobType = {
              id: jobsRespObj[i].job_type.id,
              name: jobsRespObj[i].job_type.name
            };
          }
          if (cmnSvc.isObjPresent(jobsRespObj[i].job_status)) {
            jobStatus = {
              id: jobsRespObj[i].job_status.id,
              name: jobsRespObj[i].job_status.name
            };
          }
          jobsList.push({
            id: jobsRespObj[i].id,
            name: jobsRespObj[i].name,
            location: location,
            jobType: jobType,
            jobStatus: jobStatus,
            alerts: alerts
          });
        }
      }
      return jobsList;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processSpecialEventsList
     *
     * @param {Object} specialEventsRespObj Response object returned by `GET /special_events` API call containing special events list
     *
     * @description
     * Process the special events list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed special events list
     */
    function processSpecialEventsList(specialEventsRespObj) {
      var specialEventsList = [];
      if (cmnSvc.isObjPresent(specialEventsRespObj)) {
        for (var i = 0, length = specialEventsRespObj.length; i < length; i++) {
          specialEventsList.push({
            id: specialEventsRespObj[i].id,
            name: specialEventsRespObj[i].name,
            eventType: specialEventsRespObj[i].event_type,
            geometry: specialEventsRespObj[i].geometry,
            activeDateStart: specialEventsRespObj[i].active_date_start,
            activeDateEnd: specialEventsRespObj[i].active_date_end,
            activeTimeStart: specialEventsRespObj[i].active_time_start || 'Full day',
            activeTimeEnd: specialEventsRespObj[i].active_time_end || 'Full day'
          });
        }
      }
      return specialEventsList;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processPairsList
     *
     * @param {Object} pairsListRespObj Response object returned by `GET /pairs` API call containing pairs list
     *
     * @description
     * Process the pairs list returned by server to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed pairs list
     */
    function processPairsList(pairsListRespObj) {
      var tmpObjlist = [];
      for (var index = 0, len = pairsListRespObj.length; index < len; index++) {
        var element = pairsListRespObj[index];
        var mev = {},
          fieldOperator = {},
          eht = {};
        if (cmnSvc.isObjPresent(element.mev)) {
          mev = {
            id: element.mev.id,
            name: element.mev.name
          };
        }
        if (cmnSvc.isObjPresent(element.field_operator)) {
          fieldOperator = {
            id: element.field_operator.id,
            name: element.field_operator.name
          };
        }
        if (cmnSvc.isObjPresent(element.eht)) {
          eht = {
            id: element.eht.id,
            name: element.eht.name
          };
        }
        tmpObjlist.push({
          id: element.id,
          status: element.status,
          mev: mev,
          fieldOperator: fieldOperator,
          eht: eht,
          startDate: element.start_date,
          endDate: element.end_date,
          assetType: "pair",
          index: index
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processCurrentPositions
     *
     * @param {Object} currentPositionsRespObj Response object returned by `GET /current_positions` API call containing current positions list for given MEV/EHT
     *
     * @description
     * Process the current positions list returned by server for given MEV/EHT to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed current positions list of given MEV/EHT
     */
    function processCurrentPositions(currentPositionsRespObj) {
      var currentPositionsObj = [];
      for (
        var i = 0, length = currentPositionsRespObj.length;
        i < length;
        i++
      ) {
        currentPositionsObj.push({
          id: currentPositionsRespObj[i].id,
          lat: currentPositionsRespObj[i].latitude,
          long: currentPositionsRespObj[i].longitude,
          timestamp: currentPositionsRespObj[i].datetime,
          bearing: currentPositionsRespObj[i].bearing,
          engineStatus: currentPositionsRespObj[i].engine_status,
          linkId: currentPositionsRespObj[i].link_id,
          speed: currentPositionsRespObj[i].speed,
          assetId: currentPositionsRespObj[i].asset_id,
          assetType: currentPositionsRespObj[i].asset_type,
          zoneId: currentPositionsRespObj[i].zone_id,
          status: currentPositionsRespObj[i].status
        });
      }
      return currentPositionsObj;
    }

    /**
     * @private
     * @ngdoc method
     * @name tsMapService#processTracks
     *
     * @param {Object} tracksRespObj Response object returned by `GET /tracks` API call containing tracks list for given MEV/EHT
     *
     * @description
     * Process the tracks list returned by server for given MEV/EHT to populate the corresponding front-end object
     *
     * @returns {Object[]} Array of objects containing the processed tracks list of given MEV/EHT
     */
    function processTracks(tracksRespObj) {
      var tracksObj = [];
      for (var i = 0, lengthi = tracksRespObj.length; i < lengthi; i++) {
        var tmpObj,
          assetType = null,
          mev = null,
          eht = null,
          positions = [];
        if (cmnSvc.isObjPresent(tracksRespObj[i].mev_id)) {
          assetType = "mev";
        } else if (cmnSvc.isObjPresent(tracksRespObj[i].eht)) {
          assetType = "eht";
        }
        if (cmnSvc.isObjPresent(tracksRespObj[i].positions)) {
          for (
            var j = 0, lengthj = tracksRespObj[i].positions.length;
            j < lengthj;
            j++
          ) {
            positions.push({
              id: tracksRespObj[i].positions[j].id,
              lat: tracksRespObj[i].positions[j].latitude,
              lon: tracksRespObj[i].positions[j].longitude
            });
          }
        }
        tmpObj = {
          id: tracksRespObj[i].id,
          beginTime: tracksRespObj[i].begin_date,
          endTime: tracksRespObj[i].end_date,
          duration: tracksRespObj[i].duration,
          mevId: tracksRespObj[i].mev_id,
          ehtId: tracksRespObj[i].eht_id,
          maxSpeed: tracksRespObj[i].max_speed,
          avgSpeed: tracksRespObj[i].avg_speed,
          distance: tracksRespObj[i].distance,
          driveDuration: tracksRespObj[i].drive_duration,
          stopDuration: tracksRespObj[i].stop_duration,
          overSpeedDuration: tracksRespObj[i].over_speed_duration,
          idlingDuration: tracksRespObj[i].idlingDuration,
          engineStatus: tracksRespObj.engine_status,
          positions: positions,
          assetType: assetType
        };
        tracksObj.push(tmpObj);
      }
      return tracksObj;
    }
  }
})();
