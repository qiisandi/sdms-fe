/**
 * @ngdoc service
 * @name specialEventService
 * @module specialEvent
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `specialEvent` module
 */

(function() {
  "use strict";

  angular
    .module("specialEvent")
    .service("specialEventService", specialEventService);

  specialEventService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name specialEventService#specialEventService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the special events page functionality
   */
  function specialEventService(httpRequestService, commonService) {
    var service = this;
    service.getSpecialEventsSvc = getSpecialEventsSvc;
    service.getSpecialEventByIdSvc = getSpecialEventByIdSvc;
    service.createSpecialEventSvc = createSpecialEventSvc;
    service.updateSpecialEventSvc = updateSpecialEventSvc;
    service.deleteSpecialEventSvc = deleteSpecialEventSvc;

    /* ======================================== Var ==================================================== */
    service.specialEvents = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name specialEventService#getSpecialEventsSvc
     *
     * @param {Object} getSpecialEventsDataObj Request object for `GET /special_events` API call
     *
     * @description
     * Invokes `http` function to make `GET /special_events` API call to retrieve special events list
     * and process the returned list to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved-and-processed special events list or rejected error object
     */
    function getSpecialEventsSvc(getSpecialEventsDataObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http("get_special_events", undefined, getSpecialEventsDataObj, true)
        .then(
          function(rs) {
            deferred.resolve(processSpecialEventsList(rs.data));
          },
          function(err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name specialEventService#getSpecialEventByIdSvc
     *
     * @param {Object} specialEventId Request object for `GET /special_events` API call
     *
     * @description
     * Invokes `http` function to make `GET /special_events/:specialEventId` API call to retrieve special event details
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {method} Promise object containing the resolved special event API response or rejected error object
     */
    function getSpecialEventByIdSvc(specialEventId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "get_this_special_event",
          undefined,
          undefined,
          true,
          specialEventId
        )
        .then(
          function(rs) {
            if (cmnSvc.isObjPresent(rs.data)) {
              processSpecialEventDetails(rs.data);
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
     * @name specialEventService#createSpecialEventSvc
     *
     * @param {Object} createSpecialEventSvcDataObj Request object for `POST /special_events` API call
     *
     * @description
     * Invokes `http` function to make `POST /special_events` API call to create new special event
     *
     * @returns {method} Promise object containing the resolved success reponse or rejected error object
     */
    function createSpecialEventSvc(createSpecialEventSvcDataObj) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "create_special_event",
          undefined,
          createSpecialEventSvcDataObj,
          true
        )
        .then(
          function(rs) {
            deferred.resolve(rs.data);
          },
          function(err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name specialEventService#updateSpecialEventSvc
     *
     * @param {Object} updateSpecialEventSvcDataObj Request object for `PUT /special_events/:specialEventId` API call
     * @param {number} specialEventId ID of the special event to be updated
     *
     * @description
     * Invokes `http` function to make `PUT /special_events/:specialEventId` API call to update given special event
     *
     * @returns {method} Promise object containing the resolved success reponse or rejected error object
     */
    function updateSpecialEventSvc(
      updateSpecialEventSvcDataObj,
      specialEventId
    ) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "update_special_event",
          undefined,
          updateSpecialEventSvcDataObj,
          true,
          specialEventId
        )
        .then(
          function(rs) {
            deferred.resolve(rs.data);
          },
          function(err) {
            deferred.reject(err);
          }
        );

      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name specialEventService#deleteSpecialEventSvc
     *
     * @param {number} specialEventId ID of the special event to be deleted
     *
     * @description
     * Invokes `http` function to make `DELETE /special_events/:specialEventId` API call to delete given special event
     *
     * @returns {method} Promise object containing the resolved success reponse or rejected error object
     */
    function deleteSpecialEventSvc(specialEventId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "delete_special_event",
          undefined,
          undefined,
          true,
          specialEventId
        )
        .then(
          function(rs) {
            deferred.resolve(rs.data);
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
     * @name specialEventService#processSpecialEventsList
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
            startDate: specialEventsRespObj[i].active_date_start,
            endDate: specialEventsRespObj[i].active_date_end,
            startTime: specialEventsRespObj[i].active_time_start,
            endTime: specialEventsRespObj[i].active_time_end
          });
        }
      }
      return specialEventsList;
    }

    /**
     * @private
     * @ngdoc method
     * @name specialEventService#processSpecialEventDetails
     *
     * @param {Object} specialEventDetailsRespObj Response object returned by `GET /special_events/:specialEventId` API call containing special event details
     *
     * @description
     * Process the special event object returned by server to populate the corresponding front-end service object
     */
    function processSpecialEventDetails(specialEventDetailsRespObj) {
      var formatTimestamp = function(time, timeType) {
        if (cmnSvc.isObjPresent(time) && time.indexOf(":") > -1) {
          var splittedTime = time.split(":");
          if (timeType == "hour") {
            return splittedTime[0];
          } else {
            return splittedTime[1];
          }
        }
        return "";
      };

      if (
        cmnSvc.isObjPresent(specialEventDetailsRespObj) &&
        cmnSvc.isObjPresent(specialEventDetailsRespObj.id)
      ) {
        service.specialEvents[specialEventDetailsRespObj.id] = {
          id: specialEventDetailsRespObj.id,
          name: specialEventDetailsRespObj.name,
          eventType: specialEventDetailsRespObj.event_type,
          address: specialEventDetailsRespObj.address,
          geometry: specialEventDetailsRespObj.geometry,
          startDate: specialEventDetailsRespObj.active_date_start,
          endDate: specialEventDetailsRespObj.active_date_end,
          startTime: specialEventDetailsRespObj.active_time_start,
          startTimeHour: formatTimestamp(
            specialEventDetailsRespObj.active_time_start,
            "hour"
          ),
          startTimeMins: formatTimestamp(
            specialEventDetailsRespObj.active_time_start,
            "mins"
          ),
          endTime: specialEventDetailsRespObj.active_time_end,
          endTimeHour: formatTimestamp(
            specialEventDetailsRespObj.active_time_end,
            "hour"
          ),
          endTimeMins: formatTimestamp(
            specialEventDetailsRespObj.active_time_end,
            "mins"
          ),
          activeDays: specialEventDetailsRespObj.active_days,
          remarks: specialEventDetailsRespObj.remark
        };
      }
    }
  }
})();
