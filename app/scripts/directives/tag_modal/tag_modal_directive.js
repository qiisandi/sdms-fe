/**
 * @ngdoc directive
 * @name tsTagModal
 * @module directives
 *
 * @requires $translate
 * @requires translationHelper
 * @requires sessionService
 * @requires commonService
 * @requires tagModalDirectiveService
 *
 * @restrict E
 * @scope
 * @param {Array} tagList Data array containing the list of tags
 * @param {Function} syncAddedTag To push new tag to list
 * @param {Function} syncEditedTag To push existing tag update to list
 * @param {Function} syncDeletedTag To push deletion of tag from list
 * @param {String} uuid Contains the universal unique id to maintain the tag list
 * @param {Integer} parentClicked Contains random integer value when parent element is clicked
 *
 * @description
 * Directive definition for tsTagModal.
 * Supports listing of MEV and EHT groups in the modal and functionalities like add, edit and delete.
 * The directive has to be configured with these pre-determined values corresponding to the page where the tag-modal is to be shown.
 **/
(function() {
  "use strict";

  angular.module("directives").directive("tsTagModal", tsTagModal);

  tsTagModal.$inject = [
    "$translate",
    "translationHelper",
    "sessionService",
    "commonService",
    "tagModalDirectiveService"
  ];

  /**
   * @ngdoc method
   * @name tsTagModal#tsTagModal
   *
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} sessionService Contains the functionalities related to session
   * @param {service} commonService Contains common utility service functions.
   * @param {service} tagModalDirectiveService Contains service functionalities for tag-modal
   *
   * @description
   * Defines the element directive `tsTagModal` to support listing of MEV and EHT groups in the modal and functionalities like add, edit and delete
   *
   * @returns {Object} Object containing the directive definition for tsTagModal
   */
  function tsTagModal(
    $translate,
    translationHelper,
    sessionService,
    commonService,
    tagModalDirectiveService
  ) {
    return {
      restrict: "E",
      scope: {
        tagList: "=",
        syncAddedTag: "&", // To push to add new tag to list
        syncEditedTag: "&", // To update tag in list
        syncDeletedTag: "&", // To delete tag to list
        uuid: "@",
        parentClicked: "@?"
      },
      templateUrl: "views/directives/tag_modal/tag_modal.directive.html",
      link: function(scope) {
        scope.addNewTag = addNewTag;
        scope.editTag = editTag;
        scope.saveEditTag = saveEditTag;
        scope.cancelEditTag = cancelEditTag;
        scope.deleteTag = deleteTag;
        scope.closeTagModal = closeTagModal;

        /* ======================================== Var ==================================================== */
        scope.newTag = {
          tag: ""
        };
        scope.misc = {
          indexOfTagToEdit: -1,
          beforeSave: true,
          newTagForm: {}
        };
        scope.successMsg = "";
        var tempTag = {};
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        /* ======================================== Services =============================================== */
        var svc = tagModalDirectiveService;
        var cmnSvc = commonService;
        var sessionSvc = sessionService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsTagModal#closeTagModal
         *
         * @description
         * Closes the modal and resets the edited tag info on the modal
         */
        function closeTagModal() {
          scope.newTag.tag = "";
          for (var index in tempTag) {
            cancelEditTag(index);
          }
        }

        /**
         * @ngdoc method
         * @name tsTagModal#deleteTag
         *
         * @requires {Integer} index Contains position of data in the list
         *
         * @description
         * Deletes the selected tag.
         */
        function deleteTag(index) {
          scope.successMsg = "";
          svc.deleteTagSvc(scope.tagList.newList[index].id).then(
            function(rs) {
              scope.syncDeletedTag()(
                {
                  id: scope.tagList.newList[index].id
                },
                "delete"
              );
              scope.tagList.newList.splice(index, 1);
              sessionSvc.tags[scope.tagList.typeCode].splice(index, 1);
              scope.successMsg = rs.message;
            },
            function(err) {
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }

        /**
         * @ngdoc method
         * @name tsTagModal#cancelEditTag
         *
         * @requires {Integer} index Contains position of data in the list
         *
         * @description
         * Cancels editing of the selected tag.
         */
        function cancelEditTag(index) {
          angular.copy(tempTag[index], scope.tagList.newList[index]);
          delete tempTag[index];
          scope.tagList.newList[index].toEdit = false;
        }

        /**
         * @ngdoc method
         * @name tsTagModal#saveEditTag
         *
         * @requires {Integer} index Contains position of data in the list
         *
         * @description
         * Saves edited tag from the list of tags.
         */
        function saveEditTag(index) {
          scope.successMsg = "";
          var tagObj = {
            id: scope.tagList.newList[index].id,
            name: scope.tagList.newList[index].name.toUpperCase(),
            description: "",
            tag_type: scope.tagList.typeCode
          };
          svc.editTagSvc(tagObj, scope.tagList.newList[index].id).then(
            function(rs) {
              scope.syncEditedTag()(tagObj, "edit");
              sessionSvc.tags[scope.tagList.typeCode].forEach(function(obj) {
                if (obj.id == tagObj.id) {
                  obj.name = tagObj.name;
                }
              });
              delete tempTag[index];
              scope.tagList.newList[index].toEdit = false;
              scope.successMsg = rs.message;
            },
            function(err) {
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }

        /**
         * @ngdoc method
         * @name tsTagModal#editTag
         *
         * @requires {Integer} index Contains position of data in the list
         *
         * @description
         * Triggers the edit mode to be enabled, and gives user to option to write. It also maintains the old value of the tag.
         */
        function editTag(index) {
          scope.tagList.newList[index].toEdit = true;
          tempTag[index] = angular.copy(scope.tagList.newList[index]);
        }

        /**
         * @ngdoc method
         * @name tsTagModal#addNewTag
         *
         * @description
         * Saves newly added tag.
         */
        function addNewTag() {
          scope.successMsg = "";
          var tmpObj = {};
          angular.copy(scope.newTag, tmpObj);
          angular.copy({}, scope.newTag);
          svc
            .createTagSvc({
              name: tmpObj.tag.toUpperCase(),
              tag_type: scope.tagList.typeCode,
              user_id: sessionSvc.userData.user_id
            })
            .then(
              function(rs) {
                scope.syncAddedTag()(rs.data);
                sessionSvc.tags[scope.tagList.typeCode].push({
                  id: rs.data.id,
                  name: tmpObj.tag.toUpperCase(),
                  toEdit: false,
                  isSelected: false
                });
                cmnSvc.resetForm(scope.misc.newTagForm, scope.newTag);
                scope.successMsg = rs.message;
              },
              function(err) {
                cmnSvc.processErrorAndShowModal(err);
              }
            );
        }

        /* ======================================== Private Methods ======================================== */
        /**
         * @ngdoc method
         * @name tsTagModal#init
         *
         * @description
         * Initialisation function for tsTagModal. It checks if the modal parent element is clicked and resets the validation msg and any pending user actions.
         */
        function init() {
          scope.$watch("parentClicked", function(newValues, oldValues) {
            scope.newTag.tag = "";
            scope.successMsg = "";
          });
        }

        init();
      }
    };
  }
})();
