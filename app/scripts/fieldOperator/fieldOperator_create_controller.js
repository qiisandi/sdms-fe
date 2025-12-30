(function() {
  "use strict";

  angular
    .module("fieldOperator")
    .controller("fieldOperatorCreateController", fieldOperatorCreateController);

  fieldOperatorCreateController.$inject = [
    "$translate",
    "eventsService",
    "translationHelper",
    "rootService",
    "$stateParams",
    "commonService",
    "fieldOperatorService",
    "sessionService"
  ];

  function fieldOperatorCreateController(
    $translate,
    eventsService,
    translationHelper,
    rootService,
    $stateParams,
    commonService,
    fieldOperatorService,
    sessionService
  ) {
    var vm = this;
    vm.createNewFieldOperator = createNewFieldOperator;

    /* ======================================== Var ==================================================== */
    vm.misc = {
      isEdit: false,
      fieldOperatorDetail: {} // This will be populated if isEdit is true
    };

    vm.formObj = {
      type: "fieldOperator",
      dataId: -1,
      isEdit: false,
      header: "",
      permission: sessionService.userData.permissions["manage_assets"],
      submitFormBtnLbl: "",
      formList: [
        [
          // Left container
          {
            type: "picture",
            label: "ASSETS.MISC.PICTURE_LABEL",
            val: "",
            class: "pictureObjContainer",
            name: "imageUrl",
            isMutable: true
          },
          {
            type: "text",
            label: "ASSETS.MISC.NAME_LABEL",
            val: "",
            name: "name",
            isRequired: false,
            isMutable: false
          },
          {
            type: "notes",
            label: "ASSETS.MISC.NOTES_LABEL",
            notesList: [],
            class: "",
            isMutable: true
          }
        ],

        [
          // Mid container
          {
            type: "table",
            label: "ASSETS.FIELD_OPERATOR.WORKING_HOURS_LABEL",
            name: "workingHours",
            headers: [
              {
                label: "COMMON.DAY_LABEL",
                class: "dayColContainer"
              },
              {
                label: "ASSETS.FIELD_OPERATOR.START_TIME_LABEL",
                second_level_label: "ASSETS.FIELD_OPERATOR.HOUR_LABEL",
                class: "startTimeColContainer"
              },
              {
                label: "ASSETS.FIELD_OPERATOR.END_TIME_LABEL",
                second_level_label: "ASSETS.FIELD_OPERATOR.HOUR_LABEL",
                class: "endTimeColContainer"
              },
              {
                label: "ASSETS.FIELD_OPERATOR.BREAK_START_LABEL",
                second_level_label: "ASSETS.FIELD_OPERATOR.HOUR_LABEL",
                class: "breakStartColContainer"
              },
              {
                label: "ASSETS.FIELD_OPERATOR.BREAK_END_LABEL",
                second_level_label: "ASSETS.FIELD_OPERATOR.HOUR_LABEL",
                class: "breakEndColContainer"
              },
              {
                label: "ASSETS.FIELD_OPERATOR.BREAK_DURATION_LABEL",
                second_level_label: "ASSETS.FIELD_OPERATOR.HOUR_LABEL",
                class: "breakDurationColContainer"
              }
            ],
            contents: []
          }
        ]
      ]
    };

    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Services =============================================== */
    var svc = fieldOperatorService;
    var cmnSvc = commonService;
    var stateParam = $stateParams;
    var rootSvc = rootService;
    var translationSvc = translationHelper;
    var evntSvc = eventsService;
    var translate = $translate;

    /* ======================================== Public Methods ========================================= */
    function createNewFieldOperator(formDirectiveObj) {
      var dataObj = {};

      var newFieldOperatorData = {
        // 'status': formDirectiveObj.status.toUpperCase() === "NON_JOB_FORM.RADIO_BUTTONS.ACTIVE_LABEL" ? 1 : 0 // 0 for inactive, 1 for active
      };

      if (cmnSvc.isObjPresent(formDirectiveObj.imageUrl) == true) {
        newFieldOperatorData["image_url"] = formDirectiveObj.imageUrl;
      }

      if (
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl) &&
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl.name)
      ) {
        newFieldOperatorData[
          "image_extension"
        ] = formDirectiveObj.imageUrl.name.split(".").pop();
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.name) == true) {
        newFieldOperatorData["name"] = formDirectiveObj.name;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.workingHours) == true) {
        for (
          var i = 0, length = formDirectiveObj.workingHours.length;
          i < length;
          i++
        ) {
          if (
            cmnSvc.isObjPresent(
              formDirectiveObj.workingHours[i].startTimeHour
            ) &&
            cmnSvc.isObjPresent(formDirectiveObj.workingHours[i].startTimeMins)
          ) {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_work_start"
            ] =
              formDirectiveObj.workingHours[i].startTimeHour +
              ":" +
              formDirectiveObj.workingHours[i].startTimeMins;
          } else {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_work_start"
            ] = "";
          }

          if (
            cmnSvc.isObjPresent(formDirectiveObj.workingHours[i].endTimeHour) &&
            cmnSvc.isObjPresent(formDirectiveObj.workingHours[i].endTimeMins)
          ) {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_work_end"
            ] =
              formDirectiveObj.workingHours[i].endTimeHour +
              ":" +
              formDirectiveObj.workingHours[i].endTimeMins;
          } else {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_work_end"
            ] = "";
          }

          if (
            cmnSvc.isObjPresent(
              formDirectiveObj.workingHours[i].breakStartHour
            ) &&
            cmnSvc.isObjPresent(formDirectiveObj.workingHours[i].breakStartMins)
          ) {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_break_start"
            ] =
              formDirectiveObj.workingHours[i].breakStartHour +
              ":" +
              formDirectiveObj.workingHours[i].breakStartMins;
          } else {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_break_start"
            ] = "";
          }

          if (
            cmnSvc.isObjPresent(
              formDirectiveObj.workingHours[i].breakEndHour
            ) &&
            cmnSvc.isObjPresent(formDirectiveObj.workingHours[i].breakEndMins)
          ) {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_break_end"
            ] =
              formDirectiveObj.workingHours[i].breakEndHour +
              ":" +
              formDirectiveObj.workingHours[i].breakEndMins;
          } else {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName + "_break_end"
            ] = "";
          }

          if (
            cmnSvc.isObjPresent(
              formDirectiveObj.workingHours[i].breakDurationHour
            ) &&
            cmnSvc.isObjPresent(
              formDirectiveObj.workingHours[i].breakDurationMins
            )
          ) {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName +
                "_break_duration"
            ] =
              (parseInt(formDirectiveObj.workingHours[i].breakDurationHour) ||
                0) *
                60 +
              parseInt(formDirectiveObj.workingHours[i].breakDurationMins);
          } else {
            newFieldOperatorData[
              formDirectiveObj.workingHours[i].apiMappedDayName +
                "_break_duration"
            ] = "";
          }
        }
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.notes) == true) {
        newFieldOperatorData["notes"] = formDirectiveObj.notes;
      } else {
        newFieldOperatorData["notes"] = [];
      }

      if (cmnSvc.isObjPresent(vm.misc.isEdit) == true) {
        // Set a sleep here to wait for the translated data to finish processing
        setTimeout(function() {
          delete svc.fieldOperator[vm.formObj.dataId];

          cmnSvc.loadingMode(true);
          svc
            .updateFieldOperatorSvc(newFieldOperatorData, vm.formObj.dataId)
            .then(
              function(rs) {
                cmnSvc.loadingMode(false);
                dataObj = {
                  msgList: [
                    "Congratulations!",
                    "Field Operator #" +
                      vm.formObj.dataId +
                      " updated successfully"
                  ]
                };
                cmnSvc.openModal("success", undefined, dataObj);
                rootSvc.goToPage(
                  "root.fieldOperator_detail",
                  1,
                  stateParam.dataId,
                  vm.formObj.dataId,
                  true
                );
              },
              function(err) {
                cmnSvc.loadingMode(false);
                if (err.status == "CONFLICT_ERROR") {
                  forceUpdateFO(
                    newFieldOperatorData,
                    vm.formObj.dataId,
                    err.data.join()
                  );
                } else {
                  cmnSvc.processErrorAndShowModal(err);
                }
              }
            );
        }, 1000);
      }
    }

    /* ======================================== Private Methods ======================================== */
    function forceUpdateFO(fieldOperatorObj, fieldOperatorId, errorMessage) {
      var updateDataObj = {
        msgList: [errorMessage, currentLangObj.ASSETS.MISC.CONFIRMATION_MSG],
        yesBtn: function() {
          cmnSvc.loadingMode(true);
          fieldOperatorObj["confirm_working_hour_update"] = true;
          svc.updateFieldOperatorSvc(fieldOperatorObj, fieldOperatorId).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [
                  "Congratulations!",
                  "Field Operator #" +
                    vm.formObj.dataId +
                    " updated successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);
              rootSvc.goToPage(
                "root.fieldOperator_detail",
                1,
                stateParam.dataId,
                fieldOperatorId,
                true
              );
            },
            function(err) {
              cmnSvc.loadingMode(false);
              // Pop up error
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }
      };
      cmnSvc.openModal("alert", undefined, updateDataObj);
    }

    function processEditForm() {
      vm.formObj.formList.forEach(function(container) {
        container.forEach(function(e1) {
          if (
            e1.type != "notes" &&
            e1.name != "status" &&
            e1.type != "table" &&
            e1.type != "twoRadioBtn"
          ) {
            e1.val = cmnSvc.isObjPresent(vm.misc.fieldOperatorDetail[e1.name])
              ? vm.misc.fieldOperatorDetail[e1.name]
              : "";
          } else {
            if (e1.type == "notes") {
              vm.formObj.notesList = cmnSvc.isObjPresent(
                vm.misc.fieldOperatorDetail["notes"]
              )
                ? vm.misc.fieldOperatorDetail["notes"]
                : [];
            } else if (e1.type == "table") {
              if (e1.name == "workingHours") {
                e1.contents = vm.misc.fieldOperatorDetail[e1.name];
              }
            } else if (e1.type == "twoRadioBtn") {
              for (var i = 0, length = e1.contents.length; i < length; i++) {
                if (
                  e1.contents[i].val == vm.misc.fieldOperatorDetail[e1.name]
                ) {
                  e1.contents[i].isSelected = true;
                } else {
                  e1.contents[i].isSelected = false;
                }
              }
            }
          }
        });
      });
    }

    function init() {
      var stateParamProcessed = stateParam.dataId;
      if (cmnSvc.isObjPresent(stateParam.isEdit) == true) {
        vm.misc.isEdit = stateParam.isEdit;
        vm.formObj.isEdit = stateParam.isEdit;

        vm.formObj.header = "ASSETS.FIELD_OPERATOR.EDIT_FIELD_OPERATOR";
        vm.formObj.submitFormBtnLbl =
          "ASSETS.FIELD_OPERATOR.UPDATE_FIELD_OPERATOR";

        if (
          cmnSvc.isObjPresent(svc.fieldOperator[stateParamProcessed]) == true
        ) {
          vm.misc.fieldOperatorDetail = svc.fieldOperator[stateParamProcessed];
          var obj = {
            lbl: cmnSvc.isObjPresent(vm.misc.fieldOperatorDetail.name)
              ? vm.misc.fieldOperatorDetail.name
              : "Field Operator",
            dataId: stateParamProcessed
          };
          evntSvc.event_stateModified(5, obj);
          processEditForm();
          svc.fieldOperator[stateParamProcessed].isEdit = true;
        } else {
          cmnSvc.loadingMode(true);
          svc.getFieldOperatorByIdSvc(stateParamProcessed).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.misc.fieldOperatorDetail =
                svc.fieldOperator[stateParamProcessed];
              svc.fieldOperator[stateParamProcessed].isEdit = true;
              var obj = {
                lbl: cmnSvc.isObjPresent(vm.misc.fieldOperatorDetail.name)
                  ? vm.misc.fieldOperatorDetail.name
                  : "Field Operator",
                dataId: stateParamProcessed
              };
              evntSvc.event_stateModified(5, obj);
              processEditForm();
            },
            function(err) {
              cmnSvc.loadingMode(false);
              // Pop up error
              var dataObj = {
                msgList: cmnSvc.isObjPresent(rs.message)
                  ? [JSON.parse(JSON.stringify(err.message))]
                  : [],
                okBtn: function() {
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

      vm.formObj.dataId = stateParamProcessed;
    }

    init();
  }
})();
