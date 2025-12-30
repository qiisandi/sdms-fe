(function () {
  "use strict";

  angular.module("root").service("rootService", rootService);

  rootService.$inject = [
    "$translate",
    "translationHelper",
    "eventsService",
    "httpRequestService",
    "sessionService",
    "$state",
    "commonService",
    "configHelper",
    "$timeout",
    "$rootScope"
  ];

  function rootService(
    $translate,
    translationHelper,
    eventsService,
    httpRequestService,
    sessionService,
    $state,
    commonService,
    configHelper,
    $timeout,
    $rootScope
  ) {
    var service = this;
    // service.getLeftMenuItems = getLeftMenuItems;
    service.getCurrentState = getCurrentState;
    service.goToPage = goToPage;
    service.getBrowserLocation = getBrowserLocation;
    service.getAllStaticResourcesSvc = getAllStaticResourcesSvc;
    service.getAllAlertNotificationsSvc = getAllAlertNotificationsSvc;
    service.getAllNonAlertNotificationsSvc = getAllNonAlertNotificationsSvc;
    service.getNewsfeedsSvc = getNewsfeedsSvc;
    service.getScheduledJobsSvc = getScheduledJobsSvc;
    service.updatedNotificationReadStatus = updatedNotificationReadStatus;
    service.getPolledNotificationsSvc = getPolledNotificationsSvc;
    service.processNotificationForUploadJobs = processNotificationForUploadJobs;

    /* ======================================== Var ==================================================== */
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    var locationOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    service.states = {
      leftSideMenuStates: {},
      toOpenTab: {},
      waitingToOpenAsTab: [] // States to open as tab. They are removed from here when the event listener at root controller remove it on receive "to open as tab"
    };
    service.misc = {
      bodyContainerSize: 0 // In pixel
    };
    service.notifications = [];
    service.sgTrackAssets = {};
    service.selectedFieldOperatorIds = {
      ids: []
    };
    service.displayHistoricalTrack = false;
    service.trackUpdateNotificationSvc = [];
    service.isStaticResourcesLoaded = false;

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var sessionSvc = sessionService;
    var httpSvc = httpRequestService;
    var evntSvc = eventsService;

    /* ======================================== Public Methods ========================================= */
    function getStateObj(stateName) {
      var tempAllStateObj = $state.get();

      for (var key in tempAllStateObj) {
        if (tempAllStateObj.hasOwnProperty(key)) {
          if (tempAllStateObj[key].name == stateName) {
            return tempAllStateObj[key];
          }
        }
      }
    }

    // As of now, pageId is not being used
    // unwantedStateDataId is to close all tabs that has this particular ID
    // wantedStateId is the id to pass as it open to a new tab & will be used as the tab's label
    // toOpenAsTab is true or false. if true, it will open as a new tab. if wantedStateDataId is present, it will be passed in. Else, a UUID will be given instead as the ID
    function goToPage(
      pageName,
      pageId,
      unwantedStateDataId,
      wantedStateId,
      toOpenAsTab,
      isUpdateRequired
    ) {
      if (cmnSvc.isObjPresent(pageName) == false) {
        throw new Error("Please define the page name");
      } else {
        if (cmnSvc.isObjPresent(unwantedStateDataId) == true) {
          evntSvc.event_stateModified(3, unwantedStateDataId); // This is to close the "new xxx" and open another tab
        }

        if (
          cmnSvc.isObjPresent(service.states.leftSideMenuStates[pageName]) ==
          true
        ) {
          $state.go(pageName, $rootScope.pageHistoryObj).then(
            function (rs) {
              evntSvc.event_stateModified(0);
            },
            function (err) {
              // throw new Error(err);
            }
          );
        } else {
          // To open as tab, require the ID
          if (
            cmnSvc.isObjPresent(service.states.toOpenTab[pageName]) &&
            toOpenAsTab === true
          ) {
            service.states.waitingToOpenAsTab.length = 0; // To empty out the array as only 1 state can be in the array <== Why? Fix later
            var newPageId = "";
            var tabObj = {};
            if (cmnSvc.isObjPresent(wantedStateId)) {
              var tmpStateObj = getStateObj(pageName);
              newPageId = wantedStateId.toString();
              tabObj = {
                dataId: newPageId,
                stateName: pageName,
                title: "-",
                icon: tmpStateObj.icon,
                isActive: true,
                isUpdateRequired: isUpdateRequired
              };
            } else {
              newPageId = cmnSvc.getUUID(); // We need this is because once the tab was created here, it has to be find and removed
              tabObj = {
                dataId: newPageId,
                stateName: pageName,
                title: service.states.toOpenTab[pageName].label,
                icon: service.states.toOpenTab[pageName].icon,
                isActive: true,
                isUpdateRequired: isUpdateRequired
              };
            }
            $state
              .go(pageName, {
                dataId: newPageId,
                isUpdateRequired: isUpdateRequired
              })
              .then(
                function (rs) {
                  evntSvc.event_stateModified(1, tabObj);
                },
                function (err) {
                  throw new Error(err);
                }
              );
          } else {
            $state.go(pageName, {
              dataId: wantedStateId,
              isUpdateRequired: isUpdateRequired
            });
          }
        }
      }
    }

    function getCurrentState() {
      return $state.current;
    }

    function getBrowserLocation() {
      var currentLocationLat = localStorage.getItem("currentLocationLat");
      var currentLocationLng = localStorage.getItem("currentLocationLng");
      if (!cmnSvc.isObjPresent(currentLocationLat) &&
        !cmnSvc.isObjPresent(currentLocationLng)
      ) {
        navigator.geolocation.getCurrentPosition(
          locationSuccess,
          locationError,
          locationOptions
        );
      }
    }

    function locationSuccess(position) {
      localStorage.setItem("currentLocationLat", position.coords.latitude);
      localStorage.setItem("currentLocationLng", position.coords.longitude);
    }

    function locationError(err) {}

    function getAllStaticResourcesSvc() {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_static_resources", undefined, undefined, true).then(
        function (rs) {
          service.allStaticResources = rs.data;
          deferred.resolve(rs.data);
          //Following service variable will trigger watchers for Job Status. Add watchers here if you need!
          service.isStaticResourcesLoaded = true;
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getAllAlertNotificationsSvc(offset) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_alerts", undefined, offset, true).then(
        function (rs) {
          deferred.resolve(processAlertsNotifications(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    function getAllNonAlertNotificationsSvc(notifObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_non_alerts_notifications", undefined, notifObj, true)
        .then(
          function (rs) {
            deferred.resolve(processNonAlertsNotifications(rs.data));
          },
          function (err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function getNewsfeedsSvc(newsfeedObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_non_alerts_notifications", undefined, newsfeedObj, true)
        .then(
          function (rs) {
            deferred.resolve(processNewsfeedNotifications(rs.data));
          },
          function (err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function updatedNotificationReadStatus(notifId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http(
          "get_non_alerts_notifications",
          undefined,
          undefined,
          true,
          notifId
        )
        .then(
          function (rs) {
            deferred.resolve(rs);
          },
          function (err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function getScheduledJobsSvc(scheduleObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http("get_scheduled_jobs", undefined, undefined, true, scheduleObj)
        .then(
          function (rs) {
            deferred.resolve(processScheduleJobIdsResp(rs.data));
          },
          function (err) {
            deferred.reject(err);
          }
        );
      return deferred.promise;
    }

    function getPolledNotificationsSvc(params) {
      var deferred = cmnSvc.$q.defer();

      var companyId = sessionSvc.userData.companyId;
      httpSvc.http("get_polled_notifications", undefined, params, true, companyId).then(
        function (rs) {
          deferred.resolve(rs.data);
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }
    /* ======================================== Private Methods ======================================== */

    /** @function
     * @name processAlertsNotifications
     * Process the notifications object to prepare alert Notification
     * @param {Object[]} notifications - The notifications evaluated from the Backend
     * @returns {Object[]} Return array of alertObj
    **/
    function processAlertsNotifications(notifications) {
      var alertNotifications = {
        openCount: !!notifications.open_count ? notifications.open_count : 0,
        closedCount: !!notifications.closed_count ?
          notifications.closed_count : 0,
        offset: !!notifications.offset_id ? notifications.offset_id : 0,
        alerts: []
      };
      for (var i = 0, len = notifications.alerts.length; i < len; i++) {
        var alertElement = notifications.alerts[i];

        // Skip the current iteration if the alert start time or end time is negative.
        if (alertElement.start_time < 0 || alertElement.end_time < 0) {
          continue;
        }

        var alertObj = {
          id: alertElement.id,
          name: alertElement.name,
          isClosed: alertElement.is_closed,
          ruleName: alertElement.rule_name,
          startedAt: cmnSvc.getEpochTimeInMs(alertElement.start_time),
          endedAt: cmnSvc.getEpochTimeInMs(alertElement.end_time)
        };
        alertNotifications.alerts.push(alertObj);
      }
      return alertNotifications;
    }

    function processNonAlertsNotifications(resp) {
      var nonAlertNotifications = {
        readCount: !!resp.read_count ? resp.read_count : 0,
        unreadCount: !!resp.unread_count ? resp.unread_count : 0,
        offset: !!resp.offset_id ? resp.offset_id : 0,
        notifications: []
      };
      for (var i = 0, len = resp.notifications.length; i < len; i++) {
        var notificationElement = resp.notifications[i];
        var notificationObj = {
          notificationId: notificationElement.message_body.notification_id,
          resourceId: notificationElement.message_body.resource_id,
          resourceType: notificationElement.message_body.resource_type,
          requestType: notificationElement.message_body.request_type,
          status: notificationElement.message_body.status,
          message: notificationElement.message_body.message || processNotificationForUploadJobs(notificationElement.message_body),
          isRead: notificationElement.is_read,
          createdAt: cmnSvc.getEpochTimeInMs(notificationElement.created_at),
          enforcementDate: !!notificationElement.message_body.enforcement_date ?
            notificationElement.message_body.enforcement_date : moment().format("YYYY-MM-DD")
        };
        nonAlertNotifications.notifications.push(notificationObj);
      }
      return nonAlertNotifications;
    }

    function processNewsfeedNotifications(resp) {
      var newsfeedNotifications = {
        offset: !!resp.offset_id ? resp.offset_id : 0,
        notifications: []
      };
      for (var i = 0, len = resp.notifications.length; i < len; i++) {
        var notificationElement = resp.notifications[i];
        var notificationObj = {
          notificationId: notificationElement.message_body.notification_id,
          resourceId: notificationElement.message_body.resource_id,
          resourceType: notificationElement.message_body.resource_type,
          jobType: notificationElement.message_body.job_type,
          event: notificationElement.message_body.event,
          jobStatus: notificationElement.message_body.job_status,
          skipNewsfeed: notificationElement.message_body.skip_newsfeed,
          updatedAt: !!notificationElement.message_body.updated_at ?
            cmnSvc.getEpochTimeInMs(
              notificationElement.message_body.updated_at
            ) : notificationElement.message_body.updated_at
        };
        if (!!notificationObj.event && !notificationObj.skipNewsfeed) {
          newsfeedNotifications.notifications.push(notificationObj);
        }
      }
      return newsfeedNotifications;
    }

    function processScheduleJobIdsResp(resp) {
      return {
        jobIds: resp.job_ids,
        assignedJobIds: resp.assigned_job_ids,
        unassignedJobIds: resp.unassigned_job_ids
      };
    }
      
    function processNotificationForUploadJobs(notification) {
      var message = "";
      
      if (notification.resource_type == "JobUpload") {
        if (notification.request_type === "validate") {
          message =
            "Job upload request for " +
            notification.file_metadata.name +
            " is validated. Click to view and submit.";
        } else if (
          notification.request_type === "create" &&
          notification.status === "failed"
        ) {
          message =
            "Job upload request for " +
            notification.file_metadata.name +
            " is failed during validation. Click to view and submit.";
        } else if (
          notification.request_type === "create" &&
          notification.status === "success"
        ) {
          message =
            "Job upload request for " +
            notification.file_metadata.name + " is successfully completed.";
        } else if (notification.request_type === "job_template_validate") {
          message =
            "Job template upload request for " +
            notification.file_metadata.name +
            " is validated. Click to view and submit.";
        } else if (
          notification.request_type === "job_template_create" &&
          notification.status === "failed"
        ) {
          message =
            "Job template upload request for " +
            notification.file_metadata.name +
            " is failed during validation. Click to view and submit.";
        } else if (notification.request_type === "job_template_create" &&
          notification.status === "success"
        ) {
          message =
            "Job template request for " +
            notification.file_metadata.name + " is successfully completed.";
        } else if (
          notification.request_type === "job_template_create" &&
          notification.status === "processing"
        ) {
          message =
            "Job template upload request for " +
            notification.file_metadata.name +
            " is being processed.";
        }
      }
      
      return message;
    }

    function init() {
      getBrowserLocation();
      var states = sessionSvc.getStateObj();
      angular.copy(
        states.leftSideMenuStates,
        service.states.leftSideMenuStates
      );
      angular.copy(states.toOpenTab, service.states.toOpenTab);
    }
    init();
  }
})();
