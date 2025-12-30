/**
 * @ngdoc type
 * @name pairDetailController
 * @module pair
 *
 * @requires $translate
 * @requires translationHelper
 * @requires rootService
 * @requires $scope
 * @requires $timeout
 * @requires eventsService
 * @requires $stateParams
 * @requires commonService
 * @requires pairService
 * @requires sessionService
 *
 * @description
 * This defines the constructor for pairDetailController and stores pair details to pass to pair-details tab when it is active
 */

(function () {
  "use strict";

  angular
    .module("pair")
    .controller("pairDetailController", pairDetailController);

  pairDetailController.$inject = [
    "$translate",
    "translationHelper",
    "rootService",
    "$scope",
    "$timeout",
    "eventsService",
    "$stateParams",
    "commonService",
    "pairService",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name pairDetailController#pairDetailController
   *
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {object} $scope Built in service by Angular that refers to the application model
   * @param {service} $timeout Built in service by Angular to provide timeout functionalities
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered.
   * @param {object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {service} pairService Contains service functions that facilitate API interactions for MEV page
   * @param {service} sessionService Contains service functions that facilitate session related data that we store
   *
   * @description
   * Defines constructor function for the pair details view controller
   */
  function pairDetailController(
    $translate,
    translationHelper,
    rootService,
    $scope,
    $timeout,
    eventsService,
    $stateParams,
    commonService,
    pairService,
    sessionService
  ) {
    var vm = this;
    vm.addNote = addNote;
    vm.updateNote = updateNote;
    vm.saveUpdateNote = saveUpdateNote;
    vm.cancelEditNote = cancelEditNote;
    vm.removeNote = removeNote;
    vm.toggleNoteWindow = toggleNoteWindow;
    vm.clearNote = clearNote;
    vm.editPair = editPair;
    vm.updatePair = updatePair;
    vm.isEmptyValidation = isEmptyValidation;
    vm.cancelPair = cancelPair;
    vm.gotoPage = gotoPage;
    vm.isValidStartDate = isValidStartDate;
    vm.isValidEndDate = isValidEndDate;

    /* ======================================== Var ==================================================== */
    var pairId = "";
    var dataObj = {};
    vm.pairDetail = {};
    vm.misc = {
      dataObj: {
        detailList: {},
        autoOpenAccordionIndex: 0,
        allOpenTogether: false
      },
      noteObj: {
        notes: ""
      },
      updatePairObj: {
        startDate: null,
        endDate: null
      },
      zoomStatus: true
    };
    vm.showNote = false;
    vm.isEdit = false;
    vm.permission = sessionService.userData.permissions["manage_assets"];
    vm.isStartDateFormatValid = true;
    vm.isEndDateFormatValid = true;
    vm.isStartDateInPast = false;
    vm.isEndDateInPast = false;
    vm.mapDataObj = {
      asset: []
    };
    vm.defaultImageUrl =
      SDMS.basePath + "/ng-assets/profilePhotos/asset-mev.svg";
    vm.isPotrait = true;
    /* ======================================== Services =============================================== */
    var svc = pairService;
    var cmnSvc = commonService;
    var stateParams = $stateParams;
    var evntSvc = eventsService;
    var rootSvc = rootService;
    var sessionSvc = sessionService;
    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name pairDetailController#clearNote
     *
     * @description
     * Clears the notes of noteObj
     */
    function clearNote() {
      vm.misc.noteObj.notes = "";
    }

    /**
     * @ngdoc method
     * @name pairDetailController#toggleNoteWindow
     *
     * @description
     * Toggles the note window by using showNote
     */
    function toggleNoteWindow() {
      vm.showNote = !vm.showNote;
    }

    /**
     * @ngdoc method
     * @name pairDetailController#removeNote
     *
     * @param {object} noteObj Contains the details of the note to be removed from the notes list
     * @param {integer} index Index of note to be removed from the list
     *
     * @description
     * Removes the note and updates the pair's notes list via the updatePairSvc
     */
    function removeNote(noteObj, index) {
      var dataObj = {
        msgList: [currentLangObj.JOB_FORM.DELETION_CONFIRMATION_MESSAGE],
        yesBtn: function () {
          cmnSvc.loadingMode(true);

          svc.deleteNoteSvc(noteObj.id).then(
            function (rs) {
              cmnSvc.loadingMode(false);
              if (cmnSvc.isObjPresent(index)) {
                vm.pairDetail.notes.notesList.splice(index, 1);
              }
              var dataObj = {
                msgList: [
                  "Congratulations!",
                  "Note #" + rs.data + " deleted successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);
            },
            function (err) {
              cmnSvc.loadingMode(false);
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        },
        noBtn: function () {}
      };
      cmnSvc.openModal("alert", undefined, dataObj);
    }

    /**
     * @ngdoc method
     * @name pairDetailController#addNote
     *
     * @description
     * Adds the newly added note and updates the pair's notes list via the updatePairSvc
     */
    function addNote() {
      var tmpObj = {
        id: cmnSvc.getUUID(),
        message: vm.misc.noteObj.notes,
        createdAt: Date.now(),
        createdBy: "-"
      };
      vm.pairDetail.notes.notesList.unshift(tmpObj);

      cmnSvc.loadingMode(true);

      var pairUpdateReqObj = {
        notable_id: stateParams.dataId,
        notable_type: "Pair",
        message: vm.misc.noteObj.notes
      };
      angular.copy({}, vm.misc.noteObj);

      svc.addNoteSvc(pairUpdateReqObj).then(
        function (rs) {
          cmnSvc.loadingMode(false);
          for (
            var i = 0, length = vm.pairDetail.notes.notesList.length; i < length; i++
          ) {
            if (vm.pairDetail.notes.notesList[i].id == tmpObj.id) {
              vm.pairDetail.notes.notesList[i].id = rs.data.id;
              vm.pairDetail.notes.notesList[i].createdBy =
                sessionSvc.userData.username;
              break;
            }
          }

          var dataObj = {
            msgList: [
              "Congratulations!",
              "Note #" + rs.data.id + " created successfully"
            ]
          };
          cmnSvc.openModal("success", undefined, dataObj);
        },
        function (err) {
          cmnSvc.loadingMode(false);
          var i = -1;
          for (
            i = 0, length = vm.pairDetail.notes.notesList.length; i < length; i++
          ) {
            if (vm.pairDetail.notes.notesList[i].id == tmpObj.id) {
              break;
            }
          }
          vm.pairDetail.notes.notesList.splice(i, 1);
          if (
            cmnSvc.isObjPresent(err.message) &&
            cmnSvc.isObjPresent(err.data)
          ) {
            var errorListObj = {
              type: "errorList",
              errorMsgList: err.data instanceof Array ?
                err.data : JSON.parse("[" + err.data + "]")
            };
            var dataObj = {
              type: "modalWithErrorMsg",
              msgList: [JSON.parse(JSON.stringify(err.message)), errorListObj]
            };
          } else {
            var dataObj = {
              msgList: [JSON.parse(JSON.stringify(err.message))],
              okBtn: function () {}
            };
          }
          cmnSvc.openModal("error", undefined, dataObj);
        }
      );
    }

    /**
     * @ngdoc method
     * @name pairDetailController#updateNote
     *
     * @param {object} noteObj Contains the details of the note to be updated from the notes list
     * @param {integer} index Contains the index of note
     *
     * @description
     * Note is activated with edit features like showing window to change the note text.
     */
    function updateNote(noteObj, index) {
      if (cmnSvc.isObjPresent(noteObj)) {
        noteObj.isUpdateNote = true;
        var noteIndex = vm.pairDetail.notes.notesList.findIndex(function (elem) {
          return elem.id == noteObj.id;
        });
        noteObj.copyOfOriginalMessage = angular.copy(
          vm.pairDetail.notes.notesList[noteIndex].message
        );
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#saveUpdateNote
     *
     * @param {object} noteObj Contains the details of the note to be updated from the notes list
     * @param {integer} index Contains the index of note
     *
     * @description
     * Note is saved by calling API.
     */
    function saveUpdateNote(noteObj, index) {
      if (cmnSvc.isObjPresent(noteObj)) {
        var updateNoteObjId = noteObj.id;
        var updateNoteObjActualMessage = noteObj.copyOfOriginalMessage;
        delete noteObj.isUpdateNote;
        delete noteObj.copyOfOriginalMessage;

        cmnSvc.loadingMode(true);

        var pairUpdateReqObj = {
          notable_id: stateParams.dataId,
          notable_type: "Pair",
          message: noteObj.message
        };

        svc.updateNoteSvc(pairUpdateReqObj, noteObj.id).then(
          function (rs) {
            cmnSvc.loadingMode(false);
            var dataObj = {
              msgList: [
                "Congratulations!",
                "Note #" + rs.data.id + " updated successfully"
              ]
            };
            cmnSvc.openModal("success", undefined, dataObj);
          },
          function (err) {
            cmnSvc.loadingMode(false);
            var i = -1;
            for (
              i = 0, length = vm.pairDetail.notes.notesList.length; i < length; i++
            ) {
              if (vm.pairDetail.notes.notesList[i].id == updateNoteObjId) {
                vm.pairDetail.notes.notesList[
                  i
                  ].message = updateNoteObjActualMessage;
                break;
              }
            }
            if (
              cmnSvc.isObjPresent(err.message) &&
              cmnSvc.isObjPresent(err.data)
            ) {
              var errorListObj = {
                type: "errorList",
                errorMsgList: err.data instanceof Array ?
                  err.data : JSON.parse("[" + err.data + "]")
              };
              var dataObj = {
                type: "modalWithErrorMsg",
                msgList: [JSON.parse(JSON.stringify(err.message)), errorListObj]
              };
            } else {
              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(err.message))],
                okBtn: function () {}
              };
            }
            cmnSvc.openModal("error", undefined, dataObj);
          }
        );
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#cancelEditNote
     *
     * @param {object} noteObj Contains the details of the note to be updated from the notes list
     * @param {integer} index Contains the index of note
     *
     * @description
     * Cancels the editing operation on the note.
     */
    function cancelEditNote(noteObj, index) {
      noteObj.message = noteObj.copyOfOriginalMessage;
      delete noteObj.isUpdateNote;
      delete noteObj.copyOfOriginalMessage;
    }

    /**
     * @ngdoc method
     * @name pairDetailController#editPair
     *
     * @description
     * Makes the pair editable by making isEdit true.
     */
    function editPair() {
      vm.isEdit = true;
    }

    /**
     * @ngdoc method
     * @name pairDetailController#editPair
     *
     * @description
     * Resets the pair-details tab's editability by setting isEdit to false, and resets date selection
     */
    function cancelPair() {
      vm.isEdit = false;
      vm.updatePairBtnClicked = false;
      resetAllValidationMsgs();
      initUpdatePairObj();
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#gotoPage
     *
     * @param {String} assetType Contains type of asset
     * @param {String} assetId Contains asset id
     *
     * @description
     * Redirects the page to passed asset info tab view.
     */
    function gotoPage(assetType, assetId) {
      if (assetType == "mev") {
        rootSvc.goToPage(
          "root.mev_detail",
          undefined,
          undefined,
          assetId,
          true
        );
      } else if (assetType == "fo") {
        rootSvc.goToPage(
          "root.fieldOperator_detail",
          undefined,
          undefined,
          assetId,
          true
        );
      } else if (assetType == "eht") {
        rootSvc.goToPage(
          "root.eht_detail",
          undefined,
          undefined,
          assetId,
          true
        );
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#updatePair
     *
     * @description
     * Updates the pair details via the updatePairSvc
     */
    function updatePair() {
      vm.updatePairBtnClicked = true;
      vm.isInvalidDateRange = false;
      vm.isStartDateInPast = false;
      vm.isEndDateInPast = false;
      var pairUpdateReqObj = {};
      if (
        cmnSvc.isObjPresent(vm.misc.updatePairObj.startDate) &&
        cmnSvc.isObjPresent(vm.misc.updatePairObj.endDate)
      ) {
        cmnSvc.loadingMode(true);
        pairUpdateReqObj.start_date = moment(
          vm.misc.updatePairObj.startDate
        ).format("YYYY-MM-DD");
        pairUpdateReqObj.end_date = moment(
          vm.misc.updatePairObj.endDate
        ).format("YYYY-MM-DD");
        var isDateFormatValid = dateFormatValidation();
        var isDateRangeValid = dateRangeValidation();
        if (isDateRangeValid && isDateFormatValid) {
          svc.updatePairSvc(pairUpdateReqObj, stateParams.dataId).then(
            function (rs) {
              cmnSvc.loadingMode(false);
              if (cmnSvc.isObjPresent(vm.misc.updatePairObj.startDate)) {
                vm.pairDetail.startDate = vm.misc.updatePairObj.startDate;
                vm.datepickerStartMonth = vm.misc.updatePairObj.startDate;
              }
              if (cmnSvc.isObjPresent(vm.misc.updatePairObj.endDate)) {
                vm.pairDetail.endDate = vm.misc.updatePairObj.endDate;
                vm.datepickerEndMonth = vm.misc.updatePairObj.endDate;
              }
              vm.isEdit = false;
              vm.updatePairBtnClicked = false;
              var dataObj = {
                msgList: [
                  "Congratulations!",
                  currentLangObj.ASSETS.PAIR.UPDATE_SUCCESS_MESSAGE
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);
            },
            function (err) {
              cmnSvc.loadingMode(false);
              initUpdatePairObj();
              vm.isEdit = false;
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        } else {
          if (isDateFormatValid) {
            if (!vm.isStartDateInPast && !vm.isEndDateInPast) {
              vm.isInvalidDateRange = true;
            }
          }
          cmnSvc.loadingMode(false);
        }
      } else {
        return;
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#isEmptyValidation
     *
     * @param {Object} x Object to be checked for non-empty value
     *
     * @description
     * If the update-pair button has been triggered, checks if the form field argument `x` is empty
     * - Returns true if found to be empty
     * - Returns false if found to be non-empty or if the update-pair button has not been triggered
     */
    function isEmptyValidation(x) {
      if (vm.updatePairBtnClicked) {
        return !cmnSvc.isObjPresent(x);
      } else {
        return false;
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#isValidStartDate
     *
     * @description
     * Checks if the start date is valid
     */
    function isValidStartDate() {
      if (vm.updatePairBtnClicked) {
        resetAllValidationMsgs();
        var isValidFormat = dateFormatValidation();
        isValidFormat && dateRangeValidation();
        return !vm.isStartDateFormatValid || vm.isStartDateInPast;
      }
    }

    /**
     * @ngdoc method
     * @name pairDetailController#isValidEndDate
     *
     * @description
     * Checks if the end date is valid
     */
    function isValidEndDate() {
      if (vm.updatePairBtnClicked) {
        resetAllValidationMsgs();
        var isValidFormat = dateFormatValidation();
        var isDateRangeValid = isValidFormat && dateRangeValidation();
        if (isValidFormat && !isDateRangeValid && !vm.isStartDateInPast && !vm.isEndDateInPast) {
          vm.isInvalidDateRange = true;
        }
        return vm.isInvalidDateRange || !vm.isEndDateFormatValid || vm.isEndDateInPast;
      }
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#dateRangeValidation
     *
     * @description
     * Validates if the edited pair's end date is after it start date, and also checks if the date selection falls in earlier than current date or not.
     */
    function dateRangeValidation() {
      var dateObj = {};
      var currentDate = moment().format("YYYY-MM-DD");
      vm.isStartDateInPast = moment(vm.misc.updatePairObj.startDate).isBefore(
        currentDate
      );
      vm.isEndDateInPast = moment(vm.misc.updatePairObj.endDate).isBefore(
        currentDate
      );

      if (vm.isStartDateInPast || vm.isEndDateInPast) {
        return false; //If either of the date is in past the validation fails.
      } else {
        dateObj.start_date = moment(vm.misc.updatePairObj.startDate).format(
          "YYYY-MM-DD"
        );
        dateObj.end_date = moment(vm.misc.updatePairObj.endDate).format(
          "YYYY-MM-DD"
        );
        return moment(dateObj.end_date).isSameOrAfter(
          dateObj.start_date,
          "day"
        );
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#dateFormatValidation
     *
     * @description
     * Validates if the edited pair's start and end date values are in the expected "YYYY-MM-DD" format
     */
    function dateFormatValidation() {
      var startDate = vm.misc.updatePairObj.startDate,
        endDate = vm.misc.updatePairObj.endDate;
      vm.isStartDateFormatValid = moment(
        startDate,
        "YYYY-MM-DD",
        true
      ).isValid();
      vm.isEndDateFormatValid = moment(endDate, "YYYY-MM-DD", true).isValid();
      return vm.isStartDateFormatValid && vm.isEndDateFormatValid;
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#initUpdatePairObj
     *
     * @param {String} dateFormat Contains moment date format value
     *
     * @description
     * Initializes the creation, start and end dates for updatePairObj that will contain the edited pair details.
     */
    function initUpdatePairObj(dateFormat) {
      //First time when we get API resp this is in miliseconds.. we convert it to YYYY-MM-DD to show in the UI.So the subsequent calls will have YYYY-MM-DD format
      var dateFormat = !!dateFormat ? "YYYY-MM-DD" : "x";
      vm.misc.updatePairObj.createdAt = moment(
        vm.pairDetail.createdAt,
        dateFormat
      ).format("YYYY-MM-DD");
      vm.misc.updatePairObj.startDate = moment(
        vm.pairDetail.startDate,
        dateFormat
      ).format("YYYY-MM-DD");
      vm.misc.updatePairObj.endDate = moment(
        vm.pairDetail.endDate,
        dateFormat
      ).format("YYYY-MM-DD");
      vm.datepickerStartMonth = vm.misc.updatePairObj.startDate;
      vm.datepickerEndMonth = vm.misc.updatePairObj.endDate;
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#populateMapDataObj
     *
     * @description
     * Populates the mapDataObj to be passed in to the ts-map directive
     */
    function populateMapDataObj() {
      var tmpObj = {};
      if (cmnSvc.isObjPresent(vm.pairDetail.eht)) {
        for (var key in vm.pairDetail.eht) {
          if (vm.pairDetail.eht.hasOwnProperty(key)) {
            tmpObj[key] = angular.copy(vm.pairDetail.eht[key]);
          }
        }
        tmpObj.assetType = "eht";
        vm.mapDataObj.asset.push(tmpObj);
      }

      tmpObj = {};
      for (var key in vm.pairDetail.mev) {
        if (vm.pairDetail.mev.hasOwnProperty(key)) {
          tmpObj[key] = angular.copy(vm.pairDetail.mev[key]);
        }
      }
      tmpObj.assetType = "mev";
      vm.mapDataObj.asset.push(tmpObj);
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#resetAllValidationMsgs
     *
     * @description
     * Reset all validation messages
     */
    function resetAllValidationMsgs() {
      vm.isStartDateFormatValid = true;
      vm.isEndDateFormatValid = true;
      vm.isStartDateInPast = false;
      vm.isEndDateInPast = false;
      vm.isInvalidDateRange = false;
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#getPairDetail
     *
     * @param {number} pairId ID of the pair whose details are to be displayed in the pair details tab.
     *
     * @description
     * Retrieves the pair's details to be displayed in the tab.
     * If pair details already loaded (in case of already-open tab), details are loaded from service.
     * Else, details are retrieved via `getPairByIdSvc`
     * Triggers event service to indicate change in tab information
     * Initializes `updatePairObj` and `mapAssetDataObj`
     */
    function getPairDetail(pairId) {
      var currentDate = moment();
      currentDate = currentDate.subtract(1, "day");
      vm.minDateTimeLimit = currentDate.toString();
      if (cmnSvc.isObjPresent(svc.pair[pairId])) {
        vm.pairDetail = svc.pair[pairId];
        cmnSvc.isPotrait(vm.pairDetail.imageUrl).then(function (rs) {
          vm.isPotrait = rs;
        });
        vm.mapData = {};
        var asset = vm.pairDetail;
        asset["assetType"] = "pair";
        vm.mapData["asset"] = angular.copy([asset]);
        vm.mapData["zone"] = [asset.mev.zone];

        initUpdatePairObj();
        populateMapDataObj();
        var obj = {
          lbl: "PAIR " + pairId.toString(),
          dataId: pairId
        };
        evntSvc.event_stateModified(5, obj);
      } else {
        svc.getPairByIdSvc(pairId).then(
          function (rs) {
            vm.pairDetail = svc.pair[pairId];
            cmnSvc.isPotrait(vm.pairDetail.imageUrl).then(function (rs) {
              vm.isPotrait = rs;
            });
            vm.mapData = {};
            var asset = vm.pairDetail;
            asset["assetType"] = "pair";
            vm.mapData["asset"] = angular.copy([asset]);
            vm.mapData["zone"] = [asset.mev.zone];

            if (!cmnSvc.isObjPresent(rs.data)) {
              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(rs.message))],
                okBtn: function () {
                  rootSvc.goToPage(
                    "root.dashboard",
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    false
                  );
                }
              };
              cmnSvc.openModal("error", undefined, dataObj);
            } else {
              cmnSvc.resizeMap();
              populateMapDataObj();
              initUpdatePairObj();

              var obj = {
                lbl: "PAIR " + pairId.toString(),
                dataId: pairId
              };
              evntSvc.event_stateModified(5, obj);
            }
          },
          function (err) {
            var dataObj = {
              msgList: [JSON.parse(JSON.stringify(err.message))],
              okBtn: function () {
                rootSvc.goToPage(
                  "root.dashboard",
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
    }

    /**
     * @private
     * @ngdoc method
     * @name pairDetailController#init
     *
     * @description
     * Initialization function for `pairDetailController`.
     * Fetchs the details of pair using pairId.
     */
    function init() {
      vm.assetJobListDataObj = {
        type: "pair",
        dataId: stateParams.dataId
      };
      pairId = stateParams.dataId;
      getPairDetail(pairId);
      evntSvc.on_pageContentChange($scope, function (data) {
        if (
          parseInt(data.dataId) == parseInt(stateParams.dataId) &&
          data.type == "pair"
        ) {
          $timeout(function () {
            getPairDetail(parseInt(stateParams.dataId));
          });
        } else if (
          (data.dataIdList || [-1]).indexOf(parseInt(stateParams.dataId)) >
          -1 &&
          data.type == "pair_status_update"
        ) {
          $timeout(function () {
            getPairDetail(parseInt(stateParams.dataId));
          });
        }
      });
    }

    init();
  }
})();
