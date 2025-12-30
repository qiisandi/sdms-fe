(function() {
  "use strict";

  angular.module("directives").directive("tsDropdown", tsDropdown);

  tsDropdown.$inject = [
    "$translate",
    "translationHelper",
    "$timeout",
    "commonService",
    "dropdownDirectiveService",
    "mevService",
    "fieldOperatorService",
    "pairService",
    "FoundationApi"
  ];

  function tsDropdown(
    $translate,
    translationHelper,
    $timeout,
    commonService,
    dropdownDirectiveService,
    mevService,
    fieldOperatorService,
    pairService,
    FoundationApi
  ) {
    return {
      restrict: "E",
      scope: {
        objType: "@", // Stores the type of objects shown in the dropdown. Possible options: mev, fieldOperator, pair
        selectedObj: "=", // To show the selected obj
        list: "=", // The list in the dropdown view
        sortColName: "@?", //The column name on which the sorting will be applied
        editFeature: "=?",
        preSelectedObj: "=?",
        disabled: "=?"
      },
      templateUrl: "views/directives/dropdown/dropdown.directive.html",
      link: function(scope, element) {
        scope.selectItem = selectItem;
        scope.search = search;
        scope.openDropdownArea = openDropdownArea;
        scope.updateFieldOperatorDetails = updateFieldOperatorDetails;
        scope.openEditModal = openEditModal;
        scope.deleteZone = deleteZone;

        /* ======================================== Var ==================================================== */
        scope.query = "";

        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );
        var isDeletedZone = false;
        var deleteOptionClicked = false;
        scope.editFeature =
          scope.editFeature == undefined ? false : scope.editFeature;

        /* ======================================== Services =============================================== */
        var svc = dropdownDirectiveService;
        var cmnSvc = commonService;
        var mevSvc = mevService;
        var foSvc = fieldOperatorService;
        var pairSvc = pairService;

        /* ======================================== Public Methods ========================================= */
        function openDropdownArea() {
          scope.isDropdownAreaHidden = !scope.isDropdownAreaHidden;
        }

        function search(row) {
          if (
            cmnSvc.isObjPresent(row) &&
            cmnSvc.isObjPresent(row.displayName)
          ) {
            if (typeof scope.query !== "undefined") {
              return (
                row.displayName.toLowerCase()
                .indexOf(scope.query.toLowerCase() || "") !== -1
              );
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsDropdown#openEditModal
         *
         * @param {Object} objSelected Contains the existing zone information to be populated on the edit modal
         *
         * @description
         * It checks if the selected object type is of `zone`, it will pass the selected object to parent controller method to open the modal.
         */
        function openEditModal(objSelected) {
          if (scope.objType == "zone") {
            scope.$parent.openZoneEditModal(objSelected, scope.selectedObj);
          }
        }

        /**
         * @ngdoc method
         * @name tsDropdown#selectItem
         *
         * @param {Object} objSelected Contains the zone information to be edited
         *
         * @description
         * It checks the selected object type, and sets the placeholder and selected object attributes accordingly.
         */
        function selectItem(objSelected) {
          scope.isDropdownAreaHidden = true;

          if (scope.objType === "zone") {
            if (deleteOptionClicked) {
              deleteOptionClicked = false;
              return;
            }
            isDeletedZone = false;
            scope.placeholder =
              cmnSvc.isObjPresent(objSelected) &&
              cmnSvc.isObjPresent(objSelected.name)
                ? objSelected.name
                : "-";
            scope.selectedObj = objSelected;
          } else {
            scope.placeholder =
              cmnSvc.isObjPresent(objSelected) &&
              cmnSvc.isObjPresent(objSelected.displayName)
                ? objSelected.displayName
                : "-";
            if (cmnSvc.isObjPresent(objSelected)) {
              populateSelectedObjDetails(objSelected);
            }
          }
        }

        function populateSelectedObjDetails(objSelected, callbackFn) {
          if (scope.objType == "mev") {
            mevSvc.getMevByIdSvc(objSelected.mev.id).then(function() {
              objSelected = mevSvc.mev[objSelected.mev.id];
              scope.selectedObj = objSelected;
              scope.query = "";
            });
          } else if (scope.objType == "fieldOperator") {
            foSvc
              .getFieldOperatorByIdSvc(objSelected.fieldOperator.id)
              .then(function() {
                objSelected = foSvc.fieldOperator[objSelected.fieldOperator.id];
                scope.selectedObj = objSelected;
                scope.query = "";
              });
          }
        }

        function updateFieldOperatorDetails(callbackFn) {
          if (scope.selectedObj != null && scope.selectedObj != undefined) {
            svc
              .getFieldOperatorSvc(scope.selectedObj.fieldOperator.id)
              .then(function(fieldOperatorRes) {
                callbackFn(fieldOperatorRes);
              });
          }
        }

        /**
         * @ngdoc method
         * @name tsDropdown#deleteZone
         *
         * @param {Object} objSelected Contains the zone information to be edited
         *
         * @description
         * It checks if the selected object type is of `zone`, and calls the `DELETE zones/:id` API to delete the zone.
         * If the selected zone is not associated with any MEV(s) at present then it will be deleted otherwise it will throw * error with status `CONFLICT_ERROR`. If the conflict arises during deletion, and user still wants
         * to delete that particular zone, it will call `forceDeleteZone` method with selected object.
         */
        function deleteZone(objSelected) {
          if (scope.objType == "zone") {
            deleteOptionClicked = true;
            var forceDelete = {};
            var dataObj = {
              msgList: [
                "Are you sure you want to delete " +
                  objSelected.name.toUpperCase() +
                  " zone ?"
              ],
              yesBtn: function() {
                cmnSvc.loadingMode(true);
                mevSvc.deleteZoneSvc(forceDelete, objSelected.id).then(
                  function(rs) {
                    isDeletedZone = true;
                    cmnSvc.loadingMode(false);
                    var dataObj = {
                      msgList: [
                        "Congratulations!",
                        "Zone #" + objSelected.name + " deleted successfully"
                      ]
                    };
                    resetZoneDropdownSelection(objSelected.id);
                    cmnSvc.openModal("success", undefined, dataObj);
                  },
                  function(err) {
                    var dataObj;
                    cmnSvc.loadingMode(false);
                    if (err.status == "CONFLICT_ERROR") {
                      forceDeleteZone(objSelected);
                    } else {
                      isDeletedZone = false;
                      cmnSvc.processErrorAndShowModal(err);
                    }
                  }
                );
              }
            };
            cmnSvc.openModal("alert", undefined, dataObj);
          }
        }

        /* ======================================== Private Methods ======================================== */

        /**
         * @private
         * @ngdoc method
         * @name tsDropdown#forceDeleteZone
         *
         * @param {Object} objSelected Contains the zone information to be edited
         *
         * @description
         * While deleting zone info, if the zone is associated with any MEV(s) and user still wants to delete that particular zone, this method will be used. It will call the `DELETE zones/:id` API with `{destroy_confirmed: true}` parameter.
         */
        function forceDeleteZone(objSelected) {
          var dataObj = {
            msgList: [
              "Zone #" +
                objSelected.name.toUpperCase() +
                " can not be deleted as it is attached to other MEV(s)",
              "Are you sure you want to continue?"
            ],
            yesBtn: function() {
              cmnSvc.loadingMode(true);
              var forceDelete = {
                destroy_confirmed: "true"
              };
              mevSvc.deleteZoneSvc(forceDelete, objSelected.id).then(
                function(rs) {
                  cmnSvc.loadingMode(false);
                  var dataObj = {
                    msgList: [
                      "Congratulations!",
                      "Zone #" + objSelected.name.toUpperCase() + " deleted successfully"
                    ]
                  };
                  resetZoneDropdownSelection(objSelected.id);
                  isDeletedZone = true;
                  cmnSvc.openModal("success", undefined, dataObj);
                },
                function(err) {
                  cmnSvc.loadingMode(false);
                  isDeletedZone = false;
                  cmnSvc.processErrorAndShowModal(err);
                }
              );
            }
          };
          cmnSvc.openModal("alert", undefined, dataObj);
        }

        /**
         * @private
         * @ngdoc method
         * @name tsDropdown#resetZoneDropdownSelection
         *
         * @description
         * Resets the zone dropdown selection to blank
         */
        function resetZoneDropdownSelection(deletedZoneId) {
          if (scope.selectedObj.id == deletedZoneId) { // #77782
            var resetMap = {
              geometry: ""
            };
            isDeletedZone = false;
            scope.selectedObj = "blank_zone";
            scope.preSelectedObj = "blank_zone";
            scope.placeholder = "";
            scope.$parent.updateZoneInfo(resetMap);
          }
        }

        var documentClickHandler = function(event) {
          var eventOutsideTarget =
            element[0] !== event.target &&
            0 === $(element).find(event.target).length;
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

        function init() {
          scope.isDropdownAreaHidden = true;
          scope.sortColumnName = scope.sortColName;

          if (scope.objType == "mev") {
            var list = angular.copy(scope.list);
            for (var i = 0, length = list.length; i < length; i++) {
              list[i] = {
                mev: list[i]
              };
              list[i].displayName = list[i].mev.name + " - " + list[i].mev.plateNumber;
            }
            $timeout(
              function(list) {
                scope.list = list;
              },
              0,
              false,
              list
            );
            if (cmnSvc.isObjPresent(scope.selectedObj)) {
              scope.placeholder = cmnSvc.isObjPresent(scope.selectedObj.name)
                ? scope.selectedObj.name
                : "-";
            } else {
              scope.placeholder = currentLangObj.ASSETS.PAIR.SELECT_MEV;
            }
          } else if (scope.objType == "fieldOperator") {
            var list = angular.copy(scope.list);
            for (var i = 0, length = list.length; i < length; i++) {
              list[i] = {
                fieldOperator: list[i]
              };
              list[i].displayName = list[i].fieldOperator.name;
            }
            $timeout(
              function(list) {
                scope.list = list;
              },
              0,
              false,
              list
            );
            if (cmnSvc.isObjPresent(scope.selectedObj)) {
              scope.placeholder = cmnSvc.isObjPresent(scope.selectedObj.name)
                ? scope.selectedObj.name
                : "-";
            } else {
              scope.placeholder =
                currentLangObj.ASSETS.PAIR.SELECT_FIELD_OPERATOR;
            }
          } else if (scope.objType == "pair") {
            if (cmnSvc.isObjPresent(scope.selectedObj)) {
              var mevName =
                cmnSvc.isObjPresent(scope.selectedObj.mev) &&
                cmnSvc.isObjPresent(scope.selectedObj.mev.name)
                  ? scope.selectedObj.mev.name
                  : "-";
              var fieldOperatorName =
                cmnSvc.isObjPresent(scope.selectedObj.fieldOperator) &&
                cmnSvc.isObjPresent(scope.selectedObj.fieldOperator.name)
                  ? scope.selectedObj.fieldOperator.name
                  : "-";
              scope.placeholder = mevName + " - " + fieldOperatorName;
            }
          }
          scope.$watch("preSelectedObj", function(newVal, oldVal) {
            if (scope.objType === "zone") {
              if (cmnSvc.isObjPresent(scope.preSelectedObj) && !isDeletedZone) {
                scope.placeholder = cmnSvc.isObjPresent(
                  scope.preSelectedObj.name
                )
                  ? scope.preSelectedObj.name
                  : "-";
              }
            }
          });
          scope.$watch("selectedObj", function(newVal, oldVal) {
            if (scope.objType === "zone") {
              if (cmnSvc.isObjPresent(scope.selectedObj) && !isDeletedZone) {
                scope.$parent.updateZoneInfo(scope.selectedObj);
              }
            }
          });
        }

        init();
      }
    };
  }
})();
