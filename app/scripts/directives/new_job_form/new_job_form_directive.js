/**
 * @ngdoc directive
 * @name tsNewJobForm
 * @module directives
 *
 * @requires eventsService
 * @requires rootService
 * @requires sessionService
 * @requires commonService
 * @requires newAssetFormDirectiveService
 * @requires mevService
 * @requires FoundationApi
 * @requires $translate
 * @requires translationHelper
 * @requires $stateParams
 * @requires jobsService
 * @requires $timeout
 * @requires ModalFactory
 * @requires configHelper
 *
 * @restrict E
 * @scope
 * @param {Object} formObj Form object containing the details containing details of the form.
 * @param {Object} submitForm Function Object used to refresh the state.
 *
 * @description
 * Directive definition for tsNewJobForm.
 * Provides a generic for with with fields which are to be shown as per the data of the form object.
 * The directive has to be configured with these pre-determined values corresponding to the form which is to be shown.
 **/
(function () {
  "use strict";

  angular.module("directives").directive("tsNewJobForm", tsNewJobForm);

  tsNewJobForm.$inject = [
    "eventsService",
    "rootService",
    "sessionService",
    "commonService",
    "newAssetFormDirectiveService",
    "FoundationApi",
    "$translate",
    "translationHelper",
    "$stateParams",
    "jobsService",
    "$timeout",
    "ModalFactory",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name tsNewJobForm#tsNewJobForm
   *
   * @param {service} eventsService Contains service functions to use custom events.
   * @param {service} rootService Contains service functions that facilitate saving and retrieving session variables.
   * @param {service} sessionService Contains service functions that facilitate API interactions related to tags
   * @param {service} commonService Contains common utility service functions.
   * @param {service} newAssetFormDirectiveService Contains service functions that facilitate API interactions for tsNewJobForm directive.
   * @param {service} FoundationApi Contains service functions related to Foundation.
   * @param {service} $translate Contains angular service functions that faciliate the translation of strings.
   * @param {service} translationHelper Contains service functions that provides translation type and value of translated strings.
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} jobsService Contain service functions related to jobs
   * @param {service} $timeout Built in service by Angular to provide setTimeout support
   * @param {service} ModalFactory Contains service functions that facilitate Foundation popup utility.
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   *
   * @description
   * Defines the element directive `tsNewJobForm` to provide form fields and processing the form data like editing and prefilling the data.
   *
   * @returns {Object} Object containing the directive definition for tsNewJobForm
   */
  function tsNewJobForm(
    eventsService,
    rootService,
    sessionService,
    commonService,
    newAssetFormDirectiveService,
    FoundationApi,
    $translate,
    translationHelper,
    $stateParams,
    jobsService,
    $timeout,
    ModalFactory,
    configHelper
  ) {
    return {
      restrict: "E",
      scope: {
        formObj: "=", // Object to build the form
        submitForm: "&" // To submit form
      },
      templateUrl: "views/directives/new_job_form/new_job_form.directive.html",
      link: function (scope, element) {
        scope.submitFormCreated = submitFormCreated;
        scope.cancelEdit = cancelEdit;
        scope.selectLocation = selectLocation;
        scope.loadLocationInfo = loadLocationInfo;
        scope.search = search;
        scope.showDropdown = showDropdown;
        scope.addNewTimeSlots = addNewTimeSlots;
        scope.removeTimeSlots = removeTimeSlots;
        scope.addNewLocation = addNewLocation;
        scope.isTimeslotInPastTime = isTimeslotInPastTime;
        scope.checkInvalidDuration = checkInvalidDuration;
        scope.isEmptyValidation = isEmptyValidation;
        scope.isInvalidTime = isInvalidTime;
        scope.isRequiredCheck = isRequiredCheck;
        scope.isTimewindowPresent = isTimewindowPresent;
        scope.isValidDate = isValidDate;

        /* ======================================== Var ==================================================== */
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        scope.misc = {
          addressObj: {
            id: "",
            name: ""
          },
          noteObj: {},
          bodyContainerHeight: rootService.misc.bodyContainerSize, // In pixel
          tsForm: {}, // To hold the form
          locationObj: {},
          job: {}
        };
        scope.misc.locationObj.locationList = [];
        scope.misc.locationObj.placeholder =
          currentLangObj.ASSETS.MISC.BASE_LOCATION_INPUT_PLACEHOLDER;
        scope.tsFormObj = {}; // To hold form input obj
        scope.submitButtonClicked = false;
        scope.editZoneMode = false;
        scope.saveZoneBtnClicked = false;

        scope.isDateInvalid = false;
        scope.isPastDate = false;
        scope.isInvalidTimeSlotRange = false;
        scope.isInvalidRangeForNewTimeSlot1 = false;
        scope.isInvalidRangeForNewTimeSlot2 = false;
        scope.isInvalidTimeFormat = false;
        scope.isInvalidTimeFormat1 = false;
        scope.isInvalidTimeFormat2 = false;
        scope.isInvalidDuration = false;
        scope.isOverlappedTimeWindows = false;
        scope.disableUpdate = false;
        scope.isUpdateActionAllowed = true;
        scope.isPotrait = true;
        scope.misc.locationObj.locationSearch = "";

        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        var newTimeSlotCounter = 0;
        var locationTypeConfig = configHelper.locationTypeCode;
        var jobDurationGivenByUser = {
          hour: "",
          minute: ""
        };
        var locationSelection = {
          prevLocation: "",
          currentLocation: ""
        };

        /* ======================================== Services =============================================== */
        var svc = newAssetFormDirectiveService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        var evntSvc = eventsService;
        var jobSvc = jobsService;
        var sessionSvc = sessionService;

        /* ======================================== Public Methods ========================================= */
        
        /**
         * @ngdoc method
         * @name tsNewJobForm#addNewTimeSlots
         *
         * @description
         * This will add additional enforcement start and end date slot in `New Job` or `Edit Job` form. It restricts the user from
         * creating more than two additional timeslots.
         * In `Update Job` flow this will also check if there is any additional timeslot pre-existing or not.
         */
        function addNewTimeSlots() {
          //checkes if any new timeslot is pre-existing and update accordingly
          if (
            scope.formObj.isEdit ||
            scope.formObj.header == "JOB_FORM.MANUAL_JOB"
          ) {
            if (scope.formObj.formList[2].length == 2) {
              newTimeSlotCounter = 1;
              if (scope.formObj.formList[3].length == 2) {
                newTimeSlotCounter = 2;
              }
            }
          }

          if (newTimeSlotCounter < 2) {
            ++newTimeSlotCounter;
            scope["isInvalidRangeForNewTimeSlot" + newTimeSlotCounter] = false;
            var formObjectIndex = newTimeSlotCounter == 1 ? 2 : 3;
            createTimeSlotObject(formObjectIndex, newTimeSlotCounter);
          } else {
            var dataObj = {
              msgList: [currentLangObj.JOB_FORM.MAX_TIMESLOT_REACHED_MESSAGE]
            };
            cmnSvc.openModal("information", undefined, dataObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#createTimeSlotObject
         *
         * @param {Number} arrayPosition Id of formlist array where new timeslot needs to be added
         * @param {Number} objectIndex Denotes the timeslot index
         *
         * @description
         * Adds new timeslot object in `scope.formObj`
         */
        function createTimeSlotObject(arrayPosition, objectIndex) {
          scope.formObj.formList[arrayPosition].push({
            type: "time",
            label: "JOB_FORM.TEXT.ENFORCEMENT_START_TIME_LABEL",
            name: "enforcementStartTime" + objectIndex,
            timeHr: "",
            timeMin: "",
            val: "",
            class: "timeSlot newFormItemContainer",
            isRequired: false,
            isMutable: true,
            additionalSlot: true,
            tab: arrayPosition == 2 ? 12 : 16
          });
          scope.formObj.formList[arrayPosition].push({
            type: "time",
            label: "JOB_FORM.TEXT.ENFORCEMENT_END_TIME_LABEL",
            name: "enforcementEndTime" + objectIndex,
            timeHr: "",
            timeMin: "",
            val: "",
            class: "timeSlot",
            isRequired: false,
            isMutable: true,
            additionalSlot: true,
            tab: arrayPosition == 2 ? 14 : 18
          });
          scope.misc.job["enforcementStartTime" + objectIndex] = "";
          scope.misc.job["enforcementEndTime" + objectIndex] = "";
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#removeTimeSlots
         *
         * @param {String} timeSlotData Contains the timeslot name which will be deleted
         *
         * @description
         * It traverses the `scope.formObj` and deletes the related object from it as matched with the passes object value.
         */
        function removeTimeSlots(timeSlotData) {
          if (cmnSvc.isObjPresent(timeSlotData)) {
            var dataObj = {
              msgList: [
                currentLangObj.JOB_FORM.CONFIRM_TIMESLOT_DELETION_MESSAGE
              ],
              yesBtn: function () {
                var timeSlotIndex = timeSlotData.endsWith("1") ? 1 : 2;
                var arrayIndex = timeSlotIndex + 1;
                deleteTimeSlotObject(arrayIndex, timeSlotIndex);
                --newTimeSlotCounter;
                updateTimeSlotRef(arrayIndex, newTimeSlotCounter);
              }
            };
            cmnSvc.openModal("alert", undefined, dataObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#deleteTimeSlotObject
         *
         * @param {Number} arrayPosition Id of formlist array where new timeslot needs to be added
         * @param {Number} timeSlotIndex Denotes the timeslot index
         *
         * @description
         * Deletes the timeslot object in `scope.formObj`
         */
        function deleteTimeSlotObject(arrayPosition, timeSlotIndex) {
          var nextArrayPosition = arrayPosition + 1;

          for (
            var i = 0; i < scope.formObj.formList[arrayPosition].length; i++
          ) {
            if (
              scope.formObj.formList[arrayPosition][i].name ===
              "enforcementStartTime" + timeSlotIndex
            ) {
              scope.formObj.formList[arrayPosition].splice(i, 1);
              scope.misc.job["enforcementStartTime" + timeSlotIndex] = "";
            }
            if (
              scope.formObj.formList[arrayPosition][i].name ===
              "enforcementEndTime" + timeSlotIndex
            ) {
              scope.formObj.formList[arrayPosition].splice(i, 1);
              scope.misc.job["enforcementEndTime" + timeSlotIndex] = "";
            }
          }

          // We are maintaining separate arrays to maintain two different timeslots,
          // so when timeslot of array one gets deleted, we are shifting second array content to first for better maintenance.
          if (
            arrayPosition == 2 &&
            cmnSvc.isObjPresent(scope.formObj.formList[nextArrayPosition])
          ) {
            var secondTimeSlot = scope.formObj.formList[
              nextArrayPosition
              ].splice(0);
            for (var obj in secondTimeSlot) {
              scope.formObj.formList[arrayPosition].push(secondTimeSlot[obj]);
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#updateTimeSlotRef
         *
         * @param {Number} arrayPosition Id of formlist array where new timeslot needs to be added
         * @param {Number} newTimeSlotCounter Denotes the timeslot counter
         *
         * @description
         * Once a pair of timeslot is deleted it updates the reference of existing timeslots
         */
        function updateTimeSlotRef(arrayPosition, newTimeSlotCounter) {
          for (
            var i = 0; i < scope.formObj.formList[arrayPosition].length; i++
          ) {
            //Once one pair is deleted we need to update the ref of other existing pairs
            if (scope.formObj.formList[arrayPosition].length == 2) {
              if (
                scope.formObj.formList[arrayPosition][i].name.startsWith(
                  "enforcementStartTime"
                )
              ) {
                scope.formObj.formList[arrayPosition][i].name =
                  "enforcementStartTime" + newTimeSlotCounter;
                scope.misc.job["enforcementStartTime" + newTimeSlotCounter] =
                  scope.formObj.formList[arrayPosition][i].val;
              }
              if (
                scope.formObj.formList[arrayPosition][i].name.startsWith(
                  "enforcementEndTime"
                )
              ) {
                scope.formObj.formList[arrayPosition][i].name =
                  "enforcementEndTime" + newTimeSlotCounter;
                scope.misc.job["enforcementEndTime" + newTimeSlotCounter] =
                  scope.formObj.formList[arrayPosition][i].val;
              }
            }
            //If middle slot is deleted, last slot will be updated to middle in above code segment. So following code will reset any existing value of 3rd slot
            scope.misc.job.enforcementStartTime2 = "";
            scope.misc.job.enforcementEndTime2 = "";
          }

          isOverlappedWindows();
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#showDropdown
         *
         * @description
         * Opens the dropdown containing the list of locations.
         */
        function showDropdown() {
          scope.isDropdownAreaHidden = false;
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#search
         *
         * @param {object} row Refers to the row containing details of respective location.
         *
         * @description
         * Searches the row with the matching text which is given as input in text field among the list of locations.
         *
         * @returns {boolean} boolean Sets the filter as true or false for the locations to be displayed after match.
         */
        function search(row) {
          if (cmnSvc.isObjPresent(row) && cmnSvc.isObjPresent(row.name)) {

            if (typeof scope.misc.locationObj.locationSearch !== "undefined") {
              return (
                row.name
                .toLowerCase()
                .indexOf(
                  scope.misc.locationObj.locationSearch.toLowerCase() || ""
                ) !== -1
              );
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#loadLocationInfo
         *
         * @param {object} row Refers to the row containing details of respective location.
         * @param {number} index Index of location
         *
         * @description
         * upon selection of location from dropdown this will call the API to fetch location details and populates them
         */
        function loadLocationInfo(locationObj, index) {
          svc.getLocationByIdSvc(locationObj.id).then(
            function (rs) {
              selectLocation(rs, index);
            },
            function (err) {}
          );
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#selectLocation
         *
         * @param {object} objSelected Refers to the specific location object which is selected.
         * @param {integer} index Refers to index of of the selected location.
         *
         * @description
         * Selects the location and sets the input with the location name. This method broadcasts update location selection info to show
         * on the map in assets edit view.
         */
        function selectLocation(objSelected, index) {
          if (cmnSvc.isObjPresent(objSelected)) {
            //Maintain a reference of previous selected Location & current selection
            if (!cmnSvc.isObjPresent(locationSelection.prevLocation) &&
              !cmnSvc.isObjPresent(locationSelection.currentLocation)
            ) {
              locationSelection.currentLocation = objSelected;
            } else {
              locationSelection.prevLocation =
                locationSelection.currentLocation;
              locationSelection.currentLocation = objSelected;
            }

            scope.misc.addressObj.id = objSelected.id;
            scope.misc.addressObj.name = objSelected.name;
            scope.misc.addressObj.latitude = objSelected.latitude;
            scope.misc.addressObj.longitude = objSelected.longitude;
            pushOnDropdownIfNotPresent(scope.misc.addressObj);
            scope.isDropdownAreaHidden = true;
            scope.misc.locationObj.locationSearch =
              cmnSvc.isObjPresent(objSelected) &&
              cmnSvc.isObjPresent(objSelected.name) ?
              objSelected.name.toUpperCase() :
              "";
            var eventObj = {
              geometry: scope.misc.addressObj
            };
            //Check if prev location is not a car park type, then read the duration input by user and store it
            if (
              cmnSvc.isObjPresent(locationSelection.prevLocation) &&
              !(
                locationSelection.prevLocation.locationTypeId ==
                locationTypeConfig.off_road_car_park ||
                locationSelection.prevLocation.locationTypeId ==
                locationTypeConfig.road_side_car_park
              ) &&
              (objSelected.locationTypeId ==
                locationTypeConfig.off_road_car_park ||
                objSelected.locationTypeId ==
                locationTypeConfig.road_side_car_park)
            ) {
              outerLoop: for (
                var i = 0, j = scope.formObj.formList.length; i < j; i++
              ) {
                var len = scope.formObj.formList[i].length;
                for (var k = 0; k < len; k++) {
                  if (scope.formObj.formList[i][k].name == "duration") {
                    jobDurationGivenByUser.hour = angular.copy(
                      scope.formObj.formList[i][k].timeHr
                    );
                    jobDurationGivenByUser.minute = angular.copy(
                      scope.formObj.formList[i][k].timeMin
                    );
                    break outerLoop;
                  }
                }
              }
            }
            else if (!cmnSvc.isObjPresent(locationSelection.prevLocation) &&
              (objSelected.locationTypeId ==
                locationTypeConfig.off_road_car_park ||
                objSelected.locationTypeId ==
                locationTypeConfig.road_side_car_park)
            ) {
              //Only for case, when user has given duration first -> Then selected car park location -> Selected non car park location,
              //to store the given duration at first place we will execute this block
              outerLoop: for (
                var i = 0, j = scope.formObj.formList.length; i < j; i++
              ) {
                var len = scope.formObj.formList[i].length;
                for (var k = 0; k < len; k++) {
                  if (scope.formObj.formList[i][k].name == "duration") {
                    jobDurationGivenByUser.hour = angular.copy(
                      scope.formObj.formList[i][k].timeHr
                    );
                    jobDurationGivenByUser.minute = angular.copy(
                      scope.formObj.formList[i][k].timeMin
                    );
                    break outerLoop;
                  }
                }
              }
            }

            //Removes enf window & duration content if  not available for car park locations
            if (!cmnSvc.isObjPresent(objSelected.carParkEnfWindowStart1) &&
              !cmnSvc.isObjPresent(objSelected.carParkEnfWindowEnd1) &&
              !cmnSvc.isObjPresent(objSelected.duration) &&
              scope.formObj.type == "job"
            ) {
              outerLoop: for (
                var i = 0, j = scope.formObj.formList.length; i < j; i++
              ) {
                var len = scope.formObj.formList[i].length;
                for (var k = 0; k < len; k++) {
                  if (
                    scope.formObj.formList[i][k].name == "duration" &&
                    !scope.formObj.isLoadingFromCalendar
                  ) {
                    //If job not being loaded from calendar, then check if its not of car park type put the saved duration
                    if (
                      cmnSvc.isObjPresent(jobDurationGivenByUser.hour) ||
                      cmnSvc.isObjPresent(jobDurationGivenByUser.minute)
                    ) {
                      //If user given duration is present, and selected location is not of type car park, populate the given duration
                      scope.formObj.formList[i][k].timeHr =
                        jobDurationGivenByUser.hour;
                      scope.formObj.formList[i][k].timeMin =
                        jobDurationGivenByUser.minute;
                    } else {
                      //If user has given no duration for non-car park duration, check : If user has chosen any prev location or not, if not chosen any
                      //means user has given duration first then selected the location.
                      scope.formObj.formList[i][k].timeHr = !cmnSvc.isObjPresent(locationSelection.prevLocation) &&
                        !!scope.formObj.formList[i][k].timeHr ?
                        scope.formObj.formList[i][k].timeHr :
                        "";
                      scope.formObj.formList[i][k].timeMin = !cmnSvc.isObjPresent(locationSelection.prevLocation) &&
                        !!scope.formObj.formList[i][k].timeMin ?
                        scope.formObj.formList[i][k].timeMin :
                        "";
                      scope.formObj.formList[i][k].val = "";
                    }
                    break outerLoop;
                  } else if (
                    scope.formObj.formList[i][k].name == "duration" &&
                    scope.formObj.isLoadingFromCalendar
                  ) {
                    scope.formObj.formList[i][k].timeHr =
                      scope.formObj.formList[i][k].originalTimeHr;
                    scope.formObj.formList[i][k].timeMin =
                      scope.formObj.formList[i][k].originalTimeMin;
                    break outerLoop;
                  }
                }
              }
            }

            //Update form if selected location is of type Car Park
            updateJobDurationForSelectedCarparkLocation(objSelected);
          }
        }

        function pushOnDropdownIfNotPresent(objSelected) {
          var obj = angular.copy(objSelected);
          var flagPresent = false;
          if (
            scope.misc.locationObj.locationList &&
            scope.misc.locationObj.locationList.length > 0
          ) {
            for (
              var i = 0; i < scope.misc.locationObj.locationList.length; i++
            ) {
              if (scope.misc.locationObj.locationList[i].id == obj.id) {
                flagPresent = true;
              }
            }
          }
          if (!flagPresent && scope.misc.locationObj.locationList) {
            scope.misc.locationObj.locationList.push(obj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#getLocations
         *
         * @description
         * Fetches the locations and assigns the location to the location object in scope.
         */
        function getLocations() {
          var locationTypeObj = {};
          //When we are in Job page we need to show all the locations except base locations
          scope.misc.locationObj.placeholder =
            currentLangObj.ASSETS.MISC.SEARCH_LOCATION_PLACEHOLDER;
          locationTypeObj = {
            enf_type: "enforcement_location",
            fields: "id,name,location_type"
          };
          svc.getLocationsSvc(locationTypeObj).then(
            function (rs) {
              scope.misc.locationObj.locationList = rs;
              pushOnDropdownIfNotPresent(scope.misc.addressObj);
              if (
                cmnSvc.isObjPresent(
                  localStorage.getItem("create_job_from_map_location")
                ) &&
                localStorage.getItem("create_job_from_map_location") !==
                "undefined"
              ) {
                var mapJobDetails = JSON.parse(
                  localStorage.getItem("create_job_from_map_location")
                );
                for (var i = 0; i < rs.length; i++) {
                  if (rs[i].id == mapJobDetails.id) {
                    scope.misc.addressObj.id = rs[i].id;
                    scope.misc.addressObj.name = rs[i].name;
                    // call location by id to populate the duration and map info
                    svc.getLocationByIdSvc(rs[i].id).then(
                      function (rs) {
                        scope.misc.addressObj.latitude = rs.latitude;
                        scope.misc.addressObj.longitude = rs.longitude;
                        updateJobDurationForSelectedCarparkLocation(rs);
                      },
                      function (err) {}
                    );
                  }
                }
                scope.misc.locationObj.locationSearch = mapJobDetails.name.toUpperCase();
                localStorage.setItem("create_job_from_map_location", undefined);
              }
            },
            function (err) {}
          );
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#isValidLocation
         *
         * @param {string} locationName Contains the name of the selected location or the location typed in the input.
         *
         * @description
         * Checks the location name which is in input is a valid location present in the location list.
         *
         * @returns {boolean} boolean Sends true or false for the validity of location name in the input field.
         */
        function isValidLocation(locationName) {
          if (!!locationName) {
            for (
              var i = 0; i <= scope.misc.locationObj.locationList.length - 1; i++
            ) {
              if (
                scope.misc.locationObj.locationList[i].name.toLowerCase() === locationName.toLowerCase()
              ) {
                return true;
              }
            }
          }

          return false;
        }


        /**
         * @ngdoc method
         * @name tsNewJobForm#submitTheForm
         *
         * @description
         * This function helps to submit the form for further processing, and resets the form.
         */
        function submitTheForm() {
          scope.submitForm()(scope.tsFormObj);
          cmnSvc.resetForm(scope.misc.tsForm, scope.tsFormObj);
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#cancelEdit
         *
         * @description
         * Cancels asset/job form edit.
         * - Triggered on clicking 'Cancel' button in new asset form
         * - Shows a confirmation message when user clicks on 'Cancel' button to cancel the asset/job creation/update.
         * - On receiving positive confirmation, closes the asset/job create/edit tab
         */
        function cancelEdit() {
          var dataObj = {
            msgList: [
              currentLangObj.ASSETS.MISC.FORM_CANCELLATION_CONFIRMATION_MESSAGE
            ],
            yesBtn: function () {
              if (
                cmnSvc.isObjPresent(scope.formObj.dataId) &&
                scope.formObj.isEdit
              ) {
                rootSvc.goToPage(
                  "root.job_detail",
                  1,
                  scope.formObj.dataId,
                  scope.formObj.dataId,
                  true
                );
              } else if (!scope.formObj.isEdit) {
                evntSvc.event_stateModified(3, $stateParams.dataId);
              }
            },
            noBtn: function () {}
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#submitFormCreated
         *
         * @description
         * This method is used to pass the asset form object to corresponding asset submit method in controller
         */
        function submitFormCreated() {
          scope.submitButtonClicked = true;
          scope.isDateInvalid = false;
          scope.isPastDate = false;
          scope.isInvalidTimeSlotRange = false;
          scope.isInvalidRangeForNewTimeSlot1 = false;
          scope.isInvalidRangeForNewTimeSlot2 = false;
          scope.isInvalidTimeFormat = false;
          scope.isInvalidTimeFormat1 = false;
          scope.isInvalidTimeFormat2 = false;
          scope.isInvalidDuration = false;
          scope.isOverlappedTimeWindows = false;
          var formExtraObj = {};
          var hasNoError = true;
          var errorMsg = "";

          //Checks if the attributes which are inter-related are correctly filled up or not, e.g - In job time windows,
          //if timeslot 1 is filled, timeslot 2 must be filled. This check has been done here.
          var checkIsRequiredValidation = function (attrName) {
            if (scope.isRequiredCheck(attrName)) {
              return true;
            } else {
              return false;
            }
          };

          for (var i = 0, j = scope.formObj.formList.length; i < j; i++) {
            var len = scope.formObj.formList[i].length;
            for (var k = 0; k < len; k++) {
              if (scope.formObj.formList[i][k].type === "date") {
                if (
                  scope.formObj.formList[i][k].name == "enforcementDate" &&
                  cmnSvc.isObjPresent(scope.formObj.formList[i][k].val)
                ) {
                  scope.misc.job.enforcementDate =
                    scope.formObj.formList[i][k].val;
                }
                  
                if(isValidDate()) {
                    hasNoError = false;
                    break;
                }
                  
                formExtraObj[scope.formObj.formList[i][k].name] = scope.formObj.formList[i][k].val;
              } else if (scope.formObj.formList[i][k].type === "time") {
                var isTimeRangeValid,
                  isTimeRangeValidForNewSlot1,
                  isTimeRangeValidForNewSlot2,
                  isDurationValid,
                  isDurationValidForNewSlot1,
                  isDurationValidForNewSlot2,
                  isTimeFormatValid,
                  isTimeFormatValidForNewSlot1,
                  isTimeFormatValidForNewSlot2,
                  isEnfTimeslotInPastTime;
                var updateTimeslotIfPartialDataAvailable = function () {
                  if (!cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin)) {
                    scope.formObj.formList[i][k].timeMin = 0;
                  } else if (!cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr)) {
                    scope.formObj.formList[i][k].timeHr = 0;
                  }
                };

                var isValidTime = function (value) {
                  if (cmnSvc.validateDateTimeFormat(value, "HH:mm")) {
                    return true;
                  } else {
                    hasNoError = false;
                    return false;
                  }
                };

                if (
                  scope.formObj.formList[i][k].name == "enforcementStartTime" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementStartTime = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementStartTime)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementStartTime;
                  }
                } else if (
                  scope.formObj.formList[i][k].name == "enforcementStartTime"
                ) {
                  scope.misc.job.enforcementStartTime = undefined;
                  scope.formObj.formList[i][k].val = "";
                }

                if (
                  scope.formObj.formList[i][k].name == "enforcementEndTime" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementEndTime = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementEndTime)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementEndTime;
                  }
                } else if (
                  scope.formObj.formList[i][k].name == "enforcementEndTime"
                ) {
                  scope.misc.job.enforcementEndTime = undefined;
                  scope.formObj.formList[i][k].val = "";
                }

                if (
                  scope.formObj.formList[i][k].name == "duration" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.duration = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (
                    isValidTime(scope.misc.job.duration) &&
                    (scope.formObj.formList[i][k].timeHr != 0 ||
                      scope.formObj.formList[i][k].timeMin != 0)
                  ) {
                    scope.formObj.formList[i][k].val = scope.misc.job.duration;
                  } else {
                    scope.isInvalidDuration = true;
                    hasNoError = false;
                    break;
                  }
                }
                if (
                  scope.formObj.formList[i][k].name == "enforcementStartTime1" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementStartTime1 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementStartTime1)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementStartTime1;
                  }
                } else if (scope.formObj.formList[i][k].name == "enforcementStartTime1") {
                    scope.misc.job.enforcementStartTime1 = undefined;
                    scope.formObj.formList[i][k].val = "";
                }
                  
                if (
                  scope.formObj.formList[i][k].name == "enforcementEndTime1" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementEndTime1 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementEndTime1)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementEndTime1;
                  }
                } else if (scope.formObj.formList[i][k].name == "enforcementEndTime1") {
                    scope.misc.job.enforcementEndTime1 = undefined;
                    scope.formObj.formList[i][k].val = "";
                }
                  
                if (
                  scope.formObj.formList[i][k].name == "enforcementStartTime2" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementStartTime2 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementStartTime2)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementStartTime2;
                  }
                } else if (scope.formObj.formList[i][k].name == "enforcementStartTime2") {
                    scope.misc.job.enforcementStartTime2 = undefined;
                    scope.formObj.formList[i][k].val = "";
                }
                  
                if (
                  scope.formObj.formList[i][k].name == "enforcementEndTime2" &&
                  (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) ||
                    cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))
                ) {
                  updateTimeslotIfPartialDataAvailable();
                  scope.misc.job.enforcementEndTime2 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                  if (isValidTime(scope.misc.job.enforcementEndTime2)) {
                    scope.formObj.formList[i][k].val =
                      scope.misc.job.enforcementEndTime2;
                  }
                } else if (scope.formObj.formList[i][k].name == "enforcementEndTime2") {
                    scope.misc.job.enforcementEndTime2 = undefined;
                    scope.formObj.formList[i][k].val = "";
                }

                if (
                  cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime) &&
                  cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime) &&
                  cmnSvc.isObjPresent(scope.misc.job.duration) &&
                  scope.formObj.formList[i][k].name == "duration"
                ) {
                  isTimeFormatValid =
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementStartTime,
                      "HH:mm"
                    ) &&
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementEndTime,
                      "HH:mm"
                    );
                  isTimeRangeValid = cmnSvc.isHoursRangeValid(
                    scope.misc.job.enforcementStartTime,
                    scope.misc.job.enforcementEndTime
                  );
                  isDurationValid = cmnSvc.isDurationLengthWithinTimeRange(
                    scope.misc.job.enforcementStartTime,
                    scope.misc.job.enforcementEndTime,
                    scope.misc.job.duration
                  );
                  isEnfTimeslotInPastTime =
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementStartTime.split(":")[0],
                      scope.misc.job.enforcementStartTime.split(":")[1],
                      "enforcementStartTime"
                    ) ||
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementEndTime.split(":")[0],
                      scope.misc.job.enforcementEndTime.split(":")[1],
                      "enforcementEndTime"
                    );
                  if (isTimeFormatValid && !isTimeRangeValid) {
                    scope.isInvalidTimeSlotRange = true;
                    hasNoError = false;
                    break;
                  } else if (isTimeFormatValid && !isDurationValid) {
                    scope.isInvalidDuration = true;
                    hasNoError = false;
                    break;
                  } else if (!isTimeFormatValid) {
                    scope.isInvalidTimeFormat = true;
                    hasNoError = false;
                    break;
                  } else if (isEnfTimeslotInPastTime) {
                    hasNoError = false;
                    break;
                  }
                }

                if (
                  cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime1) &&
                  cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime1) &&
                  scope.formObj.formList[i][k].name == "enforcementEndTime1"
                ) {
                  isTimeFormatValidForNewSlot1 =
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementStartTime1,
                      "HH:mm"
                    ) &&
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementEndTime1,
                      "HH:mm"
                    );
                  isTimeRangeValidForNewSlot1 = cmnSvc.isHoursRangeValid(
                    scope.misc.job.enforcementStartTime1,
                    scope.misc.job.enforcementEndTime1
                  );
                  isDurationValidForNewSlot1 = cmnSvc.isDurationLengthWithinTimeRange(
                    scope.misc.job.enforcementStartTime1,
                    scope.misc.job.enforcementEndTime1,
                    scope.misc.job.duration
                  );
                  isEnfTimeslotInPastTime =
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementStartTime1.split(":")[0],
                      scope.misc.job.enforcementStartTime1.split(":")[1],
                      "enforcementStartTime1"
                    ) ||
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementEndTime1.split(":")[0],
                      scope.misc.job.enforcementEndTime1.split(":")[1],
                      "enforcementEndTime1"
                    );
                  if (
                    isTimeFormatValidForNewSlot1 &&
                    !isTimeRangeValidForNewSlot1
                  ) {
                    scope.isInvalidRangeForNewTimeSlot1 = true;
                    hasNoError = false;
                    break;
                  } else if (
                    isTimeFormatValidForNewSlot1 &&
                    !isDurationValidForNewSlot1
                  ) {
                    scope.isInvalidDuration = true;
                    hasNoError = false;
                    break;
                  } else if (!isTimeFormatValidForNewSlot1) {
                    scope.isInvalidTimeFormat1 = true;
                    hasNoError = false;
                    break;
                  } else if (isEnfTimeslotInPastTime) {
                    hasNoError = false;
                    break;
                  }
                }

                if (
                  cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime2) &&
                  cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime2) &&
                  scope.formObj.formList[i][k].name == "enforcementEndTime2"
                ) {
                  isTimeFormatValidForNewSlot2 =
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementStartTime2,
                      "HH:mm"
                    ) &&
                    cmnSvc.validateDateTimeFormat(
                      scope.misc.job.enforcementEndTime2,
                      "HH:mm"
                    );
                  isTimeRangeValidForNewSlot2 = cmnSvc.isHoursRangeValid(
                    scope.misc.job.enforcementStartTime2,
                    scope.misc.job.enforcementEndTime2
                  );
                  isDurationValidForNewSlot2 = cmnSvc.isDurationLengthWithinTimeRange(
                    scope.misc.job.enforcementStartTime2,
                    scope.misc.job.enforcementEndTime2,
                    scope.misc.job.duration
                  );
                  isEnfTimeslotInPastTime =
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementStartTime2.split(":")[0],
                      scope.misc.job.enforcementStartTime2.split(":")[1],
                      "enforcementStartTime2"
                    ) ||
                    isTimeslotInPastTime(
                      scope.misc.job.enforcementEndTime2.split(":")[0],
                      scope.misc.job.enforcementEndTime2.split(":")[1],
                      "enforcementEndTime2"
                    );
                  if (
                    isTimeFormatValidForNewSlot2 &&
                    !isTimeRangeValidForNewSlot2
                  ) {
                    scope.isInvalidRangeForNewTimeSlot2 = true;
                    hasNoError = false;
                    break;
                  } else if (
                    isTimeFormatValidForNewSlot2 &&
                    !isDurationValidForNewSlot2
                  ) {
                    scope.isInvalidDuration = true;
                    hasNoError = false;
                    break;
                  } else if (!isTimeFormatValidForNewSlot2) {
                    scope.isInvalidTimeFormat2 = true;
                    hasNoError = false;
                    break;
                  } else if (isEnfTimeslotInPastTime) {
                    hasNoError = false;
                    break;
                  }
                }

                formExtraObj[scope.formObj.formList[i][k].name] =
                  scope.formObj.formList[i][k].val;
              } else if (scope.formObj.formList[i][k].type === "address") {
                if (!isValidLocation(scope.misc.locationObj.locationSearch)) {
                  scope.misc.locationObj.locationSearch = "";
                }
                if (
                  cmnSvc.isObjPresent(scope.formObj.isEdit) &&
                  scope.formObj.formList[i][k].val ===
                  scope.misc.addressObj.address
                ) {
                  formExtraObj[scope.formObj.formList[i][k].name] =
                    scope.misc.addressObj;
                } else {
                  if (scope.misc.locationObj.locationSearch) {
                    scope.formObj.formList[i][k].val = {
                      locationId: scope.misc.addressObj.id
                    };
                  } else if (scope.formObj.formList[i][k].isRequired == true) {
                    hasNoError = false;
                    break;
                  }
                  formExtraObj[scope.formObj.formList[i][k].name] =
                    scope.formObj.formList[i][k].val;
                }
              } else if (scope.formObj.formList[i][k].type === "dropdown") {
                formExtraObj[scope.formObj.formList[i][k].name] =
                  scope.formObj.formList[i][k].selected;
              } else {
                if (!(
                    scope.formObj.formList[i][k].isRequired === undefined ||
                    scope.formObj.formList[i][k].isRequired === null
                  ) &&
                  scope.formObj.formList[i][k].isRequired &&
                  (scope.formObj.formList[i][k].val === undefined ||
                    scope.formObj.formList[i][k].val === null ||
                    scope.formObj.formList[i][k].val === "")
                ) {
                  hasNoError = false;
                  errorMsg =
                    scope.formObj.formList[i][k].label + " is not filled in";
                } else {
                  formExtraObj[scope.formObj.formList[i][k].name] =
                    scope.formObj.formList[i][k].val;
                }
              }
              if (
                scope.formObj.formList[i][k].isRequired &&
                !(
                  formExtraObj[scope.formObj.formList[i][k].name] &&
                  (formExtraObj[scope.formObj.formList[i][k].name].length > 0 ||
                    hasOwnPropertyValidate(
                      formExtraObj[scope.formObj.formList[i][k].name]
                    ))
                )
              ) {
                hasNoError = false;
                errorMsg = "Please fill all required field";
              }
            }
          }

          if (!isOverlappedWindows() && hasNoError) {
            if (
              checkIsRequiredValidation("enforcementStartTime") ||
              checkIsRequiredValidation("enforcementEndTime") ||
              checkIsRequiredValidation("enforcementStartTime1") ||
              checkIsRequiredValidation("enforcementEndTime1") ||
              checkIsRequiredValidation("enforcementStartTime2") ||
              checkIsRequiredValidation("enforcementEndTime2")
            ) {
              hasNoError = false;
            } else {
              scope.submitForm()(formExtraObj);
              delete svc.formDetails[scope.formObj.type][scope.formObj.dataId];
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#checkInvalidDuration
         *
         * @description
         * This method is used to check if the duration given in job form fits the existing timewindows or not.
         */
        function checkInvalidDuration() {
          var isInvalid = false;
          if (scope.submitButtonClicked) {
            var duration,
              enforcementStartTime,
              enforcementEndTime,
              enforcementStartTime1,
              enforcementEndTime1,
              enforcementStartTime2,
              enforcementEndTime2;
            var formObj = angular.copy(scope.formObj.formList);
            for (var i = 0, j = formObj.length; i < j; i++) {
              var len = formObj[i].length;
              for (var k = 0; k < len; k++) {
                if (
                  formObj[i][k].name == "duration" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  duration = inToTimeString(scope.formObj.formList[i][k]);
                }

                if (
                  formObj[i][k].name == "enforcementStartTime" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementStartTime = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }
                if (
                  formObj[i][k].name == "enforcementEndTime" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementEndTime = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }

                if (
                  formObj[i][k].name == "enforcementStartTime1" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementStartTime1 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }
                if (
                  formObj[i][k].name == "enforcementEndTime1" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementEndTime1 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }

                if (
                  formObj[i][k].name == "enforcementStartTime2" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementStartTime2 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }
                if (
                  formObj[i][k].name == "enforcementEndTime2" &&
                  (cmnSvc.isObjPresent(formObj[i][k].timeHr) ||
                    cmnSvc.isObjPresent(formObj[i][k].timeMin))
                ) {
                  enforcementEndTime2 = inToTimeString(
                    scope.formObj.formList[i][k]
                  );
                }
              }
            }

            if (duration == "00:00") {
              isInvalid = true;
            }

            var isTimeFormatValidForNewSlot =
              cmnSvc.validateDateTimeFormat(enforcementStartTime, "HH:mm") &&
              cmnSvc.validateDateTimeFormat(enforcementEndTime, "HH:mm");
            var isDurationValidForNewSlot = cmnSvc.isDurationLengthWithinTimeRange(
              enforcementStartTime,
              enforcementEndTime,
              duration
            );
            if (isTimeFormatValidForNewSlot && !isDurationValidForNewSlot) {
              isInvalid = true;
            }

            var isTimeFormatValidForNewSlot1 =
              cmnSvc.validateDateTimeFormat(enforcementStartTime1, "HH:mm") &&
              cmnSvc.validateDateTimeFormat(enforcementEndTime1, "HH:mm");
            var isDurationValidForNewSlot1 = cmnSvc.isDurationLengthWithinTimeRange(
              enforcementStartTime1,
              enforcementEndTime1,
              duration
            );
            if (isTimeFormatValidForNewSlot1 && !isDurationValidForNewSlot1) {
              isInvalid = true;
            }

            var isTimeFormatValidForNewSlot2 =
              cmnSvc.validateDateTimeFormat(enforcementStartTime2, "HH:mm") &&
              cmnSvc.validateDateTimeFormat(enforcementEndTime2, "HH:mm");
            var isDurationValidForNewSlot2 = cmnSvc.isDurationLengthWithinTimeRange(
              enforcementStartTime2,
              enforcementEndTime2,
              duration
            );
            if (isTimeFormatValidForNewSlot2 && !isDurationValidForNewSlot2) {
              isInvalid = true;
            }
          }
          scope.isInvalidDuration = isInvalid;
          return isInvalid;
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#isEmptyValidation
         *
         * @param {object} x Object of the asset field
         *
         * @description
         * To check whether its a blank field or not
         */
        function isEmptyValidation(x) {
          if (scope.submitButtonClicked) {
            return !cmnSvc.isObjPresent(x);
          } else {
            return false;
          }
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#isInvalidTime
         *
         * @param {string} timeHr Contains the hours value
         * @param {string} timeMin Contains the minutes value
         *
         * @description
         * Checks if the format of hour and minute is valid or not, i.e checks for complaince within 24Hours
         */
        function isInvalidTime(timeHr, timeMin) {
          if (!cmnSvc.isObjPresent(timeHr)) {
            timeHr = "00";
          }
          if (!cmnSvc.isObjPresent(timeMin)) {
            timeMin = "00";
          }
          var time =
            cmnSvc.formatTimeFieldWithPadding(timeHr) +
            ":" +
            cmnSvc.formatTimeFieldWithPadding(timeMin);
          if (scope.submitButtonClicked && time !== ":") {
            return !cmnSvc.validateDateTimeFormat(time, "HH:mm");
          } else {
            return false;
          }
        }
        
        /**
         * @ngdoc method
         * @name tsNewJobForm#isTimewindowPresent
         *
         * @param {string} timeHr Contains the hours value
         * @param {string} timeMin Contains the minutes value
         *
         * @description
         * Checks if the time windows are present or not
         */
        function isTimewindowPresent(name, timeHr, timeMin) {
            var isRequired = false;
            var isEnfStarPresent = false,
                isEnfEndPresent = false;
            var isEnfStarPresent1 = false,
                isEnfEndPresent1 = false;
            var isEnfStarPresent2 = false,
                isEnfEndPresent2 = false;

            for (var i = 0, j = scope.formObj.formList.length; i < j; i++) {
                var len = scope.formObj.formList[i].length;
                for (var k = 0; k < len; k++) {
                    if (name == "enforcementStartTime" || name == "enforcementEndTime") {
                        if (scope.formObj.formList[i][k].name == "enforcementStartTime" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfStarPresent = true;
                        }
                        if (scope.formObj.formList[i][k].name == "enforcementEndTime" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfEndPresent = true;
                        }
                        isRequired = isEnfStarPresent || isEnfEndPresent;
                    } else if (name == "enforcementStartTime1" || name == "enforcementEndTime1") {
                        if (scope.formObj.formList[i][k].name == "enforcementStartTime1" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfStarPresent1 = true;
                        }
                        if (scope.formObj.formList[i][k].name == "enforcementEndTime1" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfEndPresent1 = true;
                        }
                        isRequired = isEnfStarPresent1 || isEnfEndPresent1;
                    } else if (name == "enforcementStartTime2" || name == "enforcementEndTime2") {
                        if (scope.formObj.formList[i][k].name == "enforcementStartTime2" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfStarPresent2 = true;
                        }
                        if (scope.formObj.formList[i][k].name == "enforcementEndTime2" &&
                            (cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeHr) || cmnSvc.isObjPresent(scope.formObj.formList[i][k].timeMin))) {
                            isEnfEndPresent2 = true;
                        }
                        isRequired = isEnfStarPresent2 || isEnfEndPresent2;
                    }
                }
            }

            if (scope.submitButtonClicked && isRequired && name != 'duration') {
                if (!cmnSvc.isObjPresent(timeHr) && !cmnSvc.isObjPresent(timeMin)) {
                    return false;
                }
            }
            return true;
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#isTimeslotInPastTime
         *
         * @param {string} timeHr Contains the hours value
         * @param {string} timeMin Contains the minutes value
         *
         * @description
         * Checks if the hour and minute value in enforcement time window is in past time or not.
         */
        function isTimeslotInPastTime(timeHr, timeMin, attrName) {
          var time;
          var enforcementDate = scope.formObj.formList[1][0].val;
          if (
            scope.submitButtonClicked &&
            cmnSvc.isObjPresent(timeHr) &&
            cmnSvc.isObjPresent(timeMin) &&
            cmnSvc.isObjPresent(attrName)
          ) {
            if (moment(enforcementDate, "YYYY-MM-DD").isSame(moment(), "day")) {
              time =
                cmnSvc.formatTimeFieldWithPadding(timeHr) +
                ":" +
                cmnSvc.formatTimeFieldWithPadding(timeMin);
              if (cmnSvc.validateDateTimeFormat(time, "HH:mm")) {
                return moment(time, "HH:mm").isBefore(moment());
              }
            }
          }
          return false;
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#isRequiredCheck
         *
         * @param {string} timeWindowTime Contains the time window slot name
         *
         * @description
         * Checks if a timewindow start value is present then corresponding end value should also be present and vice versa.
         */
        function isRequiredCheck(timeWindowTime) {
          var isRequired = false;
          if (
            timeWindowTime == "enforcementStartTime" ||
            timeWindowTime == "enforcementEndTime"
          ) {
            if (
              (!cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime"]) &&
                cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime"])) ||
              (cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime"]) &&
                !cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime"]))
            ) {
              isRequired = true;
            }
          } else if (
            timeWindowTime == "enforcementStartTime1" ||
            timeWindowTime == "enforcementEndTime1"
          ) {
            if (
              (!cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime1"]) &&
                cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime1"])) ||
              (cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime1"]) &&
                !cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime1"]))
            ) {
              isRequired = true;
            }
          } else if (
            timeWindowTime == "enforcementStartTime2" ||
            timeWindowTime == "enforcementEndTime2"
          ) {
            if (
              (!cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime2"]) &&
                cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime2"])) ||
              (cmnSvc.isObjPresent(scope.misc.job["enforcementStartTime2"]) &&
                !cmnSvc.isObjPresent(scope.misc.job["enforcementEndTime2"]))
            ) {
              isRequired = true;
            }
          }
          if (cmnSvc.isObjPresent(scope.misc.job[timeWindowTime])) {
            isRequired = false;
          }
          return isRequired;
        }
          
        function isValidDate() {
            scope.isDateInvalid = false;
            scope.isPastDate = false;
            var enforcementDate = scope.formObj.formList[1][0].val;
            if (scope.submitButtonClicked && cmnSvc.isObjPresent(enforcementDate)) {
                var isDateFormatValid, isPastDate;
                isDateFormatValid = cmnSvc.validateDateTimeFormat(enforcementDate, "YYYY-MM-DD");
                isPastDate = !cmnSvc.dateRangeValidation(moment(), enforcementDate);

                if (!isDateFormatValid) {
                    scope.isDateInvalid = true;
                } else if (isPastDate) {
                    scope.isPastDate = true;
                }
            }

            return scope.isDateInvalid || scope.isPastDate;
        }

        /**
         * @ngdoc method
         * @name tsNewJobForm#addNewLocation
         *
         * @description
         * This method will register a `ModalFactory` object to open add location form in a modal.
         * This also registers a callback function in `contentScope` to pass the cancel button functionality and location list update functionality.
         */
        function addNewLocation() {
          var newLocationModalObj = new ModalFactory({
            class: "large new-location-modal",
            overlay: true,
            overlayClose: "false",
            template: '<ts-add-location callback-obj="callbackObj" form-type=' +
              scope.formObj.type +
              "></ts-add-location>",
            contentScope: {
              callbackObj: {
                cancelBtn: function () {
                  newLocationModalObj.deactivate();
                  setTimeout(function () {
                    newLocationModalObj.destroy();
                  }, 60);
                },
                updateLocationList: function (locationObj) {
                  scope.misc.locationObj.locationList.push(locationObj);
                  selectLocation(locationObj);
                }
              }
            }
          });
          newLocationModalObj.activate();
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#hasOwnPropertyValidate
         *
         * @param {Object} obj Object that needs to be check
         *
         * @descrption
         * To check whether its a blank object or not
         */
        function hasOwnPropertyValidate(obj) {
          for (var key in obj) {
            if (obj.hasOwnProperty(key)) {
              if (obj[key] != null && obj[key] != undefined && obj[key] != "") {
                return true;
              }
            }
          }
          return false;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#formatCoordsDetails
         *
         * @param {Array} coordsArray Contains the zone coordinates array from map
         *
         * @description
         * It formats the coordinate details from an array to the string format expected by zones API
         */
        function formatCoordsDetails(coordsArray) {
          var coords = "";
          var maxLength;
          angular.forEach(coordsArray, function (value, key) {
            coords +=
              Number(Number(value[0]).toFixed(6)) +
              " " +
              Number(Number(value[1]).toFixed(6)) +
              ",";
          });
          maxLength = coords.length;
          return coords.lastIndexOf(",") == maxLength - 1 ?
            coords.toString().substring(0, maxLength - 1) :
            coords;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#isTimeOverlapped
         *
         * @param {Array} windowArray Contains the time window information
         *
         * @description
         * Checks if the time windows are overlapped or not
         */
        function isTimeOverlapped(windowArray) {
          var tempArrayObj = angular.copy(windowArray);
          tempArrayObj.sort(function (value1, value2) {
            if (!!value1.start &&
              !!value1.end &&
              !!value2.start &&
              !!value2.end
            ) {
              return (
                parseInt(value1.start.replace(":", "")) -
                parseInt(value2.start.replace(":", ""))
              );
            } else if (!value1.start && !value1.end) {
              return 1;
            }
          });

          for (var i = 0; i < tempArrayObj.length - 1; i++) {
            if (!!tempArrayObj[i].start &&
              !!tempArrayObj[i].end &&
              !!tempArrayObj[i + 1].start &&
              !!tempArrayObj[i + 1].end
            ) {
              if (!(
                  parseInt(tempArrayObj[i].end.replace(":", "")) <
                  parseInt(tempArrayObj[i + 1].start.replace(":", ""))
                )) {
                return true;
              }
            }
          }

          return false;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#inToTimeString
         *
         * @param {Object} time Contains the time window information
         *
         * @description
         * Return the time string format
         */
        function inToTimeString(time) {
          return (
            cmnSvc.formatTimeFieldWithPadding(!time.timeHr ? 0 : time.timeHr) +
            ":" +
            cmnSvc.formatTimeFieldWithPadding(!time.timeMin ? 0 : time.timeMin)
          );
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#updateJobDurationForSelectedCarparkLocation
         *
         * @param {Object} objSelected Contains the location info
         *
         * @description
         * It checkes if the passed location object is of type car park, and updates the job duration with associated location duration.
         */
        function updateJobDurationForSelectedCarparkLocation(objSelected) {
          if (
            objSelected.locationTypeId ==
            locationTypeConfig.off_road_car_park ||
            objSelected.locationTypeId == locationTypeConfig.road_side_car_park
          ) {
            outerLoop: for (
              var i = 0, j = scope.formObj.formList.length; i < j; i++
            ) {
              var len = scope.formObj.formList[i].length;
              for (var k = 0; k < len; k++) {
                if (
                  scope.formObj.formList[i][k].name == "duration" &&
                  cmnSvc.isObjPresent(objSelected.duration)
                ) {
                  var convertedDurationInFormat = cmnSvc
                    .minuteToHm(objSelected.duration)
                    .split(":");
                  scope.formObj.formList[i][k].timeHr =
                    convertedDurationInFormat[0];
                  scope.formObj.formList[i][k].timeMin =
                    convertedDurationInFormat[1];
                  break outerLoop;
                }
              }
            }
          }
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#isOverlappedWindows
         *
         * @description
         * Checks overlapping time windows in New Job form.
         */
        var isOverlappedWindows = function () {
          scope.isOverlappedTimeWindows = false;
          if (
            cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime) &&
            cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime) &&
            ((cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime1) &&
                cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime1)) ||
              (cmnSvc.isObjPresent(scope.misc.job.enforcementStartTime2) &&
                cmnSvc.isObjPresent(scope.misc.job.enforcementEndTime2)))
          ) {
            var enforcementWindows = [
              {
                start: scope.misc.job.enforcementStartTime,
                end: scope.misc.job.enforcementEndTime
              },
              {
                start: scope.misc.job.enforcementStartTime1,
                end: scope.misc.job.enforcementEndTime1
              },
              {
                start: scope.misc.job.enforcementStartTime2,
                end: scope.misc.job.enforcementEndTime2
              }
            ];
            if (isTimeOverlapped(enforcementWindows)) {
              scope.isOverlappedTimeWindows = true;
            }
          }
          return scope.isOverlappedTimeWindows;
        };

        var documentClickHandler = function (event) {
          var eventOutsideTarget =
            element[0].querySelector(".locationSearchWrapper input") !=
            event.target;
          if (eventOutsideTarget) {
            $timeout(function () {
              scope.isDropdownAreaHidden = true;
            });
          }
        };


        /**
         * @private
         * @ngdoc method
         * @name tsNewJobForm#init
         *
         * @description
         * Initializes tsNewJobForm directive's controller properties based on initial object.
         */
        function init() {
          $timeout(function () {
            angular
              .element(document)
              .find("body")
              .on("click", documentClickHandler);
            angular
              .element(document)
              .find("aside")
              .on("click", documentClickHandler);

            scope.$on("$destroy", function () {
              angular
                .element(document)
                .find("body")
                .off("click", documentClickHandler);
              angular
                .element(document)
                .find("aside")
                .off("click", documentClickHandler);
            });
          }, 1000);

          cmnSvc.resizeMap();
          scope.isUpdateActionAllowed = !!scope.formObj.permission ?
            scope.formObj.permission :
            true;
          scope.isDropdownAreaHidden = true;
          scope.misc.bodyContainerHeight =
            rootSvc.misc.bodyContainerSize + "px";
          evntSvc.on_bodySizeModified(scope, function () {
            scope.misc.bodyContainerHeight =
              rootSvc.misc.bodyContainerSize + "px";
            scope.$apply();
          });

          if (cmnSvc.isObjPresent(svc.formDetails[scope.formObj.type][scope.formObj.dataId]) == true) {
              scope.formObj = svc.formDetails[scope.formObj.type][scope.formObj.dataId];
              selectLocation(scope.formObj.misc.addressObj);
              svc.formDetails[scope.formObj.type][scope.formObj.dataId].misc = {
                  addressObj: scope.misc.addressObj
              };
              if (
                  cmnSvc.isObjPresent(jobSvc.jobs[scope.formObj.dataId]) &&
                  jobSvc.disableUpdateJobStatusIdList.indexOf(
                      jobSvc.jobs[scope.formObj.dataId].jobStatus.id
                  ) != -1
              ) {
                  scope.disableUpdate = true;
              }
          } else {
              svc.formDetails[scope.formObj.type][scope.formObj.dataId] = scope.formObj;
              svc.formDetails[scope.formObj.type][scope.formObj.dataId].misc = {
                  addressObj: scope.misc.addressObj
              };

            var watchJobStatus = scope.$watch(
              function () {
                return jobSvc.disableUpdate;
              },
              function (newValue, oldValue) {
                if (
                  cmnSvc.isObjPresent(newValue) == true &&
                  newValue &&
                  scope.formObj.type == "job"
                ) {
                  scope.disableUpdate = true;
                  watchJobStatus();
                }
              }
            );
          }
            
            var watchAddress = scope.$watchCollection("formObj.addressObj", function (newValue, oldValue) {
                    if (cmnSvc.isObjPresent(oldValue) == true) {
                        // This means initiailly already have the value
                        scope.misc.addressObj = oldValue;
                        svc.formDetails[scope.formObj.type][scope.formObj.dataId].misc.addressObj = scope.misc.addressObj;
                        selectLocation(scope.misc.addressObj);
                        watchAddress(); // This is to stop watching this watch
                    } else if (cmnSvc.isObjPresent(newValue) == true) {
                        scope.misc.addressObj = newValue;
                        svc.formDetails[scope.formObj.type][scope.formObj.dataId].misc.addressObj = scope.misc.addressObj;
                        selectLocation(scope.misc.addressObj);
                        watchAddress(); // This is to stop watching this watch
                    }
                },
                true
            );

          var watchTimeWindowChanges = scope.$watchGroup(
            ["formObj.formList[2].length", "formObj.formList[3].length"],
            function (newFormValues, oldFormValues, scope) {
              if (
                (scope.formObj.header == "JOB_FORM.UPDATE_MANUAL_JOB" ||
                  scope.formObj.header == "JOB_FORM.MANUAL_JOB") &&
                cmnSvc.isObjPresent(newFormValues)
              ) {
                if (newFormValues[0] == 2) {
                  newTimeSlotCounter = 1;
                  if (newFormValues[1] == 2) {
                    newTimeSlotCounter = 2;
                  }
                  watchTimeWindowChanges();
                }
              }
            }
          );
            
        scope.$watchGroup(
            ["formObj.formList[1][1].timeHr", "formObj.formList[1][1].timeMin", "formObj.formList[1][2].timeHr", "formObj.formList[1][2].timeMin"],
            function (newFormValues) {
                if (scope.submitButtonClicked) {
                    if (scope.isInvalidTimeSlotRange) {
                        scope.isInvalidTimeSlotRange = false
                    }
                }
            }
        );
            
        scope.$watchGroup(
        ["formObj.formList[2][0].timeHr", "formObj.formList[2][0].timeMin", "formObj.formList[2][1].timeHr", "formObj.formList[2][1].timeMin"],
            function (newFormValues) {
                if (scope.submitButtonClicked) {
                    if (scope.isInvalidRangeForNewTimeSlot1) {
                        scope.isInvalidRangeForNewTimeSlot1 = false
                    }
                }
            }
        );
            
        scope.$watchGroup(
        ["formObj.formList[3][0].timeHr", "formObj.formList[3][0].timeMin", "formObj.formList[3][1].timeHr", "formObj.formList[3][1].timeMin"],
            function (newFormValues) {
                if (scope.submitButtonClicked) {
                    if (scope.isInvalidRangeForNewTimeSlot2) {
                        scope.isInvalidRangeForNewTimeSlot2 = false
                    }
                }
            }
        );
            
          getLocations();
        }

        init();
      }
    };
  }
})();
