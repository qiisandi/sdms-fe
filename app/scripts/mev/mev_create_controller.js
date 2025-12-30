/**
 * @ngdoc type
 * @name mevCreateController
 * @module mev
 *
 * @requires translationHelper
 * @requires eventsService
 * @requires assetService
 * @requires $translate
 * @requires rootService
 * @requires $stateParams
 * @requires commonService
 * @requires mevService
 * @requires $scope
 * @requires configHelper
 * @requires sessionService
 * @requires $timeout
 *
 * @description
 * This defines the constructor for mevCreateController and stores object details to pass to tsNewAssetForm.
 * This also defines the methods to update an existing MEV, and to add new zone.
 */

(function() {
  "use strict";

  angular.module("mev").controller("mevCreateController", mevCreateController);

  mevCreateController.$inject = [
    "translationHelper",
    "eventsService",
    "assetService",
    "$translate",
    "rootService",
    "$stateParams",
    "commonService",
    "mevService",
    "$scope",
    "configHelper",
    "sessionService",
    "$timeout"
  ];

  /**
   * @ngdoc method
   * @name mevCreateController#mevCreateController
   *
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered.
   * @param {service} assetService Contains service functions that facilitate API interactions for asset page
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {service} mevService Contains service functions that facilitate API interactions for MEV page
   * @param {Object} $scope Built in service by Angular that refers to the application model
   * @param {service} configHelper Contains the configuration related to tag types codes
   * @param {service} sessionService Contains utility function for session
   * @param {service} $timeout Built in functionality to support setTimeout related functionalities
   *
   * @description
   * Defines constructor function for the MEV edit page controller
   */
  function mevCreateController(
    translationHelper,
    eventsService,
    assetService,
    $translate,
    rootService,
    $stateParams,
    commonService,
    mevService,
    $scope,
    configHelper,
    sessionService,
    $timeout
  ) {
    var vm = this;
    vm.createNewMev = createNewMev;

    /* ======================================== Var ==================================================== */
    vm.misc = {
      isEdit: false,
      mevDetail: {}, // This will be populated if isEdit is true
      ehtSelected: null,
      zoneObj: {}
    };

    vm.formObj = {
      type: "mev",
      dataId: -1,
      isEdit: false,
      header: "",
      permission: sessionService.userData.permissions["manage_assets"],
      submitFormBtnLbl: "",
      phoneNumber: {},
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
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          },
          {
            type: "text",
            label: "ASSETS.MEV.PLATE_NUMBER_LABEL",
            val: "",
            name: "plateNumber",
            class: "halfWidth ",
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
          },
          {
            type: "address",
            label: "ASSETS.MISC.BASE_LOCATION_LABEL",
            val: "",
            locationObj: "",
            name: "baseLocation",
            class: "halfWidth ",
            isRequired: true,
            isMutable: true,
            isCreateNewAllowed: true
          },
          {
            type: "dropdown",
            label: "ASSETS.ZONES.ZONE_LABEL",
            name: "zone",
            list: [],
            selected: "",
            class: "halfWidth",
            isRequired: false,
            isMutable: true,
            isEdit: true,
            modalObj: {
              newZoneModal: true, //A hyperlink to open a modal to create new zone
              newZoneModalLabel: "ASSETS.ZONES.NEW_ZONE"
            }
          },
          {
            name: "zoneMap",
            class: "fullWidth",
            objDetails: ""
          }
        ],

        [
          // Mid container
          {
            type: "text",
            label: "ASSETS.MEV.BRAND_LABEL",
            val: "",
            name: "brand",
            class: "",
            isRequired: false,
            isMutable: true
          },
          {
            type: "text",
            label: "ASSETS.MEV.MODEL_LABEL",
            val: "",
            name: "model",
            class: "",
            isRequired: false,
            isMutable: true
          },
          {
            type: "tag",
            name: "mevGroups",
            label: "ASSETS.TAGS.MEV_GROUPS_LABEL",
            tagList: {
              label: "ASSETS.TAGS.MEV_GROUPS_LABEL",
              typeCode: configHelper.tagType.mev,
              list: []
            },
            class: "",
            isMutable: true
          },
          {
            type: "number",
            label: "ASSETS.MEV.MILEAGE_LABEL",
            name: "mileage",
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          },
          {
            type: "dropdown",
            label: "ASSETS.EHT.EHT_LABEL",
            name: "eht",
            list: [],
            selected: {},
            class: "halfWidth",
            isRequired: false,
            isMutable: true
          }
        ],

        [
          // Right container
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
            name: "contractorPhoneNumber",
            class: "",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.CONTRACT_START_LABEL",
            name: "contractStart",
            minLimit: "",
            maxLimit: "",
            class: "halfWidth ",
            isRequired: false,
            isMutable: false
          },
          {
            type: "date",
            label: "ASSETS.MISC.CONTRACT_END_LABEL",
            name: "contractEnd",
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
          },
          {
            type: "notes",
            label: "ASSETS.MISC.NOTES_LABEL",
            notesList: [],
            class: "fullWidth",
            isMutable: true
          }
        ]
      ]
    };

    /* ======================================== Services =============================================== */
    var svc = mevService;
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
     * @name mevCreateController#createNewMev
     *
     * @param {Object} formDirectiveObj Contains MEV form object which holds all the MEV details
     *
     * @description
     * Updates the existing MEV details with the new changes provided by the user. It calls the `PUT mevs/:mevId` API call to update MEV object
     */
    function createNewMev(formDirectiveObj) {
      var newMevData = {};

      newMevData["image_url"] = cmnSvc.isObjPresent(formDirectiveObj.imageUrl)
        ? formDirectiveObj.imageUrl
        : "";

      newMevData["image_extension"] =
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl) &&
        cmnSvc.isObjPresent(formDirectiveObj.imageUrl.name)
          ? formDirectiveObj.imageUrl.name.split(".").pop()
          : "";

      if (cmnSvc.isObjPresent(formDirectiveObj.name) == true) {
        newMevData["name"] = formDirectiveObj.name;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.plateNumber) == true) {
        newMevData["plate_number"] = formDirectiveObj.plateNumber;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.brand) == true) {
        newMevData["brand"] = formDirectiveObj.brand;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.model) == true) {
        newMevData["model"] = formDirectiveObj.model;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.status) == true) {
        newMevData["status"] = formDirectiveObj.status;
      }

      if (
        cmnSvc.isObjPresent(formDirectiveObj.baseLocation.locationId) == true
      ) {
        newMevData["location_id"] = formDirectiveObj.baseLocation.locationId;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractor) == true) {
        newMevData["contractor"] = formDirectiveObj.contractor;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractorPhoneNumber) == true) {
        newMevData[
          "contractor_phone_number"
        ] = cmnSvc.getPhoneNumberWithoutCountryCode(
          formDirectiveObj.contractorPhoneNumber
        );
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.contractSupervisor) == true) {
        newMevData["contract_supervisor"] = formDirectiveObj.contractSupervisor;
      }

      if (
        cmnSvc.isObjPresent(formDirectiveObj.contractSupervisorPhoneNumber) ==
        true
      ) {
        newMevData[
          "contract_supervisor_phone"
        ] = cmnSvc.getPhoneNumberWithoutCountryCode(
          formDirectiveObj.contractSupervisorPhoneNumber
        );
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.zone)) {
        if (formDirectiveObj.zone == "blank_zone") {
          newMevData["zone_id"] = null;
        } else {
          newMevData["zone_id"] = formDirectiveObj.zone.id;
        }
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.eht) == true) {
        if (cmnSvc.isObjPresent(vm.formObj.formList[1][4].list)) {
          //Position of eht object has been ref in formList
          for (var i = 0; i < vm.formObj.formList[1][4].list.length; i++) {
            var eht = vm.formObj.formList[1][4].list[i];
            if (eht.id == formDirectiveObj.eht.id) {
              newMevData["ehts"] = {
                id: eht.id,
                name: eht.name
              };
              break;
            }
          }
        }
      } else if (formDirectiveObj.eht == null) {
        newMevData["ehts"] = null;
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.mevGroups) == true) {
        newMevData["tags"] = [];
        formDirectiveObj.mevGroups.forEach(function(tagDetail) {
          var tagObj = {
            id: tagDetail[0],
            name: tagDetail[1]
          };
          newMevData["tags"].push(tagObj);
        });
      } else {
        newMevData["tags"] = [];
      }

      if (cmnSvc.isObjPresent(formDirectiveObj.notes) == true) {
        newMevData["notes"] = formDirectiveObj.notes;
      } else {
        newMevData["notes"] = [];
      }

      if (cmnSvc.isObjPresent(vm.misc.isEdit) == true) {
        // Set a sleep here to wait for the translated data to finish processing
        setTimeout(function() {
          delete svc.mev[vm.formObj.dataId];
          var dataObj = {};

          cmnSvc.loadingMode(true);
          svc.updateMevSvc(newMevData, vm.formObj.dataId).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              dataObj = {
                msgList: [
                  "Congratulations!",
                  "MEV #" + vm.formObj.dataId + " updated successfully"
                ]
              };
              cmnSvc.openModal("success", undefined, dataObj);

              rootSvc.goToPage(
                "root.mev_detail",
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
     * @name mevCreateController#processEditForm
     *
     * @description
     * It formats the BE API response to be in sync with FE object mapping. It maps the tags, eht, notes, zones, and phone number details with FE object.
     */
    function processEditForm() {
      var currentLangObj = translationSvc.getTranslationType(translate.use());

      for (var i = 0, len = vm.formObj.formList.length; i < len; i++) {
        var container = vm.formObj.formList[i];
        for (var j = 0, length = container.length; j < length; j++) {
          var e1 = container[j];
          if (e1.type == "tag") {
            if (cmnSvc.isObjPresent(vm.misc.mevDetail["mevGroups"])) {
              vm.misc.mevDetail["mevGroups"].forEach(function(element) {
                element.isSelected = true;
              });
              e1.tagList.list = vm.misc.mevDetail["mevGroups"];
            }
          } else if (e1.name == "eht") {
            if (cmnSvc.isObjPresent(vm.misc.mevDetail.eht)) {
              vm.misc.ehtSelected = vm.misc.mevDetail.eht;
            }

            (function(e1) {
              assetSvc.getEhtsSvc().then(
                function(rs) {
                  e1.list = processEhts(rs, vm.misc.ehtSelected, e1.selected);
                },
                function(err) {}
              );
            })(e1);
          } else if (e1.type == "notes") {
            vm.formObj.notesList = cmnSvc.isObjPresent(
              vm.misc.mevDetail["notes"]
            )
              ? vm.misc.mevDetail["notes"]
              : [];
          } else if (e1.name == "zone") {
            (function(e1) {
              svc.getZonesSvc().then(
                function(rs) {
                  e1.list = rs.data;

                  if (cmnSvc.isObjPresent(vm.misc.mevDetail.zone)) {
                    vm.misc.zoneObj = {
                      id: vm.misc.mevDetail.zone.id,
                      name: vm.misc.mevDetail.zone.name,
                      geometry: vm.misc.mevDetail.zone.geometry
                    };
                    e1.selected = vm.misc.zoneObj; //First element is the default
                  }
                },
                function(err) {}
              );
            })(e1);
          } else if (e1.name == "zoneMap") {
            if (cmnSvc.isObjPresent(vm.misc.mevDetail.zone)) {
              e1.objDetails = vm.misc.mevDetail.zone.geometry;
            }
          } else if (e1.type == "phoneNumber") {
            if (cmnSvc.isObjPresent(vm.misc.mevDetail[e1.name])) {
              vm.formObj.phoneNumber[e1.name] = cmnSvc.parsePhoneNumber(
                vm.misc.mevDetail[e1.name]
              );
            }
          } else if (e1.type == "address") {
            if (cmnSvc.isObjPresent(vm.misc.mevDetail[e1.name])) {
              e1.locationObj = vm.misc.mevDetail[e1.name];
              vm.formObj.addressObj = vm.misc.mevDetail[e1.name];
            }
          } else {
            e1.val = cmnSvc.isObjPresent(vm.misc.mevDetail[e1.name])
              ? vm.misc.mevDetail[e1.name]
              : "";
          }
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name mevCreateController#processEhts
     *
     * @param {Array} allEhtList Contains all available EHTs in a list
     * @param {Object} selectedEht Contains the EHT selected by user from EHTs list
     * @param {Object} ehtOptionSelected Contains the reference of EHT form object with selected attribute
     *
     * @description
     * It formats the BE API response to be in sync with FE object mapping. It updates the EHT object available in MEV to be in sync with FE mapping.
     *
     * @returns {Object} Processed EHT list object for EHT dropdown
     */
    function processEhts(allEhtList, selectedEht, ehtOptionSelected) {
      var ehtDropdownList = [];

      if (cmnSvc.isObjPresent(allEhtList)) {
        allEhtList.forEach(function(element) {
          var isSelected = false;
          if (cmnSvc.isObjPresent(selectedEht) == true) {
            if (element.id == selectedEht.id) {
              isSelected = true;
              ehtOptionSelected.id = selectedEht.id;
              ehtOptionSelected.name = selectedEht.name;
            }
          }

          ehtDropdownList.push({
            id: element.id,
            name: element.name,
            isSelected: isSelected
          });
        });
      }

      return ehtDropdownList;
    }

    /**
     * @private
     * @ngdoc method
     * @name mevCreateController#init
     *
     * @description
     * Initialization function for `mevCreateController`.
     * Populates the MEV form with MEV details.
     */
    function init() {
      var stateParamProcessed = stateParam.dataId;

      if (cmnSvc.isObjPresent(stateParam.isEdit)) {
        vm.misc.isEdit = stateParam.isEdit;
        vm.formObj.isEdit = stateParam.isEdit;
        vm.formObj.header = "ASSETS.MEV.EDIT_MEV";
        vm.formObj.submitFormBtnLbl = "ASSETS.MEV.UPDATE_MEV";

        if (cmnSvc.isObjPresent(svc.mev[stateParamProcessed]) == true) {
          vm.misc.mevDetail = svc.mev[stateParamProcessed];

          //Below object is  to show vehicle name on tab when open in edit mode
          var obj = {
            lbl: cmnSvc.isObjPresent(vm.misc.mevDetail.name)
              ? vm.misc.mevDetail.name
              : "MEV",
            dataId: stateParam.dataId
          };
          evntSvc.event_stateModified(5, obj);
          processEditForm();
          svc.mev[stateParamProcessed].isEdit = true;
        } else {
          cmnSvc.loadingMode(true);
          svc.getMevByIdSvc(stateParamProcessed).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              vm.misc.mevDetail = svc.mev[stateParamProcessed];
              svc.mev[stateParamProcessed].isEdit = true;

              //Below object is  to show vehicle name on tab when open in edit mode
              var obj = {
                lbl: cmnSvc.isObjPresent(vm.misc.mevDetail.name)
                  ? vm.misc.mevDetail.name
                  : "MEV",
                dataId: stateParam.dataId
              };
              evntSvc.event_stateModified(5, obj);
              processEditForm();
              cmnSvc.resizeMap();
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
      }

      vm.formObj.dataId = stateParamProcessed;
    }

    init();
  }
})();
