/**
 * @ngdoc type
 * @name trackingHistoryService
 * @module history
 *
 * @requires httpRequestService
 * @requires commonService
 * @requires configHelper
 *
 * @description
 * Defines the service factory function for `tracking history` module
 */
(function() {
  "use strict";

  angular
    .module("history")
    .service("trackingHistoryService", trackingHistoryService);

  trackingHistoryService.$inject = [
    "httpRequestService",
    "commonService",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name trackingHistoryService#trackingHistoryService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   * @param {service} configHelper Contains common config values.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the tracking history page functionality
   */
  function trackingHistoryService(
    httpRequestService,
    commonService,
    configHelper
  ) {
    var service = this;
    service.getTrackhistory = getTrackhistory;
    service.getAssetsForTrackHistory = getAssetsForTrackHistory;
    service.getTagsForAssetType = getTagsForAssetType;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name trackingHistoryService#getTrackhistory
     *
     * @param {Object} dataObj Request object for `GET /track_history` API call
     *
     * @description
     * Invokes `http` function to make `GET /track_history` API call to retrieve track history details
     * and process the returned track history details object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved-and-processed track history details or rejected error object
     */
    function getTrackhistory(dataObj) {
      var deferred = cmnSvc.$q.defer();
      var reqObj = {};
      if (dataObj.asset_type == "EHT") {
        reqObj = {
          begin_date: moment(dataObj.date, "YYYY-MM-DD")
            .startOf("day")
            .unix(),
          end_date: moment(dataObj.date, "YYYY-MM-DD")
            .endOf("day")
            .unix(),
          eht_id: dataObj.asset
        };
      }
      if (dataObj.asset_type == "MEV") {
        reqObj = {
          begin_date: moment(dataObj.date, "YYYY-MM-DD")
            .startOf("day")
            .unix(),
          end_date: moment(dataObj.date, "YYYY-MM-DD")
            .endOf("day")
            .unix(),
          mev_id: dataObj.asset
        };
      }
      if (dataObj.asset_type == "FO") {
        reqObj = {
          begin_date: moment(dataObj.date, "YYYY-MM-DD")
            .startOf("day")
            .unix(),
          end_date: moment(dataObj.date, "YYYY-MM-DD")
            .endOf("day")
            .unix(),
          field_operator_id: dataObj.asset
        };
      }
      httpSvc.http("get_track_history", undefined, reqObj, true).then(
        function(rs) {
          deferred.resolve(processTrackHistoryObj(rs.data));
        },
        function(err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name trackingHistoryService#getAssetsForTrackHistory
     *
     * @param {Object} dataObj Request object for API call
     * @param {Array} specialMode Contains  list of attribs
     *
     * @description
     * Invokes `http` function to get eht or mev or field operator data
     * and process the returned list to populate the dropdown in front-end
     *
     * @returns {Promise} Promise object containing the asset list or rejected error object
     */
    function getAssetsForTrackHistory(dataObj, specialMode) {
      var deferred = cmnSvc.$q.defer();
      if (dataObj.asset_type == "EHT") {
        httpSvc.http("get_ehts", undefined, dataObj, true).then(
          function(rs) {
            deferred.resolve(processEhtsListForDropdown(rs.data, specialMode));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else if (dataObj.asset_type == "MEV") {
        httpSvc.http("get_mevs", undefined, dataObj, true).then(
          function(rs) {
            deferred.resolve(processMevsListForDropdown(rs.data, specialMode));
          },
          function(err) {
            deferred.reject(err);
          }
        );
      } else if (dataObj.asset_type == "FO") {
        httpSvc.http("get_field_operators", undefined, dataObj, true).then(
          function(rs) {
            deferred.resolve(
              processFieldOperatorsListForDropdown(rs.data, specialMode)
            );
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
     * @name trackingHistoryService#getTagsForAssetType
     *
     * @param {Object} dataObj Request object for API call
     *
     * @description
     * Invokes `http` function to get tag list
     * and process the returned list to populate the dropdown in front-end
     *
     * @returns {Promise} Promise object containing the tag list or rejected error object
     */
    function getTagsForAssetType(dataObj) {
      var deferred = cmnSvc.$q.defer();
      if (dataObj.asset_type == "EHT") {
        httpSvc
          .http(
            "get_tags",
            undefined,
            {
              tag_type: configHelper.tagType.eht
            },
            true
          )
          .then(
            function(rs) {
              deferred.resolve(processTagsListForDropdown(rs.data));
            },
            function(err) {
              deferred.reject(err);
            }
          );
      } else if (dataObj.asset_type == "MEV") {
        httpSvc
          .http(
            "get_tags",
            undefined,
            {
              tag_type: configHelper.tagType.mev
            },
            true
          )
          .then(
            function(rs) {
              deferred.resolve(processTagsListForDropdown(rs.data));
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

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryService#processTrackHistoryObj
     *
     * @param {Object} trackHistoryRespObj Response object returned by `GET /track_history` API call containing track history details
     *
     * @description
     * Process the track history details returned by server to populate the corresponding front-end object
     *
     * @returns {Promise} Array of objects containing the track history details
     */
    function processTrackHistoryObj(trackHistoryRespObj) {
      var rObj = {};
      rObj.assetTrackStartTime = trackHistoryRespObj.track_start_time
        ? moment.unix(trackHistoryRespObj.track_start_time).format("HH:mm")
        : "--";
      rObj.assetTrackEndTime = trackHistoryRespObj.track_end_time
        ? moment.unix(trackHistoryRespObj.track_end_time).format("HH:mm")
        : "--";
      rObj.totalEffectiveDuration = trackHistoryRespObj.total_duration
        ? cmnSvc.minuteToHm(trackHistoryRespObj.total_duration)
        : "--";
      rObj.totalDistance = trackHistoryRespObj.total_distance
        ? trackHistoryRespObj.total_distance / 1000
        : "--";
      rObj.averageSpeed = trackHistoryRespObj.average_speed || 0;
      rObj.alertsGenerated = trackHistoryRespObj.alerts
        ? trackHistoryRespObj.alerts.length
        : 0;
      rObj.totalJobsCount = trackHistoryRespObj.jobs
        ? trackHistoryRespObj.jobs.length
        : 0;
      rObj.inpogressJobsCount = trackHistoryRespObj.in_progress_jobs_count || 0;
      rObj.completedJobsCount = trackHistoryRespObj.completed_jobs_count || 0;
      rObj.missedJobsCount = trackHistoryRespObj.missed_jobs_count || 0;
      rObj.assetExternalId = trackHistoryRespObj.external_id || "";
      rObj.jobList = trackHistoryRespObj.jobs;
      rObj.tracks = cmnSvc.isObjPresent(trackHistoryRespObj.tracks)
        ? trackHistoryRespObj.tracks.map(function(tracks) {
            return {
              trackId: tracks.id,
              start: tracks.begin_date
                ? moment.unix(tracks.begin_date).format("HH:mm")
                : "--",
              end: tracks.end_date
                ? moment.unix(tracks.end_date).format("HH:mm")
                : "--",
              start_ts: tracks.begin_date,
              end_ts: tracks.end_date,
              duration: tracks.duration
                ? cmnSvc.minuteToHm(tracks.duration)
                : "--",
              distance: tracks.distance / 1000,
              fieldOfficerId: tracks.field_operator_id,
              fieldOfficerName: tracks.field_operator_name,
              latLong: tracks.positions.map(function(pos) {
                return {
                  id: pos.id,
                  lat: pos.latitude,
                  long: pos.longitude,
                  datetime: cmnSvc.getEpochTimeInMs(pos.datetime),
                  engineStatus: pos.engine_status.toString() || "",
                  speed: cmnSvc.isObjPresent(pos.speed) ? pos.speed.toString() : "",
                  bearing: cmnSvc.isObjPresent(pos.bearing) ? pos.bearing.toString() : ""
                };
              })
            };
          })
        : [];
      rObj.alerts = trackHistoryRespObj.alerts || [];
      rObj.lastKnownPosition = trackHistoryRespObj.latest_position
        ? {
            id: trackHistoryRespObj.latest_position.id,
            assetId: trackHistoryRespObj.latest_position.asset_id,
            assetType: trackHistoryRespObj.latest_position.asset_type,
            engineStatus: trackHistoryRespObj.latest_position.engine_status,
            status: trackHistoryRespObj.latest_position.status,
            latitude: trackHistoryRespObj.latest_position.latitude,
            longitude: trackHistoryRespObj.latest_position.longitude,
            speed: trackHistoryRespObj.latest_position.speed,
            bearing: trackHistoryRespObj.latest_position.bearing
          }
        : "";
      return rObj;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryService#processMevsListForDropdown
     *
     * @param {Object} mevsListRespObj Response object returned by `GET /mevs` API call containing MEV list
     *
     * @description
     * Process the MEV list returned by server to populate the corresponding dropdown
     *
     * @returns {Promise} Array of objects containing the processed MEV list for dropdown
     */
    function processMevsListForDropdown(mevsListRespObj) {
      var tmpObjlist = [];
      for (var index = 0, len = mevsListRespObj.length; index < len; index++) {
        var element = mevsListRespObj[index];
        tmpObjlist.push({
          value: element.id,
          text: !!element.deleted_at
            ? element.name + " (DELETED)"
            : element.name
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryService#processFieldOperatorsListForDropdown
     *
     * @param {Object} fieldOperatorsListRespObj Response object returned by `GET /field_operators` API call containing Field Operator list
     *
     * @description
     * Process the Field Operator list returned by server to populate the corresponding dropdown
     *
     * @returns {Promise} Array of objects containing the processed Field Operator list for dropdown
     */
    function processFieldOperatorsListForDropdown(fieldOperatorsListRespObj) {
      var tmpObjlist = [];
      for (
        var index = 0, len = fieldOperatorsListRespObj.length;
        index < len;
        index++
      ) {
        var element = fieldOperatorsListRespObj[index];
        tmpObjlist.push({
          value: element.id,
          text: !!element.deleted_at
            ? element.name + " (DELETED)"
            : element.name
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryService#processTagsListForDropdown
     *
     * @param {Object} tagsListRespObj Response object returned by `GET /tags` API call containing tags list
     *
     * @description
     * Process the tags list returned by server to populate the corresponding dropdown
     *
     * @returns {Promise} Array of objects containing the processed tags list for dropdown
     */
    function processTagsListForDropdown(tagsListRespObj) {
      var tmpObjlist = [];
      for (var index = 0, len = tagsListRespObj.length; index < len; index++) {
        var element = tagsListRespObj[index];
        tmpObjlist.push({
          value: element.id,
          text: element.name
        });
      }
      return tmpObjlist;
    }

    /**
     * @private
     * @ngdoc method
     * @name trackingHistoryService#processEhtsListForDropdown
     *
     * @param {Object} ehtsListRespObj Response object returned by `GET /ehts` API call containing EHT list
     *
     * @description
     * Process the EHT list returned by server to populate the corresponding dropdown
     *
     * @returns {Promise} Array of objects containing the processed EHT list for dropdown
     */
    function processEhtsListForDropdown(ehtsListRespObj) {
      var tmpObjlist = [];
      for (var index = 0, len = ehtsListRespObj.length; index < len; index++) {
        var element = ehtsListRespObj[index];
        tmpObjlist.push({
          value: element.id,
          text: !!element.deleted_at
            ? element.name + " (DELETED)"
            : element.name
        });
      }
      return tmpObjlist;
    }
  }
})();
