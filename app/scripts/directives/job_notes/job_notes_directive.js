/**
 * @ngdoc directive
 * @name tsJobNotes
 * @module directives
 *
 * @requires commonService
 * @requires rootService
 * @requires tsJobNotesDirectiveService
 * @requires sessionService
 * @requires $translate
 * @requires translationHelper
 *
 * @restrict E
 * @scope
 * @param {Object} data Data object containing the details of asset type and Id to fetch related job information
 *
 * @description
 * Directive definition for tsJobNotes.
 * Supports note addition and listing feature for a job.
 **/

(function() {
  "use strict";

  angular.module("directives").directive("tsJobNotes", tsJobNotes);

  tsJobNotes.$inject = [
    "commonService",
    "rootService",
    "tsJobNotesDirectiveService",
    "sessionService",
    "$translate",
    "translationHelper"
  ];

  /**
   * @ngdoc method
   * @name tsJobNotes#tsJobNotes
   *
   * @param {service} commonService Contains common utility service functions
   * @param {service} rootService Contains service functions that facilitate state changes and API interactions for root template
   * @param {service} tsJobNotesDirectiveService Contains service functions that facilitate  API interactions for tsJobNotes directive
   * @param {service} sessionService Contains utility service functions related to session
   * @param {service} $translate Contains angular service functions that faciliate the translation of strings.
   * @param {service} translationHelper Contains service functions that provides translation type and value of translated strings.
   *
   * @description
   * Defines the element directive `tsJobNotes` to support listing of notes for a a job with attribute details and functionalities like search and sort
   *
   * @returns {Object} Object containing the directive definition for tsJobNotes
   */
  function tsJobNotes(
    commonService,
    rootService,
    tsJobNotesDirectiveService,
    sessionService,
    $translate,
    translationHelper
  ) {
    return {
      restrict: "E",
      scope: {
        jobId: "@",
        edit: "@",
        jobData: "=?"
      },
      templateUrl: "views/directives/job_notes/job_notes.directive.html",
      link: function(scope) {
        scope.showNotes = showNotes;
        scope.addNotes = addNotes;
        scope.updateNote = updateNote;
        scope.removeNotes = removeNotes;
        scope.editNote = editNote;
        scope.cancelEditNote = cancelEditNote;

        /* ======================================== Var ==================================================== */
        scope.isNoteSectionOpen = false;
        scope.isEditAllowed = scope.edit == "true" ? true : false;
        scope.misc = {
          notesList: [],
          noteObj: {}
        };
        var currentLangObj = translationHelper.getTranslationType(
          $translate.use()
        );

        /* ======================================== Services =============================================== */
        var svc = tsJobNotesDirectiveService;
        var cmnSvc = commonService;
        var rootSvc = rootService;
        var sessionSvc = sessionService;

        /* ======================================== Public Methods ========================================= */
        /**
         * @ngdoc method
         * @name tsJobNotes#showNotes
         *
         * @description
         * Toggles the section of list of notes and note addition
         */
        function showNotes() {
          scope.isNoteSectionOpen = !scope.isNoteSectionOpen;
          if (scope.isNoteSectionOpen) {
            angular.copy(scope.jobData.notes, scope.misc.notesList);
          }
        }

        /**
         * @ngdoc method
         * @name tsJobNotes#addNote
         *
         * @description
         * Adds the note for a job
         */
        function addNotes() {
          if (cmnSvc.isObjPresent(scope.misc.noteObj.notes)) {
            var tmpObj = {
              id: cmnSvc.getUUID(),
              message: angular.copy(scope.misc.noteObj.notes),
              createdBy: sessionSvc.userData.username,
              createdAt: Date.now()
            };
            if (cmnSvc.isObjPresent(scope.edit) == true) {
              scope.misc.notesList.push(tmpObj);
            }
            //Reset the add note section
            angular.copy({}, scope.misc.noteObj);

            var noteObj = {
              notable_id: scope.jobId,
              notable_type: "Job",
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
                    scope.jobData.notes.push(scope.misc.notesList[i]);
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
                for (var i = scope.misc.notesList.length - 1; i > 0; i--) {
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
         * @name tsJobNotes#removeNote
         *
         * @param {Number} index Contains index of notes from notes list
         *
         * @description
         * Removes the note and updates the job notes
         */
        function removeNotes(noteId) {
          var index = getIndexOfNote(noteId);
          var dataObj = {
            msgList: [currentLangObj.JOB_FORM.DELETION_CONFIRMATION_MESSAGE],
            yesBtn: function() {
              var removedNoteObj = scope.misc.notesList.splice(index, 1);
              cmnSvc.loadingMode(true);
              svc.deleteNoteSvc(removedNoteObj[0].id).then(
                function(response) {
                  cmnSvc.loadingMode(false);
                  scope.jobData.notes.splice(index, 1);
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
         * @name tsJobNotes#editNote
         *
         * @param {integer} index Index of note to be edited from the list
         *
         * @description
         * Note is activated with edit features like showing window to change the note text.
         */
        function editNote(noteId) {
          var index = getIndexOfNote(noteId);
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
         * @name tsJobNotes#cancelEditNote
         *
         * @param {integer} index Index of note to be edited from the list
         *
         * @description
         * Cancels the editing operation on the note.
         */
        function cancelEditNote(noteId) {
          var index = getIndexOfNote(noteId);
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
         * @name tsJobNotes#updateNote
         *
         * @param {integer} index Index of note to be updated from the list
         *
         * @description
         * Changes edit view of note to default view mode.
         */
        function updateNote(noteId) {
          var index = getIndexOfNote(noteId);
          var noteId = scope.misc.notesList[index].id;
          var noteMessage = scope.misc.notesList[index].message;

          var noteObj = {
            notable_id: scope.jobId,
            notable_type: "Job",
            message: noteMessage
          };

          cmnSvc.loadingMode(true);
          svc.updateNoteSvc(noteObj, noteId).then(
            function(response) {
              cmnSvc.loadingMode(false);
              delete scope.misc.notesList[index].isEditMode;
              delete scope.misc.notesList[index].copyOfOriginalMessage;

              for (
                var i = 0, length = scope.jobData.notes.length;
                i < length;
                i++
              ) {
                if (scope.jobData.notes[i].id == noteId) {
                  scope.jobData.notes[i].message = noteMessage;
                }
              }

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
        /* ======================================== Private Methods ======================================== */
          
        function getIndexOfNote(id) {
            for (var i = 0, length = scope.jobData.notes.length; i < length; i++) {
                if (scope.jobData.notes[i].id == id) {
                    break;
                }
            }
            return i;
        }
      }
    };
  }
})();
