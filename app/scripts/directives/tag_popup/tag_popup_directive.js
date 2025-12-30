/**
 * @ngdoc directive
 * @name tsTagPopup
 * @module directives
 *
 * @requires sessionService
 * @requires commonService
 * @requires tagPopupDirectiveService
 *
 * @restrict E
 * @scope
 * @param {Object} tagObj Object containing the list of tags
 * @param {Function} selectTagFn Contains function to update the selected tag value
 * @param {Function} updateTagFn Contains function to update when tag value is edited or deleted
 * @param {Integer} index Contains index of selected tag to be used in another directive
 * @param {Integer} parentIndex Contains index of outer array to be used in another directive
 * @param {String} tagObjKey Contains the string uuid value of tag
 * @param {Object} parentTagObj Contains the parent tag object when multiple types of tags being used in same page
 *
 * @description
 * Directive definition for tsTagPopup.
 * Supports listing of MEV and EHT groups in the pop up and functionalities like selection of tag and opening tag modal.
 * The directive has to be configured with these pre-determined values corresponding to the page where the tag-popup is to be shown.
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsTagPopup", tsTagPopup);

  tsTagPopup.$inject = [
    "sessionService",
    "commonService",
    "tagPopupDirectiveService"
  ];

  /**
   * @ngdoc method
   * @name tsTagPopup#tsTagPopup
   *
   * @param {service} sessionService Contains the functionalities related to session
   * @param {service} commonService Contains common utility service functions.
   * @param {service} tagPopupDirectiveService Contains service functionalities for tag-popup
   *
   * @description
   * Defines the element directive `tsTagPopup` to support listing of MEV and EHT groups in the pop up and functionalities like selection of tag and opening tag modal.
   *
   * @returns {Object} Object containing the directive definition for tsTagPopup
   */
  function tsTagPopup(sessionService, commonService, tagPopupDirectiveService) {
    return {
      restrict: "E",
      scope: {
        tagObj: "=",
        selectTagFn: "&",
        updateTagFn: "&",
        index: "@",
        parentIndex: "@", //will be referred in tsNewAssetForm directive, scope.formObj.formList[parentIndex][index]
        tagObjKey: "@",
        parentTagObj: "="
      },
      templateUrl: "views/directives/tag_popup/tag_popup.directive.html",
      link: function(scope, $watch) {
        scope.selectTag = selectTag;
        scope.newTagAdded = newTagAdded;
        scope.editedTag = editedTag;

        /* ======================================== Var ==================================================== */
        scope.tagList = {};

        /* ======================================== Services =============================================== */
        var svc = tagPopupDirectiveService;
        var sessionSvc = sessionService;
        var cmnSvc = commonService;

        /* ======================================== Public Methods ========================================= */

        /**
         * @ngdoc method
         * @name tsTagPopup#newTagAdded
         *
         * @param {Object} newTag Contains the newTag object
         *
         * @description
         * Adds newly added tag in tagList maintained in the directive scope
         */
        function newTagAdded(newTag) {
          scope.tagList.newList.push({
            id: newTag.id,
            name: newTag.name,
            toEdit: false,
            isSelected: false
          });
        }

        /**
         * @ngdoc method
         * @name tsTagPopup#editedTag
         *
         * @param {Object} tagObj Contains the updated tag object
         * @param {String} tagAction Contains the action text edit or delete performed on the tag
         *
         * @description
         * Updates tag in tagList maintained in the directive scope
         */
        function editedTag(tagObj, tagAction) {
          scope.updateTagFn()(
            tagObj,
            tagAction,
            scope.index,
            scope.parentIndex
          );
        }

        /**
         * @ngdoc method
         * @name tsTagPopup#selectTag
         *
         * @param {Integer} tagIndex Contains the tag index selection value
         *
         * @description
         * Adds newly selected tag
         */
        function selectTag(tagIndex) {
          scope.tagList.newList[tagIndex].isSelected = !scope.tagList.newList[
            tagIndex
          ].isSelected;
          scope.selectTagFn()(
            scope.tagList.newList[tagIndex],
            scope.index,
            scope.parentIndex,
            scope.tagObjKey,
            scope.parentTagObj
          );
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @ngdoc method
         * @name tsTagPopup#processTagOnUpdateSession
         *
         * @param {Array} tagObjList Contains the updated tag list
         *
         * @description
         * Updates the tag list when session list of tags gets updated
         */
        function processTagOnUpdateSession(tagObjList) {
          var tmpTagObjList = [];
          angular.copy(tagObjList, tmpTagObjList);

          if (tmpTagObjList.length > 0) {
            scope.tagList.newList.forEach(function(element) {
              element.isSelected = false;
            });

            scope.tagList.newList.forEach(function(newListElement) {
              scope.tagList.list.forEach(function(tagObjListElement) {
                if (
                  tagObjListElement.isSelected == true &&
                  tagObjListElement.id == newListElement.id
                ) {
                  newListElement.isSelected = true;
                }
              });
            });
          } else {
            if (
              !(
                scope.tagList.newList === undefined ||
                scope.tagList.newList === null
              )
            ) {
              scope.tagList.newList.forEach(function(element) {
                element.isSelected = false;
              });
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsTagPopup#processTagOnLocalUpdate
         *
         * @param {Array} tagObjList Contains the updated tag list
         *
         * @description
         * Updates the tag list when locally the tag list is updated
         */
        function processTagOnLocalUpdate(tagObjList) {
          var tmpTagObjList = [];
          angular.copy(tagObjList, tmpTagObjList);

          if (tmpTagObjList.length > 0) {
            scope.tagList.newList.forEach(function(element) {
              element.isSelected = false;
            });

            scope.tagList.newList.forEach(function(newListElement) {
              tmpTagObjList.forEach(function(tagObjListElement) {
                if (
                  tagObjListElement.isSelected == true &&
                  tagObjListElement.id == newListElement.id
                ) {
                  newListElement.isSelected = true;
                }
              });
            });
          } else {
            if (
              !(
                scope.tagList.newList === undefined ||
                scope.tagList.newList === null
              )
            ) {
              scope.tagList.newList.forEach(function(element) {
                element.isSelected = false;
              });
            }
          }
        }

        /**
         * @ngdoc method
         * @name tsTagPopup#init
         *
         * @description
         * Initialisation function for tsTagPopup directive. This registeres watcher to watch the changes in list of tags
         * maintained in session service as well as the local tagObj list mantained.
         */
        function init() {
          scope.parentClicked = 0;
          scope.parentClick = function() {
            scope.parentClicked = Math.random();
          };
          scope.uuid = cmnSvc.getUUID();
          scope.tagList.showTitle = false;
          angular.copy(scope.tagObj, scope.tagList);
          scope.tagList["newList"] = [];

          scope.$watch(
            function() {
              return sessionService.getTagObjs();
            },
            function(newVal, oldVal) {
              angular.copy(
                sessionSvc.tags[scope.tagList.typeCode],
                scope.tagList["newList"]
              );
              if (scope.tagObj.list.length != scope.tagList.list) {
                angular.copy(scope.tagObj.list, scope.tagList.list);
              }
              processTagOnUpdateSession(
                sessionSvc.tags[scope.tagList.typeCode]
              );
            },
            true
          );

          scope.$watch(
            "tagObj.list",
            function(newVal, oldVal) {
              processTagOnLocalUpdate(newVal);
            },
            true
          );
        }

        init();
      }
    };
  }
})();
