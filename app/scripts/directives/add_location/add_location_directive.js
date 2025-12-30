/**
 * @ngdoc directive
 * @name tsAddLocation
 * @module directives
 *
 * @requires $timeout
 * @requires commonService
 * @requires tsAddLocationDirectiveService
 * @requires $translate
 * @requires translationHelper
 * @requires configHelper
 *
 * @restrict E
 * @scope
 * @param {String} formType Contains type of form where this directive is being used
 * @param {Object} callbackObj Reference to the function to be executed on ts-add-location modal close and related location list to update
 *
 * @description
 * Directive definition for Add location UI and functionality.
 * Supports to open a form to enter location and lat/long values with a provision of selection in the map.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsAddLocation", tsAddLocation);

  tsAddLocation.$inject = [
    "$timeout",
    "commonService",
    "tsAddLocationDirectiveService",
    "$translate",
    "translationHelper",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name tsAddLocation#tsAddLocation
   *
   * @param {service} $timeout AngularJS's wrapper for window.setTimeout
   * @param {service} commonService Contains common utility service functions.
   * @param {service} tsAddLocationDirectiveService Contains service functions that facilitate API interactions for tsAddLocation directive
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   *
   * @description
   * Directive definition for Add location UI and functionality.
   * Supports to open a form to enter location and lat/long values with a provision of selection in the map.
   * The directive has to be configured with these pre-determined values corresponding to job.
   *
   * @returns {Object} Object containing the directive definition for tsAddLocation
   */
  function tsAddLocation(
    $timeout,
    commonService,
    tsAddLocationDirectiveService,
    $translate,
    translationHelper,
    configHelper
  ) {
    return {
      restrict: "E",
      scope: {
        formType: "@",
        callbackObj: "&"
      },
      templateUrl: "views/directives/add_location/add_location.directive.html",
      link: function(scope) {
        scope.close = close;
        scope.save = save;
        scope.isEmptyValidation = isEmptyValidation;
        scope.isValidInput = isValidInput;
        scope.resetDraw = resetDraw;
        scope.getCoordsVal = getCoordsVal;
        scope.showOnMap = showOnMap;

        scope.openEepCarParkConfirmModal = openEepCarParkConfirmModal;
        scope.saveLocationObj = saveLocationObj;
        var eepCarParkConfirmModal = {};
        /* ======================================== Var ==================================================== */
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        scope.location = {
          name: "",
          lat: "",
          lon: ""
        };
        scope.coordinateInfo = [];
        var submitButtonClicked = false;
        var hasClickedViewOnMap = false;

        /* ======================================== Services =============================================== */
        var svc = tsAddLocationDirectiveService;
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsAddLocation#close
         *
         * @description
         * This function calls the reference of modal close function to close the modal
         */
        function close() {
          scope.callbackObj().cancelBtn();
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#openEepCarParkConfirmModal
         * @param {obj} locationObj Location Object which will be used for new location creation
         * @description
         * Open a modal popup confirmation for EEP Carpark
         */
        function openEepCarParkConfirmModal(locationObj) {
          var eepCarParkConfirmModalObj = {
            icon: "icon-circle-with-tick",
            iconClass: "createJobIcon",
            msgHeader: "Create Location: " + locationObj.name,
            showCheckbox: true,
            checkboxValue: false,
            checkboxMsg: currentLangObj.ENFORCEMENT_LOCATIONS.EEP_CARPARK_CONFIRMATION_MSG,
            textInput: {
              placeholder: currentLangObj.ENFORCEMENT_LOCATIONS.EEP_CARPARK_CODE_INPUT_PLACEHOLDER,
              value: "",
              maxlen: 5
            },
            error_message: currentLangObj.ENFORCEMENT_LOCATIONS.EEP_CODE_ERROR_MSG,
            okBtnClicked: false, // If this is true then only the validation of code will executed.
            eepCodeValidation: function(x) {
              // Return true for invalid/ false for valid
              if (this.okBtnClicked) {
                // This will validate the length of the code. Currently allowed upto 5characters and only numbers are allowed
                if (x.length > this.textInput.maxlen) {
                  return true;
                } else {
                  // After matching 4 digits, it is checking the code contains any alphabets or not. This will return false if it not contains any alphabets
                  if (x.match(/^[0-9]+$/) != null) {
                    if (x > 0 && x <= 65535) {
                      return false;
                    } else {
                      return true;
                    }
                  } else {
                    return true;
                  }
                }
              }
            },
            btnList: [
              {
                icon: "icon-circle-with-cross",
                label: "No",
                class: "btn btnSecondary",
                fn: function() {
                  eepCarParkConfirmModal.deactivate();
                  setTimeout(function() {
                    eepCarParkConfirmModal.destroy();
                  }, 60);
                }
              },
              {
                icon: "icon-circle-with-tick",
                label: "Yes",
                class: "btn btnPrimary",
                fn: function() {
                  eepCarParkConfirmModalObj.okBtnClicked = true
                  
                  // This flag will maintain the validation of the location object
                  var saveLocationFlag = false

                  if (eepCarParkConfirmModalObj.checkboxValue) {
                    if (cmnSvc.isObjPresent(eepCarParkConfirmModalObj.textInput.value) && !eepCarParkConfirmModalObj.eepCodeValidation(eepCarParkConfirmModalObj.textInput.value)) {
                      locationObj['location_type_id'] = configHelper.locationTypeCode.eep_carpark

                      // Take the EEP code from the user input and add it to the location object
                      locationObj['code'] = eepCarParkConfirmModalObj.textInput.value
                      saveLocationFlag = true
                    }
                  } else {
                    locationObj['location_type_id'] = configHelper.locationTypeCode.misc_locations
                    saveLocationFlag = true
                  }

                  // If location object is valid, it save the location.
                  // Validation Condition 1: EEP Checked and code present.
                  // Valudation Condition 2: EEP Unchecked. 
                  if (saveLocationFlag) {
                    saveLocationObj(locationObj);

                    setTimeout(function() {
                      eepCarParkConfirmModal.destroy();
                    }, 60);
                  }
                }
              }
            ],
          };

          eepCarParkConfirmModal = cmnSvc.openModal("confirmationWithInput", eepCarParkConfirmModalObj);
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#saveLocationObj
         * @param {obj} locationObj Location Object which will be used for new location creation
         * @description
         * Saves the newly entered location details in the server. Upon successful creation the location list in the form will be updated with newly created location information.
         */
        function saveLocationObj(locationObj) {
          cmnSvc.loadingMode(true);
          svc.createLocationSvc(locationObj).then(
            function(response) {
              cmnSvc.loadingMode(false);
              locationObj.id = response.data.id;
              scope.callbackObj().updateLocationList(locationObj);
              close();
              var dataObj = {
                msgList: [
                  "Congratulations!",
                  locationObj.name + " created successfully"
                ],
                okBtn: function() {}
              };
              cmnSvc.openModal("success", undefined, dataObj);
            },
            function(err) {
              cmnSvc.loadingMode(false);
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#save
         *
         * @description
         * Saves the newly entered location details in the server. Upon successful creation the location list in the form will be updated with newly created location information.
         */
        function save() {
          submitButtonClicked = true;
          if (
            cmnSvc.isObjPresent(scope.location.name) &&
            cmnSvc.isObjPresent(scope.location.lat) &&
            cmnSvc.isObjPresent(scope.location.lon) &&
            !isNaN(scope.location.lat) &&
            !isNaN(scope.location.lon) &&
            (scope.location.lat >= -90 && scope.location.lat <= 90) &&
            (scope.location.lon >= -180 && scope.location.lon <= 180)
          ) {
            var locationObj = {
              name: scope.location.name.toUpperCase(),
              location_type_id:
                scope.formType == "job"
                  ? configHelper.locationTypeCode.misc_locations
                  : configHelper.locationTypeCode.base_depot,
              latitude: Number(Number(scope.location.lat)).toFixed(6),
              longitude: Number(Number(scope.location.lon)).toFixed(6),
              geometry:
                "POINT(" +
                Number(Number(scope.location.lon)).toFixed(6) +
                " " +
                Number(Number(scope.location.lat)).toFixed(6) +
                ")"
            };

            // For intranet (lta company) will not take confirmation about eep carpark
            // For collab (hdb & ura) will take confirmation about eep carpark and then save the location 
            // Only EEP carpark modal will be displayed from job form
            if (localStorage.companyAcronym == "lta") {
              saveLocationObj(locationObj);
            } else {
              if (scope.formType == 'job') {
                openEepCarParkConfirmModal(locationObj);
              } else {
                saveLocationObj(locationObj);
              }
            }            
          }
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#isEmptyValidation
         *
         * @param {String} x Contains the value of the attribute
         *
         * @description
         * This function checks if user has clicked on submit button or not, and performs checks on the form fields to check
         * if the fields have been filled up or not.
         */
        function isEmptyValidation(x) {
          if (submitButtonClicked) {
            return !cmnSvc.isObjPresent(x);
          } else {
            return false;
          }
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#isValidInput
         *
         * @param {String} x Contains the value of the attribute
         * @param {String} type Contains the type of value i.e latitude or longitude
         *
         * @description
         * This function checks if user has clicked on submit button or not, and performs checks on the form fields to check
         * if the fields are numeric or not, and if lat lon lies within the range between -180 to 180 and -90 to 90 or not.
         */
        function isValidInput(x, type) {
          if (submitButtonClicked || hasClickedViewOnMap) {
            var isValidLat = true,
              isValidLon = true;
            var isNaNumber = isNaN(x);
            if (type == "lat" && !isNaNumber) {
              if (x >= -90 && x <= 90) {
                isValidLat = true;
              } else {
                isValidLat = false;
              }
            }

            if (type == "lon" && !isNaNumber) {
              if (x >= -180 && x <= 180) {
                isValidLon = true;
              } else {
                isValidLon = false;
              }
            }
            return isNaNumber || !isValidLat || !isValidLon;
          } else {
            return false;
          }
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#resetDraw
         *
         * @description
         * Upon click on RESET button on the map, this will broadcast an event to reset drawings on the map.
         */
        function resetDraw() {
          scope.$broadcast("reset_point_drawing");
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#getCoordsVal
         *
         * @param {Array} coordinateList Contains the array of co-ordinates of type POINT geometry
         *
         * @description
         * This function parses the co-ordinate list and populates related latitude and longitude value.
         */
        function getCoordsVal(coordinateList) {
          if (
            cmnSvc.isObjPresent(coordinateList) &&
            cmnSvc.isValidLonLat(coordinateList[0], coordinateList[1])
          ) {
            scope.location.lon = Number(Number(coordinateList[0]).toFixed(6));
            scope.location.lat = Number(Number(coordinateList[1]).toFixed(6));
          } else {
            scope.location.lat = "";
            scope.location.lon = "";
          }
        }

        /**
         * @ngdoc method
         * @name tsAddLocation#showOnMap
         *
         * @description
         * This will populate latitude and longitude information in the array, to pass the details to `tsMapPoint` directive.
         */
        function showOnMap() {
          hasClickedViewOnMap = true;
          scope.coordinateInfo = [];
          if (
            cmnSvc.isObjPresent(scope.location.lat) &&
            cmnSvc.isObjPresent(scope.location.lon) &&
            cmnSvc.isValidLonLat(scope.location.lon, scope.location.lat)
          ) {
            var watcherUniqueTimeStamp = new Date().getTime();
            scope.coordinateInfo.push(
              Number(Number(scope.location.lon)).toFixed(6)
            );
            scope.coordinateInfo.push(
              Number(Number(scope.location.lat)).toFixed(6)
            );
            scope.coordinateInfo.push(watcherUniqueTimeStamp);
          }
        }
      }
    };
  }
})();
