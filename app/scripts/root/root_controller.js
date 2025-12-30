(function () {
  "use strict";

  angular.module("root").controller("rootController", rootController);

  rootController.$inject = [
    "$state",
    "$rootScope",
    "configHelper",
    "eventsService",
    "newAssetFormDirectiveService",
    "tagsService",
    "$document",
    "$scope",
    "$timeout",
    "sessionService",
    "rootService",
    "commonService",
    "calendarViewService",
    "jobsService",
    "mevService",
    "fieldOperatorService",
    "ehtService",
    "$translate",
    "translationHelper",
    "pairService",
    "specialEventService",
    "$cookies",
    "$window",
    "ModalFactory",
    "auditLogService",
    "$interval"
  ];

  function rootController(
    $state,
    $rootScope,
    configHelper,
    eventsService,
    newAssetFormDirectiveService,
    tagsService,
    $document,
    $scope,
    $timeout,
    sessionService,
    rootService,
    commonService,
    calendarViewService,
    jobsService,
    mevService,
    fieldOperatorService,
    ehtService,
    $translate,
    translationHelper,
    pairService,
    specialEventService,
    $cookies,
    $window,
    ModalFactory,
    auditLogService,
    $interval
  ) {
    var vm = this;
    vm.goToPage = goToPage;
    vm.closeTab = closeTab;
    vm.closeAllTab = closeAllTab;
    vm.switchHiddenTabToShow = switchHiddenTabToShow;
    vm.loadMoreNonAlertsNotifications = loadMoreNonAlertsNotifications;
    vm.switchRightSideBar = switchRightSideBar;
    vm.logout = logout;
    vm.getAlertNotifications = getAlertNotifications;
    vm.loadMoreAlerts = loadMoreAlerts;
    vm.loadMoreNewsfeed = loadMoreNewsfeed;
    vm.gotoNotificationDetails = gotoNotificationDetails;
    vm.updateNotificationAsRead = updateNotificationAsRead;

    /* ======================================== Var ==================================================== */
    $rootScope.SDMS = SDMS;
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    vm.newsfeedNotifications = {
      offset: null,
      jobUpdates: [],
      isloadingMoreFeed: false,
      newsfeedLoadMoreLbl: currentLangObj.MISC.LOAD_MORE
    };

    vm.alertNotifications = {
      openAlertsCount: 0,
      offset: null,
      alerts: [],
      isLoadingMoreAlerts: false,
      notificationsLoadMoreLbl: currentLangObj.MISC.LOAD_MORE
    };

    vm.nonAlertsNotifications = {
      notificationCount: 0,
      offset: null,
      notifications: [],
      isLoadingMoreAlerts: false,
      notificationsLoadMoreLbl: currentLangObj.MISC.LOAD_MORE
    };

    vm.misc = {
      currentActiveStateName: "",
      isLoadingMoreNotifications: false,
      isLoadingMoreJobUpdates: false,
      isRightSideBarClosed: false,
      hasHiddenTabs: false,
      jobUpdatesFilter: {},
      pages: [],
      shownTab: [],
      hiddenTab: [],
      toActivate: false // This is to trigger the black bg for "ADD" button
    };
    vm.loggedInUser = {};
    vm.lastUpdatedTime = '';
    var maxNoOfTabs = 0;
    var moreTabContainerBtnWidth = 0;
    var leftNavBarWidth = 0;
    var topNavRightContainerWidth = 0;
    var topUpdateTimestampWidth = 0;
    var pollInterval = '';
    var pollOffset = "offset";
    $rootScope.isClickedOnSolvedRequest = false;

    /* ======================================== Services =============================================== */
    var svc = rootService;
    var cmnSvc = commonService;
    var sessionSvc = sessionService;
    var dom = $document;
    var tagsSvc = tagsService;
    var newAssetFormDirectiveSvc = newAssetFormDirectiveService;
    var evntSvc = eventsService;
    var calSvc = calendarViewService;
    var jobsSvc = jobsService;
    var mevSvc = mevService;
    var foSvc = fieldOperatorService;
    var ehtSvc = ehtService;
    var pairSvc = pairService;
    var specialEventSvc = specialEventService;
    var auditLogSvc = auditLogService;
    var oneShotAlerts = ["Engine On", "Engine Off", "Response Time", "Job Missed", "Emergency", "Job Delay", "Maintenance", "Faulty Equipment"];
    var notificationPollFreqInMS = (svc.allStaticResources.polling_freq_in_seconds || 5) * 1000;

    /* ======================================== Public Methods ========================================= */
    vm.getAlertIconForNotificationDropdown =
      cmnSvc.getAlertIconForNotificationDropdown;

    function logout() {
      try {
        cmnSvc.loadingMode(true);
        sessionSvc.redirectToSsoLogout().then(
          function (rs) {
            cmnSvc.loadingMode(false);
            var ssoRedirectionObj = rs;
            if (
              cmnSvc.isObjPresent(ssoRedirectionObj) &&
              cmnSvc.isObjPresent(ssoRedirectionObj.url)
            ) {
              var dataObj = {
                icon: "icon-alert",
                iconClass: "changeModeIcon",
                msgHeader: currentLangObj.PROFILE.LOGOUT_CONFIRMATION_HEADER,
                msgList: [currentLangObj.PROFILE.LOGOUT_CONFIRMATION_MSG],
                btnList: [
                  {
                    icon: "icon-circle-with-cross",
                    label: currentLangObj.MISC.CANCEL,
                    class: "btn btnSecondary",
                    fn: function () {
                      logoutConfirmationModal.deactivate();
                      logoutConfirmationModal.destroy();
                    }
                  },
                  {
                    icon: "icon-circle-with-tick",
                    label: currentLangObj.MISC.OK,
                    class: "btn btnPrimary",
                    fn: function () {
                      logoutConfirmationModal.deactivate();
                      logoutConfirmationModal.destroy();
                      $interval.cancel(pollInterval);
                      localStorage.clear();
                      $window.open(ssoRedirectionObj.url, "_self");
                    }
                  }
                ]
              };
              var logoutConfirmationModal = cmnSvc.openModal(
                "confirmation",
                dataObj
              );
            }
          },
          function (err) {
            cmnSvc.loadingMode(false);
          }
        );
      } catch (e) { }
    }

    $rootScope.$on("goToPage", function (e, args) {
      goToPage(args.pageName, undefined, args.wantedStateId, args.toOpenAsTab);
    });

    function switchRightSideBar() {
      vm.misc.isRightSideBarClosed = !vm.misc.isRightSideBarClosed;
      $timeout(function () {
        if (
          navigator.userAgent.indexOf("MSIE") !== -1 ||
          navigator.appVersion.indexOf("Trident/") > 0
        ) {
          var evt = document.createEvent("UIEvents");
          evt.initUIEvent("resize", true, false, window, 0);
          window.dispatchEvent(evt);
        } else {
          window.dispatchEvent(new Event("resize"));
        }
      }, 100);
    }

    function switchHiddenTabToShow(itemIndex, event) {
      if (cmnSvc.isObjPresent(event) && event.which == 2) {
        // This check for hidden tab only because shown tab will go here.
        // Hidden tab will only go to "goToPage" function
        vm.misc.hiddenTab.splice(itemIndex, 1);
        if (vm.misc.hiddenTab.length <= 0) {
          vm.misc.hasHiddenTabs = false;
        }
      } else {
        var state = vm.misc.hiddenTab.splice(itemIndex, 1)[0];
        vm.misc.shownTab.unshift(state);
        vm.misc.hiddenTab.push(vm.misc.shownTab.pop());
        goToPage(state.stateName, 0, state.dataId, true);
      }
    }

    function closeTab(itemIndex) {
      var currentActiveTab = getCurrentActiveTab();
      var closedTab = vm.misc.shownTab.splice(itemIndex, 1);
      if (vm.misc.hiddenTab.length > 0) {
        vm.misc.shownTab.push(vm.misc.hiddenTab.shift());
        if (vm.misc.hiddenTab.length <= 0) {
          vm.misc.hasHiddenTabs = false;
        }
      } else {
        vm.misc.hasHiddenTabs = false;
      }

      if (
        currentActiveTab.dataId == closedTab[0].dataId &&
        currentActiveTab.stateName == closedTab[0].stateName
      ) {
        var nextTab = vm.misc.shownTab[itemIndex];
        if (!cmnSvc.isObjPresent(nextTab)) {
          if (itemIndex == 0) {
            // This means no more tabs
            if ($rootScope.pageHistory) {
              goToPage($rootScope.pageHistory);
            } else {
              goToPage("dashboard", 1);
            }
          } else {
            // This means the closed tab is the last tab
            nextTab = vm.misc.shownTab[itemIndex - 1];
            goToPage(nextTab.stateName, 0, nextTab.dataId, false, true);
          }
        } else {
          goToPage(nextTab.stateName, 0, nextTab.dataId, false, true);
        }
      }

      handleClosedTab(closedTab[0]);
    }

    function closeAllTab() {
      var allTabs = vm.misc.shownTab.concat(vm.misc.hiddenTab);
      for (var i = 0, j = allTabs.length; i < j; i++) {
        var closedTab = allTabs.splice(i, 1);
        handleClosedTab(closedTab);
      }
      vm.misc.shownTab = [];
      vm.misc.hiddenTab = [];
      vm.misc.hasHiddenTabs = false;
      goToPage("dashboard", 1);
    }

    function goToPage(
      stateName,
      isRootSubView,
      pageId,
      isTab,
      isTabCurent,
      isUpdateRequired,
      event
    ) {
      if (svc.lockGotoPage) {
        svc.callbackGotoPage = function () {
          vm.goToPage(
            stateName,
            isRootSubView,
            pageId,
            isTab,
            isTabCurent,
            isUpdateRequired,
            event
          );
        };
        $timeout($state.go("root.dashboard")); //this is a dummy state change to invoke onstatechange fourcefully this state change will be blocked by onstatechange. this is to restrict ui changes in gotoPage.
        return false;
      }
      if (cmnSvc.isObjPresent(event) && event.which == 3) {
        return false;
      }
      if (cmnSvc.isObjPresent(event) && event.which == 2) {
        // This check for shown tab only because shown tab will go here.
        // Hidden tab will only go to "switchHiddenTabToShow" function
        for (var i = 0, j = vm.misc.shownTab.length; i < j; i++) {
          if (
            vm.misc.shownTab[i].dataId === pageId &&
            vm.misc.shownTab[i].stateName == stateName
          ) {
            closeTab(i);
            break;
          }
        }
      } else {
        if (cmnSvc.isObjPresent(stateName)) {
          if (isRootSubView === 1) {
            stateName = "root." + stateName;
          }
          if (vm.misc.currentActiveStateName != stateName) {
            for (var i = 0, len = vm.misc.pages.length; i < len; i++) {
              var element = vm.misc.pages[i];
              if (element.name === stateName) {
                element.isActive = true;
              } else {
                element.isActive = false;
              }
            }
          }

          if (isTab || isTabCurent) {
            deactivateOtherTabs(pageId);
          }

          vm.misc.currentActiveStateName = stateName;
          svc.goToPage(stateName, null, null, pageId, isTab, isUpdateRequired);
        } else {
          throw new Error("State name cannot be empty");
        }
      }
    }

    function getAlertNotifications() {
      vm.alertNotifications.isLoadingMoreAlerts = true;
      vm.alertNotifications.notificationsLoadMoreLbl =
        currentLangObj.MISC.LOADING;
      svc.getAllAlertNotificationsSvc().then(
        function (rs) {
          vm.alertNotifications.isLoadingMoreAlerts = false;
          vm.alertNotifications.notificationsLoadMoreLbl =
            currentLangObj.MISC.LOAD_MORE;
          vm.alertNotifications.openAlertsCount = rs.openCount;
          vm.alertNotifications.offset =
            rs.offset != 0 ? rs.offset : vm.alertNotifications.offset;
          vm.alertNotifications.alerts = rs.alerts;
        },
        function (err) { }
      );
    }

    function loadMoreAlerts() {
      if (!!vm.alertNotifications.offset) {
        var offsetObj = {
          offset_id: vm.alertNotifications.offset
        };
        vm.alertNotifications.isLoadingMoreAlerts = true;
        vm.alertNotifications.notificationsLoadMoreLbl =
          currentLangObj.MISC.LOADING;
        svc.getAllAlertNotificationsSvc(offsetObj).then(
          function (rs) {
            vm.alertNotifications.isLoadingMoreAlerts = false;
            vm.alertNotifications.notificationsLoadMoreLbl =
              currentLangObj.MISC.LOAD_MORE;
            vm.alertNotifications.offset = rs.offset;
            for (var i = 0, len = rs.alerts.length; i < len; i++) {
              var alertObj = rs.alerts[i];
              vm.alertNotifications.alerts.push(alertObj);
            }
          },
          function (err) { }
        );
      }
    }

    function gotoNotificationDetails(notificationObj) {
      if (notificationObj.resourceType == "Job") {
        svc.goToPage(
          "root.job_detail",
          notificationObj.resourceId,
          undefined,
          notificationObj.resourceId,
          true
        );
      } else {
        (function () {
          updateNotificationAsRead(notificationObj);
        })();

        if (notificationObj.resourceType == "Solved") {
          $rootScope.isClickedOnSolvedRequest = true;
          localStorage.setItem(
            "open_calendarview_from_notification",
            notificationObj.enforcementDate
          );
          goToPage(
            "root.calendarView",
            undefined,
            undefined,
            undefined,
            undefined,
            true
          );
        } else if (notificationObj.resourceType == "Report") {
          goToPage(
            "root.report",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        } else if (
          notificationObj.resourceType == "JobUpload" &&
          notificationObj.requestType == "validate"
        ) {
          // to be called when user selects the **job upload** file and click on upload
          localStorage.setItem(
            "multiple_job_req_id",
            notificationObj.resourceId
          );
          goToPage(
            "root.create_job",
            undefined,
            undefined,
            undefined,
            undefined,
            true
          );
        } else if (
          notificationObj.resourceType == "JobUpload" &&
          notificationObj.requestType == "create" &&
          notificationObj.status == "failed"
        ) {
          // to be called when user has done his changes in **job upload**  once and still the error persists after submission
          localStorage.setItem(
            "multiple_job_req_id",
            notificationObj.resourceId
          );
          localStorage.setItem("upload_job_failed", true);
          goToPage(
            "root.create_job",
            undefined,
            undefined,
            undefined,
            undefined,
            true
          );
        } else if (
          notificationObj.resourceType == "JobUpload" &&
          notificationObj.requestType == "job_template_validate"
        ) {
          // to be called when user selects the **job template** file and click on upload
          localStorage.setItem(
            "multiple_job_template_req_id",
            notificationObj.resourceId
          );
          goToPage(
            "root.create_job",
            undefined,
            undefined,
            undefined,
            undefined,
            true
          );
        } else if (
          notificationObj.resourceType == "JobUpload" &&
          notificationObj.requestType == "job_template_create" &&
          notificationObj.status == "failed"
        ) {
          // to be called when user has done his changes in **job template**  once and still the error persists after submission
          localStorage.setItem(
            "multiple_job_template_req_id",
            notificationObj.resourceId
          );
          localStorage.setItem("upload_job_failed", true);
          goToPage(
            "root.create_job",
            undefined,
            undefined,
            undefined,
            undefined,
            true
          );
        }
      }
    }

    function getNonAlertNotifications(offset) {
      var notificationResourceTypesObj = {
        resource_types: [
          "Processing",
          "Solved",
          "Failed",
          "Report",
          "JobUpload"
        ].join()
      };
      if (!!offset) {
        notificationResourceTypesObj["offset_id"] =
          vm.nonAlertsNotifications.offset;
      }
      vm.nonAlertsNotifications.isLoadingMoreAlerts = true;
      vm.nonAlertsNotifications.notificationsLoadMoreLbl =
        currentLangObj.MISC.LOADING;
      svc.getAllNonAlertNotificationsSvc(notificationResourceTypesObj).then(
        function (rs) {
          vm.nonAlertsNotifications.isLoadingMoreAlerts = false;
          vm.nonAlertsNotifications.notificationsLoadMoreLbl =
            currentLangObj.MISC.LOAD_MORE;
          if (!!offset) {
            for (var i = 0, len = rs.notifications.length; i < len; i++) {
              var elem = rs.notifications[i];
              //When Loading More notifications
              vm.nonAlertsNotifications.notifications.push(elem);
            }
            vm.nonAlertsNotifications.notificationCount += rs.unreadCount;
          } else {
            angular.copy(
              rs.notifications,
              vm.nonAlertsNotifications.notifications
            );
            vm.nonAlertsNotifications.notificationCount = rs.unreadCount;
          }
          vm.nonAlertsNotifications.offset =
            rs.offset != 0 ? rs.offset : vm.nonAlertsNotifications.offset;
        },
        function (err) { }
      );
    }

    function loadMoreNonAlertsNotifications() {
      if (
        vm.nonAlertsNotifications.notificationsLoadMoreLbl !=
        currentLangObj.MISC.LOADING
      ) {
        getNonAlertNotifications(vm.nonAlertsNotifications.offset);
      }
    }

    function updateNotificationAsRead(notificationObj) {
      svc.updatedNotificationReadStatus(notificationObj.notificationId).then(
        function (rs) {
          if (!notificationObj.isRead) {
            --vm.nonAlertsNotifications.notificationCount;
          }
          notificationObj.isRead = true;
        },
        function (err) { }
      );
    }

    function getNewsFeedNotifications(offset) {
      var newsfeedResourceTypeObj = {
        resource_types: ["Job"].join()
      };
      if (!!offset) {
        newsfeedResourceTypeObj["offset_id"] = vm.newsfeedNotifications.offset;
      }
      vm.newsfeedNotifications.isloadingMoreFeed = true;
      vm.newsfeedNotifications.newsfeedLoadMoreLbl =
        currentLangObj.MISC.LOADING;
      svc.getNewsfeedsSvc(newsfeedResourceTypeObj).then(
        function (rs) {
          vm.newsfeedNotifications.isloadingMoreFeed = false;
          vm.newsfeedNotifications.newsfeedLoadMoreLbl =
            currentLangObj.MISC.LOAD_MORE;

          for (var i = 0, len = rs.notifications.length; i < len; i++) {
            var newsfeed = rs.notifications[i];
            createNewsfeedContent(newsfeed);
          }

          if (!!offset) {
            for (var i = 0, len = rs.notifications.length; i < len; i++) {
              var elem = rs.notifications[i];
              //When Loading More news feed
              vm.newsfeedNotifications.jobUpdates.push(elem);
            }
          } else {
            angular.copy(rs.notifications, vm.newsfeedNotifications.jobUpdates);
          }
          vm.newsfeedNotifications.offset =
            rs.offset != 0 ? rs.offset : vm.newsfeedNotifications.offset;
        },
        function (err) { }
      );
    }

    function loadMoreNewsfeed() {
      if (!vm.newsfeedNotifications.isloadingMoreFeed) {
        getNewsFeedNotifications(vm.newsfeedNotifications.offset);
      }
    }
    /* ======================================== Private Methods ======================================== */
    function changeTabLbl(tabObj) {
      if (!tabObj.stateName) {
        tabObj.stateName = $state.current.name;
      }
      $timeout(function () {
        if (cmnSvc.isObjPresent(tabObj)) {
          var isInHiddenTab = false;
          for (var i = 0, j = vm.misc.hiddenTab.length; i < j; i++) {
            if (
              vm.misc.hiddenTab[i].dataId == tabObj.dataId &&
              vm.misc.hiddenTab[i].stateName == tabObj.stateName
            ) {
              vm.misc.hiddenTab[i].title = tabObj.lbl;
              isInHiddenTab = true;
              break;
            }
          }
          if (isInHiddenTab == false) {
            for (var k = 0, l = vm.misc.shownTab.length; k < l; k++) {
              if (
                vm.misc.shownTab[k].dataId == tabObj.dataId &&
                vm.misc.shownTab[k].stateName == tabObj.stateName
              ) {
                vm.misc.shownTab[k].title = tabObj.lbl;
                break;
              }
            }
          }
        } else {
          throw new Error(
            "Param cannot be empty. Param now is: " + JSON.stringify(tabObj)
          );
        }
      }, 500);
    }

    function getTabContainerWidth() {
      if (cmnSvc.isObjPresent(document.getElementById("tabContainer"))) {
        return document.getElementById("tabContainer").offsetWidth;
      } else {
        return configHelper.defaultWidthOfTab;
      }
    }

    function handleClosedTab(tabObj) {
      if (tabObj.stateName == "root.edit_mev") {
        delete newAssetFormDirectiveSvc.formDetails.mev[tabObj.dataId];
        delete mevSvc.mev[tabObj.dataId];
      } else if (tabObj.stateName == "root.mev_detail") {
        delete mevSvc.mev[tabObj.dataId];
      } else if (tabObj.stateName == "root.edit_eht") {
        delete newAssetFormDirectiveSvc.formDetails.eht[tabObj.dataId];
        delete ehtSvc.eht[tabObj.dataId];
      } else if (tabObj.stateName == "root.eht_detail") {
        delete ehtSvc.eht[tabObj.dataId];
      } else if (tabObj.stateName == "root.edit_fieldOperator") {
        delete newAssetFormDirectiveSvc.formDetails.fieldOperator[
          tabObj.dataId
        ];
        delete foSvc.fieldOperator[tabObj.dataId];
      } else if (tabObj.stateName == "root.fieldOperator_detail") {
        delete foSvc.fieldOperator[tabObj.dataId];
      } else if (
        tabObj.stateName == "root.create_job" ||
        tabObj.stateName == "root.edit_job"
      ) {
        delete newAssetFormDirectiveSvc.formDetails.job[tabObj.dataId];
      } else if (tabObj.stateName == "root.job_detail") {
        delete jobsSvc.jobs[tabObj.dataId];
      } else if (tabObj.stateName == "root.pair_detail") {
        delete pairSvc.pair[tabObj.dataId];
      } else if (tabObj.stateName == "root.audit_log_details") {
        delete auditLogSvc.log[tabObj.dataId];
      } else if (tabObj.stateName == "root.create_special_event" || tabObj.stateName == "root.edit_special_event") {
        delete specialEventSvc.specialEvents[tabObj.dataId];
      }
    }

    function getCurrentActiveTab() {
      var currentActiveTab = {};
      for (var i = 0, j = vm.misc.shownTab.length; i < j; i++) {
        if (vm.misc.shownTab[i].isActive) {
          currentActiveTab = vm.misc.shownTab[i];
          break;
        }
      }

      return currentActiveTab;
    }

    function deactivateOtherTabs(dataId) {
      if (cmnSvc.isObjPresent(vm.misc.shownTab)) {
        vm.misc.shownTab.forEach(function (element) {
          if (cmnSvc.isObjPresent(element)) {
            if (element.dataId === dataId) {
              element.isActive = true;
            } else {
              element.isActive = false;
            }
          }
        });
      }

      if (cmnSvc.isObjPresent(vm.misc.hiddenTab)) {
        vm.misc.hiddenTab.forEach(function (element) {
          if (cmnSvc.isObjPresent(element)) {
            element.isActive = false;
          }
        });
      }
    }

    function updateTabQty() {
      var tabsContainerWidth =
        document.body.clientWidth -
        leftNavBarWidth -
        topNavRightContainerWidth -
        moreTabContainerBtnWidth - 
        topUpdateTimestampWidth;
      var tabContainerWidth = configHelper.defaultWidthOfTab;
      if (cmnSvc.isObjPresent(tabContainerWidth)) {
        maxNoOfTabs = Math.floor(tabsContainerWidth / tabContainerWidth);
      } else {
        maxNoOfTabs = 0;
      }

      if (vm.misc.shownTab.length > maxNoOfTabs) {
        for (var i = 0, j = vm.misc.shownTab.length - maxNoOfTabs; i < j; i++) {
          vm.misc.hiddenTab.unshift(vm.misc.shownTab.pop());
        }
        if (!vm.misc.hasHiddenTabs) {
          vm.misc.hasHiddenTabs = true;
        }
      } else if (vm.misc.shownTab.length < maxNoOfTabs) {
        var noOfHiddenTab = vm.misc.hiddenTab.length;
        var noOfTabToAdd = maxNoOfTabs - vm.misc.shownTab.length;

        if (noOfHiddenTab > 0) {
          if (noOfHiddenTab <= noOfTabToAdd) {
            vm.misc.shownTab = vm.misc.shownTab.concat(vm.misc.hiddenTab);
            vm.misc.hiddenTab.splice(0, vm.misc.hiddenTab.length);
            if (vm.misc.hasHiddenTabs) {
              vm.misc.hasHiddenTabs = false;
            }
          } else {
            // noOfHiddenTab > noOfTabToAdd
            for (var i = 0; i < noOfTabToAdd; i++) {
              vm.misc.shownTab.push(vm.misc.hiddenTab.pop());
            }
            if (noOfTabToAdd == 0 && vm.misc.shownTab.length == 0) {
              for (var j = 0, k = vm.misc.hiddenTab.length; j < k; j++) {
                if (vm.misc.hiddenTab[j].isActive == true) {
                  vm.misc.shownTab.push(vm.misc.hiddenTab.splice(j, 1));
                  break;
                }
              }
            }
          }
        }
      } else if (vm.misc.shownTab.length == maxNoOfTabs) {
        // do nothing
      }
      $scope.$apply();
    }

    function checkCurrentState() {
      var currentState = svc.getCurrentState();
      vm.misc.pages.forEach(function (element) {
        if (element.label === currentState.label) {
          element.isActive = true;
          deactivateOtherTabs(undefined);
        }
      });
    }

    function addNewTab(tabObj) {
      var shownTabLength = vm.misc.shownTab.length;
      var hiddenTabLength = vm.misc.hiddenTab.length;
      var tabExist = false;
      if (shownTabLength > 0) {
        for (var i = 0; i < shownTabLength; i++) {
          if (
            vm.misc.shownTab[i].dataId == tabObj.dataId &&
            vm.misc.shownTab[i].stateName == tabObj.stateName
          ) {
            vm.misc.shownTab[i].isActive = true;
            tabExist = true;
          } else {
            vm.misc.shownTab[i].isActive = false;
          }
        }

        if (tabExist == false) {
          if (hiddenTabLength > 0) {
            var isInHiddenTab = false;
            // Check if its in hidden tab. If it is, take it out and put into shown tab
            for (var i = 0; i < hiddenTabLength; i++) {
              if (
                vm.misc.hiddenTab[i].dataId == tabObj.dataId &&
                vm.misc.hiddenTab[i].stateName == tabObj.stateName
              ) {
                var removedTabObj = vm.misc.hiddenTab.splice(i, 1)[0];
                removedTabObj.isActive = true;
                addTabNAdjustShownNHiddenTabs(removedTabObj);
                isInHiddenTab = true;
                break;
              }
            }

            if (isInHiddenTab == false) {
              addTabNAdjustShownNHiddenTabs(tabObj);
            }
          } else {
            addTabNAdjustShownNHiddenTabs(tabObj);
          }
        }
      } else {
        addTabNAdjustShownNHiddenTabs(tabObj);
      }
    }

    function addTabNAdjustShownNHiddenTabs(tabObj) {
      var tabsContainerWidth =
        document.body.clientWidth -
        leftNavBarWidth -
        topNavRightContainerWidth -
        moreTabContainerBtnWidth - 
        topUpdateTimestampWidth;
      var tabContainerWidth = configHelper.defaultWidthOfTab;
      if (cmnSvc.isObjPresent(tabContainerWidth)) {
        maxNoOfTabs = Math.floor(tabsContainerWidth / tabContainerWidth);
      } else {
        maxNoOfTabs = 0;
      }

      if (
        vm.misc.shownTab.length >= maxNoOfTabs &&
        vm.misc.shownTab.length > 0
      ) {
        vm.misc.hiddenTab.unshift(vm.misc.shownTab.pop());
      }

      vm.misc.shownTab.unshift(tabObj);

      if (!vm.misc.hasHiddenTabs && vm.misc.hiddenTab.length > 0) {
        vm.misc.hasHiddenTabs = true;
      }
    }

    function markTabNPageToUpdate(tabNPageToUpdateDataObj) {
      for (
        var index = 0, length1 = tabNPageToUpdateDataObj.length; index < length1; index++
      ) {
        if (tabNPageToUpdateDataObj[index].isTab) {
          var foundState = false;
          for (var i = 0, j = vm.misc.shownTab.length; i < j; i++) {
            if (
              vm.misc.shownTab[i].stateName ===
              tabNPageToUpdateDataObj[index].stateName &&
              vm.misc.shownTab[i].dataId ==
              tabNPageToUpdateDataObj[index].dataId.toString()
            ) {
              vm.misc.shownTab[i].isUpdateRequired = true;
              foundState = true;
              break;
            }
          }
          if (foundState && vm.misc.shownTab[i].isActive) {
            evntSvc.event_stateModified(7, tabNPageToUpdateDataObj[index]);
          }
          if (!foundState) {
            for (var k = 0, l = vm.misc.hiddenTab.length; k < l; k++) {
              if (
                vm.misc.hiddenTab[k].stateName ===
                tabNPageToUpdateDataObj[index].stateName &&
                vm.misc.hiddenTab[k].dataId ==
                tabNPageToUpdateDataObj[index].dataId.toString()
              ) {
                vm.misc.hiddenTab[k].isUpdateRequired = true;
                break;
              }
            }
          }
        } else {
          for (var x = 0, length2 = vm.misc.pages.length; x < length2; x++) {
            if (
              vm.misc.pages[x].name === tabNPageToUpdateDataObj[index].stateName
            ) {
              evntSvc.event_stateModified(6, tabNPageToUpdateDataObj[index]);
            }
          }
        }
      }
    }

    function populateNonAlertsNotifications(notificationInfo) {
      var notificationObj = {
        resourceId: notificationInfo.resource_id,
        resourceType: notificationInfo.resource_type,
        requestType: notificationInfo.request_type,
        notificationId: notificationInfo.notification_id,
        message: notificationInfo.message,
        status: notificationInfo.status,
        enforcementDate: !!notificationInfo.enforcement_date ?
          notificationInfo.enforcement_date : moment().format("YYYY-MM-DD")
      };
      notificationObj["createdAt"] = cmnSvc.getEpochTimeInMs(
        new Date().getTime()
      );
      $timeout(function () {
        vm.nonAlertsNotifications.notifications.push(notificationObj);
        ++vm.nonAlertsNotifications.notificationCount;
      });
    }

    function populateNewsFeed(newsfeedInfo) {
      var newsfeedObj = {
        notificationId: newsfeedInfo.notification_id,
        resourceId: newsfeedInfo.resource_id,
        resourceType: newsfeedInfo.resource_type,
        jobType: newsfeedInfo.job_type,
        event: newsfeedInfo.event,
        jobStatus: newsfeedInfo.job_status,
        updatedAt: !!newsfeedInfo.updated_at ?
          cmnSvc.getEpochTimeInMs(newsfeedInfo.updated_at) : newsfeedInfo.updated_at
      };
      createNewsfeedContent(newsfeedObj);
      vm.newsfeedNotifications.jobUpdates.push(newsfeedObj);
    }

    function createNewsfeedContent(newsfeed) {
      if (newsfeed.event === "create") {
        newsfeed["title"] = currentLangObj.JOB_UPDATES.JOB_CREATED;
        newsfeed["content"] =
          "JOB #" + newsfeed.resourceId + " has been created";
      } else if (newsfeed.event === "update") {
        if (!!newsfeed.jobStatus) {
          newsfeed["title"] = "JOB " + newsfeed.jobStatus;
          newsfeed["content"] =
            "JOB #" + newsfeed.resourceId + " has been " + newsfeed.jobStatus;
        } else {
          newsfeed["title"] = currentLangObj.JOB_UPDATES.JOB_UPDATED;
          newsfeed["content"] =
            "JOB #" + newsfeed.resourceId + " has been updated";
        }
      }
    }

    function setupNotificationPolling() {
      var isApiInProgress = false;

      pollInterval = $interval(function () {
        if (!isApiInProgress) {
          fetchPolledNotifications();
        }
      }, notificationPollFreqInMS);

      function fetchPolledNotifications() {
        isApiInProgress = true;
        var params = {
          offset: pollOffset
        };

        svc.getPolledNotificationsSvc(params).then(
          function (rs) {
            isApiInProgress = false;
            pollOffset = rs.offset || pollOffset;
            var list = JSON.parse(rs.notifications);
            for (var index = 0, len = list.length; index < len; index++) {
              var notificationDetails = list[index];
              var eventObj = JSON.parse(notificationDetails.message);
              eventObj.resource_type = notificationDetails.resource_type;
              eventObj.notification_id = notificationDetails.notification_id;
              (function (obj) {
                polledMessage(obj);
              })(eventObj)
            }
          },
          function (err) { }
        );
      }

      function polledMessage(data) {
        vm.lastUpdatedTime = moment().format("YYYY-MM-DD HH:mm:ss");
        topUpdateTimestampWidth = document.querySelector(".lastUpdatedTimeStamp").offsetWidth;
        var tabNPageToUpdateDataObj;

        if (data.resource_type === "Job") {
            tabNPageToUpdateDataObj = {};
            tabNPageToUpdateDataObj = {
                dataId: data.resource_id,
                type: "job"
            };
            delete jobsSvc.jobs[parseInt(data.resource_id)];
            if (tabNPageToUpdateDataObj) {
                eventStateToUpdate(tabNPageToUpdateDataObj);
            }

            if (!data.skip_newsfeed) {
                populateNewsFeed(data);
            }
        }

        if (data.resource_type === "Mev") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "mev"
          };
          delete mevSvc.mev[parseInt(data.resource_id)];
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "FieldOperator") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "fo"
          };
          delete foSvc.fieldOperator[parseInt(data.resource_id)];
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "Eht") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "eht"
          };
          delete ehtSvc.eht[parseInt(data.resource_id)];
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "Pair") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "pair"
          };
          delete pairSvc.pair[parseInt(data.resource_id)];
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "Zone") {

          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "zone",
            eventType: data.event
          };

          var zoneArray = [];

          function findZoneIndex() {
            return zoneArray.findIndex(function (zoneItem) {
              return zoneItem.id == data.resource_id;
            });
          }

          mevSvc.getZonesSvc().then(
            function (rs) {
              zoneArray = rs.data;

              //Update zone reference in new asset form service variable
              for (var feature in newAssetFormDirectiveSvc.formDetails) {
                for (var key in newAssetFormDirectiveSvc.formDetails[
                  feature
                ]) {
                  var form =
                    newAssetFormDirectiveSvc.formDetails[feature][key];
                  for (
                    var formListLength = form.formList.length, j = 0; j < formListLength; j++
                  ) {
                    var formElement = form.formList[j];
                    for (
                      var elemLength = formElement.length, k = 0; k < elemLength; k++
                    ) {
                      var elem = formElement[k];
                      if (elem.name == "zone") {
                        elem.list = zoneArray;
                        if (
                          data.event == "destroy" &&
                          elem.selected.id == data.resource_id
                        ) {
                          elem.selected = "";
                        }
                        if (
                          data.event == "update" &&
                          elem.selected.id == data.resource_id
                        ) {
                          var zoneIndex = findZoneIndex();
                          elem.selected = zoneArray[zoneIndex];
                        }
                      }
                    }
                  }
                }
              }

              //update zone reference for MEV in mev service
              for (var mevKey in mevSvc.mev) {
                var mevObj = mevSvc.mev[mevKey];
                if (mevObj.zone.id == data.resource_id) {
                  if (data.event == "destroy") {
                    mevObj.zone = {};
                  } else if (data.event == "update") {
                    var zoneIndex = findZoneIndex();
                    mevObj.zone = zoneArray[zoneIndex];
                  }
                }
              }
            },
            function (err) { }
          );

          if (data.event == "destroy") {
            if (tabNPageToUpdateDataObj) {
              eventStateToUpdate(tabNPageToUpdateDataObj);
            }
          }
        }

        if (data.resource_type === "SpecialEvent") {

          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataId: data.resource_id,
            type: "specialEvent"
          };
          delete specialEventSvc.specialEvents[parseInt(data.resource_id)];
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "Report") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            event: data.event,
            dataId: data.resource_id,
            type: "report"
          };
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
          populateNonAlertsNotifications(data);
        }

        if (data.resource_type === "Alert") {
          var alertIndex = vm.alertNotifications.alerts.findIndex(function (
            alertObj
          ) {
            return alertObj.id == data.id;
          });
          tabNPageToUpdateDataObj = {};
          if (alertIndex > -1) {
            //Alert is already present
            vm.alertNotifications.alerts.splice(alertIndex, 1);
          }
          vm.alertNotifications.alerts.unshift({
            id: data.id,
            name: data.name,
            isClosed: data.is_closed,
            ruleName: data.rule_name,
            startedAt: cmnSvc.getEpochTimeInMs(data.start_time),
            endedAt: cmnSvc.getEpochTimeInMs(data.end_time)
          });
            
          if (!data.is_closed && oneShotAlerts.indexOf(data.rule_name) == -1) {
            ++vm.alertNotifications.openAlertsCount;
          } else if(data.is_closed && oneShotAlerts.indexOf(data.rule_name) == -1) {
            --vm.alertNotifications.openAlertsCount;  
          }

          tabNPageToUpdateDataObj = {
            dataId: data.id,
            type: "alert"
          };
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "Processing") {
          var delayJobResourceId = data.resource_id;
          tabNPageToUpdateDataObj = {};
          populateNonAlertsNotifications(data);
          //Update Jobs To Processing State
          svc.getScheduledJobsSvc(delayJobResourceId).then(
            function (rs) {
              for (var i = 0, len = rs.jobIds.length; i < len; i++) {
                var updatedJobId = rs.jobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }
            },
            function (err) { }
          );
        }
        if (data.resource_type === "Solved") {
          var delayJobResourceId = data.resource_id;
          tabNPageToUpdateDataObj = {};
          populateNonAlertsNotifications(data);
          //Update Assigned Jobs State
          svc.getScheduledJobsSvc(delayJobResourceId).then(
            function (rs) {
              for (var i = 0, len = rs.assignedJobIds.length; i < len; i++) {
                var updatedJobId = rs.assignedJobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }

              for (
                var i = 0, len = rs.unassignedJobIds.length; i < len; i++
              ) {
                var updatedJobId = rs.unassignedJobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }
            },
            function (err) { }
          );

        }

        if (data.resource_type === "Failed") {
          var delayJobResourceId = data.resource_id;
          tabNPageToUpdateDataObj = {};
          populateNonAlertsNotifications(data);

          //Update To Unassigned Jobs State
          svc.getScheduledJobsSvc(delayJobResourceId).then(
            function (rs) {
              for (var i = 0, len = rs.jobIds.length; i < len; i++) {
                var updatedJobId = rs.jobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }

              for (var i = 0, len = rs.assignedJobIds.length; i < len; i++) {
                var updatedJobId = rs.assignedJobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }

              for (
                var i = 0, len = rs.unassignedJobIds.length; i < len; i++
              ) {
                var updatedJobId = rs.unassignedJobIds[i];
                delete jobsSvc.jobs[parseInt(updatedJobId)];
                var updateJobInPushObj = {
                  dataId: updatedJobId,
                  type: "job"
                };
                eventStateToUpdate(updateJobInPushObj);
              }
            },
            function (err) { }
          );
        }

        if (data.resource_type === "CompanyRole") {
          if (data.role_name == sessionSvc.userData.role) {
            var permissionModalObj = new ModalFactory({
              class: "medium permission-update-modal",
              overlay: true,
              overlayClose: "false",
              templateUrl: "views/root/permission_update.html",
              contentScope: {
                close: function () {
                  permissionModalObj.deactivate();
                  setTimeout(function () {
                    vm.logout();
                    permissionModalObj.destroy();
                  }, 60);
                }
              }
            });
            permissionModalObj.activate();
          }
        }

        if (data.resource_type === "MevPosition") {
          if (cmnSvc.isObjPresent(data.ids)) {
            for (var i = 0, len = data.ids.length; i < len; i++) {
              var mevId = data.ids[i];
              tabNPageToUpdateDataObj = {};
              tabNPageToUpdateDataObj = {
                dataId: mevId,
                type: "mev_position"
              };
              delete mevSvc.mev[parseInt(mevId)];
              if (tabNPageToUpdateDataObj) {
                eventStateToUpdate(tabNPageToUpdateDataObj);
              }
            }
          }
        }

        if (data.resource_type === "EhtPosition") {
          if (cmnSvc.isObjPresent(data.ids)) {
            for (var i = 0, len = data.ids.length; i < len; i++) {
              var ehtId = data.ids[i];
              tabNPageToUpdateDataObj = {};
              tabNPageToUpdateDataObj = {
                dataId: ehtId,
                type: "eht_position"
              };
              delete ehtSvc.eht[parseInt(ehtId)];
              if (tabNPageToUpdateDataObj) {
                eventStateToUpdate(tabNPageToUpdateDataObj);
              }
            }
          }
        }

        if (data.resource_type === "JobList") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataIds: data.ids,
            type: "job_list"
          };

          for (var i = 0, len = data.ids.length; i < len; i++) {
            var jobId = data.ids[i];
            delete jobsSvc.jobs[parseInt(jobId)];
          }

          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "MevStatus") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataIdList: data.ids,
            type: "mev_status_update"
          };
          data.ids.forEach(function (mevId) {
            if (!!mevSvc.mev[parseInt(mevId)]) {
              delete mevSvc.mev[parseInt(mevId)];
            }
          });
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "EhtStatus") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataIdList: data.ids,
            type: "eht_status_update"
          };
          data.ids.forEach(function (ehtId) {
            if (!!ehtSvc.eht[parseInt(ehtId)]) {
              delete ehtSvc.eht[parseInt(ehtId)];
            }
          });
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "PairStatus") {
          tabNPageToUpdateDataObj = {};
          tabNPageToUpdateDataObj = {
            dataIdList: data.ids,
            type: "pair_status_update"
          };
          data.ids.forEach(function (pairId) {
            if (!!pairSvc.pair[parseInt(pairId)]) {
              delete pairSvc.pair[parseInt(pairId)];
            }
          });
          if (tabNPageToUpdateDataObj) {
            eventStateToUpdate(tabNPageToUpdateDataObj);
          }
        }

        if (data.resource_type === "JobUpload") {
          data["message"] = svc.processNotificationForUploadJobs(data);
          populateNonAlertsNotifications(data);
        }
      }


      function eventStateToUpdate(tabNPageToUpdateDataObj) {
        for (var i = 0, j = vm.misc.shownTab.length; i < j; i++) {
          vm.misc.shownTab[i].isUpdateRequired = true;
        }
        for (var k = 0, l = vm.misc.hiddenTab.length; k < l; k++) {
          vm.misc.hiddenTab[k].isUpdateRequired = true;
        }
        evntSvc.event_stateModified(7, tabNPageToUpdateDataObj);
        evntSvc.event_stateModified(6, tabNPageToUpdateDataObj);
      }
    }

    function populateStaticResources() {
      var data = svc.allStaticResources;
      populateConfigKeys("statusCode", data.job_statuses);
      populateConfigKeys("jobTypeCode", data.job_types);
      populateConfigKeys("jobPriorityCode", data.job_priorities);
      populateConfigKeys("roadCategoriesCode", data.road_categories);
      populateConfigKeys("fixedEnfEqpTypeCode", data.fixed_enforcement_equipment_types);
      populateConfigKeys("locationTypeCode", data.location_types);
      populateConfigKeys("tagType", data.tag_types);
      populateConfigKeys("autoscheduleTypes", data.autoschedule_types);
      populateConfigKeys("violationTypeCode", data.violation_types);
      populateConfigKeys("violationSeverityCode", data.violation_severities);
      populateConfigKeys("limitPerPage", data.limit_per_page);

      //Populates status codes in jobService disabled status list for further processing
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.driving
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.arrived
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.started
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.completed
      );
      jobsSvc.disableUpdateJobStatusIdList.push(configHelper.statusCode.missed);
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.cancelled
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.skipped
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.expired
      );
      jobsSvc.disableUpdateJobStatusIdList.push(
        configHelper.statusCode.processing
      );
    }

    function populateConfigKeys(configKeyName, dataList) {
      for (var key in dataList) {
        if (
          cmnSvc.isObjPresent(dataList[key].id) &&
          cmnSvc.isObjPresent(dataList[key].name)
        ) {
          var keyName = dataList[key].name
            .replace(/[^\w\s]/gi, "")
            .toLowerCase()
            .replace(/\s+/g, "_"); //Replacing All Special Chars
          if (
            configKeyName == "violationTypeCode" ||
            configKeyName == "violationSeverityCode"
          ) {
            configHelper[configKeyName][keyName] = dataList[key].name;
          } else {
            configHelper[configKeyName][keyName] = dataList[key].id;
          }
        }
      }
    }

    function init() {
      $rootScope.rootCtrlLoaded = true;

      /* ======================================== Global Timezone Config ========================================= */
      /*
                TBD : Setting the default timezone with moment.tz throws an error when running jasmine spec using karama.
                Possibly caused by conflict between angular-mocks and moment-timezone. So, this line has been commented out
                for now. Needs to be uncommented once issue is resolved.
            */
      //moment.tz.setDefault(svc.allStaticResources.time_zone);

      dom.ready(function () {
        if (
          cmnSvc.isObjPresent(document.getElementById("moreTabActionSheet"))
        ) {
          moreTabContainerBtnWidth =
            document.getElementById("moreTabActionSheet").offsetWidth || 30;
        }

        if (cmnSvc.isObjPresent(document.getElementById("leftNavBar"))) {
          leftNavBarWidth = document.getElementById("leftNavBar").offsetWidth;
        }

        if (
          cmnSvc.isObjPresent(document.getElementById("topNavRightContainer"))
        ) {
          topNavRightContainerWidth = document.getElementById(
            "topNavRightContainer"
          ).offsetWidth;
        }

        if (cmnSvc.isObjPresent(document.getElementById("bodyContainer"))) {
          svc.misc.bodyContainerSize =
            document.getElementById("bodyContainer").offsetHeight - 25; // base height defined = 12px. Body height has padding: 1em; 12px * 2 = 24px. Its 25px because the value here is in a whole number while the actual value is a decimal point below this value
        }

        updateTabQty();
        cmnSvc.$window.addEventListener(
          "resize",
          function () {
            try {
              updateTabQty();
              // svc.misc.bodyContainerSize = document.getElementById('bodyContainer').clientHeight - 25;
              var bodyContainerSize =
                document.getElementById("bodyContainer").clientHeight - 25;
              evntSvc.event_stateModified(2, bodyContainerSize);
            } catch (e) { }
          },
          true
        );
        evntSvc.event_stateModified(2);

        setupNotificationPolling();
      });

      if (vm.misc.hiddenTab.length > 0) {
        vm.misc.hasHiddenTabs = true;
      }

      angular.copy(sessionSvc.userData, vm.loggedInUser);
      angular.copy(sessionSvc.getLeftMenuItems(), vm.misc.pages);
      checkCurrentState();

      evntSvc.on_leftMenuStateModified($scope, function () {
        checkCurrentState();
      });

      evntSvc.on_toOpenStateAsTab($scope, function (stateObj) {
        addNewTab(stateObj);
      });

      evntSvc.on_tabStateModified($scope, function (stateDataId) {
        var foundState = false;
        for (var i = 0, j = vm.misc.shownTab.length; i < j; i++) {
          if (
            vm.misc.shownTab[i].dataId === stateDataId &&
            vm.misc.shownTab[i].stateName == $state.current.name
          ) {
            closeTab(i);
            foundState = true;
            break;
          }
        }
        if (!foundState) {
          for (var k = 0, l = vm.misc.hiddenTab.length; k < l; k++) {
            if (
              vm.misc.hiddenTab[k].dataId === stateDataId &&
              vm.misc.shownTab[i].stateName == $state.current.name
            ) {
              vm.misc.hiddenTab.splice(k, 1);
              break;
            }
          }
        }
      });

      evntSvc.on_deactivateOtherTabs($scope, function (toActivateDataId) {
        deactivateOtherTabs(toActivateDataId);
      });

      evntSvc.on_tabNameChange($scope, function (tabLbl) {
        changeTabLbl(tabLbl);
      });

      if (svc.getCurrentState().url === "/") {
        svc.goToPage("root.dashboard");
      }

      tagsSvc.getAllTags(false);

      populateStaticResources();

      $timeout(function () {
        getAlertNotifications();
        getNonAlertNotifications();
        getNewsFeedNotifications();
      });
    }
    
    $scope.$watch(
        function () {
            return localStorage.getItem('urlPathNotFound') == 'true';
        },
        function (newValue, oldValue) {
            if (newValue) {
                localStorage.removeItem('urlPathNotFound');
                if (sessionSvc.isUserLoggedIn()) {
                for (var i = 0, len = vm.misc.pages.length; i < len; i++) {
                    var element = vm.misc.pages[i];
                    if (element.name === 'root.dashboard') {
                        element.isActive = true;
                    } else {
                        element.isActive = false;
                    }
                }
                } else {
                    $timeout($state.go("sso_login"));
                }
            }
        }
    );
        
    init();
  }
})();
