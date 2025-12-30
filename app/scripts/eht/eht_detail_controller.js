/**
 * @ngdoc type
 * @name ehtDetailController
 * @module eht
 *
 * @requires rootService
 * @requires eventsService
 * @requires $stateParams
 * @requires commonService
 * @requires ehtService
 * @requires $scope
 * @requires $timeout
 * @requires sessionService
 *
 * @description
 * This defines the constructor for ehtDetailController and fetches object details to show on the front-end.
 * It also provides user with the option to goto edit details page.
 */
(function() {
  "use strict";

  angular.module("eht").controller("ehtDetailController", ehtDetailController);

  ehtDetailController.$inject = [
    "rootService",
    "eventsService",
    "$stateParams",
    "commonService",
    "ehtService",
    "$scope",
    "$timeout",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name ehtDetailController#ehtDetailController
   *
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} eventsService Creates event listeners and allows execution of passed-in callback functions on being triggered
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {service} ehtService Contains service functions that facilitate API interactions for EHT page
   * @param {Object} $scope Built in service by Angular that refers to the application model
   * @param {service} $timeout Built in service by Angular to provide timeout functionalities
   * @param {service} sessionService Contains service functionalities related to session
   *
   * @description
   * Defines constructor function for the EHT details page controller
   */
  function ehtDetailController(
    rootService,
    eventsService,
    $stateParams,
    commonService,
    ehtService,
    $scope,
    $timeout,
    sessionService
  ) {
    var vm = this;
    vm.editEht = editEht;
    vm.showViewMore = showViewMore;

    /* ======================================== Var ==================================================== */
    var ehtId = "";
    var dataObj = {};
    vm.ehtDetail = {};
    vm.showViewMoreBlock = false;
    vm.misc = {
      dataObj: {
        detailList: {},
        autoOpenAccordionIndex: 0,
        allOpenTogether: false,
        currentTab: "eht"
      },
      noteObj: {
        notes: ""
      },
      zoomStatus: true
    };
    vm.mapDataObj = {
      asset: []
    };
    vm.isActionAllowed = sessionService.userData.permissions["manage_assets"];
    vm.defaultImageUrl =
      SDMS.basePath + "/ng-assets/profilePhotos/asset-eht.svg";
    vm.isPotrait = true;

    /* ======================================== Services =============================================== */
    var svc = ehtService;
    var cmnSvc = commonService;
    var stateParams = $stateParams;
    var evntSvc = eventsService;
    var rootSvc = rootService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name ehtDetailController#editEht
     *
     * @description
     * It calls `goToPage` method of `rootSvc` to go to edit page of EHT
     */
    function editEht() {
      rootSvc.goToPage(
        "root.edit_eht",
        undefined,
        stateParams.dataId,
        stateParams.dataId,
        true
      );
    }

    /**
     * @ngdoc method
     * @name ehtDetailController#showViewMore
     *
     * @description
     * It shows or hides the view more section of asset.
     */
    function showViewMore(event) {
      vm.showViewMoreBlock = true;
      var parentElement = document
        .getElementsByClassName("detailInfoContainer")[0]
        .getBoundingClientRect();
      var reasonSection = document.querySelector("#viewMoreActionSheet");
      var event = event || window.event;
      reasonSection.setAttribute(
        "style",
        "top:" + (event.clientY - parentElement.top) + "px"
      );
    }
    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name ehtDetailController#getEhtDetail
     *
     * @param {number} ehtId Contains the ehtId for which the details to be fetched
     *
     * @description
     * It checks if the EHT details is already present in service or not. If it is already present in service we assign the service variable to controller object, otherwise it calls the eht service method `getEhtByIdSvc` to fetch the required EHT details and assign it to controller object.
     */
    function getEhtDetail(ehtId) {
      if (cmnSvc.isObjPresent(svc.eht[ehtId]) == true) {
        vm.ehtDetail = svc.eht[ehtId];
        cmnSvc.isPotrait(vm.ehtDetail.imageUrl).then(function(rs) {
          vm.isPotrait = rs;
        });
        vm.mapData = {};
        var asset = vm.ehtDetail;
        asset["assetType"] = "eht";
        vm.mapData["asset"] = [asset];
        populateMapDataObj();
        var obj = {
          lbl: cmnSvc.isObjPresent(vm.ehtDetail.name)
            ? vm.ehtDetail.name
            : "ASSETS.EHT.EHT_LABEL",
          dataId: ehtId
        };
        evntSvc.event_stateModified(5, obj);
      } else {
        svc.getEhtByIdSvc(ehtId).then(
          function(rs) {
            vm.ehtDetail = svc.eht[ehtId];
            cmnSvc.isPotrait(vm.ehtDetail.imageUrl).then(function(rs) {
              vm.isPotrait = rs;
            });
            vm.mapData = {};
            var asset = vm.ehtDetail;
            asset["assetType"] = "eht";
            vm.mapData["asset"] = [asset];
            if (!cmnSvc.isObjPresent(rs.data)) {
              var dataObj = {
                msgList: cmnSvc.isObjPresent(rs.message)
                  ? [JSON.parse(JSON.stringify(rs.message))]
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
            } else {
              cmnSvc.resizeMap();
              populateMapDataObj();

              var obj = {
                lbl: cmnSvc.isObjPresent(vm.ehtDetail.name)
                  ? vm.ehtDetail.name
                  : "ASSET.EHT.EHT_LABEL",
                dataId: ehtId
              };
              evntSvc.event_stateModified(5, obj);
            }
          },
          function(err) {
            var dataObj = {
              msgList: cmnSvc.isObjPresent(err.message)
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

    /**
     * @private
     * @ngdoc method
     * @name ehtDetailController#populateMapDataObj
     *
     * @description
     * Populates the mapDataObj to be passed in to the ts-map directive
     */
    function populateMapDataObj() {
      var tmpObj = {};
      for (var key in vm.ehtDetail) {
        if (vm.ehtDetail.hasOwnProperty(key)) {
          tmpObj[key] = vm.ehtDetail[key];
        }
      }
      tmpObj.assetType = "eht";
      vm.mapDataObj.asset.push(tmpObj);
    }

    /**
     * @ngdoc method
     * @name ehtDetailController#documentClickHandler
     *
     * @description
     * This method is triggered upon click event and hides the menu overlay if the click event occurred outside of the view more selection dropdown
     */
    var documentClickHandler = function(event) {
      var element = document.querySelector(".viewMoreActionSheetBtn");
      var eventOutsideTarget =
        element !== event.target && 0 === $(element).find(event.target).length;
      if (eventOutsideTarget) {
        if (vm.showViewMoreBlock) {
          $timeout(function() {
            vm.showViewMoreBlock = false;
          });
        }
      }
    };

    /**
     * @private
     * @ngdoc method
     * @name ehtDetailController#init
     *
     * @description
     * Initialization function for `ehtDetailController`.
     * Populates the EHT form with EHT details by calling the `getEhtDetail` method.
     */
    function init() {
      vm.assetJobListDataObj = {
        type: "eht",
        dataId: stateParams.dataId
      };
      ehtId = stateParams.dataId;
      getEhtDetail(ehtId);
      evntSvc.on_pageContentChange($scope, function(data) {
        if (
          parseInt(data.dataId) == parseInt(stateParams.dataId) &&
          (data.type == "eht" || data.type == "eht_position")
        ) {
          $timeout(function() {
            getEhtDetail(parseInt(stateParams.dataId));
          });
        } else if (
          (data.dataIdList || [-1]).indexOf(parseInt(stateParams.dataId)) >
            -1 &&
          data.type == "eht_status_update"
        ) {
          $timeout(function() {
            getEhtDetail(parseInt(stateParams.dataId));
          });
        }
      });

      $timeout(function() {
        angular
          .element(document)
          .find("body")
          .on("click", documentClickHandler);
        angular
          .element(document)
          .find("aside")
          .on("click", documentClickHandler);
      }, 1000);

      $scope.$on("$destroy", function() {
        angular
          .element(document)
          .find("body")
          .off("click", documentClickHandler);
        angular
          .element(document)
          .find("aside")
          .off("click", documentClickHandler);
      });
    }

    init();
  }
})();
