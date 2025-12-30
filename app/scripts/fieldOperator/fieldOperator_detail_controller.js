(function() {
  "use strict";

  angular
    .module("fieldOperator")
    .controller("fieldOperatorDetailController", fieldOperatorDetailController);

  fieldOperatorDetailController.$inject = [
    "tagsService",
    "$timeout",
    "rootService",
    "eventsService",
    "$stateParams",
    "commonService",
    "fieldOperatorService",
    "$scope",
    "sessionService"
  ];

  function fieldOperatorDetailController(
    tagsService,
    $timeout,
    rootService,
    eventsService,
    $stateParams,
    commonService,
    fieldOperatorService,
    $scope,
    sessionService
  ) {
    var vm = this;
    vm.editFieldOperator = editFieldOperator;
    vm.showViewMore = showViewMore;

    /* ======================================== Var ==================================================== */
    var fieldOperatorId = "";
    var dataObj = {};
    vm.fieldOperatorDetail = {};
    vm.showViewMoreBlock = false;
    vm.misc = {
      dataObj: {
        detailList: {},
        autoOpenAccordionIndex: 0,
        allOpenTogether: false,
        currentTab: "fieldOperator"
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
      SDMS.basePath + "/ng-assets/profilePhotos/asset-fo.svg";
    vm.isPotrait = true;

    /* ======================================== Services =============================================== */
    var svc = fieldOperatorService;
    var cmnSvc = commonService;
    var stateParams = $stateParams;
    var evntSvc = eventsService;
    var rootSvc = rootService;
    var tagSvc = tagsService;

    /* ======================================== Public Methods ========================================= */

    function editFieldOperator() {
      rootSvc.goToPage(
        "root.edit_fieldOperator",
        undefined,
        stateParams.dataId,
        stateParams.dataId,
        true
      );
    }

    function showViewMore(event) {
      vm.showViewMoreBlock = true;
      var deltaValue = 10;
      var parentElement = document
        .getElementsByClassName("detailInfoContainer")[0]
        .getBoundingClientRect();
      var reasonSection = document.querySelector("#viewMoreActionSheet");
      var event = event || window.event;
      reasonSection.setAttribute(
        "style",
        "top:" + (event.clientY - parentElement.top + deltaValue) + "px"
      );
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name fieldOperatorDetailController#populateMapDataObj
     *
     * @description
     * Populates the mapDataObj to be passed in to the ts-map directive
     */
    function populateMapDataObj() {
      var tmpObj = {};
      for (var key in vm.fieldOperatorDetail) {
        if (vm.fieldOperatorDetail.hasOwnProperty(key)) {
          tmpObj[key] = vm.fieldOperatorDetail[key];
        }
      }
      tmpObj.assetType = "mev";
      vm.mapDataObj.asset.push(tmpObj);
    }

    function getFieldOperatorDetail(fieldOperatorId) {
      if (cmnSvc.isObjPresent(svc.fieldOperator[fieldOperatorId]) == true) {
        vm.fieldOperatorDetail = svc.fieldOperator[fieldOperatorId];
        cmnSvc.isPotrait(vm.fieldOperatorDetail.imageUrl).then(function(rs) {
          vm.isPotrait = rs;
        });
        vm.mapData = {};
        var asset = vm.fieldOperatorDetail;
        asset["assetType"] = "fo";
        vm.mapData["asset"] = [asset];
        // To be enabled once support is available for getting current active paired mev for the give FO
        // populateMapDataObj();
        var obj = {
          lbl: cmnSvc.isObjPresent(vm.fieldOperatorDetail.name)
            ? vm.fieldOperatorDetail.name
            : "Field Operator",
          dataId: fieldOperatorId
        };
        evntSvc.event_stateModified(5, obj);
      } else {
        svc.getFieldOperatorByIdSvc(fieldOperatorId).then(
          function(rs) {
            vm.fieldOperatorDetail = svc.fieldOperator[fieldOperatorId];
            cmnSvc
              .isPotrait(vm.fieldOperatorDetail.imageUrl)
              .then(function(rs) {
                vm.isPotrait = rs;
              });
            vm.mapData = {};
            var asset = vm.fieldOperatorDetail;
            asset["assetType"] = "fo";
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
              // To be enabled once support is available for getting current active paired mev for the give FO
              // populateMapDataObj();

              var obj = {
                lbl: cmnSvc.isObjPresent(vm.fieldOperatorDetail.name)
                  ? vm.fieldOperatorDetail.name
                  : "Field Operator",
                dataId: fieldOperatorId
              };
              evntSvc.event_stateModified(5, obj);
            }
          },
          function(err) {
            dataObj = {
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

    function init() {
      vm.assetJobListDataObj = {
        type: "fieldOperator",
        dataId: stateParams.dataId
      };
      fieldOperatorId = stateParams.dataId;
      getFieldOperatorDetail(fieldOperatorId);
      evntSvc.on_pageContentChange($scope, function(data) {
        if (
          parseInt(data.dataId) == parseInt(stateParams.dataId) &&
          data.type == "fo"
        ) {
          $timeout(function() {
            getFieldOperatorDetail(parseInt(stateParams.dataId));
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
