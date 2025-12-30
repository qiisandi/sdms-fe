/**
 * @ngdoc service
 * @name fieldOperatorService
 * @module fieldOperator
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `fieldOperator` module
 */
(function() {
  "use strict";

  angular
    .module("fieldOperator")
    .service("fieldOperatorService", fieldOperatorService);

  fieldOperatorService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name fieldOperatorService#fieldOperatorService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the Field Operator page functionality
   */
  function fieldOperatorService(httpRequestService, commonService) {
    var service = this;
    service.getFieldOperatorByIdSvc = getFieldOperatorByIdSvc;
    service.updateFieldOperatorSvc = updateFieldOperatorSvc;

    /* ======================================== Var ==================================================== */
    service.fieldOperator = {};
    var newJobObj = {};

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name fieldOperatorService#getFieldOperatorByIdSvc
     *
     * @param {number} fieldOperatorId Contains fieldOperatorId for which the field operator data needs to be fetched
     *
     * @description
     * Invokes `http` function to make `GET field_operators/:id` API call to retrieve FO object
     * and process the returned object to populate the corresponding front-end object
     *
     * @returns {Promise} Promise object containing the resolved FO API response or rejected error object
     */
    function getFieldOperatorByIdSvc(fieldOperatorId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "get_this_field_operator",
          undefined,
          undefined,
          true,
          fieldOperatorId
        )
        .then(
          function(rs) {
            if (cmnSvc.isObjPresent(rs.data)) {
              processFieldOperatorDetails(rs);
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
     * @name fieldOperatorService#updateFieldOperatorSvc
     *
     * @param {Object} fieldOperatorObj Request object for `PUT field_operators/` API call
     * @param {number} fieldOperatorId Contains fieldOperatorId for which the field operator data needs to be updated
     *
     * @description
     * Invokes `http` function to make `PUT field_operators/<id>` API call to update FO object
     *
     * @returns {Promise} Promise object containing the resolved success or rejected error object
     */
    function updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId) {
      var deferred = cmnSvc.$q.defer();

      httpSvc
        .http(
          "update_field_operator",
          undefined,
          fieldOperatorObj,
          true,
          fieldOperatorId
        )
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
     * @name fieldOperatorService#processFieldOperatorDetails
     *
     * @param {Object} fieldOperatorDetailsRespObj Response object returned by `GET field_operators/<id>` API call containing a FO object
     *
     * @description
     * Process the FO object returned by server to populate the corresponding front-end object
     */
    function processFieldOperatorDetails(fieldOperatorDetailsRespObj) {
      var mevs = [],
        notes = [],
        jobs = [];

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

      if (cmnSvc.isObjPresent(fieldOperatorDetailsRespObj.data.paired_mevs)) {
        fieldOperatorDetailsRespObj.data.paired_mevs.forEach(function(
          mev,
          index
        ) {
          mevs.push({
            id: mev.id,
            name: mev.name,
            plateNumber: mev.number_plate,
            pairId: mev.pair_id
          });
        });
      }
      if (cmnSvc.isObjPresent(fieldOperatorDetailsRespObj.data.notes)) {
        fieldOperatorDetailsRespObj.data.notes.forEach(function(note, index) {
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
      service.fieldOperator[fieldOperatorDetailsRespObj.data.id] = {
        id: fieldOperatorDetailsRespObj.data.id,
        name: fieldOperatorDetailsRespObj.data.name,
        imageUrl: fieldOperatorDetailsRespObj.data.image_url,
        phoneNumber: fieldOperatorDetailsRespObj.data.phone_number,
        loginStatus: fieldOperatorDetailsRespObj.data.login_status,
        loginStatusString:
          fieldOperatorDetailsRespObj.data.login_status == 1
            ? "ASSETS.MISC.ONLINE_STATUS"
            : "ASSETS.MISC.OFFLINE_STATUS",
        status: fieldOperatorDetailsRespObj.data.status,
        licenseNumber: fieldOperatorDetailsRespObj.data.license_number,
        contractor: fieldOperatorDetailsRespObj.data.contractor,
        contractorNumber:
          fieldOperatorDetailsRespObj.data.contractor_phone_number,
        contractStartDate: !!fieldOperatorDetailsRespObj.data
          .contract_start_date
          ? cmnSvc.getEpochTimeInMs(
              fieldOperatorDetailsRespObj.data.contract_start_date
            )
          : "",
        contractEndDate: !!fieldOperatorDetailsRespObj.data.contract_end_date
          ? cmnSvc.getEpochTimeInMs(
              fieldOperatorDetailsRespObj.data.contract_end_date
            )
          : "",
        contractSupervisor:
          fieldOperatorDetailsRespObj.data.contract_supervisor,
        contractSupervisorPhoneNumber:
          fieldOperatorDetailsRespObj.data.contract_supervisor_phone,
        mevs: mevs,
        notes: notes,
        jobs: jobs,
        currentDay: new Date().getDay(),
        workingHours: [
          {
            day: "COMMON.DAYS.SUNDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.sunday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.sunday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.sunday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.sunday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.sunday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.sunday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .sunday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.sunday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.sunday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .sunday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.sunday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.sunday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "sunday"
          },
          {
            day: "COMMON.DAYS.MONDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.monday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.monday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.monday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.monday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.monday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.monday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .monday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.monday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.monday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .monday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.monday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.monday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "monday"
          },
          {
            day: "COMMON.DAYS.TUESDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.tuesday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.tuesday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.tuesday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.tuesday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.tuesday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.tuesday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .tuesday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.tuesday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.tuesday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .tuesday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.tuesday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.tuesday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "tuesday"
          },
          {
            day: "COMMON.DAYS.WEDNESDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.wednesday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.wednesday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.wednesday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.wednesday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.wednesday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.wednesday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .wednesday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.wednesday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.wednesday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .wednesday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.wednesday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.wednesday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "wednesday"
          },
          {
            day: "COMMON.DAYS.THURSDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.thursday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.thursday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.thursday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.thursday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.thursday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.thursday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .thursday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.thursday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.thursday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .thursday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.thursday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.thursday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "thursday"
          },
          {
            day: "COMMON.DAYS.FRIDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.friday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.friday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.friday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.friday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.friday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.friday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .friday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.friday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.friday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .friday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.friday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.friday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "friday"
          },
          {
            day: "COMMON.DAYS.SATURDAY_SHORT_LABEL",
            startTime: fieldOperatorDetailsRespObj.data.saturday_work_start,
            startTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_work_start,
              "hour"
            ),
            startTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_work_start,
              "mins"
            ),
            endTime: fieldOperatorDetailsRespObj.data.saturday_work_end,
            endTimeHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_work_end,
              "hour"
            ),
            endTimeMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_work_end,
              "mins"
            ),
            breakStart: fieldOperatorDetailsRespObj.data.saturday_break_start,
            breakStartHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_break_start,
              "hour"
            ),
            breakStartMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_break_start,
              "mins"
            ),
            breakEnd: fieldOperatorDetailsRespObj.data.saturday_break_end,
            breakEndHour: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_break_end,
              "hour"
            ),
            breakEndMins: formatTimestamp(
              fieldOperatorDetailsRespObj.data.saturday_break_end,
              "mins"
            ),
            breakDuration:
              fieldOperatorDetailsRespObj.data.saturday_break_duration,
            breakDurationHour: fieldOperatorDetailsRespObj.data
              .saturday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.saturday_break_duration
                  ),
                  "hour"
                )
              : fieldOperatorDetailsRespObj.data.saturday_break_duration == 0
              ? "00"
              : "",
            breakDurationMins: fieldOperatorDetailsRespObj.data
              .saturday_break_duration
              ? formatTimestamp(
                  cmnSvc.minuteToHm(
                    fieldOperatorDetailsRespObj.data.saturday_break_duration
                  ),
                  "mins"
                )
              : fieldOperatorDetailsRespObj.data.saturday_break_duration == 0
              ? "00"
              : "",
            apiMappedDayName: "saturday"
          }
        ]
      };
    }
  }
})();
