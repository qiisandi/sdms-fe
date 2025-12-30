/**
 * @ngdoc type
 * @name mevDetailController
 * @module mev
 *
 * @requires tagsService
 * @requires $timeout
 * @requires rootService
 * @requires eventsService
 * @requires $stateParams
 * @requires commonService
 * @requires mevService
 * @requires $scope
 * @requires sessionService
 *
 * @description
 * This defines the constructor for mevDetailController and fetches MEV details to show on front-end. It also provides user with the option to goto edit details view.
 */
(function() {
  "use strict";

  angular.module("mev").controller("mevDetailController", mevDetailController);

  mevDetailController.$inject = [
    "tagsService",
    "$timeout",
    "rootService",
    "eventsService",
    "$stateParams",
    "commonService",
    "mevService",
    "$scope",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name mevDetailController#mevDetailController
   *
   * @param {service} tagsService Contains service functions that facilitate interaction with tags
   * @param {service} $timeout Built in service by Angular to provide timeout functionalities
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} eventsService Contains utility functions that facilitate and handles events to change states
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} commonService Contains common utility service functions
   * @param {service} mevService Contains service functions that facilitate API interactions for MEV page
   * @param {object} $scope Built in service by Angular that refers to the application model
   * @param {service} sessionService Contains service utility functions for sessions
   *
   * @description
   * Defines constructor function for the MEV details view controller
   */
  function mevDetailController(
    tagsService,
    $timeout,
    rootService,
    eventsService,
    $stateParams,
    commonService,
    mevService,
    $scope,
    sessionService
  ) {
    var vm = this;
    vm.editMev = editMev;
    vm.showViewMore = showViewMore;

    /* ======================================== Var ==================================================== */
    var mevId = "";
    var dataObj = {};
    vm.mevDetail = {};
    vm.showViewMoreBlock = false;
    vm.misc = {
      dataObj: {
        detailList: {},
        autoOpenAccordionIndex: 0,
        allOpenTogether: false
      },
      noteObj: {
        notes: ""
      },
      zoomStatus: true
    };
    vm.showNote = false;
    vm.mapDataObj = {
      asset: []
    };
    vm.isActionAllowed = sessionService.userData.permissions["manage_assets"];
    vm.defaultImageUrl =
      SDMS.basePath + "/ng-assets/profilePhotos/asset-mev.svg";
    vm.isPotrait = true;

    /* ======================================== Services =============================================== */
    var svc = mevService;
    var cmnSvc = commonService;
    var stateParams = $stateParams;
    var evntSvc = eventsService;
    var rootSvc = rootService;
    var tagSvc = tagsService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name mevDetailController#editMev
     *
     * @description
     * It calls `goToPage` method of `rootSvc` to go to edit view of MEV
     */
    function editMev() {
      rootSvc.goToPage(
        "root.edit_mev",
        undefined,
        stateParams.dataId,
        stateParams.dataId,
        true
      );
    }

    /**
     * @ngdoc method
     * @name mevDetailController#showViewMore
     *
     * @description
     * It shows or hides the view more section of asset.
     */
    function showViewMore(event) {
      vm.showViewMoreBlock = true;
      var deltaValue = 46;
      var reasonSection = document.querySelector("#viewMoreActionSheet");
      var viewMoreLabelElement = document
        .getElementsByClassName("viewMoreActionSheetBtn")[0]
        .getBoundingClientRect();
      var viewMoreActionSheetHeight = 244.375;
      reasonSection.setAttribute(
        "style",
        "top:" +
          (viewMoreLabelElement.top - viewMoreActionSheetHeight + deltaValue) +
          "px"
      );
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name mevDetailController#getCurrentLocation
     *
     * @param {Object} mevId Contains mevId for which the position data needs to be fetched
     *
     * @description
     * It fetches the details of current location of MEV
     */
    function getCurrentLocation(mevId) {
      svc.getCurrentLocationSvc(mevId).then(
        function(rs) {
          vm.mevDetail.dvpDetails = rs;
        },
        function(err) {
          dataObj = {
            msgList: [JSON.stringify(err)],
            okBtn: function() {}
          };
          cmnSvc.openModal("error", undefined, dataObj);
        }
      );
    }

    /**
     * @private
     * @ngdoc method
     * @name mevDetailController#getMevDetail
     *
     * @param {number} mevId Contains the mevId for which the details to be fetched
     *
     * @description
     * It checks if the MEV details is already present in service or not. If it is already present in service we assign the service variable to controller object, otherwise it calls the mev service method `getMevByIdSvc` to fetch the required MEV details and assign it to controller object.
     */
    function getMevDetail(mevId) {
      if (cmnSvc.isObjPresent(svc.mev[mevId])) {
        vm.mevDetail = svc.mev[mevId];
        cmnSvc.isPotrait(vm.mevDetail.imageUrl).then(function(rs) {
          vm.isPotrait = rs;
        });
        vm.mapData = {};
        var asset = vm.mevDetail;
        asset["assetType"] = "mev";
        vm.mapData["asset"] = [asset];
        vm.mapData["locations"] = [asset.baseLocation];
        vm.mapData["zone"] = [asset.zone];

        populateMapDataObj();
        var obj = {
          lbl: cmnSvc.isObjPresent(vm.mevDetail.name)
            ? vm.mevDetail.name
            : "MEV",
          dataId: mevId
        };
        evntSvc.event_stateModified(5, obj);
      } else {
        svc.getMevByIdSvc(mevId).then(
          function(rs) {
            vm.mevDetail = svc.mev[mevId];
            cmnSvc.isPotrait(vm.mevDetail.imageUrl).then(function(rs) {
              vm.isPotrait = rs;
            });
            vm.mapData = {};
            var asset = vm.mevDetail;
            asset["assetType"] = "mev";
            vm.mapData["asset"] = [asset];
            vm.mapData["locations"] = [asset.baseLocation];
            vm.mapData["zone"] = [asset.zone];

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
                lbl: cmnSvc.isObjPresent(vm.mevDetail.name)
                  ? vm.mevDetail.name
                  : "MEV",
                dataId: mevId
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
     * @name mevDetailController#populateMapDataObj
     *
     * @description
     * Populates the mapDataObj to be passed in to the ts-map directive
     */
    function populateMapDataObj() {
      var tmpObj = {};
      for (var key in vm.mevDetail) {
        if (vm.mevDetail.hasOwnProperty(key)) {
          tmpObj[key] = vm.mevDetail[key];
        }
      }
      tmpObj.assetType = "mev";
      vm.mapDataObj.asset.push(tmpObj);
    }

    /**
     * @ngdoc method
     * @name mevDetailController#documentClickHandler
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
     * @name mevDetailController#init
     *
     * @description
     * Initialization function for `mevDetailController`. Populates the MEV form with MEV details by calling the `getMevDetail` method.
     * It registers click handler to listen to click event on the page.
     */
    function init() {
      vm.assetJobListDataObj = {
        type: "mev",
        dataId: stateParams.dataId
      };
      mevId = stateParams.dataId;
      getMevDetail(mevId);
      evntSvc.on_pageContentChange($scope, function(data) {
        if (
          parseInt(data.dataId) == parseInt(stateParams.dataId) &&
          (data.type == "mev" || data.type == "mev_position")
        ) {
          $timeout(function() {
            getMevDetail(parseInt(stateParams.dataId));
          });
        } else if (
          (data.dataIdList || [-1]).indexOf(parseInt(stateParams.dataId)) >
            -1 &&
          data.type == "mev_status_update"
        ) {
          $timeout(function() {
            getMevDetail(parseInt(stateParams.dataId));
          });
        }

        if (
          data.type == "zone" &&
          vm.mevDetail.zone.id == parseInt(data.dataId)
        ) {
          $timeout(function() {
            getMevDetail(parseInt(stateParams.dataId));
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
