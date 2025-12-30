/**
 * @ngdoc directive
 * @name tsNewAssetForm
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
 * Directive definition for tsNewAssetForm.
 * Provides a generic for with with fields which are to be shown as per the data of the form object.
 * The directive has to be configured with these pre-determined values corresponding to the form which is to be shown.
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsNewAssetForm", tsNewAssetForm);

  tsNewAssetForm.$inject = [
    "eventsService",
    "rootService",
    "sessionService",
    "commonService",
    "newAssetFormDirectiveService",
    "mevService",
    "FoundationApi",
    "$translate",
    "translationHelper",
    "$stateParams",
    "$timeout",
    "ModalFactory",
    "configHelper"
  ];

  /**
   * @ngdoc method
   * @name tsNewAssetForm#tsNewAssetForm
   *
   * @param {service} eventsService Contains service functions to use custom events.
   * @param {service} rootService Contains service functions that facilitate saving and retrieving session variables.
   * @param {service} sessionService Contains service functions that facilitate API interactions related to tags
   * @param {service} commonService Contains common utility service functions.
   * @param {service} newAssetFormDirectiveService Contains service functions that facilitate API interactions for tsNewAssetForm directive.
   * @param {service} mevService Contains service functions related to MEV.
   * @param {service} FoundationApi Contains service functions related to Foundation.
   * @param {service} $translate Contains angular service functions that faciliate the translation of strings.
   * @param {service} translationHelper Contains service functions that provides translation type and value of translated strings.
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} $timeout Built in service by Angular to provide setTimeout support
   * @param {service} ModalFactory Contains service functions that facilitate Foundation popup utility.
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   *
   * @description
   * Defines the element directive `tsNewAssetForm` to provide form fields and processing the form data like editing and prefilling the data.
   *
   * @returns {Object} Object containing the directive definition for tsNewAssetForm
   */
  function tsNewAssetForm(
    eventsService,
    rootService,
    sessionService,
    commonService,
    newAssetFormDirectiveService,
    mevService,
    FoundationApi,
    $translate,
    translationHelper,
    $stateParams,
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
      templateUrl:
        "views/directives/new_asset_form/new_asset_form.directive.html",
      link: function(scope, element) {
        scope.selectRadioBtn = selectRadioBtn;
        scope.removeTagFromList = removeTagFromList;
        scope.tagSelectedFromPopup = tagSelectedFromPopup;
        scope.tagInfoUpdated = tagInfoUpdated;
        scope.addNotes = addNotes;
        scope.editNote = editNote;
        scope.cancelEditNote = cancelEditNote;
        scope.updateNote = updateNote;
        scope.removeNotes = removeNotes;
        scope.submitFormCreated = submitFormCreated;
        scope.cancelEdit = cancelEdit;
        scope.clearNote = clearNote;
        scope.saveZoneData = saveZoneData;
        scope.clearZoneInfo = clearZoneInfo;
        scope.selectLocation = selectLocation;
        scope.search = search;
        scope.openDropdown = openDropdown;
        scope.resetDraw = resetDraw;
        scope.openZoneEditModal = openZoneEditModal;
        scope.updateZoneInfo = updateZoneInfo;
        scope.addNewLocation = addNewLocation;
        scope.imageOrientation = imageOrientation;
        scope.checkFileType = checkFileType;

        /* ======================================== Var ==================================================== */
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        scope.misc = {
          notesList: [],
          phoneNumber: {},
          addressObj: {
            id: "",
            name: ""
          },
          noteObj: {},
          bodyContainerHeight: rootService.misc.bodyContainerSize, // In pixel
          tsForm: {}, // To hold the form
          zoneModalObj: {}, // To hold the zone obj from the new/edit zone modal - to be assigned to asset
          locationObj: {
              locationSearch: ""
          },
          job: {}
        };
        scope.misc.locationObj.locationList = [];
        scope.misc.locationObj.placeholder =
          currentLangObj.ASSETS.MISC.BASE_LOCATION_INPUT_PLACEHOLDER;
        scope.tsFormObj = {}; // To hold form input obj
        scope.submitButtonClicked = false;
        scope.editZoneMode = false;
        scope.saveZoneBtnClicked = false;

        scope.isUpdateActionAllowed = true;
        scope.defaultImageUrl =
          SDMS.basePath + "/ng-assets/profilePhotos/placeholderPhoto.png";
        scope.isPotrait = true;

        scope.misc.errorUpload = false;
        scope.invalidFiles = [];

        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        var newTimeSlotCounter = 0;
        var zoneDataToCompare = [];
        var locationTypeConfig = configHelper.locationTypeCode;
        var locationSelection = {
          prevLocation: "",
          currentLocation: ""
        };
        var userSelectedZone = '';

        /* ======================================== Services =============================================== */
        var svc = newAssetFormDirectiveService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        var evntSvc = eventsService;
        var mevSvc = mevService;
        var sessionSvc = sessionService;

        
        scope.$watch('invalidFiles', function (invalidFiles) {
          if (invalidFiles != null && !angular.isArray(invalidFiles)) {
            $timeout(function () {scope.invalidFiles = [invalidFiles];});
          }
        });

        /* ======================================== Public Methods ========================================= */
         /**
         * @ngdoc method
         * @name tsNewAssetForm#checkFileType
         *
         * @description
         * It function to validate file type for upload
         */
        function checkFileType(obj_file){
          if(cmnSvc.isObjPresent(obj_file[0].$error)){
            scope.misc.errorUpload = true;
          }else{
            scope.misc.errorUpload = false;
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#imageOrientation
         *
         * @description
         * It call isPotrait function from common service and set the value to isPotrait
         */
        function imageOrientation(imgUri) {
          if (imgUri.$ngfDataUrl) {
            cmnSvc.isPotrait(imgUri.$ngfDataUrl).then(function(rs) {
              scope.isPotrait = rs;
            });
          } else {
            cmnSvc.isPotrait(imgUri).then(function(rs) {
              scope.isPotrait = rs;
            });
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#clearNote
         *
         * @description
         * Clears any new notes created
         */
        function clearNote() {
          scope.misc.noteObj.notes = "";
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#openZoneEditModal
         *
         * @param {Object} zoneInfo Contains the zone details to be edited
         *
         * @description
         * It opens the modal to edit the zones, and resets any existing details if there is any. It broadcasts the 'update_zone_info' event to show the map with existing zone info.
         */
        function openZoneEditModal(zoneInfo, dropdownSelected) {
          cmnSvc.loadingMode(true);
          if (cmnSvc.isObjPresent(zoneInfo)) {
            cmnSvc.loadingMode(false);
            userSelectedZone = dropdownSelected;
            scope.editZoneMode = true;
            FoundationApi.publish("dialogModalCreateZone", "open");
            cmnSvc.resizeMap();
            resetDraw();
            zoneDataToCompare = zoneInfo;
            scope.misc.zoneModalObj.id = zoneInfo.id;
            scope.misc.zoneModalObj.name = zoneInfo.name;
            scope.misc.zoneModalObj.description = zoneInfo.description;
            scope.misc.zoneModalObj.geometry = zoneInfo.geometry;
            var eventObj = {
              geometry: zoneInfo.geometry,
              zoneEdit: true
            };
            scope.$broadcast("update_zone_info", eventObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#updateZoneInfo
         *
         * @param {Object} zoneInfo Contains the zone details to be edited
         *
         * @description
         * The method is called when zone dropdown selected value is changed. It broadcasts the 'update_zone_info' event to show the map with existing zone info.
         */
        function updateZoneInfo(zoneInfo) {
          if (cmnSvc.isObjPresent(zoneInfo)) {
            var eventObj = {
              geometry: zoneInfo.geometry
            };
            scope.$broadcast("update_zone_info", eventObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#resetDraw
         *
         * @description
         * It broadcasts the 'reset_polygon_drawing' event to remove the existing polygon drawings from map.
         */
        function resetDraw() {
          scope.$broadcast("reset_polygon_drawing");
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#clearZoneInfo
         *
         * @description
         * It resizes the map to show in the modal, clears the existing zone info from modal and calls resetDraw() function.
         */
        function clearZoneInfo() {
          cmnSvc.resizeMap();
          scope.editZoneMode = false;
          scope.misc.zoneModalObj.name = "";
          scope.misc.zoneModalObj.description = "";
          scope.drawZone = false;
          scope.saveZoneBtnClicked = false;
          resetDraw();
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#openDropdown
         *
         * @description
         * Opens the dropdown containing the list of locations.
         */
        function openDropdown() {
          scope.isDropdownAreaHidden = !scope.isDropdownAreaHidden;
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#search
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
         * @name tsNewAssetForm#selectLocation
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
            if (
              !cmnSvc.isObjPresent(locationSelection.prevLocation) &&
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
            scope.isDropdownAreaHidden = true;
            scope.misc.locationObj.locationSearch =
              cmnSvc.isObjPresent(objSelected) &&
              cmnSvc.isObjPresent(objSelected.name)
                ? objSelected.name
                : "";
            var eventObj = {
              geometry: scope.misc.addressObj
            };
            scope.$broadcast("update_location_info", eventObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#getLocations
         *
         * @description
         * Fetches the locations and assigns the location to the location object in scope.
         */
        function getLocations() {
          var locationTypeObj = {};
          //When we are in Job page we need to show all the locations except base locations
          if (scope.formObj.type != "job") {
            locationTypeObj = {
              enf_type: "base_location",
              fields: "id,name,latitude,longitude,location_type"
            };
          }

          svc.getLocationsSvc(locationTypeObj).then(
            function(rs) {
              scope.misc.locationObj.locationList = rs;
            },
            function(err) {}
          );
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isValidLocation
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
              var i = 0;
              i <= scope.misc.locationObj.locationList.length - 1;
              i++
            ) {
              if (scope.misc.locationObj.locationList[i].name.toLowerCase() === locationName.toLowerCase()) {
                return true;
              }
            }
          }

          return false;
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#removeNotes
         *
         * @param {integer} index Index of note to be removed from the list
         *
         * @description
         * Remove particular Note based on index
         */
        function removeNotes(index) {
          var dataObj = {
            msgList: [currentLangObj.JOB_FORM.DELETION_CONFIRMATION_MESSAGE],
            yesBtn: function() {
              var removedNoteObj = scope.misc.notesList[index];
              cmnSvc.loadingMode(true);
              svc.deleteNoteSvc(removedNoteObj.id).then(
                function(response) {
                  cmnSvc.loadingMode(false);
                  scope.misc.notesList.splice(index, 1);
                  var dataObj = {
                    msgList: [
                      "Congratulations!",
                      "Note #" + response.data + " removed successfully"
                    ]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      cmnSvc.isObjPresent(err.data)
                        ? err.data.join()
                        : JSON.parse(JSON.stringify(err.message))
                    ],
                    okBtn: function() {}
                  };
                  cmnSvc.openModal("error", undefined, dataObj);
                }
              );
            },
            noBtn: function() {}
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#addNotes
         *
         * @description
         * Adds new note object to the notes list of asset.
         */
        function addNotes() {
          if (cmnSvc.isObjPresent(scope.misc.noteObj.notes)) {
            var tmpObj = {
              id: cmnSvc.getUUID(),
              message: angular.copy(scope.misc.noteObj.notes),
              createdBy: sessionSvc.userData.username,
              createdAt: Date.now()
            };

            if (cmnSvc.isObjPresent(scope.formObj.isEdit) == true) {
              scope.misc.notesList.unshift(tmpObj);
            }
            //Reset the add note section
            angular.copy({}, scope.misc.noteObj);

            var noteObj = {
              notable_id: scope.formObj.dataId,
              notable_type: scope.formObj.type,
              message: tmpObj.message
            };

            cmnSvc.loadingMode(true);
            svc.addNoteSvc(noteObj).then(
              function(response) {
                cmnSvc.loadingMode(false);
                for (
                  var i = 0, length = scope.misc.notesList.length;
                  i < length;
                  i++
                ) {
                  if (scope.misc.notesList[i].id == tmpObj.id) {
                    scope.misc.notesList[i].id = response.data.id;
                  }
                }
                var dataObj = {
                  msgList: [
                    "Congratulations!",
                    "Note #" + response.data.id + " created successfully"
                  ]
                };
                cmnSvc.openModal("success", undefined, dataObj);
              },
              function(err) {
                cmnSvc.loadingMode(false);
                for (var i = scope.misc.notesList.length; i > 0; i--) {
                  if (scope.misc.notesList[i].id == tmpObj.id) {
                    //Delete the already added temp note object
                    scope.misc.notesList.splice(i, 1);
                  }
                }
                cmnSvc.processErrorAndShowModal(err);
              }
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#editNote
         *
         * @param {integer} index Index of note to be edited from the list
         *
         * @description
         * Note is activated with edit features like showing window to change the note text.
         */
        function editNote(index) {
          if (
            cmnSvc.isObjPresent(index) &&
            cmnSvc.isObjPresent(scope.misc.notesList[index])
          ) {
            scope.misc.notesList[index].isEditMode = true;
            scope.misc.notesList[index].copyOfOriginalMessage = angular.copy(
              scope.misc.notesList[index].message
            );
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#cancelEditNote
         *
         * @param {integer} index Index of note to be edited from the list
         *
         * @description
         * Cancels the editing operation on the note.
         */
        function cancelEditNote(index) {
          if (
            cmnSvc.isObjPresent(index) &&
            cmnSvc.isObjPresent(scope.misc.notesList[index])
          ) {
            scope.misc.notesList[index].message =
              scope.misc.notesList[index].copyOfOriginalMessage;
            delete scope.misc.notesList[index].isEditMode;
            delete scope.misc.notesList[index].copyOfOriginalMessage;
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#updateNote
         *
         * @param {integer} index Index of note to be updated from the list
         *
         * @description
         * Changes edit view of note to default view mode.
         */
        function updateNote(index) {
          var noteId = scope.misc.notesList[index].id;
          var noteObj = {
            notable_id: scope.formObj.dataId,
            notable_type: scope.formObj.type,
            message: scope.misc.notesList[index].message
          };

          cmnSvc.loadingMode(true);
          svc.updateNoteSvc(noteObj, noteId).then(
            function(response) {
              cmnSvc.loadingMode(false);
              delete scope.misc.notesList[index].isEditMode;
              delete scope.misc.notesList[index].copyOfOriginalMessage;

              var dataObj = {
                msgList: [
                  "Congratulations!",
                  "Note #" + response.data.id + " updated successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);
            },
            function(err) {
              cmnSvc.loadingMode(false);
              scope.misc.notesList[index].message =
                scope.misc.notesList[index].copyOfOriginalMessage;
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#tagSelectedFromPopup
         *
         * @param {object} tagObj Object of Tag details
         * @param {integer} index Index of Tag
         * @param {integer} parentIndex Index of parent Row of Tag
         *
         * @description
         * Select a particular Tag from popup and add selected tag to tag list or remove tagObj from tag list
         */
        function tagSelectedFromPopup(tagObj, index, parentIndex) {
          if (tagObj.isSelected) {
            scope.formObj.formList[parentIndex][index].tagList.list.push(
              tagObj
            );
          } else {
            removeTagFromList(tagObj, index, parentIndex);
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#tagInfoUpdated
         *
         * @param {object} tagObj Object of Tag details
         * @param {string} action Contains action name performed on the tag
         * @param {integer} index Index of Tag
         * @param {integer} parentIndex Index of parent Row of Tag
         *
         * @description
         * As per the action performed in the tag list the asset form list will be updated. In case of edit the edited
         * new value will be updated for that tag, similarly in case of delete the tag details will be removed from list.
         */
        function tagInfoUpdated(tagObj, action, index, parentIndex) {
          if (action == "edit") {
            scope.formObj.formList[parentIndex][index].tagList.list.forEach(
              function(obj) {
                if (obj.id == tagObj.id) {
                  obj.name = tagObj.name;
                }
              }
            );
          } else if (action == "delete") {
            var tagIndex = scope.formObj.formList[parentIndex][
              index
            ].tagList.list.findIndex(function(obj) {
              return obj.id == tagObj.id;
            });
            if (tagIndex >= 0) {
              scope.formObj.formList[parentIndex][index].tagList.list.splice(
                tagIndex,
                1
              );
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#removeTagFromList
         *
         * @param {object} tagObj Object of Tag details
         * @param {integer} index Index of Tag
         * @param {integer} parentIndex Index of parent Row of Tag
         *
         * @description
         * Removes tag from list
         */
        function removeTagFromList(tagObj, index, parentIndex) {
          for (
            var i = 0,
              j =
                scope.formObj.formList[parentIndex][index].tagList.list.length;
            i < j;
            i++
          ) {
            if (
              scope.formObj.formList[parentIndex][index].tagList.list[i]
                .name === tagObj.name
            ) {
              scope.formObj.formList[parentIndex][index].tagList.list.splice(
                i,
                1
              );
              break;
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#selectRadioBtn
         *
         * @param {string} name Name of radio button to be selected
         * @param {string} val Value to be set to the radio button field
         *
         * @description
         * It selects the radio button whose name is matched and selects and deselects that radio button as per the value provided.
         */
        function selectRadioBtn(name, val) {
          var length = 0;
          specialLabel: for (
            var i = 0, j = scope.formObj.formList.length;
            i < j;
            i++
          ) {
            length = scope.formObj.formList[i].length;
            for (var k = 0; k < length; k++) {
              if (name === scope.formObj.formList[i][k].name) {
                scope.formObj.formList[i][k].contents.forEach(function(
                  element
                ) {
                  if (element.val == val) {
                    element.isSelected = true;
                  } else {
                    element.isSelected = false;
                  }
                });
                break specialLabel;
              }
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#submitTheForm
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
         * @name tsNewAssetForm#cancelEdit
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
            yesBtn: function() {
              if (scope.formObj.type == "mev") {
                rootSvc.goToPage(
                  "root.mev_detail",
                  1,
                  scope.formObj.dataId,
                  scope.formObj.dataId,
                  true
                );
              } else if (scope.formObj.type == "eht") {
                rootSvc.goToPage(
                  "root.eht_detail",
                  1,
                  scope.formObj.dataId,
                  scope.formObj.dataId,
                  true
                );
              } else if (scope.formObj.type == "fieldOperator") {
                rootSvc.goToPage(
                  "root.fieldOperator_detail",
                  1,
                  scope.formObj.dataId,
                  scope.formObj.dataId,
                  true
                );
              }
            },
            noBtn: function() {}
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#submitFormCreated
         *
         * @description
         * This method is used to pass the asset form object to corresponding asset submit method in controller
         */
        function submitFormCreated() {
          scope.submitButtonClicked = true;
          var formExtraObj = {};
          var hasNoError = true;
          var errorMsg = "";
          for (var key in scope.misc.phoneNumber) {
            if (scope.misc.phoneNumber.hasOwnProperty(key)) {
              formExtraObj[key] =
                scope.misc.phoneNumber[key].countryCode +
                "-" +
                scope.misc.phoneNumber[key].number;
            }
          }

          for (var i = 0, j = scope.formObj.formList.length; i < j; i++) {
            var len = scope.formObj.formList[i].length;
            for (var k = 0; k < len; k++) {
              if (scope.formObj.formList[i][k].type === "tag") {
                if (
                  !(
                    scope.formObj.formList[i][k].isRequired === undefined ||
                    scope.formObj.formList[i][k].isRequired === null
                  ) &&
                  scope.formObj.formList[i][k].isRequired &&
                  (scope.formObj.formList[i][k].tagList.list === undefined ||
                    scope.formObj.formList[i][k].tagList.list === null)
                ) {
                  hasNoError = false;
                  errorMsg = "No tags are chosen. Please choose at least 1";
                } else {
                  formExtraObj[scope.formObj.formList[i][k].name] = [];
                  scope.formObj.formList[i][k].tagList.list.forEach(function(
                    e1
                  ) {
                    var tmpArr = [];
                    tmpArr[0] = e1.id;
                    tmpArr[1] = e1.name;
                    formExtraObj[scope.formObj.formList[i][k].name].push(
                      tmpArr
                    );
                  });
                }
              } else if (scope.formObj.formList[i][k].type === "notes") {
                if (
                  !(
                    scope.formObj.formList[i][k].isRequired === undefined ||
                    scope.formObj.formList[i][k].isRequired === null
                  ) &&
                  scope.formObj.formList[i][k].isRequired &&
                  (scope.misc.notesList === undefined ||
                    scope.misc.notesList === null)
                ) {
                  hasNoError = false;
                  errorMsg = "No notes are written. Please provide at least 1";
                } else {
                  formExtraObj[scope.formObj.formList[i][k].type] =
                    scope.misc.notesList;
                }
              } else if (scope.formObj.formList[i][k].type === "twoRadioBtn") {
                scope.formObj.formList[i][k].contents.forEach(function(
                  contentElement
                ) {
                  if (contentElement.isSelected) {
                    formExtraObj[scope.formObj.formList[i][k].name] =
                      contentElement.val;
                  }
                });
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
              } else if (scope.formObj.formList[i][k].type === "phoneNumber") {
                var mobNo =
                  scope.misc.phoneNumber[scope.formObj.formList[i][k].name];
                if (
                  cmnSvc.isObjPresent(mobNo) &&
                  cmnSvc.isObjPresent(mobNo.countryCode) &&
                  cmnSvc.isObjPresent(mobNo.number) &&
                  !isNaN(mobNo.number)
                ) {
                  if (
                    scope.misc.phoneNumber[scope.formObj.formList[i][k].name]
                      .number &&
                    scope.misc.phoneNumber[
                      scope.formObj.formList[i][k].name
                    ].number.toString().length < 8
                  ) {
                    hasNoError = false;
                    errorMsg =
                      scope.formObj.formList[i][k].label +
                      " is minimum 8 digits";
                    break;
                  }
                } else if (scope.formObj.formList[i][k].isRequired == true) {
                  hasNoError = false;
                  break;
                }
              } else if (scope.formObj.formList[i][k].type === "table") {
                if (scope.formObj.formList[i][k].name === "workingHours") {
                  scope.formObj.formList[i][k].contents.forEach(function(
                    hourElem
                  ) {
                    if (
                      cmnSvc.isObjPresent(hourElem.startTimeHour) ||
                      cmnSvc.isObjPresent(hourElem.startTimeMins)
                    ) {
                      hourElem.startTimeHour = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.startTimeHour
                      );
                      hourElem.startTimeMins = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.startTimeMins
                      );
                      hourElem.startTime =
                        hourElem.startTimeHour + ":" + hourElem.startTimeMins;
                    }

                    if (
                      cmnSvc.isObjPresent(hourElem.endTimeHour) ||
                      cmnSvc.isObjPresent(hourElem.endTimeMins)
                    ) {
                      hourElem.endTimeHour = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.endTimeHour
                      );
                      hourElem.endTimeMins = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.endTimeMins
                      );
                      hourElem.endTime =
                        hourElem.endTimeHour + ":" + hourElem.endTimeMins;
                    }

                    if (
                      cmnSvc.isObjPresent(hourElem.breakStartHour) ||
                      cmnSvc.isObjPresent(hourElem.breakStartMins)
                    ) {
                      hourElem.breakStartHour = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakStartHour
                      );
                      hourElem.breakStartMins = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakStartMins
                      );
                      hourElem.breakStart =
                        hourElem.breakStartHour + ":" + hourElem.breakStartMins;
                    }

                    if (
                      cmnSvc.isObjPresent(hourElem.breakEndHour) ||
                      cmnSvc.isObjPresent(hourElem.breakEndMins)
                    ) {
                      hourElem.breakEndHour = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakEndHour
                      );
                      hourElem.breakEndMins = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakEndMins
                      );
                      hourElem.breakEnd =
                        hourElem.breakEndHour + ":" + hourElem.breakEndMins;
                    }

                    if (
                      cmnSvc.isObjPresent(hourElem.breakDurationHour) ||
                      cmnSvc.isObjPresent(hourElem.breakDurationMins)
                    ) {
                      hourElem.breakDurationHour = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakDurationHour
                      );
                      hourElem.breakDurationMins = cmnSvc.formatTimeFieldWithPadding(
                        hourElem.breakDurationMins
                      );
                      hourElem.breakDuration =
                        hourElem.breakDurationHour +
                        ":" +
                        hourElem.breakDurationMins;
                    }
                  });

                  formExtraObj[scope.formObj.formList[i][k].name] =
                    scope.formObj.formList[i][k].contents;
                }
              } else {
                if (
                  !(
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

          if (hasNoError) {
            scope.submitForm()(formExtraObj);
            delete svc.formDetails[scope.formObj.type][scope.formObj.dataId];
          }
        }

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isEmptyValidation
         *
         * @param {object} x Object of the asset field
         *
         * @description
         * To check whether its a blank field or not
         */
        scope.isEmptyValidation = function(x) {
          if (scope.submitButtonClicked) {
            return !cmnSvc.isObjPresent(x);
          } else {
            return false;
          }
        };

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isEmptyZoneInfo
         *
         * @param {object} x Object of the zone field
         *
         * @description
         * To check whether its a blank field or not
         */
        scope.isEmptyZoneInfo = function(x) {
          if (scope.saveZoneBtnClicked) {
            return !cmnSvc.isObjPresent(x);
          } else {
            return false;
          }
        };

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isInvalidTime
         *
         * @param {string} timeHr Contains the hours value
         * @param {string} timeMin Contains the minutes value
         *
         * @description
         * Checks if the format of hour and minute is valid or not, i.e checks for complaince within 24Hours
         */
        scope.isInvalidTime = function(timeHr, timeMin) {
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
        };

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isValidMobile
         *
         * @param {object} x Object of mobile field
         *
         * @description
         * To check whether its a valid mobile field or not if invalid then return true
         */
        scope.isValidMobile = function(x) {
          if (scope.submitButtonClicked) {
            return !(cmnSvc.isObjPresent(x) && x.toString().length > 7);
          } else {
            return false;
          }
        };

        /**
         * @ngdoc method
         * @name tsNewAssetForm#isEmptyCheckBoxValidation
         *
         * @param {array} arr Array of checkbox
         *
         * @description
         * To check whether its a blank checkbox field or not
         */
        scope.isEmptyCheckBoxValidation = function(arr) {
          if (scope.submitButtonClicked) {
            for (var v in arr) {
              if (arr[v].isSelected) {
                return false;
              }
            }
            return true;
          } else {
            return false;
          }
        };

        /**
         * @ngdoc method
         * @name tsNewAssetForm#saveZoneData
         *
         * @description
         * It saves the zone information provided in the modal.
         * It checks following things -
         * - if the information is correctly provided or not, and shows related error messages
         * - it checks if the modal is in edit zone state, if the zone details are at all updated or not
         *
         */
        function saveZoneData() {
          var zoneData = {};
          var zoneCoords = "";
          scope.saveZoneBtnClicked = true;
          scope.drawZone = false;
          if (
            cmnSvc.isObjPresent(scope.misc.zoneModalObj.name) &&
            cmnSvc.isObjPresent(scope.misc.zoneModalObj.description)
          ) {
            if (
              cmnSvc.isObjPresent(scope.misc.zoneModalObj.geometry) &&
              scope.misc.zoneModalObj.geometry.length > 1 &&
              scope.misc.zoneModalObj.geometry.indexOf("POLYGON") == -1
            ) {
              zoneCoords =
                "POLYGON((" +
                formatCoordsDetails(scope.misc.zoneModalObj.geometry) +
                "))";
              zoneData.geometry = zoneCoords;
            } else if (
              cmnSvc.isObjPresent(scope.misc.zoneModalObj.geometry) &&
              scope.misc.zoneModalObj.geometry.length > 1 &&
              scope.misc.zoneModalObj.geometry.indexOf("POLYGON") > -1
            ) {
              zoneData.geometry = scope.misc.zoneModalObj.geometry;
            } else if (
              !scope.editZoneMode &&
              !cmnSvc.isObjPresent(scope.misc.zoneModalObj.geometry)
            ) {
              scope.drawZone = true;
              return;
            }
            zoneData.name = scope.misc.zoneModalObj.name;
            zoneData.description = scope.misc.zoneModalObj.description;

            if (isEquivalentZone(zoneData, zoneDataToCompare)) {
              var dataObj = {
                msgList: [currentLangObj.NOTIFICATIONS.NO_NEW_CHANGES_DETECTED]
              };
              cmnSvc.openModal("information", undefined, dataObj);
              return;
            }

            cmnSvc.loadingMode(true);
            if (scope.editZoneMode) {
              mevSvc.updateZoneSvc(zoneData, scope.misc.zoneModalObj.id).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  FoundationApi.closeActiveElements("dialogModalCreateZone"); //Closing the popup only when the data is saved.
                  scope.editZoneMode = false;
                  zoneData.id = scope.misc.zoneModalObj.id;
                  if (userSelectedZone.id == zoneData.id) { // #77782
                    updateZoneInfo(zoneData);
                  }
                  var dataObj = {
                    msgList: [
                      "Congratulations!",
                      "" +
                        scope.misc.zoneModalObj.name.toUpperCase() +
                        " updated successfully"
                    ]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  cmnSvc.processErrorAndShowModal(err);
                }
              );
            } else {
              mevSvc.createZoneSvc(zoneData).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var createdZoneObj = angular.copy(zoneData);
                  createdZoneObj.id = rs.data.id;
                  selectCreatedZone(createdZoneObj);
                  FoundationApi.closeActiveElements("dialogModalCreateZone"); //Closing the popup only when the data is saved.
                  var dataObj = {
                    msgList: [
                      "Congratulations!",
                      "" + scope.misc.zoneModalObj.name.toUpperCase() + " added successfully"
                    ]
                  };
                  cmnSvc.openModal("success", undefined, dataObj);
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
         * @name tsNewAssetForm#addNewLocation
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
            template:
              '<ts-add-location callback-obj="callbackObj" form-type=' +
              scope.formObj.type +
              "></ts-add-location>",
            contentScope: {
              callbackObj: {
                cancelBtn: function() {
                  newLocationModalObj.deactivate();
                  setTimeout(function() {
                    newLocationModalObj.destroy();
                  }, 60);
                },
                updateLocationList: function(locationObj) {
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
         * @name tsNewAssetForm#hasOwnPropertyValidate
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
         * @name tsNewAssetForm#formatCoordsDetails
         *
         * @param {Array} coordsArray Contains the zone coordinates array from map
         *
         * @description
         * It formats the coordinate details from an array to the string format expected by zones API
         */
        function formatCoordsDetails(coordsArray) {
          var coords = "";
          var maxLength;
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
         * @name tsNewAssetForm#isEquivalentZone
         *
         * @param {Object} zoneA Contains the zone object details to be compared
         * @param {Object} zoneB Contains the zone details details to be compared
         *
         * @description
         * It returns true if the two zone information are equivalent to each other otherwise it returns false.
         */
        function isEquivalentZone(zoneA, zoneB) {
          var aProps = Object.getOwnPropertyNames(zoneA);
          var bProps = Object.getOwnPropertyNames(zoneB);

          for (var i = 0; i < aProps.length; i++) {
            var propName = aProps[i];

            if (propName != "id" && zoneA[propName] !== zoneB[propName]) {
              return false;
            }
          }
          return true;
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewAssetForm#setAddressObjInScope
         *
         * @param {Object} formList Contains the formList to be displayed on HTML
         *
         * @description
         * Updates `misc.addressObj` with the saved base location value of MEV or EHT
         */
        function setAddressObjInScope(formList) {
          formList.forEach(function(container) {
            container.forEach(function(e1) {
              if (
                e1.type === "address" &&
                (e1.name === "baseLocation" || e1.name === "location") &&
                cmnSvc.isObjPresent(e1.locationObj)
              ) {
                scope.misc.addressObj = e1.locationObj;
                selectLocation(scope.misc.addressObj);
              }
            });
          });
        }

        /**
         * @private
         * @ngdoc method
         * @name tsNewAssetForm#selectCreatedZone
         *
         * @param {Object} zoneObj Contains the zone object
         *
         * @description
         * Once a new zone is created, this will populate the list with zone info and select the created zone by default.
         */
        function selectCreatedZone(zoneObj) {
          if (cmnSvc.isObjPresent(zoneObj)) {
            outerLoop: for (
              var i = 0, j = scope.formObj.formList.length;
              i < j;
              i++
            ) {
              var len = scope.formObj.formList[i].length;
              for (var k = 0; k < len; k++) {
                if (scope.formObj.formList[i][k].name === "zone") {
                  scope.formObj.formList[i][k].list.push(zoneObj);
                  scope.formObj.formList[i][k].selected = zoneObj;
                  break outerLoop;
                }
              }
            }
          }
        }

        var documentClickHandler = function(event) {
          var eventOutsideTarget =
            element[0].querySelector(".locationSearchWrapper input") !=
            event.target;
          if (eventOutsideTarget) {
            $timeout(function() {
              scope.isDropdownAreaHidden = true;
            });
          }
        };

        $timeout(function() {
          angular
            .element(document)
            .find("body")
            .on("click", documentClickHandler);
          angular
            .element(document)
            .find("aside")
            .on("click", documentClickHandler);

          scope.$on("$destroy", function() {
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

        /**
         * @private
         * @ngdoc method
         * @name tsNewAssetForm#init
         *
         * @description
         * Initializes tsNewAssetForm directive's controller properties based on initial object.
         */
        function init() {
          cmnSvc.resizeMap();
          scope.isUpdateActionAllowed = !!scope.formObj.permission
            ? scope.formObj.permission
            : true;
          scope.isDropdownAreaHidden = true;
          scope.misc.bodyContainerHeight =
            rootSvc.misc.bodyContainerSize + "px";
          evntSvc.on_bodySizeModified(scope, function() {
            scope.misc.bodyContainerHeight =
              rootSvc.misc.bodyContainerSize + "px";
            scope.$apply();
          });

          if (
            cmnSvc.isObjPresent(
              svc.formDetails[scope.formObj.type][scope.formObj.dataId]
            ) == true
          ) {
            scope.formObj =
              svc.formDetails[scope.formObj.type][scope.formObj.dataId];
            scope.misc.notesList =
              svc.formDetails[scope.formObj.type][
                scope.formObj.dataId
              ].misc.notesList;
            scope.misc.phoneNumber =
              svc.formDetails[scope.formObj.type][
                scope.formObj.dataId
              ].misc.phoneNumber;
            scope.misc.addressObj =
              svc.formDetails[scope.formObj.type][
                scope.formObj.dataId
              ].misc.addressObj;
            selectLocation(scope.misc.addressObj);
            if (scope.misc.addressObj.id == "") {
              //If the object has a baselocation
              setAddressObjInScope(scope.formObj.formList);
            }
          } else {
            setAddressObjInScope(scope.formObj.formList);
            svc.formDetails[scope.formObj.type][scope.formObj.dataId] =
              scope.formObj;
            svc.formDetails[scope.formObj.type][scope.formObj.dataId].misc = {
              notesList: scope.misc.notesList,
              phoneNumber: scope.misc.phoneNumber,
              addressObj: scope.misc.addressObj
            };
            var watchNotesList = scope.$watchCollection(
              "formObj.notesList",
              function(newValue, oldValue) {
                if (cmnSvc.isObjPresent(oldValue) == true) {
                  // This means initiailly already have the value
                  scope.misc.notesList = oldValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.notesList = scope.misc.notesList;
                  watchNotesList(); // This is to stop watching this watch
                } else if (cmnSvc.isObjPresent(newValue) == true) {
                  scope.misc.notesList = newValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.notesList = scope.misc.notesList;
                  watchNotesList(); // This is to stop watching this watch
                }
              },
              true
            );

            var watchPhoneNumber = scope.$watchCollection(
              "formObj.phoneNumber",
              function(newValue, oldValue) {
                if (cmnSvc.isObjPresent(oldValue) == true) {
                  // This means initiailly already have the value
                  scope.misc.phoneNumber = oldValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.phoneNumber = scope.misc.phoneNumber;
                  watchPhoneNumber(); // This is to stop watching this watch
                } else if (cmnSvc.isObjPresent(newValue) == true) {
                  scope.misc.phoneNumber = newValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.phoneNumber = scope.misc.phoneNumber;
                  watchPhoneNumber(); // This is to stop watching this watch
                }
              },
              true
            );

            var watchAddress = scope.$watchCollection(
              "formObj.addressObj",
              function(newValue, oldValue) {
                if (cmnSvc.isObjPresent(oldValue) == true) {
                  // This means initiailly already have the value
                  scope.misc.addressObj = oldValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.addressObj = scope.misc.addressObj;
                  selectLocation(scope.misc.addressObj);
                  watchAddress(); // This is to stop watching this watch
                } else if (cmnSvc.isObjPresent(newValue) == true) {
                  scope.misc.addressObj = newValue;
                  svc.formDetails[scope.formObj.type][
                    scope.formObj.dataId
                  ].misc.addressObj = scope.misc.addressObj;
                  selectLocation(scope.misc.addressObj);
                  watchAddress(); // This is to stop watching this watch
                }
              },
              true
            );
          }

          var watchformObjType = scope.$watch(
            "formObj.type",
            function(newValue, oldValue) {
              if (scope.formObj.type == "mev") {
                scope.defaultImageUrl =
                  SDMS.basePath + "/ng-assets/profilePhotos/asset-mev.svg";
                watchformObjType(); // This is to stop watching this watch
              } else if (scope.formObj.type == "eht") {
                scope.defaultImageUrl =
                  SDMS.basePath + "/ng-assets/profilePhotos/asset-eht.svg";
                watchformObjType(); // This is to stop watching this watch
              } else if (scope.formObj.type == "fieldOperator") {
                scope.defaultImageUrl =
                  SDMS.basePath + "/ng-assets/profilePhotos/asset-fo.svg";
                watchformObjType(); // This is to stop watching this watch
              }
            },
            true
          );

          getLocations();
        }

        init();
      }
    };
  }
})();
