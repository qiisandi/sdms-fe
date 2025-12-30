/**
 * @ngdoc type
 * @name calendarViewController
 * @module calendarView
 *
 * @requires $templateCache
 * @requires configHelper
 * @requires $filter
 * @requires $timeout
 * @requires calendarViewService
 * @requires $translate
 * @requires translationHelper
 * @requires eventsService
 * @requires commonService
 * @requires rootService
 * @requires ModalFactory
 * @requires $scope
 * @requires settingsService
 * @requires sessionService
 *
 * @description
 * This defines the constructor for calendarViewController. This holds all the related functionalities needed, to show and interact with calendar.
 */
(function() {
  "use strict";

  angular
    .module("calendarView")
    .controller("calendarViewController", calendarViewController);

  calendarViewController.$inject = [
    "$state",
    "$templateCache",
    "configHelper",
    "$filter",
    "$compile",
    "$timeout",
    "calendarViewService",
    "$translate",
    "translationHelper",
    "eventsService",
    "commonService",
    "rootService",
    "ModalFactory",
    "$scope",
    "settingsService",
    "sessionService",
    "$rootScope"
  ];

  /**
   * @ngdoc method
   * @name calendarViewController#calendarViewController
   *
   * @param {service} $templateCache Contains built in Angular service to hold any object or HTML page in application cache
   * @param {service} configHelper Contains the configuration related to calendar view implementation
   * @param {service} $filter Built in service by Angular to provide filter support
   * @param {Object} $timeout Built in service by Angular to provide setTimeout support
   * @param {service} calendarViewService Contains service functions that facilitate interaction for calendar view
   * @param {Object} $translate Built in service by Angular to provide language support
   * @param {service} translationHelper Contains service functions that facilitate translation of labels accross the application
   * @param {service} eventsService Contains service functions that facilitate API interactions related to events
   * @param {service} commonService Contains common utility service functions
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {Service} ModalFactory Service from Foundation-for-Apps that provides modal functionalities
   * @param {service} $scope Built in service by Angular to provide scope support
   * @param {service} settingsService Contains service functions that facilitate  API interactions for settings page.
   * @param {service} sessionService Contains service functions that facilitate  API interactions for session
   *
   * @description
   * Defines constructor function for the calendar view page controller
   */
  function calendarViewController(
    $state,
    $templateCache,
    configHelper,
    $filter,
    $compile,
    $timeout,
    calendarViewService,
    $translate,
    translationHelper,
    eventsService,
    commonService,
    rootService,
    ModalFactory,
    $scope,
    settingsService,
    sessionService,
    $rootScope
  ) {
    var vm = this;

    vm.activateViewTab = activateViewTab;
    vm.saveAllCalendarChanges = saveAllCalendarChanges;

    //page navigating functions
    vm.goToJob = goToJob;
    vm.goToFieldOperator = goToFieldOperator;
    vm.goToMev = goToMev;
    vm.newXXX = newXXX;

    //calendar mode change function
    vm.goToViewMode = goToViewMode;
    vm.goToPlanMode = goToPlanMode;
    vm.cancelPlanMode = cancelPlanMode;

    //calendar map view
    vm.changeMapShowStatus = changeMapShowStatus;
    vm.toggleViewSummary = toggleViewSummary;
    vm.showMapOnCalendar = false;
    vm.showViewSummary = true;
    vm.showCalendarHintText = false;

    //undo functions
    vm.undoAll = undoAll;
    vm.undoAllWithConf = undoAllWithConf;
    vm.jobUndo = jobUndo;

    //calendar nav function
    vm.prevDateNav = prevDateNav;
    vm.nextDateNav = nextDateNav;
    vm.checkJobsTravellingWaitingTime = checkJobsTravellingWaitingTime;

    vm.unassignJobFromCalendar = unassignJobFromCalendar;
    vm.refreshOnUpdate = refreshOnUpdate;

    /* ======================================== Var ==================================================== */
    //constants for texts related to id
    const FO_BREAK_EVENT_TYPE = "break_time";
    const BASE_LOCATION_START_EVENT_TYPE = "baselocation_start";
    const BASE_LOCATION_END_EVENT_TYPE = "baselocation_end";

    //to do get it from settings module when it will be implemented
    var fixedUC = 0;
    (vm.drivingUC = 0), (vm.waitingUC = 0), (vm.serviceTimeCostUC = 0);
    vm.refetchRequired = false;
    vm.saveBtnClicked = false;

    var jobBackgroundColorArr = [
      "unassignedJob",
      "green",
      "red",
      "yellow",
      "blue",
      "magenta",
      "sand",
      "blue"
    ];
    var jobStatusCode = configHelper.statusCode;
    var statusIconList = {};
    statusIconList[jobStatusCode.unassigned] = "";
    statusIconList[jobStatusCode.assigned] = "icon-user";
    statusIconList[jobStatusCode.pending] = "icon-user";
    statusIconList[jobStatusCode.driving] = "icon-in-progress";
    statusIconList[jobStatusCode.arrived] = "icon-in-progress";
    statusIconList[jobStatusCode.started] = "icon-in-progress";
    statusIconList[jobStatusCode.completed] = "icon-circle-with-tick";
    statusIconList[jobStatusCode.missed] = "icon-circle-with-i";
    statusIconList[jobStatusCode.cancelled] = "icon-circle-with-cross";
    statusIconList[jobStatusCode.skipped] = "icon-circle-with-cross";
    var statusListOfEditableJobs = [
      jobStatusCode.unassigned,
      jobStatusCode.assigned,
      jobStatusCode.pending,
      jobStatusCode.driving,
      jobStatusCode.arrived
    ];
    var isNoRestrictedRedirection = true;
    var isMouseDrag = 0;
    var currentMousePosX;
    var fullCalendarEditable = false;
    var fullCalendarSelectable = false;
    var calConfig = configHelper.calendarConfig;
    var assignJobModal = {};
    var currentLangObj = translationHelper.getTranslationType($translate.use());
    var callChkDelayAftrAllEventRender = function() {};
    var calendarId = "#calendar"; //html calendar id
    var alreadyAssignedButNotSavedJobs = [];
    vm.selectedDate = moment().format("YYYY-MM-DD"); //initialize current date for first time after that on page change load previous
    vm.currentStateChange = [];
    vm.calendarMode = "view"; //to init calendar in view mode
    vm.unsavedCount = 0; //to count the number of unique changes made on calendar updating by updateCurrentStateChange fn
    vm.jobs = []; //job model for saving
    vm.undoArr = [];
    vm.eventArr = [];
    vm.assignedJobReassigning = [];
    vm.misc = {
      isViewTabActive: {
        listView: false,
        calendarView: true,
        mapView: false
      }
    }; //job and resource model to load in calendar
    vm.noPairAvailable = false;
    vm.summary = {};
    vm.mapDataObj = {
      date: vm.selectedDate
    };

    vm.permission = {
      isNewJobAvailable:
        sessionService.userData.permissions["manual_job_creation"] ||
        sessionService.userData.permissions["enforcement_backlog_generation"],
      isCreateJobAllowed:
        sessionService.userData.permissions["manual_job_creation"]
    };

    var isOptimisedJobToShowInCalendarWatcher;
    /* ======================================== Services =============================================== */
    var svc = calendarViewService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var evntSvc = eventsService;
    var settingsSvc = settingsService;

    /* ======================================== Redirection To Other Page ======================================== */
    /**
     * @ngdoc method
     * @name calendarViewController#newXXX
     *
     * @description
     * Redirects to create job page if there is no unsaved changes. Otherwise it shows warning popup to get user action confirmation.
     */
    function newXXX() {
      if (vm.eventArr.length > 0) {
        var callback = function() {
          rootSvc.goToPage(
            "root.create_job",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        };
        showUnsavedChangesConfirmationModal(callback);
      } else {
        rootSvc.goToPage(
          "root.create_job",
          undefined,
          undefined,
          undefined,
          undefined,
          false
        );
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#activateViewTab
     *
     * @param {string} tabName Contains the tab name
     *
     * @description
     * Helps user to navigate between job list, calendar view or map view
     */
    function activateViewTab(tabName) {
      if (vm.eventArr.length > 0) {
        var callback = function() {
          vm.activateViewTab(tabName);
        };
        showUnsavedChangesConfirmationModal(callback);
      } else {
        if (tabName == "listView") {
          rootSvc.goToPage(
            "root.jobs",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        } else if (tabName == "calendarView") {
          rootSvc.goToPage(
            "root.calendarView",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        } else if (tabName == "mapView") {
          rootSvc.goToPage(
            "root.mapView",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        } else if (tabName == "autoScheduleView") {
          rootSvc.goToPage(
            "root.autoScheduleView",
            undefined,
            undefined,
            undefined,
            undefined,
            false
          );
        }
        for (var item in vm.misc.isViewTabActive) {
          if (vm.misc.isViewTabActive.hasOwnProperty(item)) {
            if (item == tabName) {
              vm.misc.isViewTabActive[item] = true;
            } else {
              vm.misc.isViewTabActive[item] = false;
            }
          }
        }
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#goToJob
     *
     * @param {number} jobId Contains the job id on which the action is performed
     * @param {object} event Contains the event object
     *
     * @description
     * If clicked on existing job on calendar it navigates to job details page, otherwise it navigates to create job page.
     * If user tries to create job on past date, this will restrict the user.
     */
    function goToJob(jobId, event) {
      var callback;
      if (cmnSvc.isObjPresent(jobId)) {
        callback = function() {
          rootSvc.goToPage("root.job_detail", jobId, undefined, jobId, true);
        };
      } else {
        var currentDate = moment();
        if (currentDate.isAfter(moment(vm.selectedDate, "YYYY-MM-DD"), "day")) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL
                .CANT_CREATE_OR_ASSIGN_JOB_ON_PAST_DATE
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
        } else {
          try {
            localStorage.setItem(
              "create_job_from_calendar",
              JSON.stringify(event)
            );
          } catch (e) {}
          callback = function() {
            rootSvc.goToPage(
              "root.create_job",
              undefined,
              undefined,
              undefined,
              true
            );
          };
        }
      }

      if (vm.eventArr.length > 0) {
        showUnsavedChangesConfirmationModal(callback);
      } else {
        callback();
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#goToFieldOperator
     *
     * @param {number} fieldOperatorId Contains the field operator id
     *
     * @description
     * It navigates to the field operator details page for the id provided
     */
    function goToFieldOperator(fieldOperatorId) {
      if (!!fieldOperatorId) {
        var callback = function() {
          rootSvc.goToPage(
            "root.fieldOperator_detail",
            fieldOperatorId,
            undefined,
            fieldOperatorId,
            true
          );
        };
        if (vm.eventArr.length > 0) {
          showUnsavedChangesConfirmationModal(callback);
        } else {
          callback();
        }
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#goToMev
     *
     * @param {number} mevId Contains the mev id
     *
     * @description
     * It navigates to the mev details page for the id provided
     */
    function goToMev(mevId) {
      if (!!mevId) {
        var callback = function() {
          rootSvc.goToPage("root.mev_detail", mevId, undefined, mevId, true);
        };
        if (vm.eventArr.length > 0) {
          showUnsavedChangesConfirmationModal(callback);
        } else {
          callback();
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#goToCreateOrAssignJobModal
     *
     * @param {object} obj Contains the job element
     *
     * @description
     * Shows confirmation modal when user tries to create or assign a job
     */
    var goToCreateOrAssignJobModal = function(obj) {
      var assignBtn, createBtn;
      var pairIndex = vm.misc.resource.findIndex(function(x) {
        return x.id == obj.resourceId;
      });
      var pairObject = vm.misc.resource[pairIndex];
      obj.status = jobStatusCode.unassigned;
      obj.pairZoneId = pairObject.mevZone;
      obj.alreadyAssignedButNotSavedJobs = alreadyAssignedButNotSavedJobs;

      assignBtn = function(job) {
        var event = formatJobsObjForEvent([job], job.resourceId)[0];
        var revertFunc = function() {
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            event
          );
          $(calendarId).fullCalendar("removeEvents", [event.id]);
          alreadyAssignedButNotSavedJobs.splice(
            alreadyAssignedButNotSavedJobs.indexOf(event.id),
            1
          );
          vm.summary.unassignedJobsCount++;
          vm.summary.assignedJobsCount--;
        };
        event.details.resourceId = 0;

        vm.summary.unassignedJobsCount--;
        alreadyAssignedButNotSavedJobs.push(job.id);
        event.cv_even_edited = true;

        addEventToEventArr(event, revertFunc);
        callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
          false,
          event,
          event
        );

        $(calendarId).fullCalendar("renderEvent", event, true);
      };
      createBtn = function() {
        vm.goToJob(undefined, obj);
      };

      var assignJobModalObj = new ModalFactory({
        class: "large un-assign-job-modal",
        overlay: true,
        overlayClose: "false",
        template:
          '<ts-assign-job-list callback-obj="callbackObj" obj="obj"></ts-assign-job-list>',
        contentScope: {
          obj: obj,
          callbackObj: {
            close: function() {
              assignJobModalObj.deactivate();
              setTimeout(function() {
                assignJobModalObj.destroy();
              }, 60);
            },
            cancelBtn: function() {
              assignJobModalObj.deactivate();
              setTimeout(function() {
                assignJobModalObj.destroy();
              }, 60);
            },
            assignBtn: assignBtn,
            createBtn: createBtn
          }
        }
      });
      assignJobModalObj.activate();
    };

    /* ======================================== End Redirection To Other Page==================================== */

    /* ======================================== Simple Functions Not Dependend To Each Other===================== */
    /**
     * @ngdoc method
     * @name calendarViewController#changeMapShowStatus
     *
     * @description
     * Toggles the show status of map in calendar view.
     */
    function changeMapShowStatus() {
      vm.showMapOnCalendar = !vm.showMapOnCalendar;
      setTimeout(function() {
        cmnSvc.windowResize();
        setTimeout(function() {
          cmnSvc.windowResize();
        }, 100);
      }, 100);
    }

    /**
     * @ngdoc method
     * @name calendarViewController#toggleViewSummary
     *
     * @description
     * Toggles the show status of summary section in calendar view.
     */
    function toggleViewSummary() {
      vm.showViewSummary = !vm.showViewSummary;
      setTimeout(function() {
        cmnSvc.windowResize();
        setTimeout(function() {
          cmnSvc.windowResize();
        }, 100);
      }, 100);
    }

    /**
     * @ngdoc method
     * @name calendarViewController#prevDateNav
     *
     * @description
     * Sets the current date to previous date and updates related service variable
     */
    function prevDateNav() {
      vm.selectedDate = moment(vm.selectedDate, "YYYY-MM-DD")
        .add(-1, "day")
        .format("YYYY-MM-DD");
    }

    /**
     * @ngdoc method
     * @name calendarViewController#nextDateNav
     *
     * @description
     * Sets the current date to next date and updates related service variable
     */
    function nextDateNav() {
      vm.selectedDate = moment(vm.selectedDate, "YYYY-MM-DD")
        .add(1, "day")
        .format("YYYY-MM-DD");
    }

    /**
     * @ngdoc method
     * @name calendarViewController#goToViewMode
     *
     * @description
     * Resets all the actions performed on the calendar and shifts to view mode in calendar
     */
    function goToViewMode() {
      if (vm.calendarMode !== "view") {
        vm.calendarMode = "view";
        fullCalendarEditable = false;
        fullCalendarSelectable = false;
        undoAll();
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#goToPlanMode
     *
     * @description
     * Goes to plan mode in calendar where user can actually edit the job's timing and pairs
     */
    function goToPlanMode() {
      if (vm.calendarMode !== "plan") {
        vm.calendarMode = "plan";
        fullCalendarEditable = true;
        fullCalendarSelectable = true;
        undoAll();
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#cancelPlanMode
     *
     * @description
     * Resets all the actions performed on the calendar and shifts to view mode in calendar after a confirmation popup
     */
    function cancelPlanMode() {
      if (vm.calendarMode !== "view") {
        if (vm.unsavedCount == 0) {
          goToViewMode();
        } else {
          var modalObj = {
            icon: "icon-alert",
            iconClass: "changeModeIcon",
            msgHeader: "WARNING",
            msgList: [
              currentLangObj.CALENDAR.MODAL.CANCEL_CONFIRMATION_PART1,
              currentLangObj.CALENDAR.MODAL.CANCEL_CONFIRMATION_PART2
            ],
            btnList: [
              {
                icon: "",
                label:
                  currentLangObj.CALENDAR.MODAL.RETURN_TO_PLAN_MODE_BTN_LABEL,
                class: "btn btnSecondary viewModeSwitchBtn",
                fn: function() {
                  changeModeModal.deactivate();
                  $timeout(function() {
                    changeModeModal.destroy();
                  }, 60);
                }
              },
              {
                icon: "",
                label:
                  currentLangObj.CALENDAR.MODAL.SWITCH_TO_VIEW_MODE_BTN_LABEL,
                class: "btn btnPrimary viewModeSwitchBtn",
                fn: function() {
                  goToViewMode();
                  changeModeModal.deactivate();
                  $timeout(function() {
                    changeModeModal.destroy();
                  }, 60);
                }
              }
            ]
          };
          var changeModeModal = cmnSvc.openModal("confirmation", modalObj);
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#undo
     *
     * @description
     * It resets or undo the last performed action
     */
    function undo() {
      //undo by ctrl+z
      if (vm.undoArr.length > 0) {
        vm.eventArr.pop();
        vm.undoArr.pop()();
        if (vm.undoArr.lengt == 0) {
          rootSvc.lockGotoPage = false;
        }
        updateCurrentStateChange();
      }
    }

    /**
     * @ngdoc method
     * @name calendarViewController#undoAll
     *
     * @description
     * Resets or clear all the action performed on the calendar like job dragging etc
     */
    function undoAll() {
      //reset all changes
      $(calendarId).fullCalendar("destroy");
      vm.undoArr = [];
      vm.eventArr = [];
      rootSvc.lockGotoPage = false;
      updateCurrentStateChange();
      refreshCalendarContent(vm.refetchRequired || vm.saveBtnClicked);
      vm.saveBtnClicked = false;
    }

    /**
     * @ngdoc method
     * @name calendarViewController#undoAllWithConf
     *
     * @description
     * Show confirmation popup befor calling undoall functionality
     */
    function undoAllWithConf() {
      var modalObj = {
        icon: "icon-alert",
        iconClass: "changeModeIcon",
        msgHeader: "WARNING",
        msgList: [currentLangObj.CALENDAR.MODAL.UNDOALL_CONFIRMATION_MESSAGE],
        btnList: [
          {
            icon: "icon-circle-with-cross",
            label: currentLangObj.COMMON.ACTIONS.NO,
            class: "btn btnSecondary confirmationDialogBtnFailure",
            fn: function() {
              changeModeModal.deactivate();
              $timeout(function() {
                changeModeModal.destroy();
              }, 60);
            }
          },
          {
            icon: "icon-circle-with-tick",
            label: currentLangObj.COMMON.ACTIONS.YES,
            class: "btn btnPrimary",
            fn: function() {
              undoAll();
              changeModeModal.deactivate();
              $timeout(function() {
                changeModeModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var changeModeModal = cmnSvc.openModal("confirmation", modalObj);
    }

    /**
     * @ngdoc method
     * @name calendarViewController#jobUndo
     *
     * @param {number} jobId Contains the job id
     *
     * @description
     * It reverts the action performed on a job with provided Id
     */
    function jobUndo(jobId) {
      //reset change by job no
      if (vm.undoArr.length > 0) {
        var index = -1;
        for (var i = vm.eventArr.length - 1; i >= 0; i--) {
          if (vm.eventArr[i].jobId == jobId) {
            index = i;
            break;
          }
        }
        if (index >= 0) {
          vm.eventArr.splice(index, 1);
        }
        var fn = vm.undoArr[index];
        fn();
        vm.undoArr.splice(index, 1);
        updateCurrentStateChange();
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#addEventToEventArr
     *
     * @param {object} event Contains the event object
     * @param {function} revertFunc Contains the revert function of calendar
     *
     * @description
     * Adds the action performed on a job in service variable for better maintenance
     */
    function addEventToEventArr(event, revertFunc) {
      //push to event stack
      vm.undoArr.push(revertFunc);
      vm.eventArr.push(event);
      updateCurrentStateChange();
      rootSvc.lockGotoPage = true;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#keyPressEvent
     *
     * @param {object} e Contains the event object
     *
     * @description
     * It checks if the user has pressed `ctrl + z` and undo the events performed on a job sequentially
     */
    function keyPressEvent(e) {
      var evtobj = window.event ? event : e;
      if (evtobj.keyCode == 90 && evtobj.ctrlKey) {
        undo();
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#createAngularHtml
     *
     * @param {string} element Contains the element object where HTML needs to put
     * @param {string} html Contains the HTML
     *
     * @description
     * Generic function to Compiles the HTML string and append to element
     */
    function createAngularHtml(element, html) {
      try {
        element.innerHTML = html;
        $compile(element)($scope);
      } catch (e) {}
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genResourceLabelText
     *
     * @description
     * Creates HTML segment for plotting resource level header segment
     */
    function genResourceLabelText() {
      var htmlTemplateForResourceLabel =
        "<div class='flexAcross resourceHeaderContainer'>" +
        " <div class='headerLabelResource'>" +
        currentLangObj.CALENDAR.RESOURCE_LABEL +
        " </div>" +
        " <div class='calendarTotalPairUsageAndJobs'>" +
        "  <div class='headerLabelUsage'>" +
        currentLangObj.CALENDAR.USAGE_LABEL +
        " / " +
        currentLangObj.CALENDAR.JOBS_LABEL +
        "  </div>" +
        " </div>" +
        "</div>";
      return htmlTemplateForResourceLabel;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#openChangeModeModal
     *
     * @description
     * Shows confirmation modal when user tries to switch between different modes
     */
    var openChangeModeModal = function() {
      var modalObj = {
        icon: "icon-alert",
        iconClass: "changeModeIcon",
        msgHeader: "WARNING",
        msgList: [
          currentLangObj.CALENDAR.MODAL.EDIT_JOBS_CONFIRMATION_PART1,
          currentLangObj.CALENDAR.MODAL.EDIT_JOBS_CONFIRMATION_PART2
        ],
        btnList: [
          {
            icon: "",
            label: "RETURN TO VIEW MODE",
            class: "btn btnSecondary viewModeSwitchBtn",
            fn: function() {
              changeModeModal.deactivate();
              $timeout(function() {
                changeModeModal.destroy();
              }, 60);
            }
          },
          {
            icon: "",
            label: "SWITCH TO PLAN MODE",
            class: "btn btnPrimary viewModeSwitchBtn",
            fn: function() {
              goToPlanMode();
              changeModeModal.deactivate();
              $timeout(function() {
                changeModeModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var changeModeModal = cmnSvc.openModal("confirmation", modalObj);
    };

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#getPairDetailsFromPairArray
     *
     * @param {number} id Contains the id of a resource
     *
     * @description
     * Returns the pair object from list of resources maintained if the id is found otherwise object with blank values sent
     */
    function getPairDetailsFromPairArray(id) {
      for (var key in vm.misc.resource) {
        if (vm.misc.resource[key].id == id) {
          return vm.misc.resource[key];
        }
      }
      return {
        fieldOperatorId: 0,
        fieldOperatorName: "",
        mevId: 0,
        mevName: "",
        status: 0
      };
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#calPrcnt
     *
     * @param {object} job Contains the job element
     * @param {number} middleTime Contains mid level time between two jobs
     *
     * @description
     * Calculates percentage value from end to middle time of job respect to start and end
     *
     * @returns {number} Contains the percentage value
     */
    function calPrcnt(job, middleTime) {
      var start = job.start.unix();
      var end = job.end.unix();
      var per = 0;
      try {
        per =
          ((Number(start) - Number(middleTime.unix())) * 100) /
          (Number(start) - Number(end));
      } catch (e) {}
      return per;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genTooltipInfoForBaseLocation
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the HTML segment for showing the tooltip for field operator base mark start and end display
     */
    function genTooltipInfoForBaseLocation(x) {
      if (x.resourceId == 0) {
        return "";
      }
      var html = '<div class="tsCustomTooltip" >';
      html += "Location: " + x.details.baselocation + "<br>";
      html += "</div>";
      return html;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genTooltipUndoHtml
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the HTML segment for showing the tooltip when job is edited and user wish to undo it
     */
    function genTooltipUndoHtml(x) {
      var html = '<div class="tsCustomTooltip eventDetails" >';
      try {
        html +=
          '<div>Job ID: <span ng-click="vm.goToJob(' +
          x.jobId +
          ')" class="clickable linkText">#' +
          x.jobId +
          "</span></div>";
        html += "Location: " + x.details.locationName + "<br>";
        if (x.resourceId != 0) {
          html += "Scheduled time: " + x.start.format("HH:mm") + "<br>";
        }
        html += "Duration: " + cmnSvc.secondsToHm(x.details.duration) + "<br>";

        if (vm.calendarMode == "plan") {
          html +=
            '<div class="unassignThisJob"><button class="btn unassignThisJobBtn" ng-click="vm.unassignJobFromCalendar(' +
            x.jobId +
            "," +
            x.resourceId +
            ')"><svg class="icon icon-unassign"><use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-unassign"/></svg>unassign</button></div>';
        }

        html +=
          '<div class="flexDown editedInfo">' +
          '<div class="flexAcross editedInfoMsg">' +
          "<span>" +
          currentLangObj.CALENDAR.MODAL.THIS_JOB_HAS_BEEN_EDITED +
          "</span>" +
          '<span class="editUndoTrigger" ng-click="vm.undoTooltipVisibleFor=' +
          x.jobId +
          ';$event.stopPropagation();"><svg class="icon icon-circle-with-i"><use xlink:href="' +
          SDMS.basePath +
          '/ng-assets/iconSprite/icons.svg#icon-circle-with-i"/></svg></span>' +
          "</div>" +
          '<div ng-show="vm.undoTooltipVisibleFor==' +
          x.jobId +
          '" class="flexAcross editUndoConfirmation"><strong>Undo?</strong>' +
          '<span class="flexAcross"><button class="btn btnPrimary" ng-click="vm.undoTooltipVisibleFor=\'\';vm.jobUndo(' +
          x.jobId +
          ')">Yes</button><button class="btn btnSecondary undoNoBtn" ng-click="vm.undoTooltipVisibleFor=\'\';">No</button></span>' +
          "</div>" +
          "</div>";
      } catch (e) {}
      html += "</div>";
      return html;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#updateCurrentStateChange
     *
     * @description
     * Maintains an array in service for event changes
     */
    function updateCurrentStateChange() {
      //maintain array vm.currentStateChange for unique and last event change
      var i = vm.eventArr.length;
      vm.currentStateChange = [];
      while (i--) {
        var obj = vm.eventArr[i];
        var index = vm.currentStateChange.findIndex(function(x) {
          return x.jobId == obj.jobId;
        });
        if (index < 0) {
          obj.tooltip = genTooltipForAllUnsavedEdit(obj);
          vm.currentStateChange.push(obj);
        }
      }
      $timeout(function() {
        vm.unsavedCount = vm.currentStateChange.length;
        vm.currentStateChangeObj = vm.currentStateChange;
      }); //update unsaved count
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genTooltipForAllUnsavedEdit
     *
     * @param {object} obj Contains the job object
     *
     * @description
     * It creates an exhaustive list of actions performed on a job like job time edit or pair assignement changes
     */
    function genTooltipForAllUnsavedEdit(obj) {
      var tooltip;
      if (obj.eventType === "break_time") {
        tooltip =
          "Resource #" +
          obj.jobId +
          " - " +
          currentLangObj.CALENDAR.MODAL.BREAK_DURATION_EDITED;
      } else {
        tooltip = "#" + obj.jobId + " - ";
        var and = "";
        if (obj.start.unix() != obj.details.start.unix()) {
          tooltip += and + currentLangObj.CALENDAR.MODAL.JOB_TIMING_EDITED;
          and = " And ";
        }
        if (obj.resourceId != obj.details.resourceId) {
          if (obj.resourceId != 0) {
            var resource = getPairDetailsFromPairArray(obj.resourceId);
            tooltip +=
              and +
              "Assigned to " +
              resource.fieldOperatorName +
              " - " +
              resource.mevName;
          }
          if (obj.resourceId == 0) {
            tooltip += and + "Unassigned";
          }
        }
        if (obj.resourceId == obj.details.resourceId && obj.resourceId == 0) {
          return (tooltip += and + "Unassigned");
        }
      }
      return tooltip;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#overlappingEventModal
     *
     * @param {object} msgList Contains the message to be shown on modal
     * @param {object} callback Contains the callback function
     *
     * @description
     * Shows confirmation modal when job is overlapped
     */
    var overlappingEventModal = function(msgList, callback) {
      var modalObj = {
        icon: "icon-alert",
        iconClass: "createJobIcon",
        msgHeader: "Are you sure you want to save?",
        msgList: msgList,
        btnList: [
          {
            icon: "icon-circle-with-cross",
            label: currentLangObj.COMMON.ACTIONS.NO,
            class: "btn btnSecondary confirmationDialogBtnFailure",
            fn: function() {
              jobsOverlapModal.deactivate();
              $timeout(function() {
                jobsOverlapModal.destroy();
              }, 60);
            }
          },
          {
            icon: "icon-circle-with-tick",
            label: currentLangObj.COMMON.ACTIONS.YES,
            class: "btn btnPrimary confirmationDialogBtnSuccess",
            fn: function() {
              callback();
              jobsOverlapModal.deactivate();
              $timeout(function() {
                jobsOverlapModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var jobsOverlapModal = cmnSvc.openModal("confirmation", modalObj);
    };

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#isJobOutsideOfEnforcementTimeWindow
     *
     * @param {object} event Contains the event object
     *
     * @description
     * Checks if the job is moved outside of enforcement window
     */
    function isJobOutsideOfEnforcementTimeWindow(event) {
      var startOfDay =
        moment()
          .startOf("day")
          .unix() * 1000;
      var endOfDay =
        moment()
          .endOf("day")
          .unix() * 1000;
      if (
        event.eventType === "job" ||
        event.eventType === FO_BREAK_EVENT_TYPE
      ) {
        var jobEnforcementStartTimeSlot1 = !!event.details
          .enforcementWindowStart1
          ? event.details.enforcementWindowStart1
          : startOfDay;
        var jobEnforcementEndTimeSlot1 = !!event.details.enforcementWindowEnd1
          ? event.details.enforcementWindowEnd1
          : endOfDay;

        var jobEnforcementStartTimeSlot2 = !!event.details
          .enforcementWindowStart2
          ? event.details.enforcementWindowStart2
          : startOfDay;
        var jobEnforcementEndTimeSlot2 = !!event.details.enforcementWindowEnd2
          ? event.details.enforcementWindowEnd2
          : endOfDay;

        var jobEnforcementStartTimeSlot3 = !!event.details
          .enforcementWindowStart3
          ? event.details.enforcementWindowStart3
          : startOfDay;
        var jobEnforcementEndTimeSlot3 = !!event.details.enforcementWindowEnd3
          ? event.details.enforcementWindowEnd3
          : endOfDay;

        if (
          jobEnforcementStartTimeSlot1 === jobEnforcementStartTimeSlot2 &&
          jobEnforcementStartTimeSlot1 === jobEnforcementStartTimeSlot3 &&
          jobEnforcementEndTimeSlot1 === jobEnforcementEndTimeSlot2 &&
          jobEnforcementEndTimeSlot1 === jobEnforcementEndTimeSlot3
        ) {
          //When no timeslot is provided
          return false;
        }

        var start = event.start.unix();
        var end = event.end.unix();

        var arr = [
          [
            Number(event.details.enforcementWindowStart1) / 1000,
            Number(event.details.enforcementWindowEnd1) / 1000
          ],
          [
            Number(event.details.enforcementWindowStart2) / 1000,
            Number(event.details.enforcementWindowEnd2) / 1000
          ],
          [
            Number(event.details.enforcementWindowStart3) / 1000,
            Number(event.details.enforcementWindowEnd3) / 1000
          ]
        ];

        if (
          (start >= arr[0][0] &&
            start < arr[0][1] &&
            end > arr[0][0] &&
            end <= arr[0][1]) ||
          (start >= arr[1][0] &&
            start < arr[1][1] &&
            end > arr[1][0] &&
            end <= arr[1][1]) ||
          (start >= arr[2][0] &&
            start < arr[2][1] &&
            end > arr[2][0] &&
            end <= arr[2][1])
        ) {
          return false;
        }
      }

      return true;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#computeFOHoursAndLocation
     *
     * @param {object} resourceObj Contains the resource object
     *
     * @description
     * Formats the resource object as required when showing Field Operator base mark start and end along with working hours and break duration
     *
     * @returns {Object} Contains working hours and break duration details
     */
    function computeFOHoursAndLocation(resourceObj) {
      var resourceList = angular.copy(resourceObj);
      resourceList.splice(0, 1); // Deletes the unassigned object ref
      var hoursAndBaseLocationObj = [];

      for (var obj in resourceList) {
        var resourceLocationAndHoursObj = {
          jobId: 100 + resourceList[obj].id,
          title:
            "FO_" +
            resourceList[obj].fieldOperatorId +
            " - MEV_" +
            resourceList[obj].mevId,
          status: "10007",
          resourceId: resourceList[obj].id,
          editable: false,
          details: {
            baselocation: resourceList[obj].mevBaseLocation
          }
        };

        /* This block creates the base mark display for FO working hours start time */
        if (resourceList[obj].fieldOperatorStartTime1) {
          var startTimeBaseMarkObj = angular.copy(resourceLocationAndHoursObj);
          startTimeBaseMarkObj.id = "base_start" + resourceList[obj].id;
          startTimeBaseMarkObj.eventType = BASE_LOCATION_START_EVENT_TYPE;
          startTimeBaseMarkObj.start = resourceList[obj].fieldOperatorStartTime1
            ? moment(resourceList[obj].fieldOperatorStartTime1).subtract(
                10,
                "minutes"
              )
            : null;
          startTimeBaseMarkObj.end = moment(startTimeBaseMarkObj.start).add(
            8,
            "m"
          );
          hoursAndBaseLocationObj.push(startTimeBaseMarkObj);
        }
        if (resourceList[obj].fieldOperatorStartTime2) {
          var startTimeBaseMarkObj2 = angular.copy(resourceLocationAndHoursObj);
          startTimeBaseMarkObj2.id = "base_start" + resourceList[obj].id;
          startTimeBaseMarkObj2.eventType = BASE_LOCATION_START_EVENT_TYPE;
          startTimeBaseMarkObj2.start = resourceList[obj]
            .fieldOperatorStartTime2
            ? moment(resourceList[obj].fieldOperatorStartTime2).subtract(
                10,
                "minutes"
              )
            : null;
          startTimeBaseMarkObj2.end = moment(startTimeBaseMarkObj2.start).add(
            8,
            "m"
          );
          hoursAndBaseLocationObj.push(startTimeBaseMarkObj2);
        }

        /* This block creates the base mark display for FO working hours end time */
        if (resourceList[obj].fieldOperatorEndTime1) {
          var endTimeBaseMarkObj = angular.copy(resourceLocationAndHoursObj);
          endTimeBaseMarkObj.id = "base_end" + resourceList[obj].id;
          endTimeBaseMarkObj.eventType = BASE_LOCATION_END_EVENT_TYPE;
          endTimeBaseMarkObj.start = resourceList[obj].fieldOperatorEndTime1
            ? resourceList[obj].fieldOperatorEndTime1
            : null;
          endTimeBaseMarkObj.end = moment(endTimeBaseMarkObj.start).add(
            10,
            "m"
          );
          hoursAndBaseLocationObj.push(endTimeBaseMarkObj);
        }
        if (resourceList[obj].fieldOperatorEndTime2) {
          var endTimeBaseMarkObj2 = angular.copy(resourceLocationAndHoursObj);
          endTimeBaseMarkObj2.id = "base_end" + resourceList[obj].id;
          endTimeBaseMarkObj2.eventType = BASE_LOCATION_END_EVENT_TYPE;
          endTimeBaseMarkObj2.start = resourceList[obj].fieldOperatorEndTime2
            ? resourceList[obj].fieldOperatorEndTime2
            : null;
          endTimeBaseMarkObj2.end = moment(endTimeBaseMarkObj2.start).add(
            10,
            "m"
          );
          hoursAndBaseLocationObj.push(endTimeBaseMarkObj2);
        }

        /* This block creates the break duration display */
        if (resourceList[obj].fieldOperatorActualBreakStartTime1) {
          var foBreakHrsObj = angular.copy(resourceLocationAndHoursObj);
          foBreakHrsObj.id = "fo_break_1_" + resourceList[obj].id;
          foBreakHrsObj.jobId = resourceList[obj].id;
          foBreakHrsObj.eventType = FO_BREAK_EVENT_TYPE;
          foBreakHrsObj.editable = true;
          foBreakHrsObj.status = jobStatusCode.assigned;
          foBreakHrsObj.start =
            resourceList[obj].fieldOperatorActualBreakStartTime1;
          foBreakHrsObj.end = moment(foBreakHrsObj.start).add(
            parseInt(resourceList[obj].fieldOperatorBreakDuration1),
            "s"
          );
          foBreakHrsObj.details.enforcementWindowStart1 =
            resourceList[obj].fieldOperatorBreakStartTime1;
          foBreakHrsObj.details.enforcementWindowEnd1 =
            resourceList[obj].fieldOperatorBreakEndTime1;
          foBreakHrsObj.details.enforcementWindowStart2 = 0;
          foBreakHrsObj.details.enforcementWindowEnd2 = 0;
          foBreakHrsObj.details.enforcementWindowStart3 = 0;
          foBreakHrsObj.details.enforcementWindowEnd3 = 0;
          foBreakHrsObj.details.enforcementDate = moment(
            resourceList[obj].fieldOperatorStartTime1
          ).format("YYYY-MM-DD");
          foBreakHrsObj.details.start =
            resourceList[obj].fieldOperatorBreakStartTime1;
          foBreakHrsObj.details.end = moment(foBreakHrsObj.start).add(
            parseInt(resourceList[obj].fieldOperatorBreakDuration1),
            "s"
          );

          hoursAndBaseLocationObj.push(foBreakHrsObj);
        }
        if (resourceList[obj].fieldOperatorActualBreakStartTime2) {
          var foBreakHrsObj = angular.copy(resourceLocationAndHoursObj);
          foBreakHrsObj.id = "fo_break_2_" + resourceList[obj].id;
          foBreakHrsObj.jobId = resourceList[obj].id;
          foBreakHrsObj.eventType = FO_BREAK_EVENT_TYPE;
          foBreakHrsObj.editable = true;
          foBreakHrsObj.status = jobStatusCode.assigned;
          foBreakHrsObj.start =
            resourceList[obj].fieldOperatorActualBreakStartTime2;
          foBreakHrsObj.end = moment(foBreakHrsObj.start).add(
            parseInt(resourceList[obj].fieldOperatorBreakDuration2),
            "s"
          );
          foBreakHrsObj.details.enforcementWindowStart1 =
            resourceList[obj].fieldOperatorBreakStartTime2;
          foBreakHrsObj.details.enforcementWindowEnd1 =
            resourceList[obj].fieldOperatorBreakEndTime2;
          foBreakHrsObj.details.enforcementWindowStart2 = 0;
          foBreakHrsObj.details.enforcementWindowEnd2 = 0;
          foBreakHrsObj.details.enforcementWindowStart3 = 0;
          foBreakHrsObj.details.enforcementWindowEnd3 = 0;
          foBreakHrsObj.details.enforcementDate = moment(
            resourceList[obj].fieldOperatorStartTime2
          ).format("YYYY-MM-DD");
          foBreakHrsObj.details.start =
            resourceList[obj].fieldOperatorBreakStartTime2;
          foBreakHrsObj.details.end = moment(foBreakHrsObj.start).add(
            parseInt(resourceList[obj].fieldOperatorBreakDuration2),
            "s"
          );

          hoursAndBaseLocationObj.push(foBreakHrsObj);
        }
      }

      return hoursAndBaseLocationObj;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#calculateDisabledAreaForJob
     *
     * @param {object} job Contains the job element
     *
     * @description
     * Calculates disabled area for job with respect to enforcement time window
     */
    function calculateDisabledAreaForJob(job) {
      var startOfDay =
        moment(vm.selectedDate, "YYYY-MM-DD")
          .startOf("day")
          .unix() * 1000;
      var endOfDay =
        moment(vm.selectedDate, "YYYY-MM-DD")
          .endOf("day")
          .unix() * 1000;
      var totalDifference = Number(endOfDay) - Number(startOfDay);
      var leftPadding = "0rem";
      var styleObject = {
        slot1: {
          left: 0,
          width: 0,
          display: "none"
        },
        slot2: {
          left: 0,
          width: 0,
          display: "none"
        },
        slot3: {
          left: 0,
          width: 0,
          display: "none"
        },
        slot4: {
          left: 0,
          width: 0,
          display: "none"
        }
      };
      var countOfZero = 0;

      if (
        !cmnSvc.isObjPresent(job.details.enforcementWindowStart1) &&
        !cmnSvc.isObjPresent(job.details.enforcementWindowEnd1) &&
        !cmnSvc.isObjPresent(job.details.enforcementWindowStart2) &&
        !cmnSvc.isObjPresent(job.details.enforcementWindowEnd2) &&
        !cmnSvc.isObjPresent(job.details.enforcementWindowStart3) &&
        !cmnSvc.isObjPresent(job.details.enforcementWindowEnd3)
      ) {
        styleObject = styleObject;
      } else {
        var listOfEnforcement = [];
        listOfEnforcement.push({
          start: Number(job.details.enforcementWindowStart1),
          end: Number(job.details.enforcementWindowEnd1)
        });

        listOfEnforcement.push({
          start: Number(job.details.enforcementWindowStart2),
          end: Number(job.details.enforcementWindowEnd2)
        });

        listOfEnforcement.push({
          start: Number(job.details.enforcementWindowStart3),
          end: Number(job.details.enforcementWindowEnd3)
        });

        listOfEnforcement.sort(function(a, b) {
          return a.start - b.start;
        });

        //Count number of zeros in list of enforcement array to determine the number of time slots provided by user
        for (var i = 0; i < listOfEnforcement.length; ++i) {
          if (
            listOfEnforcement[i].start == 0 &&
            listOfEnforcement[i].end == 0
          ) {
            countOfZero++;
          }
        }

        if (countOfZero === 3) {
          //No Timeslot Provided
          styleObject = {
            slot1: {
              left: 0,
              width: 0,
              display: "none"
            },
            slot2: {
              left: 0,
              width: 0,
              display: "none"
            },
            slot3: {
              left: 0,
              width: 0,
              display: "none"
            },
            slot4: {
              left: 0,
              width: 0,
              display: "none"
            }
          };
        } else if (countOfZero === 2) {
          //One Timeslot Is Provided. As array is already sorted the actual element will be in 2nd position, as there can be max 3 timeslots
          styleObject = {
            slot1: {
              left: 0,
              width:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((listOfEnforcement[2].start - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              display: listOfEnforcement[2].start == 0 ? "none" : "inline-block"
            },
            slot2: {
              left:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((listOfEnforcement[2].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((endOfDay - listOfEnforcement[2].end) * 100) /
                    totalDifference) +
                "% - " +
                leftPadding +
                ")",
              display: listOfEnforcement[2].start == 0 ? "none" : "inline-block"
            },
            slot3: {
              left: 0,
              width: 0,
              display: "none"
            },
            slot4: {
              left: 0,
              width: 0,
              display: "none"
            }
          };
        } else if (countOfZero === 1) {
          //Two Timeslots Are Provided. As array is already sorted the actual element will be in 2nd and 3rd position, as there can be max 3 timeslots
          styleObject = {
            slot1: {
              left: 0,
              width:
                "calc(" +
                (listOfEnforcement[1].start == 0
                  ? 0
                  : ((listOfEnforcement[1].start - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              display: listOfEnforcement[1].start == 0 ? "none" : "inline-block"
            },
            slot2: {
              left:
                "calc(" +
                (listOfEnforcement[1].start == 0
                  ? 0
                  : ((listOfEnforcement[1].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[1].start == 0
                  ? 0
                  : (((listOfEnforcement[2].start == 0
                      ? endOfDay
                      : listOfEnforcement[2].start) -
                      listOfEnforcement[1].end) *
                      100) /
                    totalDifference) +
                "%)",
              display: listOfEnforcement[1].start == 0 ? "none" : "inline-block"
            },
            slot3: {
              left:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((listOfEnforcement[2].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((endOfDay - listOfEnforcement[2].end) * 100) /
                    totalDifference) +
                "% - " +
                leftPadding +
                ")",
              display: listOfEnforcement[2].start == 0 ? "none" : "inline-block"
            },
            slot4: {
              left: 0,
              width: 0,
              display: "none"
            }
          };
        } else {
          styleObject = {
            slot1: {
              left: 0,
              width:
                "calc(" +
                (listOfEnforcement[0].start == 0
                  ? 0
                  : ((listOfEnforcement[0].start - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              display: listOfEnforcement[0].start == 0 ? "none" : "inline-block"
            },
            slot2: {
              left:
                "calc(" +
                (listOfEnforcement[0].start == 0
                  ? 0
                  : ((listOfEnforcement[0].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[0].start == 0
                  ? 0
                  : (((listOfEnforcement[1].start == 0
                      ? endOfDay
                      : listOfEnforcement[1].start) -
                      listOfEnforcement[0].end) *
                      100) /
                    totalDifference) +
                "%)",
              display: listOfEnforcement[0].start == 0 ? "none" : "inline-block"
            },
            slot3: {
              left:
                "calc(" +
                (listOfEnforcement[1].start == 0
                  ? 0
                  : ((listOfEnforcement[1].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[1].start == 0
                  ? 0
                  : (((listOfEnforcement[2].start == 0
                      ? endOfDay
                      : listOfEnforcement[2].start) -
                      listOfEnforcement[1].end) *
                      100) /
                    totalDifference) +
                "%)",
              display: listOfEnforcement[1].start == 0 ? "none" : "inline-block"
            },
            slot4: {
              left:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((listOfEnforcement[2].end - startOfDay) * 100) /
                    totalDifference) +
                "% + " +
                leftPadding +
                ")",
              width:
                "calc(" +
                (listOfEnforcement[2].start == 0
                  ? 0
                  : ((endOfDay - listOfEnforcement[2].end) * 100) /
                    totalDifference) +
                "% - " +
                leftPadding +
                ")",
              display: listOfEnforcement[2].start == 0 ? "none" : "inline-block"
            }
          };
        }
      }

      return styleObject;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genResourceHtml
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the two HTML segments in the calendar view , one for unsassinged section and another for showing the resources.
     */
    function genResourceHtml(x) {
      var html = "";
      try {
        if (x.id == 0) {
          html = "";
        } else {
          var resourceId = x.id;
          var fieldOperatorName = x.fieldOperatorName;
          var fieldOperatorId = x.fieldOperatorId;
          var mevName = x.mevName;
          var mevId = x.mevId;
          var usage = isNaN(Number(x.usage)) ? 0 : Number(x.usage);
          var usagePercentage = usage > 100 ? 100 : usage;
          var usageLabel = usage > 100 ? "100+" : usage;
          var totalJobs = isNaN(Number(x.totalJobs)) ? 0 : Number(x.totalJobs);
          html =
            '<section class="flexAcross calendarPairinfo" id="res' +
            x.id +
            '">' +
            '       <div class="flexDown calendarPair">' +
            '           <span class="pairListIndicator ' +
            x.jobBackgroundColor +
            '"></span>' +
            '           <div class="calendarPairitem">' +
            '               <div title="' +
            fieldOperatorName +
            '" ng-click="vm.goToFieldOperator(' +
            fieldOperatorId +
            ')" class="flexAcross"> <svg class="icon icon-user"><use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-user"></use></svg><div class="pairLbl">' +
            fieldOperatorName +
            "           </div></div>" +
            '           <div title="' +
            mevName +
            '" ng-click="vm.goToMev(' +
            mevId +
            ')" class="flexAcross"> <svg class="icon icon-truck"><use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-truck"></use></svg> <div class="pairLbl">' +
            mevName +
            "</div></div>" +
            "       </div>" +
            " </div>" +
            ' <div class="calendarTotalPairUsageAndJobs"><div class="calendarPairUsageBar">' +
            '    <div class="calendarPairUsageBarProgressBg" style="width:' +
            usageLabel +
            '%;"></div>' +
            '           <div class="calendarPairUsageBarProgress" title="' +
            currentLangObj.CALENDAR.SUMMARY_FIELDS.TOTAL_USAGE_LABEL +
            '">' +
            usageLabel +
            "%</div>" +
            " </div>" +
            ' <div class="calendarPairTotalJobs" title="' +
            currentLangObj.CALENDAR.JOBS_LABEL +
            '">' +
            currentLangObj.CALENDAR.JOBS_LABEL +
            " : " +
            totalJobs +
            "</div></div>" +
            " </section>";
        }
      } catch (e) {}
      return html;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#isJobBeforeCurrentTime
     *
     * @param {object} event Contains the event object
     *
     * @description
     * Checks if the job is being dragged or created before current time
     */
    function isJobBeforeCurrentTime(event) {
      if (event.resourceId != 0) {
        var currentTime = moment();
        var jobStartTime = moment.isMoment(event.start)
          ? event.start
          : moment.unix(event.start);
        var jobEndTime = moment.isMoment(event.end)
          ? event.end
          : moment.unix(event.end);
        if (jobStartTime.isBefore(currentTime)) {
          return true;
        }
      }
      return false;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#changeModeToPlanModeModalForJobCreation
     *
     * @param {object} obj Contains the job element
     *
     * @description
     * Shows modal when user tries to create job in view mode
     */
    var changeModeToPlanModeModalForJobCreation = function(obj) {
      var modalObj = {
        icon: "icon-alert",
        iconClass: "changeModeIcon",
        msgHeader: "Create Job",
        msgList: [
          currentLangObj.CALENDAR.MODAL.CHANGE_MODE_CONFIRMATION_PART1,
          currentLangObj.CALENDAR.MODAL.CHANGE_MODE_CONFIRMATION_PART2
        ],
        btnList: [
          {
            icon: "",
            label: currentLangObj.CALENDAR.MODAL.RETURN_TO_VIEW_MODE_BTN_LABEL,
            class: "btn btnSecondary viewModeSwitchBtn",
            fn: function() {
              changeToPlanModeModal.deactivate();
              $timeout(function() {
                changeToPlanModeModal.destroy();
              }, 60);
            }
          },
          {
            icon: "",
            label: currentLangObj.CALENDAR.MODAL.CREATE_JOB_BTN_LABEL,
            class: "btn btnPrimary viewModeSwitchBtn",
            fn: function() {
              goToPlanMode();
              vm.goToJob(undefined, obj);
              changeToPlanModeModal.deactivate();
              $timeout(function() {
                changeToPlanModeModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var changeToPlanModeModal = cmnSvc.openModal("confirmation", modalObj);
    };

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genTooltipUneditableHtml
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the HTML segment for showing the tooltip when job is non editable
     */
    function genTooltipUneditableHtml(x) {
      var html = '<div class="tsCustomTooltip unEditable" >';
      try {
        if (cmnSvc.isObjPresent(x.details.status)) {
          var msgList = {};
          msgList[jobStatusCode.started] = "as job has started";
          msgList[jobStatusCode.completed] = "as job is completed";
          msgList[jobStatusCode.missed] = "as it is a missed job";
          msgList[jobStatusCode.cancelled] = "as job is cancelled";
          msgList[jobStatusCode.skipped] = "as job is skipped";

          html += "Unable to Edit Job " + msgList[x.details.status];
          html +=
            '<div>Job ID: <span ng-click="vm.goToJob(' +
            x.jobId +
            ')" class="clickable linkText">#' +
            x.jobId +
            "</span></div>";
          html += "Location: " + x.details.locationName + "<br>";
          html += "Scheduled time: " + x.start.format("HH:mm") + "<br>";
          html +=
            "Duration: " + cmnSvc.secondsToHm(x.details.duration) + "<br>";
          if (x.details.actualTimeStart) {
            html +=
              "Actual start: " +
              x.details.actualTimeStart.format("HH:mm") +
              "<br>";
          }
          if (x.details.actualTimeEnd) {
            html +=
              "Actual end: " + x.details.actualTimeEnd.format("HH:mm") + "<br>";
          }
        }
      } catch (e) {}
      html += "</div>";
      return html;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genTooltipInfoHtml
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the HTML segment for showing the tooltip for job with related information viz. Location, Task Window, Schedule Time and Duration
     */
    function genTooltipInfoHtml(x) {
      if (x.eventType === FO_BREAK_EVENT_TYPE) {
        return "";
      }
      var html = '<div class="tsCustomTooltip" >';
      html +=
        '<div>Job ID: <span ng-click="vm.goToJob(' +
        x.jobId +
        ')" class="clickable linkText">#' +
        x.jobId +
        "</span></div>";
      html += "Location: " + x.details.locationName + "<br>";
      if (x.resourceId != 0) {
        html += "Scheduled time: " + x.start.format("HH:mm") + "<br>";
      }
      html += "Duration: " + cmnSvc.secondsToHm(x.details.duration) + "<br>";
      if (vm.calendarMode == "plan") {
        html +=
          '<div class="unassignThisJob"><button class="btn unassignThisJobBtn"  ng-click="vm.unassignJobFromCalendar(' +
          x.jobId +
          "," +
          x.resourceId +
          ')"><svg class="icon icon-unassign"><use xlink:href="' +
          SDMS.basePath +
          '/ng-assets/iconSprite/icons.svg#icon-unassign"/></svg>unassign</button></div>';
      }
      html += "</div>";
      return html;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#showUnsavedChangesConfirmationModal
     *
     * @param {function} callback Contains the reference of function that needed to be execute after modal confirmation, generaly navigation related function.
     *
     * @description
     * Shows confirmation modal when user have unsaved changes in calendar view and it tries to click on "+ New Job" button.
     */
    var showUnsavedChangesConfirmationModal = function(callback) {
      var modalObj = {
        icon: "icon-alert",
        iconClass: "changeModeIcon",
        msgList: [currentLangObj.CALENDAR.MODAL.UNSAVED_CHANGES_LOST_MESSAGE],
        btnList: [
          {
            icon: "icon-circle-with-cross",
            label: currentLangObj.COMMON.ACTIONS.NO,
            class: "btn btnSecondary confirmationDialogBtnFailure",
            fn: function() {
              unsavedChangeTrackerModal.deactivate();
              $timeout(function() {
                unsavedChangeTrackerModal.destroy();
              }, 60);
            }
          },
          {
            icon: "icon-circle-with-tick",
            label: currentLangObj.COMMON.ACTIONS.YES,
            class: "btn btnPrimary confirmationDialogBtnSuccess",
            fn: function() {
              rootSvc.lockGotoPage = false;
              vm.eventArr = [];
              callback();
              unsavedChangeTrackerModal.deactivate();
              $timeout(function() {
                unsavedChangeTrackerModal.destroy();
              }, 60);
            }
          }
        ]
      };
      var unsavedChangeTrackerModal = cmnSvc.openModal(
        "confirmation",
        modalObj
      );
    };

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#isJobOutsideOfWorkingHours
     *
     * @param {object} event Contains the event object
     *
     * @description
     * Checks if the job is moved outside of working hours
     */
    function isJobOutsideOfWorkingHours(event) {
      if (event.eventType === "job" && event.resourceId != 0) {
        var jobStartTime = event.start;
        var jobEndTime = event.end;
        var pairIndex = vm.misc.resource.findIndex(function(x, index) {
          if (x.id == event.resourceId) {
            return index;
          }
        });
        var pairObject = vm.misc.resource[pairIndex];
        if (
          (pairObject.fieldOperatorStartTime1.isAfter(event.start) ||
            pairObject.fieldOperatorEndTime1.isBefore(event.end)) &&
          (!pairObject.fieldOperatorStartTime2 ||
            pairObject.fieldOperatorStartTime2.isAfter(event.start) ||
            pairObject.fieldOperatorEndTime2.isBefore(event.end))
        ) {
          return true;
        }
      }
      return false;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#isZoneRestricted
     *
     * @param {object} event Contains the event object
     *
     * @description
     * Checks if the job belongs to the same zone as the pair. If job has no zone associated, any pair can do that Job, or vice versa.
     */
    function isZoneRestricted(event) {
      if (event.eventType === "job" && event.resourceId != 0) {
        var pairIndex = vm.misc.resource.findIndex(function(x, index) {
          if (x.id == event.resourceId) {
            return index;
          }
        });
        var pairObject = vm.misc.resource[pairIndex];
        var pairZoneId = pairObject.mevZone;
        var jobZoneIds = event.details.zoneIds;

        if (
          cmnSvc.isObjPresent(pairZoneId) &&
          cmnSvc.isObjPresent(jobZoneIds) &&
          jobZoneIds.indexOf(pairZoneId) == -1
        ) {
          return true;
        }
      }
      return false;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#unassignJobFromCalendar
     *
     * @param {string} JobId
     * @param {string} resourceId
     *
     * @description
     * unassign the job.
     */
    function unassignJobFromCalendar(jobId, resourceId) {
      var event = $(calendarId).fullCalendar("clientEvents", [jobId])[0];
      var ev = jQuery.extend({}, event);
      event.prevEvent = ev;
      var revertFunc = function() {
        callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
          false,
          event,
          ev
        );
        $(calendarId).fullCalendar("updateEvent", ev);
        vm.summary.unassignedJobsCount--;
        vm.summary.assignedJobsCount++;
      };

      event.cv_even_edited = true;
      event.resourceId = 0;

      vm.summary.assignedJobsCount--;
      vm.summary.serviceTime =
        vm.summary.serviceTime - event.details.duration / 60;
      vm.summary.unassignedJobsCount++;

      addEventToEventArr(event, revertFunc);
      callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
        false,
        event,
        ev
      );
      $(calendarId).fullCalendar("updateEvent", event);
    }

    /* ======================================== End Simple Functions ========================================= */

    /**
     * @ngdoc method
     * @name calendarViewController#saveAllCalendarChanges
     *
     * @description
     * It saves all the edited jobs on calendar
     */
    function saveAllCalendarChanges() {
      var msgList = [];
      formatJobEventArrayBeforeSave();

      if (isOverlappingEvent()) {
        //msgList.push((msgList.length * 1 + 1) + ". " + currentLangObj.CALENDAR.MODAL.THERE_ARE_TIME_OVERLAPPED_JOBS);
        var dataObj = {
          msgList: [
            currentLangObj.CALENDAR.MODAL.THERE_ARE_TIME_OVERLAPPED_JOBS
          ]
        };
        cmnSvc.openModal("information", undefined, dataObj);
        return;
      }
      if (vm.assignedJobReassigning.length > 0) {
        msgList.push(
          msgList.length * 1 +
            1 +
            ". " +
            currentLangObj.CALENDAR.MODAL
              .YOU_ARE_GOING_TO_REASSIGN_UNASSIGN_A_ASSIGNED_JOB
        );
      }

      if (msgList.length > 0) {
        overlappingEventModal(msgList, callbackFnForBulkJobUpdate);
      } else {
        callbackFnForBulkJobUpdate();
      }

      //Create the job object to be sent to sent to server to be saved
      function formatJobEventArrayBeforeSave() {
        vm.jobs = [];
        vm.breaks = [];
        vm.assignedJobReassigning = [];
        var i = vm.currentStateChange.length;
        while (i--) {
          var x = vm.currentStateChange[i];
          if (x.eventType === "job") {
            if (
              cmnSvc.isObjPresent(x.rawObject) &&
              !(
                x.rawObject.id == null ||
                x.rawObject.id == undefined ||
                x.rawObject.id == 0 ||
                x.rawObject.id == x.resourceId
              )
            ) {
              vm.assignedJobReassigning.push(x);
            }

            vm.jobs.push({
              id: x.jobId,
              pair_id: x.resourceId == 0 ? null : x.resourceId,
              job_status_id:
                x.resourceId == 0
                  ? jobStatusCode.unassigned
                  : jobStatusCode.assigned,
              scheduled_date_time:
                x.resourceId == 0 ? null : x.start.format("HH:mm"),
              updated_at: x.rawObject.updated_at,
              check_travel_time_validation: true
            });
          } else if (x.eventType === FO_BREAK_EVENT_TYPE) {
            vm.breaks.push({
              id: x.jobId,
              original_break_date: x.details.enforcementWindowStart1.format(
                "YYYY-MM-DD"
              ),
              original_break_start: x.details.enforcementWindowStart1.format(
                "HH:mm"
              ),
              original_break_end: x.details.enforcementWindowEnd1.format(
                "HH:mm"
              ),
              break_date: x.details.enforcementDate,
              break_date2:
                x.resourceId == 0 ? null : x.start.format("YYYY-MM-DD"),
              actual_break_start:
                x.resourceId == 0 ? null : x.start.format("HH:mm")
            });
          }
        }
      }

      //Calls service method to save all the jobs
      function callbackFnForBulkJobUpdate() {
        if (vm.breaks.length > 0) {
          saveBreaks().then(
            function(rs) {
              saveJobs();
            },
            function(err) {
              saveJobs();
            }
          );
        } else {
          saveJobs();
        }

        function saveBreaks() {
          return svc.bulkPairUpdateSvc({
            pairs: vm.breaks
          });
        }

        function saveJobs() {
          vm.saveBtnClicked = true;
          var sendObj = {
            //"transactional": true,
            jobs: vm.jobs
          };
          cmnSvc.loadingMode(true);
          svc.bulkJobUpdateSvc(sendObj).then(
            function(rs) {
              cmnSvc.loadingMode(false);
              var msgArray = [];

              if (rs.data && rs.data.errors.length > 0) {
                var jobs = rs.data.errors;
                for (var i = 0; i < jobs.length; i++) {
                  var jobId = jobs[i].id;
                  msgArray.push("#" + jobId + ": " + jobs[i].message);
                  //deleteUndo(jobId);
                  //$('#cal' + jobId).append('<span class="saveAlert" ng-click="vm.getLatestJob('+jobId+')" ><svg class="icon icon-warning"><use xlink:href="{{::iconPath('icon-warning', false)}}"></use></svg></span>'); //todo UI and refresh
                }

                var modalObj = {
                  icon: "icon-alert",
                  iconClass: "changeModeIcon",
                  msgHeader: "WARNING",
                  msgList: [
                    currentLangObj.CALENDAR.MODAL
                      .JOB_GET_LATEST_CONFIRMATION_PART
                  ],
                  collapsibleMsg: {
                    //header: currentLangObj.CALENDAR.MODAL.CLICK_TO_SEE_DETAILS,
                    list: msgArray
                  },
                  btnList: [
                    {
                      icon: "icon-circle-with-cross",
                      label: currentLangObj.COMMON.ACTIONS.NO,
                      class: "btn btnSecondary confirmationDialogBtnFailure",
                      fn: function() {
                        changeModeModal.deactivate();
                        $timeout(function() {
                          changeModeModal.destroy();
                        }, 60);
                      }
                    },
                    {
                      icon: "icon-circle-with-tick",
                      label: currentLangObj.COMMON.ACTIONS.YES,
                      class: "btn btnPrimary",
                      fn: function() {
                        undoAll();
                        changeModeModal.deactivate();
                        $timeout(function() {
                          changeModeModal.destroy();
                        }, 60);
                      }
                    }
                  ]
                };
                var changeModeModal = cmnSvc.openModal(
                  "confirmation",
                  modalObj
                );
                //delete job change event track
              } else {
                var dataObj = {
                  msgList: [currentLangObj.CALENDAR.MODAL.SUCCESS_MODAL_MSG]
                };
                cmnSvc.openModal("success", undefined, dataObj);
                goToViewMode();
              }

              function deleteUndo(jobId) {
                //reset change by job no
                if (vm.undoArr.length > 0) {
                  var index = -1;
                  for (var i = vm.eventArr.length - 1; i >= 0; i--) {
                    if (vm.eventArr[i].jobId == jobId) {
                      vm.eventArr.splice(i, 1);
                      vm.undoArr.splice(i, 1);
                    }
                  }
                }
              }
            },
            function(err) {
              cmnSvc.loadingMode(false);
            }
          );
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#isOverlappingEvent
     *
     * @description
     * It Checks whether any job overlap with another and return true false.
     *
     * @returns {Boolian} Contains true or false
     */
    function isOverlappingEvent(event) {
      var changedJobs = {};
      if (event && event.resourceId != 0) {
        changedJobs[event.resourceId.toString()] = [event.jobId];
      }
      if (!event) {
        for (var i = 0; i < vm.jobs.length; i++) {
          if (vm.jobs[i].pair_id != null) {
            if (changedJobs[vm.jobs[i].pair_id.toString()]) {
              changedJobs[vm.jobs[i].pair_id.toString()].push(vm.jobs.id);
            } else {
              changedJobs[vm.jobs[i].pair_id.toString()] = [vm.jobs.id];
            }
          }
        }
      }
      for (var key in changedJobs) {
        var array = $(calendarId).fullCalendar("getResourceEvents", key);
        for (var j in array) {
          if (changedJobs[key].indexOf(array[j].jobId) > -1) {
            for (var i in array) {
              if (
                array[i].jobId != array[j].jobId &&
                (array[i].eventType === "job" && array[j].eventType === "job")
              ) {
                if (
                  array[j].end.unix() > array[i].start.unix() &&
                  array[j].start.unix() < array[i].end.unix()
                ) {
                  return true;
                }
              }
            }
          }
        }
      }
      return false;
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#genEventHtml
     *
     * @param {object} x Contains the job element
     *
     * @description
     * It creates the HTML segment for travelling or waiting time related computations, base mark display and combines related HTML segments
     * for different situations like when job is in different modes.
     */
    function genEventHtml(x) {
      var html = "";
      try {
        var jobId = x.jobId;
        var statusIcon = statusIconList[x.details.status];
        html =
          statusIcon == ""
            ? "<div></div>"
            : '<span class="calendarIconContainer"><svg class="icon ' +
              statusIcon +
              '">' +
              '<use xlink:href="' +
              SDMS.basePath +
              "/ng-assets/iconSprite/icons.svg#" +
              statusIcon +
              '"></use>' +
              "</svg>" +
              '<span class="jobUndo" >*</span>' +
              "</span>";
        html +=
          '<span class="jobTitle" ng-click="vm.goToJob(' +
          jobId +
          ')" >#' +
          x.title +
          "</span>";
        if (cmnSvc.isObjPresent(x.details)) {
          if (
            calConfig.showDelayAndActualTime &&
            !x.editable &&
            statusListOfEditableJobs.indexOf(x.details.status) < 0
          ) {
            html +=
              "<span class='taskTimeBar schduleTime' style='left:" +
              calPrcnt(x, x.details.scheduleTimeStart) +
              "%'></span>";
            html +=
              "<span class='taskTimeBar schduleTime' style='left:" +
              calPrcnt(x, x.details.scheduleTimeEnd) +
              "%'></span>";
            html +=
              "<span class='taskTimeBar actualTime' style='left:" +
              calPrcnt(x, x.details.actualTimeStart) +
              "%'></span>";
            html +=
              "<span class='taskTimeBar actualTime' style='left:" +
              calPrcnt(x, x.details.actualTimeEnd) +
              "%'></span>";
          }
        }
        var editable =
          statusListOfEditableJobs.indexOf(x.details.status) > -1
            ? true
            : false;
        if (!x.editable && !editable) {
          //when job started
          html += genTooltipUneditableHtml(x);
        }
        if (x.editable || editable) {
          //job not started
          if (!x.cv_even_edited) {
            //locally not edited
            html += genTooltipInfoHtml(x);
          }
          if (x.cv_even_edited) {
            //locally edited
            html += genTooltipUndoHtml(x);
          }
        }

        if (!x.editable && x.eventType === BASE_LOCATION_START_EVENT_TYPE) {
          //Show marker on base location start time
          html =
            '<span class="baselocation start"><span class="calendarIconContainer"><svg class="icon icon-home">' +
            '<use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-home"></use>' +
            "</svg></span></span>";
          html += genTooltipInfoForBaseLocation(x);
        }

        if (!x.editable && x.eventType === BASE_LOCATION_END_EVENT_TYPE) {
          //Show marker on base location end time
          html =
            '<span class="baselocation end"><span class="calendarIconContainer"><svg class="icon icon-flag-cl">' +
            '<use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-flag-cl"></use>' +
            "</svg></span></span>";
          html += genTooltipInfoForBaseLocation(x);
        }

        if (x.editable && x.eventType === FO_BREAK_EVENT_TYPE) {
          //Show marker on fo break time
          html =
            '<span class="breakduration"><span class="calendarIconContainer"><svg class="icon icon-break">' +
            '<use xlink:href="' +
            SDMS.basePath +
            '/ng-assets/iconSprite/icons.svg#icon-break"></use>' +
            "</svg></span></span>";
        }
      } catch (e) {}
      return html;
    }

    /**
     * @ngdoc method
     * @name calendarViewController#checkJobsTravellingWaitingTime
     *
     * @param {boolean} isFirstCall By deafault it is true but when it calles BE api after any drag drop it will be false
     * @param {object} job Contains the object for job that moved
     * @param {object} prevJob Contains the previous state of the object for job before drag-n-drop change
     *
     * @description
     * Calls server method to calculate travel time and waiting time
     */
    function checkJobsTravellingWaitingTime(isFirstCall, job, prevJob) {
      if (isFirstCall == undefined) {
        isFirstCall = true;
      }
      var usageCalcStart = false;
      var allResource = vm.misc.resource; //get all pair
      vm.jobDelayArray = [];

      if (!isFirstCall) {
        var allFltrResource = allResource.filter(function(obj) {
          return obj.id == job.resourceId || obj.id == prevJob.resourceId;
        });
      } else {
        var allFltrResource = allResource.filter(function(obj) {
          return obj.id != 0;
        });
      }

      allFltrResource.forEach(function(resource, index) {
        if (resource.id != 0) {
          var evArray = $(calendarId).fullCalendar(
            "getResourceEvents",
            resource.id
          );

          evArray = evArray.filter(function(obj) {
            return obj.eventType == "job";
          });

          $("#res" + resource.id + " .calendarPairTotalJobs")[0].innerHTML =
            currentLangObj.CALENDAR.JOBS_LABEL + " : " + evArray.length;
          for (var i = 0; i < evArray.length; i++) {
            //delete only recent changes
            vm.jobDelayArray = vm.jobDelayArray.filter(function(obj) {
              return obj.id != evArray[i].jobId;
            });
          }
          var sortedByStart = evArray.sort(function(a, b) {
            return Number(a.start) - Number(b.start);
          });
          var sortedByEnd = evArray.sort(function(a, b) {
            return Number(a.end) - Number(b.end);
          });
          for (var i = sortedByStart.length - 1; i >= 0; i--) {
            var job2 = sortedByStart[i];
            for (var j = sortedByEnd.length - 1; j >= 0; j--) {
              var job1 = sortedByEnd[j];
              if (job1.end.unix() <= job2.start.unix()) {
                if (
                  resource.fieldOperatorStartTime2 &&
                  job1.end.unix() <= resource.fieldOperatorStartTime2.unix() &&
                  resource.fieldOperatorStartTime2.unix() <= job2.start.unix()
                ) {
                  vm.jobDelayArray.push({
                    id: job2.jobId,
                    event: job2,
                    prevEvent: {
                      id: 0,
                      end: resource.fieldOperatorStartTime2,
                      location: resource.mevBaseLocation
                    },
                    availableTime:
                      job2.start.unix() -
                      resource.fieldOperatorStartTime2.unix(),
                    cssWidth:
                      ((job2.start.unix() -
                        resource.fieldOperatorStartTime2.unix()) *
                        100) /
                      (job2.end.unix() - job2.start.unix()),
                    travelTime: job2.details.travelTime || 0,
                    waitingTime: job2.details.waitingTime || 0,
                    distance: job2.details.distance || 0,
                    resourceId: resource.id,
                    loc1: resource.latLong,
                    loc2: job2.details.latLong
                  });
                  break;
                } else {
                  vm.jobDelayArray.push({
                    id: job2.jobId,
                    event: job2,
                    prevEvent: job1,
                    availableTime: job2.start.unix() - job1.end.unix(),
                    cssWidth:
                      ((job2.start.unix() - job1.end.unix()) * 100) /
                      (job2.end.unix() - job2.start.unix()),
                    travelTime: job2.details.travelTime || 0,
                    waitingTime: job2.details.waitingTime || 0,
                    distance: job2.details.distance || 0,
                    resourceId: resource.id,
                    loc1: job1.details.latLong,
                    loc2: job2.details.latLong
                  });
                  break;
                }
              }
            }
            if (i == 0) {
              job2 = sortedByStart[i];
              vm.jobDelayArray.push({
                id: job2.jobId,
                event: job2,
                prevEvent: {
                  id: 0,
                  end: resource.fieldOperatorStartTime1,
                  location: resource.mevBaseLocation
                },
                availableTime:
                  job2.start.unix() - resource.fieldOperatorStartTime1.unix(),
                cssWidth:
                  ((job2.start.unix() -
                    resource.fieldOperatorStartTime1.unix()) *
                    100) /
                  (job2.end.unix() - job2.start.unix()),
                travelTime: job2.details.travelTime || 0,
                waitingTime: job2.details.waitingTime || 0,
                distance: job2.details.distance || 0,
                resourceId: resource.id,
                loc1: resource.latLong,
                loc2: job2.details.latLong
              });
            }
          }
        }
      });

      if (vm.jobDelayArray.length > 0) {
        cmnSvc.loadingMode(true);
        var reqObj = vm.jobDelayArray.map(function(obj) {
          return {
            job_id: obj.id,
            loc1: obj.loc1,
            loc2: obj.loc2
          };
        });
        svc
          .getTimeIntervalsSvc({
            locations: reqObj
          })
          .then(
            function(rs) {
              cmnSvc.loadingMode(false);
              for (var index = 0, len = rs.data.length; index < len; index++) {
                var elem = rs.data[index];
                for (var i = 0, j = vm.jobDelayArray.length; i < j; i++) {
                  if (vm.jobDelayArray[i].id == elem.job_id) {
                    vm.jobDelayArray[i].travelTime = elem.travel_time * 60;
                    vm.jobDelayArray[i].event.details.travelTime =
                      elem.travel_time * 60;
                    vm.jobDelayArray[i].distance = Number(elem.distance);
                    vm.jobDelayArray[i].event.details.distance = Number(
                      elem.distance
                    );

                    break;
                  }
                }
              }
              insertTravelWaitingHTML();
            },
            function(err) {
              cmnSvc.loadingMode(false);
              var dataObj = {
                msgList: ["Calculating Time Delay Failed"],
                okBtn: function() {}
              };
            }
          );
      }

      //create and insert waiting and travel time arrow html and inject it in event html
      function insertTravelWaitingHTML() {
        usageCalcStart = true;
        for (var index = 0, len = allResource.length; index < len; index++) {
          var resource = allResource[index];
          if (resource.id != 0) {
            var evArray = $(calendarId).fullCalendar(
              "getResourceEvents",
              resource.id
            );

            evArray = evArray.filter(function(obj) {
              return obj.eventType == "job";
            });

            $("#res" + resource.id + " .calendarPairTotalJobs")[0].innerHTML =
              currentLangObj.CALENDAR.JOBS_LABEL + " : " + evArray.length;
            for (var i = 0; i < evArray.length; i++) {
              //delete only recent changes
              vm.jobDelayArray = vm.jobDelayArray.filter(function(obj) {
                return obj.id != evArray[i].jobId;
              });
            }
            var sortedByStart = evArray.sort(function(a, b) {
              return Number(a.start) - Number(b.start);
            });
            var sortedByEnd = evArray.sort(function(a, b) {
              return Number(a.end) - Number(b.end);
            });
            for (var i = sortedByStart.length - 1; i >= 0; i--) {
              var job2 = sortedByStart[i];
              for (var j = sortedByEnd.length - 1; j >= 0; j--) {
                var job1 = sortedByEnd[j];
                if (job1.end.unix() <= job2.start.unix()) {
                  if (
                    resource.fieldOperatorStartTime2 &&
                    job1.end.unix() <=
                      resource.fieldOperatorStartTime2.unix() &&
                    resource.fieldOperatorStartTime2.unix() <= job2.start.unix()
                  ) {
                    vm.jobDelayArray.push({
                      id: job2.jobId,
                      event: job2,
                      prevEvent: {
                        id: 0,
                        end: resource.fieldOperatorStartTime2,
                        location: resource.mevBaseLocation
                      },
                      availableTime:
                        job2.start.unix() -
                        resource.fieldOperatorStartTime2.unix(),
                      cssWidth:
                        ((job2.start.unix() -
                          resource.fieldOperatorStartTime2.unix()) *
                          100) /
                        (job2.end.unix() - job2.start.unix()),
                      travelTime: job2.details.travelTime || 0,
                      waitingTime: job2.details.waitingTime || 0,
                      distance: job2.details.distance || 0,
                      resourceId: resource.id,
                      loc1: resource.latLong,
                      loc2: job2.details.latLong
                    });
                    break;
                  } else {
                    vm.jobDelayArray.push({
                      id: job2.jobId,
                      event: job2,
                      prevEvent: job1,
                      availableTime: job2.start.unix() - job1.end.unix(),
                      cssWidth:
                        ((job2.start.unix() - job1.end.unix()) * 100) /
                        (job2.end.unix() - job2.start.unix()),
                      travelTime: job2.details.travelTime || 0,
                      waitingTime: job2.details.waitingTime || 0,
                      distance: job2.details.distance || 0,
                      resourceId: resource.id,
                      loc1: job1.details.latLong,
                      loc2: job2.details.latLong
                    });
                    break;
                  }
                }
              }
              if (i == 0) {
                job2 = sortedByStart[i];
                vm.jobDelayArray.push({
                  id: job2.jobId,
                  event: job2,
                  prevEvent: {
                    id: 0,
                    end: resource.fieldOperatorStartTime1,
                    location: resource.mevBaseLocation,
                    eventType: BASE_LOCATION_START_EVENT_TYPE
                  },
                  availableTime:
                    job2.start.unix() - resource.fieldOperatorStartTime1.unix(),
                  cssWidth:
                    ((job2.start.unix() -
                      resource.fieldOperatorStartTime1.unix()) *
                      100) /
                    (job2.end.unix() - job2.start.unix()),
                  travelTime: job2.details.travelTime || 0,
                  waitingTime: job2.details.waitingTime || 0,
                  distance: job2.details.distance || 0,
                  resourceId: resource.id,
                  loc1: resource.latLong,
                  loc2: job2.details.latLong
                });
              }
            }
          }
        }
        calculateUsage(null, 0, 0, 0, 0, 0);
        for (
          var index = 0, len = vm.jobDelayArray.length;
          index < len;
          index++
        ) {
          var elem = vm.jobDelayArray[index];
          var actualTravelTime = elem.travelTime;
          var waitingTime =
            elem.availableTime - actualTravelTime > 0
              ? elem.availableTime - actualTravelTime
              : 0;
          var travelTime =
            actualTravelTime > elem.availableTime
              ? elem.availableTime
              : actualTravelTime;
          var timeSplit = checkForBreak(elem);
          var duration = elem.event.end.unix() - elem.event.start.unix();
          var waitingTimeHideClass = "";
          var timeSplitCssWidth = {
            timeInterval1: {
              travel: 0,
              waiting: 0
            },
            timeInterval2: 0,
            timeInterval3: {
              travel: 0,
              waiting: 0
            }
          };
          if (elem.prevEvent.eventType == BASE_LOCATION_START_EVENT_TYPE) {
            waitingTimeHideClass = "firstJob";
            waitingTime = 0;
          }

          if (timeSplit.overlap) {
            waitingTime =
              waitingTime - timeSplit.timeInterval2 > 0
                ? waitingTime - timeSplit.timeInterval2
                : 0;
          }

          calculateUsage(
            elem.event.resourceId,
            travelTime,
            actualTravelTime,
            waitingTime,
            duration,
            elem.distance
          );
          if (!timeSplit.overlap) {
            timeSplitCssWidth.timeInterval1.travel =
              (100 * travelTime) / elem.availableTime;
            timeSplitCssWidth.timeInterval1.waiting =
              (100 * waitingTime) / elem.availableTime;
          } else {
            if (timeSplit.timeInterval1 < travelTime) {
              timeSplitCssWidth.timeInterval1.travel =
                (100 * timeSplit.timeInterval1) / elem.availableTime;
              timeSplitCssWidth.timeInterval1.waiting = 0;
              timeSplitCssWidth.timeInterval2 =
                (100 * timeSplit.timeInterval2) / elem.availableTime;
              var lefttimeInterval3 = travelTime - timeSplit.timeInterval1;
              lefttimeInterval3 =
                lefttimeInterval3 > timeSplit.timeInterval3
                  ? timeSplit.timeInterval3
                  : lefttimeInterval3;
              timeSplitCssWidth.timeInterval3.travel =
                (100 * lefttimeInterval3) / elem.availableTime;
              timeSplitCssWidth.timeInterval3.waiting =
                (100 * (timeSplit.timeInterval3 - lefttimeInterval3)) /
                elem.availableTime;
            } else {
              timeSplitCssWidth.timeInterval1.travel =
                (100 * travelTime) / elem.availableTime;
              timeSplitCssWidth.timeInterval1.waiting =
                (100 * (timeSplit.timeInterval1 - travelTime)) /
                elem.availableTime;
              timeSplitCssWidth.timeInterval2 =
                (100 * timeSplit.timeInterval2) / elem.availableTime;
              timeSplitCssWidth.timeInterval3.travel = 0;
              timeSplitCssWidth.timeInterval3.waiting =
                (100 * timeSplit.timeInterval3) / elem.availableTime;
            }
          }

          $("#cal" + elem.id).append(
            '<span class="clDelayAlert ' +
              waitingTimeHideClass +
              (elem.cssWidth < 8 ? " shortTimeSpan" : "") +
              '" ' +
              'style="width:calc(' +
              elem.cssWidth +
              "% + " +
              elem.cssWidth / 100 +
              "px);left:calc(-" +
              elem.cssWidth +
              "% - " +
              elem.cssWidth / 100 +
              'px);">' +
              '<span class="travelTime ' +
              (timeSplitCssWidth.timeInterval1.travel > 0
                ? "withArrowHead"
                : "") +
              '" style="width:' +
              timeSplitCssWidth.timeInterval1.travel +
              '%">' +
              genTooltipTTHtml(timeSplitCssWidth.timeInterval1.travel, elem) +
              "</span>" +
              '<span class="waitingTime ' +
              (timeSplitCssWidth.timeInterval1.waiting > 0
                ? "withArrowHead"
                : "") +
              '" style="width:' +
              timeSplitCssWidth.timeInterval1.waiting +
              '%">' +
              genTooltipWTHtml(timeSplitCssWidth.timeInterval1.waiting, elem) +
              "</span>" +
              '<span class="breakTime" style="width:' +
              timeSplitCssWidth.timeInterval2 +
              '%"></span>' +
              '<span class="travelTime ' +
              (timeSplitCssWidth.timeInterval3.travel > 0
                ? "withArrowHead"
                : "") +
              '" style="width:' +
              timeSplitCssWidth.timeInterval3.travel +
              '%">' +
              genTooltipTTHtml(timeSplitCssWidth.timeInterval3.travel, elem) +
              "</span>" +
              '<span class="waitingTime ' +
              (timeSplitCssWidth.timeInterval3.waiting > 0
                ? "withArrowHead"
                : "") +
              '" style="width:' +
              timeSplitCssWidth.timeInterval3.waiting +
              '%">' +
              genTooltipWTHtml(timeSplitCssWidth.timeInterval3.waiting, elem) +
              "</span>" +
              "</span>"
          );
        }
      }
      //function to check whether the break time is middle of two jobs or not. and find the overlap time.
      function checkForBreak(obj) {
        var returnObj = {
          overlap: false
        };
        var evArray = $(calendarId).fullCalendar(
          "getResourceEvents",
          obj.resourceId
        );
        evArray = evArray.filter(function(obj) {
          return obj.eventType == "break_time";
        });
        if (evArray.length > 0) {
          var breakTime = evArray[0];
          if (
            obj.prevEvent.end.unix() < breakTime.end.unix() &&
            obj.event.start.unix() > breakTime.start.unix()
          ) {
            var timeInterval1 =
              breakTime.start.unix() - obj.prevEvent.end.unix() > 0
                ? breakTime.start.unix() - obj.prevEvent.end.unix()
                : 0;
            var timeInterval3 =
              obj.event.start.unix() - breakTime.end.unix() > 0
                ? obj.event.start.unix() - breakTime.end.unix()
                : 0;
            var timeInterval2 =
              obj.event.start.unix() -
              obj.prevEvent.end.unix() -
              (timeInterval1 + timeInterval3);
            returnObj = {
              overlap: true,
              timeInterval1: timeInterval1,
              timeInterval2: timeInterval2,
              timeInterval3: timeInterval3
            };
          }
        }
        return returnObj;
      }

      function calculateUsage(
        resourceId,
        travelTime,
        actualTravelTime,
        waitingTime,
        duration,
        distance
      ) {
        if (usageCalcStart) {
          vm.summary.distance = 0;
          vm.summary.travelTime = 0;
          vm.summary.actualTravelTime = 0;
          vm.summary.waitingTime = 0;
          for (var i = 0, len = allResource.length; i < len; i++) {
            var elem = allResource[i];
            try {
              var foWorkingHour =
                elem.fieldOperatorEndTime1.unix() -
                elem.fieldOperatorStartTime1.unix() -
                elem.fieldOperatorBreakDuration1;
              if (elem.fieldOperatorStartTime2) {
                foWorkingHour =
                  foWorkingHour +
                  (elem.fieldOperatorEndTime2.unix() -
                    elem.fieldOperatorStartTime2.unix()) -
                  elem.fieldOperatorBreakDuration2;
              }
              elem.usage = 0;
              elem.foWorkingHour = foWorkingHour;
              elem.totalWorkedHour = 0;
              elem.actualTotalWorkedHour = 0;
              $(
                "#res" + elem.id + " .calendarPairUsageBarProgress"
              )[0].innerHTML = elem.usage + "%";
              $(
                "#res" + elem.id + " .calendarPairUsageBarProgressBg"
              )[0].style.width = elem.usage + "%";
            } catch (e) {}
          }
          usageCalcStart = false;
        }

        vm.summary.distance += Number(distance);
        vm.summary.travelTime += Number(travelTime) / 60;
        vm.summary.actualTravelTime += Number(actualTravelTime) / 60;
        vm.summary.waitingTime += Number(waitingTime) / 60;
        for (var i = 0, len = vm.misc.resource.length; i < len; i++) {
          var elem = vm.misc.resource[i];
          if (resourceId == elem.id) {
            elem.totalWorkedHour =
              elem.totalWorkedHour * 1 + travelTime + duration;
            elem.actualTotalWorkedHour =
              elem.actualTotalWorkedHour * 1 + actualTravelTime + duration;
            elem.usage = parseInt(
              (elem.actualTotalWorkedHour / elem.foWorkingHour) * 100
            ); //use actualTotalWorkedHour/totalWorkedHour to calculate usage
            $(
              "#res" + resourceId + " .calendarPairUsageBarProgress"
            )[0].innerHTML = elem.usage + "%";
            $(
              "#res" + resourceId + " .calendarPairUsageBarProgressBg"
            )[0].style.width = elem.usage + "%";
          }
        }
      }

      function genTooltipTTHtml(x, elem) {
        x = (x * elem.availableTime) / 100;
        return (
          '<span class="delayTooltipInfo flexDown">' +
          "<span>Travel Time: <strong>" +
          cmnSvc.secondsToHm(x) +
          "</strong></span>" +
          "</span>"
        );
      }

      function genTooltipWTHtml(x, elem) {
        x = (x * elem.availableTime) / 100;
        return (
          '<span class="delayTooltipInfo flexDown">' +
          "<span>Waiting Time: <strong>" +
          cmnSvc.secondsToHm(x) +
          "</strong></span>" +
          "</span>"
        );
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder
     *
     * @param {boolian} isFirstCall By deafault it is true but when it calles BE api after any drag drop it will be false
     * @param {object} job Contains the object for job that moved
     * @param {object} prevJob Contains the previous object for job before move
     *
     * @description
     * This function is to bind callChkDelayAftrAllEventRender with checkJobsTravellingWaitingTime function and after successful call its clear itself
     */
    function callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
      isFirstCall,
      event,
      prevEvent
    ) {
      callChkDelayAftrAllEventRender = function() {
        checkJobsTravellingWaitingTime(isFirstCall, event, prevEvent);
        callChkDelayAftrAllEventRender = function() {};
      };
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#calendarInit
     *
     * @param {object} data Contains the job element
     *
     * @description
     * Initiates the calendar on view with required configurations
     */
    function calendarInit(data) {
      //removing unsupported jobs by calendar library
      if (data && data.jobs && data.jobs.length > 0) {
        for (var i = 0; i < data.jobs.length; i++) {
          if (data.jobs[i].start.unix() == data.jobs[i].end.unix()) {
            data.jobs.splice(i, 1);
            i--;
          }
        }
      }

      var d = moment();
      var hh = d.format("HH");
      var mm = d.format("mm");
      $(calendarId).fullCalendar({
        defaultDate: vm.selectedDate,
        timezone: "local",
        height: "parent",
        editable: fullCalendarEditable,
        selectable: fullCalendarSelectable, //enable it to create job through draging
        eventDurationEditable: false, //enable it to resize job duration
        nowIndicator: true,
        scrollTime: hh + ":" + mm,
        header: false,
        defaultView: "timelineDay",
        resourceLabelText: genResourceLabelText(),
        slotLabelInterval: calConfig.slotLabelInterval,
        slotDuration: calConfig.slotDuration,
        snapDuration: calConfig.snapDuration,
        resources: data.resource,
        events: data.jobs,
        eventAfterAllRender: eventAfterAllRender,
        resourceRender: resourceRender,
        eventRender: eventRender,
        eventDragStart: eventDragStart,
        eventDragStop: eventDragStop,
        eventDrop: eventDrop,
        select: select,
        resourceAreaWidth: "240",
        slotWidth: Math.ceil(($(window).width() - 240) / 96)
      });

      //When all the jobs are displayed on the calendar, this method is called to do perform required changes
      //like showing unassigned section css related changes and enforcement time slots
      function eventAfterAllRender() {
        setCSSProperty();
        showOutOfEnforcementTimeSlots();
        callChkDelayAftrAllEventRender();
        var selector = ".fc-body .fc-time-area";

        $(selector).on("mousedown", function(evt) {
          isMouseDrag = 0;
        });

        $(selector).on("mousemove", function handler1(evt) {
          if (evt.target.className != "clickable linkText") {
            isMouseDrag = 1;
          }
        });

        $(selector).on("mouseup", function handler2(evt) {
          if (isMouseDrag == 1 && vm.calendarMode == "view") {
            openChangeModeModal();
          }
        });

        function setCSSProperty() {
          if (vm.calendarMode == "view") {
            $(".tsScheduleCalendar").addClass("viewMode");
            $(".tsScheduleCalendar").removeClass("planMode");
            $(".headerLabelLock").hide();
          } else {
            $(".tsScheduleCalendar").addClass("planMode");
            $(".tsScheduleCalendar").removeClass("viewMode");
            $(".headerLabelLock").show();
          }
        }

        //Appends HTML segments needed for showing enforcement time window
        function showOutOfEnforcementTimeSlots() {
          var canvasBodyElem = $(calConfig.cssSelector.canvasBody);
          if ($("#slot1").length == 0) {
            var html =
              "<span id='slot1' class='nonDroppableArea' style='left:" +
              0 +
              "; width:0%'></span>" +
              "<span id='slot2' class='nonDroppableArea' style='left:" +
              0 +
              "; width:0%'></span>" +
              "<span id='slot3' class='nonDroppableArea' style='left:" +
              0 +
              "; width:0%'></span>" +
              "<span id='slot4' class='nonDroppableArea' style='left:" +
              0 +
              "; width:0%'></span>";
            $(canvasBodyElem).append(html);
          }
        }
      }

      //Calls `createAngularHtml` method with arguments to compile the elements
      function resourceRender(resource, element, view) {
        createAngularHtml(
          element[0].childNodes[0].childNodes[0].lastChild,
          genResourceHtml(resource)
        );
      }

      //Appends specific css classes when required actions are performed on calendar
      function eventRender(event, element, view) {
        element[0].setAttribute("id", "cal" + event.jobId);
        if (event.allreadyActiveTimeline) {
          $(element[0]).toggleClass("activeTimeline");
        }
        $(element[0]).click(function() {
          $(element[0]).toggleClass("activeTimeline");
          event.allreadyActiveTimeline = true;
          $timeout(function() {
            var obj = {
              id: event.jobId,
              type: "job",
              highlight: true
            };
            $rootScope.$broadcast("highlightFeature", obj);
          });
        });
        createAngularHtml(element[0].childNodes[0], genEventHtml(event));
        var resId = event.dragging
          ? event.prevEvent
            ? event.prevEvent.resourceId
            : event.resourceId
          : event.resourceId;
        var res = $(calendarId).fullCalendar("getResourceById", resId);
        $(element[0].childNodes[0]).addClass(res.jobBackgroundColor);
        //check if unassigned
        if (event.resourceId == 0) {
          $(element[0].childNodes[0]).addClass("cv_event_unassigned");
        }
        //check if edited event
        if (event.cv_even_edited) {
          $(element[0].childNodes[0]).addClass("eventEdited");
        } else {
          event.cv_even_edited = false;
        }
        //check if editable event
        if (!event.editable) {
          $(element[0].childNodes[0]).addClass("unEditableEvent");
        }

        if (
          event.start.hours() > 21 &&
          vm.selectedDate == event.start.format("YYYY-MM-DD")
        ) {
          $(element[0].childNodes[0]).addClass("tsCustomTooltipLeft");
        } else if (
          (event.end.hours() < 2 &&
            vm.selectedDate == event.end.format("YYYY-MM-DD")) ||
          event.resourceId == 0
        ) {
          $(element[0].childNodes[0]).addClass("tsCustomTooltipRight");
        }

        if (event.dragging) {
          $(element[0].childNodes[0]).addClass("dragging");
        }
      }

      //This event gets called when a job is been started to drag, it shows the enforcement window related to the particular job dragged.
      function eventDragStart(event, jsEvent, ui, view) {
        if (vm.calendarMode == "view") {
          $(document).trigger("mouseup");
          openChangeModeModal();
          throw new Error("This Is just to Abort Drag Function in View Mode");
        }
        event.prevEvent = jQuery.extend({}, event);
        var cssObj = calculateDisabledAreaForJob(event);
        $($(calConfig.cssSelector.canvasBody + " #slot1")[0])
          .css("left", cssObj.slot1.left + "")
          .css("width", cssObj.slot1.width + "")
          .css("display", cssObj.slot1.display);
        $($(calConfig.cssSelector.canvasBody + " #slot2")[0])
          .css("left", cssObj.slot2.left + "")
          .css("width", cssObj.slot2.width + "")
          .css("display", cssObj.slot2.display);
        $($(calConfig.cssSelector.canvasBody + " #slot3")[0])
          .css("left", cssObj.slot3.left + "")
          .css("width", cssObj.slot3.width + "")
          .css("display", cssObj.slot3.display);
        $($(calConfig.cssSelector.canvasBody + " #slot4")[0])
          .css("left", cssObj.slot4.left + "")
          .css("width", cssObj.slot4.width + "")
          .css("display", cssObj.slot4.display);
        event.dragging = true;
      }

      //This event gets called when a job is been stopped to drag. The enforcement window periods shown during drag start will
      //be hidden when user stops to drag.
      function eventDragStop(event, jsEvent, ui, view) {
        $($(calConfig.cssSelector.canvasBody + " #slot1")[0]).css(
          "display",
          "none"
        );
        $($(calConfig.cssSelector.canvasBody + " #slot2")[0]).css(
          "display",
          "none"
        );
        $($(calConfig.cssSelector.canvasBody + " #slot3")[0]).css(
          "display",
          "none"
        );
        $($(calConfig.cssSelector.canvasBody + " #slot4")[0]).css(
          "display",
          "none"
        );
        event.dragging = false;
      }

      //This event gets called when a job is been dropped
      function eventDrop(event, delta, revertFunc, jsEvent, ui, view) {
        //declaration part
        var ev = jQuery.extend({}, event.prevEvent);
        revertFunc = function() {
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          $(calendarId).fullCalendar("updateEvent", ev);
        };

        //revert part
        if (calConfig.stopDraggingDiagonal) {
          if (isDiagonalDrag(event) || event.resourceId != 0) {
            //checks if its diagonally moved or moved to unassigned section with same time slot
            var dataObj = {
              msgList: [currentLangObj.CALENDAR.MODAL.CANT_DRAG_JOB_DIAGONALY]
            };
            cmnSvc.openModal("information", undefined, dataObj);
            revertFunc();
            callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
              false,
              event,
              ev
            );
            return;
          }
        } else if (
          event.eventType === FO_BREAK_EVENT_TYPE &&
          event.resourceId != event.prevEvent.resourceId
        ) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL
                .BREAK_CANT_BE_REASSIGN_TO_ANOTHER_PAIR
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        } else if (
          event.eventType == FO_BREAK_EVENT_TYPE &&
          (isJobOutsideOfEnforcementTimeWindow(event) ||
            isJobOutsideOfWorkingHours(event))
        ) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL.CANT_ASSIGN_BREAK_OUTSIDE_WORKING_HR
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        } else if (
          event.eventType == "job" &&
          (isJobOutsideOfEnforcementTimeWindow(event) ||
            isJobOutsideOfWorkingHours(event))
        ) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL
                .CANT_ASSIGN_JOB_OUTSIDE_ENFORCEMENT_WIN_OR_WORKING_HR
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        } else if (isJobBeforeCurrentTime(event)) {
          if (cmnSvc.getOpenedModalCount("information") == 0) {
            var dataObj = {
              msgList: [
                currentLangObj.CALENDAR.MODAL
                  .CANT_CREATE_OR_ASSIGN_JOB_ON_PAST_TIME
              ]
            };
            cmnSvc.openModal("information", undefined, dataObj);
          }
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        } else if (event.eventType == "job" && isZoneRestricted(event)) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL.JOBS_AND_MEV_ZONE_RESTRICTION
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        } else if (isOverlappingEvent(event)) {
          var dataObj = {
            msgList: [
              currentLangObj.CALENDAR.MODAL.THERE_ARE_TIME_OVERLAPPED_JOBS
            ]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          revertFunc();
          callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
            false,
            event,
            ev
          );
          return;
        }

        //successful event part
        event.cv_even_edited = true;

        if (
          (event.resourceId == 0 && event.prevEvent.resourceId != 0) ||
          (event.resourceId != 0 && event.prevEvent.resourceId == 0)
        ) {
          if (event.resourceId == 0) {
            vm.summary.assignedJobsCount--;
            vm.summary.serviceTime =
              vm.summary.serviceTime - event.details.duration / 60;
            vm.summary.unassignedJobsCount++;
          } else {
            vm.summary.assignedJobsCount++;
            vm.summary.serviceTime =
              vm.summary.serviceTime + event.details.duration / 60;
            vm.summary.unassignedJobsCount--;
          }
        }

        //final part
        addEventToEventArr(event, revertFunc);
        callcheckJobsTravellingWaitingTimeAfterAlleventRenderBinder(
          false,
          event,
          ev
        );

        //functions that are not using local scope
        function isDiagonalDrag(event) {
          return (
            event.start.unix() != event.prevEvent.start.unix() &&
            event.resourceId != event.prevEvent.resourceId
          );
        }
      }

      //This event gets called when a user selects on the calendar. It will prompt to switch to Plan Mode if the user is in View Mode
      function select(start, end, jsEvent, view, resource) {
        var dataObj;
        if (isMouseDrag == 0) {
          $(calendarId).fullCalendar("unselect");
          return;
        }
        var event = {
          start: start.unix(),
          end: end.unix(),
          resourceId: resource.id,
          enforcementDate: vm.selectedDate
        };
        var validationEvent = {
          start: start,
          end: end,
          resourceId: resource.id,
          enforcementDate: vm.selectedDate,
          eventType: "job"
        };
        if (vm.permission.isCreateJobAllowed) {
          if (isJobOutsideOfWorkingHours(validationEvent)) {
            dataObj = {
              msgList: [
                currentLangObj.CALENDAR.MODAL
                  .CANT_CREATE_OR_ASSIGN_JOB_OUT_SIDE_OF_FO_WORKING_HOUR
              ]
            };
            cmnSvc.openModal("information", undefined, dataObj);
            return;
          }
          if (isJobBeforeCurrentTime(event)) {
            if (cmnSvc.getOpenedModalCount("information") == 0) {
              dataObj = {
                msgList: [
                  currentLangObj.CALENDAR.MODAL
                    .CANT_CREATE_OR_ASSIGN_JOB_ON_PAST_TIME
                ]
              };
              cmnSvc.openModal("information", undefined, dataObj);
            }
            return;
          }
          if (vm.calendarMode == "view") {
            changeModeToPlanModeModalForJobCreation(event);
            return;
          }
          goToCreateOrAssignJobModal(event);
        } else {
          dataObj = {
            msgList: [currentLangObj.NOTIFICATIONS.PERMISSION_ACTION_MSG]
          };
          cmnSvc.openModal("information", undefined, dataObj);
          return;
        }
        $(calendarId).fullCalendar("unselect");
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#formatJobsObjForEvent
     *
     * @param {object} jobsRes Contains the jobs list response object from GET /jobs API
     * @param {number} pairId ID of the pair to which jobs are to be assigned
     * @param {number} colorIndex Contains the index of the color to assign to pair from the resources' repeating colors list
     *
     * @description
     * Formats the job response object and maintain a FE object mapping
     */
    function formatJobsObjForEvent(jobsRes, pairId, colorIndex) {
      if (pairId) {
        vm.summary.assignedJobsCount += jobsRes.length * 1;
      } else {
        vm.summary.unassignedJobsCount += jobsRes.length * 1;
      }

      var rJobsRes = jobsRes.map(function(obj) {
        var rObj = {
          details: {}
        };
        colorIndex = colorIndex || 0;
        var jobBackgroundColor = jobBackgroundColorArr[colorIndex];

        //needed for other detailing
        rObj.rawObject = obj; //store raw job object details
        rObj.details.resourceId = pairId || 0; //0 to unassigned
        rObj.details.jobBackgroundColor = jobBackgroundColor;
        rObj.details.enforcemenetDate = obj.enforcement_date;
        rObj.details.enforcementWindowStart1 = obj.active_time_start1
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_start1
            )
          : null;
        rObj.details.enforcementWindowEnd1 = obj.active_time_end1
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_end1
            )
          : null;
        rObj.details.enforcementWindowStart2 = obj.active_time_start2
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_start2
            )
          : null;
        rObj.details.enforcementWindowEnd2 = obj.active_time_end2
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_end2
            )
          : null;
        rObj.details.enforcementWindowStart3 = obj.active_time_start3
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_start3
            )
          : null;
        rObj.details.enforcementWindowEnd3 = obj.active_time_end3
          ? cmnSvc.getMomentTimeFromString(
              obj.enforcement_date,
              obj.active_time_end3
            )
          : null;
        rObj.details.scheduleTimeStart = obj.scheduled_date_time
          ? moment.unix(Number(obj.scheduled_date_time))
          : null;
        rObj.details.scheduleTimeEnd = obj.scheduled_date_time
          ? moment.unix(obj.scheduled_date_time).add(obj.duration, "minutes")
          : null;
        rObj.details.actualTimeStart = obj.actual_start_time
          ? moment.unix(Number(obj.actual_start_time))
          : null;
        rObj.details.actualTimeEnd = obj.actual_end_time
          ? moment.unix(Number(obj.actual_end_time))
          : null;
        rObj.details.locationName = obj.location.name;
        rObj.details.duration = obj.duration * 60; //converts to seconds
        rObj.details.status = obj.job_status.id;
        rObj.details.zoneIds = obj.zone_ids;

        if (pairId) {
          vm.summary.distance += Number(obj.travel_distance);
          vm.summary.travelTime += Number(obj.travel_time); //adding as minute
          vm.summary.waitingTime += Number(obj.waiting_time); //adding as minute
          vm.summary.serviceTime = vm.summary.serviceTime + obj.duration;
        }
        rObj.details.distance = obj.travel_distance ? obj.travel_distance : 0;
        rObj.details.travelTime = obj.travel_time ? obj.travel_time * 60 : 0; //adding as second
        rObj.details.waitingTime = obj.waiting_time ? obj.waiting_time * 60 : 0; //adding as second

        rObj.details.start = getDrawingStartTime(rObj.details); //to get time diff on change
        rObj.details.end = getDrawingEndTime(rObj.details); //to get time diff on change,
        rObj.details.latLong =
          obj.location != null
            ? {
                id: obj.location.id,
                latitude: obj.location.latitude,
                longitude: obj.location.longitude
              }
            : null;
        //primary things needed for ploting event as per calender library
        rObj.title = obj.id; //show in event html
        rObj.jobId = obj.id; //internal id
        rObj.id = obj.id; //internal id
        rObj.resourceId = pairId || 0; //0 to unassigned
        rObj.start = getDrawingStartTime(rObj.details); //to get time if job started early
        rObj.end = getDrawingEndTime(rObj.details); //to get time if job ended delay
        rObj.editable =
          fullCalendarEditable &&
          (statusListOfEditableJobs.indexOf(rObj.details.status) > -1
            ? true
            : false); //true to make event dragable
        rObj.eventType = "job"; // this will be needed for ploting markers and other type of entity

        return rObj;
      });
      return rJobsRes;

      //Returns the starting point of timestamp from when the job needs to be drawn
      function getDrawingStartTime(x) {
        try {
          var scheduleTimeStart =
            x.scheduleTimeStart ||
            x.enforcementWindowStart1 ||
            moment(x.enforcemenetDate, "YYYY-MM-DD").startOf("day");
          var actualTimeStart = x.actualTimeStart;
          if (actualTimeStart) {
            return actualTimeStart < scheduleTimeStart
              ? actualTimeStart
              : scheduleTimeStart;
          } else {
            return scheduleTimeStart;
          }
        } catch (e) {}
      }

      //Returns the ending point of timestamp where the job drawing needs to end
      function getDrawingEndTime(x) {
        try {
          var scheduleTimeEnd = x.start.clone().add(x.duration, "second");
          var actualTimeEnd = x.actualTimeEnd;
          if (actualTimeEnd) {
            return actualTimeEnd < scheduleTimeEnd
              ? scheduleTimeEnd
              : actualTimeEnd;
          } else {
            return scheduleTimeEnd;
          }
        } catch (e) {}
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#formatPairObjForResource
     *
     * @param {object} dataObj Contains the resource object
     *
     * @description
     * Formats the pair responses list retrieved from server and maps to a FE object
     */
    function formatPairObjForResource(dataObj) {
      var tmpObjlist = [];
      tmpObjlist.push({
        //last push for showing unassiged group at last
        id: 0, //PairId
        fieldOperatorId: 0,
        fieldOperatorName: "",
        mevId: 0,
        mevName: "",
        status: 0,
        index: 0,
        title: "Un Assigned",
        jobBackgroundColor: jobBackgroundColorArr[0]
      });
      vm.summary.fixedCost = fixedUC * Number(dataObj.length);
      if (!cmnSvc.isObjPresent(dataObj)) {
        vm.noPairAvailable = true;
      } else {
        vm.noPairAvailable = false;

        for (var index = 0, len = dataObj.length; index < len; index++) {
          var element = dataObj[index];
          var colorIndex = (index % 6) + 1;
          var jobBackgroundColor = jobBackgroundColorArr[colorIndex];
          var shifts = element.field_operator.shifts;

          tmpObjlist.push({
            id: element.id, //PairId as resource id
            fieldOperatorId: Number(element.field_operator.id),
            fieldOperatorName: element.field_operator.name,
            mevId: Number(element.mev.id),
            mevName: element.mev.name,
            mevZone: element.mev.zone_id,
            status: element.status,
            index: index + 1,
            title: element.id,
            usage: Number(element.usage_percentage),
            distance: Number(element.total_distance),

            fieldOperatorStartTime1: getMomentIfArrayElemPresent(
              shifts,
              0,
              "work_start_time"
            ),
            fieldOperatorEndTime1: getMomentIfArrayElemPresent(
              shifts,
              0,
              "work_end_time"
            ),
            fieldOperatorBreakStartTime1: getMomentIfArrayElemPresent(
              shifts,
              0,
              "break_start_time"
            ),
            fieldOperatorBreakEndTime1: getMomentIfArrayElemPresent(
              shifts,
              0,
              "break_end_time"
            ),

            fieldOperatorActualBreakStartTime1:
              getMomentIfArrayElemPresent(shifts, 0, "actual_break_start") ||
              getMomentIfArrayElemPresent(shifts, 0, "break_start_time"),
            fieldOperatorActualBreakEndTime1:
              getMomentIfArrayElemPresent(shifts, 0, "actual_break_end") ||
              getMomentIfArrayElemPresent(shifts, 0, "break_end_time"),
            fieldOperatorBreakDuration1:
              shifts && shifts[0] && shifts[0].break_duration
                ? shifts[0].break_duration * 60
                : 0,

            fieldOperatorStartTime2: getMomentIfArrayElemPresent(
              shifts,
              1,
              "work_start_time"
            ),
            fieldOperatorEndTime2: getMomentIfArrayElemPresent(
              shifts,
              1,
              "work_end_time"
            ),
            fieldOperatorBreakStartTime2: getMomentIfArrayElemPresent(
              shifts,
              1,
              "break_start_time"
            ),
            fieldOperatorBreakEndTime2: getMomentIfArrayElemPresent(
              shifts,
              1,
              "break_end_time"
            ),

            fieldOperatorActualBreakStartTime2:
              getMomentIfArrayElemPresent(shifts, 1, "actual_break_start") ||
              getMomentIfArrayElemPresent(shifts, 1, "break_start_time"),
            fieldOperatorActualBreakEndTime2:
              getMomentIfArrayElemPresent(shifts, 1, "actual_break_end") ||
              getMomentIfArrayElemPresent(shifts, 1, "break_end_time"),
            fieldOperatorBreakDuration2:
              shifts && shifts[1] && shifts[1].break_duration
                ? shifts[1].break_duration * 60
                : 0,

            mevBaseLocation:
              element.mev.location != null ? element.mev.location.name : "",
            jobBackgroundColor: jobBackgroundColor,
            totalJobs: element.jobs.length,
            latLong:
              element.mev.location != null
                ? {
                    id: element.mev.location.id,
                    latitude: element.mev.location.latitude,
                    longitude: element.mev.location.longitude
                  }
                : null
          });
          vm.misc.jobs = vm.misc.jobs.concat(
            formatJobsObjForEvent(element.jobs, element.id, index)
          );
        }
      }

      return tmpObjlist;

      function getMomentIfArrayElemPresent(array, index, keyStr) {
        var retObj = null;
        if (array && array[index] && array[index][keyStr]) {
          retObj = moment.unix(Number(array[index][keyStr]));
        }
        return retObj;
      }
    }

    function refreshOnUpdate() {
      $(calendarId).fullCalendar("destroy");
      refreshCalendarContent(vm.refetchRequired);
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#refreshCalendarContent
     *
     * @description
     * Refreshes the calendar contents and fetches the resource and jobs for the current date
     */
    function refreshCalendarContent(isRefetchRequired) {
      cmnSvc.loadingMode(true);
      $timeout(function() {
        vm.refetchRequired = false;
        var getJobDataObj = {
          date: vm.selectedDate
        };

        vm.misc.jobs = [];
        vm.summary.assignedJobsCount = 0;
        vm.summary.serviceTime = 0;
        vm.summary.unassignedJobsCount = 0;
        vm.summary.distance = 0;
        vm.summary.travelTime = 0;
        vm.summary.waitingTime = 0;

        var resourcePromiseObj = svc
          .getPairsSvc(getJobDataObj, isRefetchRequired)
          .then(
            function(rs) {
              var resourceLocationAndTimeObj = null;
              vm.misc.resource = formatPairObjForResource(rs.data);
              resourceLocationAndTimeObj = computeFOHoursAndLocation(
                vm.misc.resource
              );
              //Creates Basemark display object
              vm.misc.jobs =
                resourceLocationAndTimeObj != null
                  ? vm.misc.jobs.concat(resourceLocationAndTimeObj)
                  : vm.misc.jobs;
              calendarInit(vm.misc);
              checkJobsTravellingWaitingTime(true); //need to check
              cmnSvc.loadingMode(false);
            },
            function(err) {
              cmnSvc.loadingMode(false);
            }
          );

        var getJobsDataObj = {
          status: jobStatusCode.unassigned,
          start_enforcement_date: vm.selectedDate,
          end_enforcement_date: vm.selectedDate
        };
        svc.getDatewiseJobsCountSvc(getJobsDataObj, isRefetchRequired).then(
          function(jobsRes) {
            vm.summary.unassignedJobsCount += jobsRes[vm.selectedDate] || 0;
          },
          function(err) {}
        );
      }, 100);
    }

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#disableBackspaceBtn
     *
     * @description
     * Prevents defaults behaviour of clicking the backspace button.
     */
    var disableBackspaceBtn = function(e) {
      if (e.which == 8) {
        e.preventDefault();
      }
    };

    /**
     * @private
     * @ngdoc method
     * @name calendarViewController#init
     *
     * @description
     * Initialization function for `calendarViewController`.
     */
    function init() {
      svc.getTimeIntervalsSvcLastRequest.req = null;
      if (
        cmnSvc.isObjPresent(
          localStorage.getItem("open_calendarview_from_notification")
        ) &&
        localStorage.getItem("open_calendarview_from_notification") !==
          "undefined"
      ) {
        vm.selectedDate = localStorage.getItem(
          "open_calendarview_from_notification"
        );
        localStorage.setItem("open_calendarview_from_notification", undefined);
      }

      settingsSvc.getSettingsSvc("system").then(
        function(rs) {
          fixedUC = rs.fixedCost;
          vm.drivingUC = rs.distanceCost;
          vm.waitingUC = rs.waitingTimeCost;
          vm.transportUC = rs.transportTimeCost;
          vm.serviceTimeCostUC = rs.serviceTimeCost;
          initializeNextPaze();
        },
        function(err) {
          initializeNextPaze();
        }
      );

      function initializeNextPaze() {
        vm.activateViewTab("calendarView");
        document.onkeydown = keyPressEvent;
        updateCurrentStateChange();
        $scope.$watch("vm.selectedDate", function(newValue, oldValue) {
          if (cmnSvc.validateDateTimeFormat(vm.selectedDate, "YYYY-MM-DD")) {
            vm.mapDataObj = {
              date: vm.selectedDate
            };
            updateCurrentStateChange();
            $(calendarId).fullCalendar("destroy");
            refreshCalendarContent(true);
          }
        });
        evntSvc.on_pageContentChange($scope, function(data) {
          if (data.type == "job" || data.type == "job_list") {
            $timeout(function() {
              vm.refetchRequired = true;
            });
          }
        });
        $scope.$on("$stateChangeStart", function(
          event,
          toState,
          toParams,
          fromState,
          fromParams
        ) {
          if (vm.eventArr.length > 0) {
            event.preventDefault();
            showUnsavedChangesConfirmationModal(function() {
              rootSvc.callbackGotoPage();
            });
          }
        });
      }

      //Register key event for clicking backspace button
      $(document).keydown(disableBackspaceBtn);

      document.body.classList.add("calendarViewOnly");

      isOptimisedJobToShowInCalendarWatcher = $rootScope.$watch(
        "isClickedOnSolvedRequest",
        function(newValue, oldValue) {
          if (newValue) {
            if (
              cmnSvc.isObjPresent(
                localStorage.getItem("open_calendarview_from_notification")
              ) &&
              localStorage.getItem("open_calendarview_from_notification") !==
                "undefined"
            ) {
              if (
                vm.selectedDate !=
                localStorage.getItem("open_calendarview_from_notification")
              ) {
                vm.selectedDate = localStorage.getItem(
                  "open_calendarview_from_notification"
                );
                localStorage.setItem(
                  "open_calendarview_from_notification",
                  undefined
                );
              }
            }
            $rootScope.isClickedOnSolvedRequest = false;
          }
        }
      );
    }

    $scope.$on("$destroy", function() {
      $(document).unbind("keydown", disableBackspaceBtn);
      isOptimisedJobToShowInCalendarWatcher();
    });

    init();
  }
})();
