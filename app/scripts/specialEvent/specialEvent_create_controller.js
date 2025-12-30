/**
 * @ngdoc type
 * @name specialEventCreateController
 * @module specialEvent
 *
 * @requires commonService
 * @requires rootService
 * @requires eventsService
 * @requires specialEventService
 * @requires $scope
 * @requires $stateParams
 * @requires $translate
 * @requires translationHelper
 *
 * @description
 * This defines the constructor for specialEventCreateController.
 * Retrieves special event details and stores them to pass to special event create/update form.
 * Defines other supporting functions
 * - Form validation functions
 * - Function to reset special event polygon and process its coordinates.
 * - Functions to process the edit form and to submit the newly-created or updated special event.
 */

(function() {
  "use strict";

  angular
    .module("specialEvent")
    .controller("specialEventCreateController", specialEventCreateController);

  specialEventCreateController.$inject = [
    "commonService",
    "rootService",
    "eventsService",
    "specialEventService",
    "$scope",
    "$stateParams",
    "$translate",
    "translationHelper"
  ];

  /**
   * @ngdoc method
   * @name specialEventCreateController#specialEventCreateController
   *
   * @param {service} commonService Contains common utility service functions.
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application.
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered.
   * @param {service} specialEventService Contains service functions that facilitate API interactions for special events page
   * @param {service} $scope Built in service by Angular that refers to the application model
   * @param {service} $stateParams Built in service by Angular to provide state parameter support
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   *
   * @description
   * Defines constructor function for the special events create/edit view controller
   */
  function specialEventCreateController(
    commonService,
    rootService,
    eventsService,
    specialEventService,
    $scope,
    $stateParams,
    $translate,
    translationHelper
  ) {
    var vm = this;
    vm.isNotEmptyValidation = isNotEmptyValidation;
    vm.resetPolygon = resetPolygon;
    vm.submitForm = submitForm;
    vm.cancelForm = cancelForm;
    vm.clearActiveDaysSelection = clearActiveDaysSelection;

    /* ======================================== Var ==================================================== */
    vm.specialEventFormObj = {
      eventName: {
        lbl: "SPECIAL_EVENTS.EVENT_NAME_LABEL",
        value: null,
        isRequired: true
      },
      eventType: {
        lbl: "SPECIAL_EVENTS.EVENT_TYPE_LABEL",
        value: null,
        isRequired: true
      },
      address: {
        lbl: "SPECIAL_EVENTS.ADDRESS_LABEL",
        value: null,
        isRequired: false
      },
      startDate: {
        lbl: "SPECIAL_EVENTS.START_DATE_LABEL",
        value: null,
        isRequired: true,
        isFormatValid: true,
        isPastDate: false
      },
      endDate: {
        lbl: "SPECIAL_EVENTS.END_DATE_LABEL",
        value: null,
        isRequired: true,
        isFormatValid: true,
        isRangeValid: true,
        isPastDate: false
      },
      startTime: {
        lbl: "SPECIAL_EVENTS.START_TIME_LABEL",
        value: null,
        timeHr: null,
        timeMin: null,
        isRequired: false,
        isFormatValid: true,
        isPastTime: false
      },
      endTime: {
        lbl: "SPECIAL_EVENTS.END_TIME_LABEL",
        value: null,
        timeHr: null,
        timeMin: null,
        isRequired: false,
        isFormatValid: true,
        isRangeValid: true,
        isPastTime: false
      },
      remarks: {
        lbl: "SPECIAL_EVENTS.REMARKS_LABEL",
        value: null,
        isRequired: false
      },
      activeDays: {
        lbl: "SPECIAL_EVENTS.ACTIVE_DAYS_LABEL",
        options: [
          {
            id: 0,
            name: "COMMON.DAYS.SUNDAY_FULL_LABEL"
          },
          {
            id: 1,
            name: "COMMON.DAYS.MONDAY_FULL_LABEL"
          },
          {
            id: 2,
            name: "COMMON.DAYS.TUESDAY_FULL_LABEL"
          },
          {
            id: 3,
            name: "COMMON.DAYS.WEDNESDAY_FULL_LABEL"
          },
          {
            id: 4,
            name: "COMMON.DAYS.THURSDAY_FULL_LABEL"
          },
          {
            id: 5,
            name: "COMMON.DAYS.FRIDAY_FULL_LABEL"
          },
          {
            id: 6,
            name: "COMMON.DAYS.SATURDAY_FULL_LABEL"
          }
        ],
        value: null,
        isRequired: false
      },
      geometry: {
        value: null,
        isRequired: true
      },
      misc: {
        isSubmitBtnTriggered: false,
        hasErrors: false,
        isEdit: false,
        header: "SPECIAL_EVENTS.NEW_SPECIAL_EVENT"
      }
    };
    vm.fromDateLimit = moment()
      .add(-1, "day")
      .toString();
    vm.fromDateDatepicker = "";
    vm.toDateDatepicker = "";
    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Services =============================================== */
    var svc = specialEventService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;
    var stateParams = $stateParams;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name specialEventCreateController#isNotEmptyValidation
     *
     * @param {Object} obj Object to be checked for non-empty value
     *
     * @description
     * If the submit button has been triggered, checks if the form field argument `obj` is empty
     * - Returns true if found to be empty
     * - Returns false if found to be non-empty or if the submit button has not been triggered
     */
    function isNotEmptyValidation(obj) {
      if (vm.specialEventFormObj.misc.isSubmitBtnTriggered) {
        return cmnSvc.isObjPresent(obj);
      } else {
        return true;
      }
    }

    /**
     * @ngdoc method
     * @name specialEventCreateController#resetPolygon
     *
     * @description
     * Broadcasts the 'reset_polygon_drawing' event to remove the existing polygon drawn on ts-map-polygon directive.
     */
    function resetPolygon() {
      $scope.$broadcast("reset_polygon_drawing");
    }

    /**
     * @ngdoc method
     * @name specialEventCreateController#submitForm
     *
     * @description
     * Submits newly-created or updated special event object to corresponding service to save to Db
     * - Sets `isSubmitBtnTriggered` to true.
     * - Validates date/time fields.
     * - Builds the data object to pass to service function.
     * - Calls `createSpecialEventSvc` or `updateSpecialEventSvc` to call corresponding API to create or update special event.
     */
    function submitForm() {
      // Rest error flags
      vm.specialEventFormObj.startDate.isFormatValid = true;
      vm.specialEventFormObj.endDate.isFormatValid = true;
      vm.specialEventFormObj.endDate.isRangeValid = true;
      vm.specialEventFormObj.startTime.isFormatValid = true;
      vm.specialEventFormObj.startTime.isPastTime = false;
      vm.specialEventFormObj.endTime.isFormatValid = true;
      vm.specialEventFormObj.endTime.isRangeValid = true;
      vm.specialEventFormObj.endTime.isPastTime = false;
      vm.specialEventFormObj.startTime.isRequired = false;
      vm.specialEventFormObj.endTime.isRequired = false;

      vm.specialEventFormObj.misc.isSubmitBtnTriggered = true;

      if (cmnSvc.isObjPresent(vm.specialEventFormObj.startDate.value)) {
        vm.specialEventFormObj.startDate.isFormatValid = cmnSvc.validateDateTimeFormat(
          vm.specialEventFormObj.startDate.value,
          "YYYY-MM-DD"
        );
        if (vm.specialEventFormObj.startDate.isFormatValid) {
          vm.specialEventFormObj.startDate.isPastDate = !cmnSvc.dateRangeValidation(
            moment(),
            vm.specialEventFormObj.startDate.value
          );
        }
      }

      if (cmnSvc.isObjPresent(vm.specialEventFormObj.endDate.value)) {
        vm.specialEventFormObj.endDate.isFormatValid = cmnSvc.validateDateTimeFormat(
          vm.specialEventFormObj.endDate.value,
          "YYYY-MM-DD"
        );
        if (vm.specialEventFormObj.endDate.isFormatValid) {
          vm.specialEventFormObj.endDate.isPastDate = !cmnSvc.dateRangeValidation(
            moment(),
            vm.specialEventFormObj.endDate.value
          );
        }
      }

      if (
        cmnSvc.isObjPresent(vm.specialEventFormObj.startDate.value) &&
        cmnSvc.isObjPresent(vm.specialEventFormObj.endDate.value) &&
        !vm.specialEventFormObj.startDate.isPastDate &&
        !vm.specialEventFormObj.endDate.isPastDate
      ) {
        vm.specialEventFormObj.endDate.isRangeValid = cmnSvc.validateDateRange(
          vm.specialEventFormObj.startDate.value,
          vm.specialEventFormObj.endDate.value
        );
      }

      if (
        cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.timeHr) ||
        cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.timeMin)
      ) {
        vm.specialEventFormObj.startTime.timeHr = cmnSvc.formatTimeFieldWithPadding(
          vm.specialEventFormObj.startTime.timeHr
        );
        vm.specialEventFormObj.startTime.timeMin = cmnSvc.formatTimeFieldWithPadding(
          vm.specialEventFormObj.startTime.timeMin
        );
        vm.specialEventFormObj.startTime.value =
          vm.specialEventFormObj.startTime.timeHr +
          ":" +
          vm.specialEventFormObj.startTime.timeMin;
        vm.specialEventFormObj.startTime.isFormatValid = cmnSvc.validateDateTimeFormat(
          vm.specialEventFormObj.startTime.value,
          "HH:mm"
        );
      } else {
          vm.specialEventFormObj.startTime.value = "";
      }

      if (
        cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.timeHr) ||
        cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.timeMin)
      ) {
        vm.specialEventFormObj.endTime.timeHr = cmnSvc.formatTimeFieldWithPadding(
          vm.specialEventFormObj.endTime.timeHr
        );
        vm.specialEventFormObj.endTime.timeMin = cmnSvc.formatTimeFieldWithPadding(
          vm.specialEventFormObj.endTime.timeMin
        );
        vm.specialEventFormObj.endTime.value =
          vm.specialEventFormObj.endTime.timeHr +
          ":" +
          vm.specialEventFormObj.endTime.timeMin;
        vm.specialEventFormObj.endTime.isFormatValid = cmnSvc.validateDateTimeFormat(
          vm.specialEventFormObj.endTime.value,
          "HH:mm"
        );
      } else {
          vm.specialEventFormObj.endTime.value = ""
      }
        
      if (
          cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.value) &&
          cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.value) &&
          vm.specialEventFormObj.startTime.isFormatValid &&
          vm.specialEventFormObj.endTime.isFormatValid
      ) {
          vm.specialEventFormObj.endTime.isRangeValid = cmnSvc.validateTimeRange(
              vm.specialEventFormObj.startTime.value,
              vm.specialEventFormObj.endTime.value
          );
      }
        
      if (
          cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.value) &&
          !cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.value)
      ) {
          vm.specialEventFormObj.endTime.isRequired = true;
      }
        
      if (
          !cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.value) &&
          cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.value)
      ) {
          vm.specialEventFormObj.startTime.isRequired = true;
      }

      if (
          cmnSvc.isObjPresent(vm.specialEventFormObj.startTime.value) &&
          cmnSvc.isObjPresent(vm.specialEventFormObj.startDate.value) &&
          vm.specialEventFormObj.startTime.isFormatValid
      ) {
          vm.specialEventFormObj.startTime.isPastTime = cmnSvc.isPastTime(
              vm.specialEventFormObj.startTime.value,
              vm.specialEventFormObj.startDate.value
          );
      }

      if (
          cmnSvc.isObjPresent(vm.specialEventFormObj.endTime.value) &&
          cmnSvc.isObjPresent(vm.specialEventFormObj.endDate.value) &&
          vm.specialEventFormObj.endDate.isFormatValid &&
          vm.specialEventFormObj.endTime.isRangeValid
      ) {
          vm.specialEventFormObj.endTime.isPastTime = cmnSvc.isPastTime(
              vm.specialEventFormObj.endTime.value,
              vm.specialEventFormObj.endDate.value
          );
      }

      vm.specialEventFormObj.misc.hasErrors = false;
      for (var key in vm.specialEventFormObj) {
        if (vm.specialEventFormObj.hasOwnProperty(key) && key != "misc") {
          if (
            (vm.specialEventFormObj[key].isRequired &&
              !cmnSvc.isObjPresent(vm.specialEventFormObj[key].value)) ||
            vm.specialEventFormObj[key].isFormatValid == false ||
            vm.specialEventFormObj[key].isRangeValid == false ||
            vm.specialEventFormObj[key].isPastDate == true ||
            vm.specialEventFormObj[key].isPastTime == true
          ) {
            vm.specialEventFormObj.misc.hasErrors = true;
          }
        }
      }
    
        if(vm.specialEventFormObj.startTime.isRequired || vm.specialEventFormObj.endTime.isRequired) {
            vm.specialEventFormObj.misc.hasErrors = true;
        }

      if (!vm.specialEventFormObj.misc.hasErrors) {
        // The object type check is required to differentiate between when geometry has been updated and when it has not been
        var geometry =
          cmnSvc.getObjType(vm.specialEventFormObj.geometry.value) == "array"
            ? "POLYGON((" +
              formatCoordsDetails(vm.specialEventFormObj.geometry.value) +
              "))"
            : vm.specialEventFormObj.geometry.value;
        var activeDays = "";
        if (cmnSvc.isObjPresent(vm.specialEventFormObj.activeDays.value)) {
          for (var i = 0; i < 7; i++) {
            if (vm.specialEventFormObj.activeDays.value.indexOf(i) > -1) {
              activeDays += "1";
            } else {
              activeDays += "0";
            }
          }
        }

        if (
          cmnSvc.isObjPresent(vm.specialEventFormObj.startDate.value) &&
          cmnSvc.isObjPresent(vm.specialEventFormObj.endDate.value)
        ) {
          //If both start & end date are present then only active days check will be executed
          for (var i = 0; i < activeDays.length; i++) {
            if (activeDays[i] == "1") {
              var flag = false;
              var startDt = moment(
                vm.specialEventFormObj.startDate.value,
                "YYYY-MM-DD"
              );
              while (
                startDt.diff(
                  moment(vm.specialEventFormObj.endDate.value, "YYYY-MM-DD")
                ) <= 0
              ) {
                if (startDt.day() == i) {
                  flag = true;
                  break;
                }
                startDt.add("day", 1);
              }
              if (flag == false) {
                var dataObj = {
                  msgList: [
                    currentLangObj.SPECIAL_EVENTS
                      .ACTIVE_DAYS_DOES_NOT_BELONG_TO_SELECTED_DATE_RANGE
                  ],
                  okBtn: function() {}
                };
                cmnSvc.openModal("error", undefined, dataObj);
                return;
              }
            }
          }
        }

        var submitSpecialEventSvcDataObj = {
          name: vm.specialEventFormObj.eventName.value,
          event_type: vm.specialEventFormObj.eventType.value,
          address: vm.specialEventFormObj.address.value,
          geometry: geometry,
          active_date_start: vm.specialEventFormObj.startDate.value,
          active_date_end: vm.specialEventFormObj.endDate.value,
          active_time_start: vm.specialEventFormObj.startTime.value,
          active_time_end: vm.specialEventFormObj.endTime.value,
          active_days: activeDays,
          remark: vm.specialEventFormObj.remarks.value
        };
        cmnSvc.loadingMode(true);
        if (!vm.specialEventFormObj.misc.isEdit) {
          svc.createSpecialEventSvc(submitSpecialEventSvcDataObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);

              var dataObj = {
                msgList: [
                  "Congratulations!",
                  "Special Event " + rs.id + " created successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);

              rootSvc.goToPage(
                "root.special_event",
                undefined,
                vm.specialEventFormObj.misc.dataId,
                undefined,
                false
              );
            },
            function(err) {
              cmnSvc.loadingMode(false);
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        } else {
          svc
            .updateSpecialEventSvc(
              submitSpecialEventSvcDataObj,
              vm.specialEventFormObj.misc.dataId
            )
            .then(
              function(rs) {
                // Clearing old special event details from service object
                // so updated details will be loaded on navigating to special event details view
                if (
                  cmnSvc.isObjPresent(svc.specialEvents[stateParams.dataId]) ==
                  true
                ) {
                  delete svc.specialEvents[stateParams.dataId];
                }
                cmnSvc.loadingMode(false);

                var dataObj = {
                  msgList: [
                    "Congratulations!",
                    "Special Event " + rs.id + " updated successfully"
                  ]
                };
                cmnSvc.openModal("success", undefined, dataObj);

                rootSvc.goToPage(
                  "root.special_event",
                  undefined,
                  vm.specialEventFormObj.misc.dataId,
                  undefined,
                  false
                );
              },
              function(err) {
                cmnSvc.loadingMode(false);
                cmnSvc.processErrorAndShowModal(err);
              }
            );
        }
      }
    }

    /**
     * @ngdoc method
     * @name specialEventCreateController#cancelForm
     *
     * @description
     * Cancels special event creation/update.
     * - Triggered on clicking 'Cancel' button in special event form
     * - Shows a confirmation message when user clicks on 'Cancel' button to cancel the special event creation/update.
     * - On receiving positive confirmation, closes the special event create/edit tab, removes the special event details from
     *   the service object and redirects to special events list view
     */
    function cancelForm() {
      var dataObj = {
        msgList: [
          currentLangObj.SPECIAL_EVENTS.FORM_CANCELLATION_CONFIRMATION_MESSAGE
        ],
        yesBtn: function() {
          evntSvc.event_stateModified(3, stateParams.dataId);
          if (
            cmnSvc.isObjPresent(svc.specialEvents[stateParams.dataId]) == true
          ) {
            delete svc.specialEvents[stateParams.dataId];
          }
          rootSvc.goToPage(
            "root.special_event",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        },
        noBtn: function() {}
      };
      cmnSvc.openModal("alert", undefined, dataObj);
    }
    
    /**
     * @ngdoc method
     * @name specialEventCreateController#clearActiveDaysSelection
     *
     * @description
     * Resets the active days multiple selection to null value
     */
    function clearActiveDaysSelection() {
        vm.specialEventFormObj.activeDays.value = [];
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name specialEventCreateController#formatCoordsDetails
     *
     * @param {Array} coordsArray Contains the geometry coordinates array from map
     *
     * @description
     * It formats the coordinate details from map to the format in which the details are to be saved in DB
     */
    function formatCoordsDetails(coordsArray) {
      var coords = "",
        maxLength;
      angular.forEach(coordsArray, function(value, key) {
        coords +=
          Number(Number(value[0]).toFixed(6)) +
          " " +
          Number(Number(value[1]).toFixed(6)) +
          ",";
      });
      maxLength = coords.length;
      return coords.lastIndexOf(",") == maxLength - 1
        ? coords.toString().substring(0, maxLength - 1)
        : coords;
    }

    /**
     * @private
     * @ngdoc method
     * @name specialEventCreateController#processEditForm
     *
     * @description
     * Populates the special event edit-form object with the special event retrieved from server
     */
    function processEditForm() {
      vm.specialEventFormObj.eventName.value = vm.specialEventDetail.name;
      vm.specialEventFormObj.eventType.value = vm.specialEventDetail.eventType;
      vm.specialEventFormObj.address.value = vm.specialEventDetail.address;
      vm.specialEventFormObj.startDate.value = vm.specialEventDetail.startDate;
      vm.specialEventFormObj.endDate.value = vm.specialEventDetail.endDate;
      vm.specialEventFormObj.startTime.value = vm.specialEventDetail.startTime;
      vm.specialEventFormObj.startTime.timeHr = vm.specialEventDetail.startTimeHour;
      vm.specialEventFormObj.startTime.timeMin = vm.specialEventDetail.startTimeMins;
      vm.specialEventFormObj.endTime.value = vm.specialEventDetail.endTime;
      vm.specialEventFormObj.endTime.timeHr = vm.specialEventDetail.endTimeHour;
      vm.specialEventFormObj.endTime.timeMin = vm.specialEventDetail.endTimeMins;
      vm.specialEventFormObj.geometry.value = vm.specialEventDetail.geometry;
      vm.specialEventFormObj.remarks.value = vm.specialEventDetail.remarks;

      vm.fromDateDatepicker = vm.specialEventDetail.startDate;
      vm.toDateDatepicker = vm.specialEventDetail.endDate;
      if (cmnSvc.isObjPresent(vm.specialEventDetail.activeDays)) {
        var activeDaysArray = vm.specialEventDetail.activeDays.match(/.{1}/g);
        vm.specialEventFormObj.activeDays.value = [];
        for (var i = 0, length = activeDaysArray.length; i < length; i++) {
          if (activeDaysArray[i] == "1") {
            vm.specialEventFormObj.activeDays.value.push(i);
          }
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name specialEventCreateController#init
     *
     * @description
     * Initialization function for `specialEventCreateController`.
     * TBD: Handling of real-time updates to special events already loaded into tabs
     */
    function init() {
      var stateParamsProcessed = stateParams.dataId;
      if (cmnSvc.isObjPresent(stateParams.isEdit)) {
        vm.specialEventFormObj.misc.isEdit = stateParams.isEdit;
        vm.specialEventFormObj.misc.header = "SPECIAL_EVENTS.EDIT_SPECIAL_EVENT";
        vm.specialEventFormObj.misc.submitFormBtnLbl = "COMMON.ACTIONS.UPDATE";

        if (cmnSvc.isObjPresent(svc.specialEvents[stateParamsProcessed]) == true) {
          vm.specialEventDetail = svc.specialEvents[stateParamsProcessed];

          var obj = {
            lbl: cmnSvc.isObjPresent(vm.specialEventDetail.name)
              ? vm.specialEventDetail.name
              : "Special Event",
            dataId: stateParams.dataId
          };
          evntSvc.event_stateModified(5, obj);

          processEditForm();
          svc.specialEvents[stateParamsProcessed].isEdit = true;
        } else {
          cmnSvc.loadingMode(true);

          svc.getSpecialEventByIdSvc(stateParamsProcessed).then(
            function(rs) {
              cmnSvc.loadingMode(false);

              vm.specialEventDetail = svc.specialEvents[stateParamsProcessed];

              var obj = {
                lbl: cmnSvc.isObjPresent(vm.specialEventDetail.name)
                  ? vm.specialEventDetail.name
                  : "Special Event",
                dataId: stateParams.dataId
              };
              evntSvc.event_stateModified(5, obj);

              processEditForm();
              svc.specialEvents[stateParamsProcessed].isEdit = true;
            },
            function(err) {
              cmnSvc.loadingMode(false);

              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(err.message))],
                okBtn: function() {
                  rootSvc.goToPage(
                    "root.special_event",
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    false
                  );
                }
              };
              cmnSvc.openModal("error", undefined, dataObj);
            }
          );
        }
      } else {
        vm.specialEventFormObj.misc.header = "SPECIAL_EVENTS.NEW_SPECIAL_EVENT";
        vm.specialEventFormObj.misc.submitFormBtnLbl = "SPECIAL_EVENTS.CREATE_SPECIAL_EVENT_LABEL";
        if (cmnSvc.isObjPresent(svc.specialEvents[stateParamsProcessed])) {
            vm.specialEventFormObj = svc.specialEvents[stateParamsProcessed]
        } else {
            svc.specialEvents[stateParamsProcessed] = vm.specialEventFormObj;
        }
      }

      vm.specialEventFormObj.misc.dataId = stateParamsProcessed;
    }
        
    $scope.$watchGroup(
        ["vm.specialEventFormObj.startTime.timeHr", "vm.specialEventFormObj.startTime.timeMin",
         "vm.specialEventFormObj.endTime.timeHr", "vm.specialEventFormObj.endTime.timeMin"],
        function (newValue, oldValue) {
            if (vm.specialEventFormObj.misc.isSubmitBtnTriggered) {
                vm.specialEventFormObj.startTime.isFormatValid = true;
                vm.specialEventFormObj.startTime.isPastTime = false;
                vm.specialEventFormObj.startTime.isRequired = false;
                vm.specialEventFormObj.endTime.isFormatValid = true;
                vm.specialEventFormObj.endTime.isRangeValid = true;
                vm.specialEventFormObj.endTime.isPastTime = false;
                vm.specialEventFormObj.endTime.isRequired = false;
            }
        }
    );

    init();
  }
})();
