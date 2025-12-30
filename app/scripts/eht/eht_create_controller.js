/**
 * @ngdoc type
 * @name ehtCreateController
 * @module eht
 *
 * @requires translationHelper
 * @requires eventsService
 * @requires assetService
 * @requires $translate
 * @requires rootService
 * @requires $stateParams
 * @requires commonService
 * @requires ehtService
 * @requires configHelper
 * @requires sessionService
 *
 * @description
 * This defines the constructor for ehtCreateController and stores object details to pass to tsNewAssetForm.
 * This also defines the methods to update already existing EHT.
 */
(function() {
  "use strict";

  angular.module("eht").controller("ehtCreateController", ehtCreateController);

  ehtCreateController.$inject = [
    "translationHelper",
    "eventsService",
    "assetService",
    "$translate",
    "rootService",
    "$stateParams",
    "commonService",
    "ehtService",
    "configHelper",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name ehtCreateController#ehtCreateController
   *
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered
   * @param {service} assetService Contains service functions that facilitate API interactions for asset page
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {service} ehtService Contains service functions that facilitate API interactions for EHT page
   * @param {service} configHelper Contains the configuration related to tag types codes
   * @param {service} sessionService Contains session related utility functions
   *
   * @description
   * Defines constructor function for the EHT edit page controller
   */
  function ehtCreateController(
    translationHelper,
    eventsService,
    assetService,
    $translate,
    rootService,
    $stateParams,
    commonService,
    ehtService,
    configHelper,
    sessionService
  ) {
    var vm = this;
    vm.createNewEht = createNewEht;

    /* ======================================== Var ==================================================== */
    vm.misc = {
      isEdit: false,
      ehtDetail: {} // This will be populated if isEdit is true
    };

    vm.formObj = {
      type: "eht",
      dataId: -1,
      isEdit: false,
      header: "",
      permission: sessionService.userData.permissions["manage_assets"],
      submitFormBtnLbl: "",
      addressObj: {},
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
            class: "halfWidth",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.UNAVAILABILITY_START_DATE_LABEL",
            val: "",
            name: "unavailabilityStart",
            minLimit: "",
            maxLimit: "",
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.UNAVAILABILITY_END_DATE_LABEL",
            val: "",
            name: "unavailabilityEnd",
            minLimit: "",
            maxLimit: "",
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          }
        ],

        [
          // Mid container
          {
            type: "text",
            label: "ASSETS.MISC.CONTRACTOR_LABEL",
            name: "contractor",
            class: "",
            isRequired: false,
            isMutable: false
          },
          {
            type: "phoneNumber",
            label: "ASSETS.MISC.CONTRACTOR_NUMBER_LABEL",
            name: "contractorNumber",
            class: "",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.CONTRACT_START_LABEL",
            name: "contractStartDate",
            minLimit: "",
            maxLimit: "",
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.CONTRACT_END_LABEL",
            name: "contractEndDate",
            minLimit: "",
            maxLimit: "",
            class: "halfWidth",
            isRequired: false,
            isMutable: false
          },
          {
            type: "text",
            label: "ASSETS.MISC.CONTRACT_SUPERVISOR_LABEL",
            name: "contractSupervisor",
            class: "halfWidth",
            isRequired: false,
            isMutable: false
          },
          {
            type: "phoneNumber",
            label: "ASSETS.MISC.CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL",
            name: "contractSupervisorPhoneNumber",
            class: "halfWidth",
            isRequired: false,
            isMutable: false
          }
        ],

        [
          // Right container
          {
            type: "tag",
            name: "ehtGroups",
            label: "ASSETS.TAGS.EHT_GROUPS_LABEL",
            tagList: {
              label: "ASSETS.TAGS.EHT_GROUPS_LABEL",
              typeCode: configHelper.tagType.eht,
              list: []
            },
            class: "",
            isMutable: true
          },
          {
            type: "notes",
            label: "ASSETS.MISC.NOTES_LABEL",
            notesList: [],
            class: "",
            isMutable: true
          }
        ]
      ],
      notesList: [],
      phoneNumber: {}
    };

    var dataObj = {};

    /* ======================================== Services =============================================== */
    var svc = ehtService;
    var cmnSvc = commonService;
    var stateParam = $stateParams;
    var rootSvc = rootService;
    var translate = $translate;
    var assetSvc = assetService;
    var evntSvc = eventsService;
    var translationSvc = translationHelper;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name ehtCreateController#createNewEht
     *
     * @param {Object} formDirectiveObj Contains EHT form object which holds all the EHT details
     *
     * @description
     * Updates the existing EHT details with the new changes provided by the user. It calls the `PUT eht/:ehtId` API call to update EHT object
     */
    function createNewEht(formDirectiveObj) {
      var newEhtData = {
        // 'status': formDirectiveObj.ehtStatus.toUpperCase() === "NON_JOB_FORM.RADIO_BUTTONS.ACTIVE_LABEL" ? 1 : 0
      };

      newEhtData["image_url"] = cmnSvc.isObjPresent(formDirectiveObj.imageUrl)
        ? formDirectiveObj.imageUrl
        : "";

      newEhtData["image_extension"] =
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl) &&
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl.name)
          ? formDirectiveObj.imageUrl.name.split(".").pop()
          : "";

      if (cmnSvc.isObjPresent(formDirectiveObj.name) == true) {
        newEhtData["name"] = formDirectiveObj.name;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.status) == true) {
        newEhtData["status"] = formDirectiveObj.status;
      }

      if (
        (cmnSvc.isObjPresent(formDirectiveObj.baseLocation) &&
          cmnSvc.isObjPresent(formDirectiveObj.baseLocation.locationId)) == true
      ) {
        newEhtData["location_id"] = formDirectiveObj.baseLocation.locationId;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractor) == true) {
        newEhtData["contractor"] = formDirectiveObj.contractor;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractorNumber) == true) {
        newEhtData["contract_number"] = formDirectiveObj.contractorNumber;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractSupervisor) == true) {
        newEhtData["contract_supervisor"] = formDirectiveObj.contractSupervisor;
      }

      if (
        cmnSvc.isObjPresent(formDirectiveObj.contractSupervisorPhoneNumber) ==
        true
      ) {
        newEhtData[
          "contract_supervisor_phone"
        ] = cmnSvc.getPhoneNumberWithoutCountryCode(
          formDirectiveObj.contractSupervisorPhoneNumber
        );
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.ehtGroups) == true) {
        newEhtData["tags"] = [];
        formDirectiveObj.ehtGroups.forEach(function(tagDetail) {
          var tagObj = {
            id: tagDetail[0],
            name: tagDetail[1]
          };
          newEhtData["tags"].push(tagObj);
        });
      } else {
        newEhtData["tags"] = [];
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.notes) == true) {
        newEhtData["notes"] = formDirectiveObj.notes;
      } else {
        newEhtData["notes"] = [];
      }

      if (cmnSvc.isObjPresent(vm.misc.isEdit) == true) {
        // Set a sleep here to wait for the translated data to finish processing
        setTimeout(function() {
          delete svc.eht[vm.formObj.dataId];
          var dataObj = {};

          cmnSvc.loadingMode(true);
          svc.updateEhtSvc(newEhtData, vm.formObj.dataId).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              dataObj = {
                msgList: [
                  "Congratulations!",
                  "EHT #" + vm.formObj.dataId + " updated successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);

              rootSvc.goToPage(
                "root.eht_detail",
                1,
                stateParam.dataId,
                vm.formObj.dataId,
                true
              );
            },
            function(err) {
              cmnSvc.loadingMode(false);
              // Pop up error
              cmnSvc.processErrorAndShowModal(err);
            }
          );
        }, 1000);
      }
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name ehtCreateController#processEditForm
     *
     * @description
     * It formats the BE API response to be in sync with front-end object mapping. It maps the tags, notes, contractor details and other EHT attributes to front-end object
     */
    function processEditForm() {
      var currentLangObj = translationSvc.getTranslationType(translate.use());

      for (var i = 0, len = vm.formObj.formList.length; i < len; i++) {
        var container = vm.formObj.formList[i];
        for (var j = 0, length = container.length; j < length; j++) {
          var e1 = container[j];

          if (e1.type == "tag") {
            vm.misc.ehtDetail["ehtGroups"].forEach(function(element) {
              element.isSelected = true;
            });
            e1.tagList.list = vm.misc.ehtDetail["ehtGroups"];
          } else if (e1.type == "notes") {
            vm.formObj.notesList = cmnSvc.isObjPresent(
              vm.misc.ehtDetail["notes"]
            )
              ? vm.misc.ehtDetail["notes"]
              : [];
          } else if (e1.type == "phoneNumber") {
            if (cmnSvc.isObjPresent(vm.misc.ehtDetail[e1.name])) {
              vm.formObj.phoneNumber[e1.name] = cmnSvc.parsePhoneNumber(
                vm.misc.ehtDetail[e1.name]
              );
            }
          } else if (e1.type == "address") {
            if (cmnSvc.isObjPresent(vm.misc.ehtDetail[e1.name])) {
              e1.locationObj = vm.misc.ehtDetail[e1.name];
              vm.formObj.addressObj = vm.misc.ehtDetail[e1.name];
            }
          } else {
            e1.val = cmnSvc.isObjPresent(vm.misc.ehtDetail[e1.name])
              ? vm.misc.ehtDetail[e1.name]
              : "";
          }
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name ehtCreateController#init
     *
     * @description
     * Initialization function for `ehtCreateController`.
     * Populates the EHT form with EHT details.
     */
    function init() {
      var stateParamProcessed = stateParam.dataId;

      if (cmnSvc.isObjPresent(stateParam.isEdit)) {
        vm.misc.isEdit = stateParam.isEdit;
        vm.formObj.isEdit = stateParam.isEdit;
        vm.formObj.header = "ASSETS.EHT.EDIT_EHT";
        vm.formObj.submitFormBtnLbl = "ASSETS.EHT.UPDATE_EHT";

        if (cmnSvc.isObjPresent(svc.eht[stateParamProcessed]) == true) {
          vm.misc.ehtDetail = svc.eht[stateParamProcessed];
          var obj = {
            lbl: cmnSvc.isObjPresent(vm.misc.ehtDetail.name)
              ? vm.misc.ehtDetail.name
              : "EHT",
            dataId: stateParamProcessed
          };
          evntSvc.event_stateModified(5, obj);
          processEditForm();
          svc.eht[stateParamProcessed].isEdit = true;
        } else {
          cmnSvc.loadingMode(true);
          svc.getEhtByIdSvc(stateParamProcessed).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.misc.ehtDetail = svc.eht[stateParamProcessed];
              svc.eht[stateParamProcessed].isEdit = true;
              var obj = {
                lbl: cmnSvc.isObjPresent(vm.misc.ehtDetail.name)
                  ? vm.misc.ehtDetail.name
                  : "EHT",
                dataId: stateParam.dataId
              };
              evntSvc.event_stateModified(5, obj);
              processEditForm();
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: [JSON.parse(JSON.stringify(err.message))],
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

        assetSvc.getEhtsSvc().then(
          function(rs) {
            vm.formObj.formList[1][4].list = rs;
          },
          function(err) {}
        );
      }

      vm.formObj.dataId = stateParamProcessed;
    }

    init();
  }
})();
