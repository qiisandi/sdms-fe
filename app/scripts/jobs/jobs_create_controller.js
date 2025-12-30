/**
 * @ngdoc type
 * @name jobCreateController
 * @module jobs
 *
 * @requires $stateParams
 * @requires rootService
 * @requires commonService
 * @requires jobsService
 * @requires $scope
 * @requires configHelper
 * @requires newAssetFormDirectiveService
 * @requires sessionService
 *
 * @description
 * This defines the constructor for jobCreateController and stores object details to pass to tsNewAssetForm.
 * This also defines the methods to create or update an existing JOB.
 */
(function () {
  "use strict";

  angular.module("jobs").controller("jobCreateController", jobCreateController);

  jobCreateController.$inject = [
    "$stateParams",
    "rootService",
    "commonService",
    "jobsService",
    "$scope",
    "eventsService",
    "configHelper",
    "newAssetFormDirectiveService",
    "sessionService"
  ];

  /**
   * @ngdoc method
   * @name jobCreateController#jobCreateController
   *
   * @param {Object} $stateParams Built in service by Angular to provide state parameter support
   * @param {service} rootService Contains service functions that facilitate interaction for overall the application
   * @param {service} commonService Contains common utility service functions
   * @param {service} jobsService Contains service functions that facilitate API interactions for Job page
   * @param {Object} $scope Built in service by Angular that refers to the application model
   * @param {service} configHelper Contains the configuration related to calendar view implementation.
   * @param {service} newAssetFormDirectiveService Contains service functions of new asset form directive.
   * @param {service} sessionService Contains service functions of sessions
   *
   * @description
   * Defines constructor function for the Job edit and create page controller
   */
  function jobCreateController(
    $stateParams,
    rootService,
    commonService,
    jobsService,
    $scope,
    eventsService,
    configHelper,
    newAssetFormDirectiveService,
    sessionService
  ) {
    var vm = this;
    vm.selectJobType = selectJobType;
    vm.createNewJob = createNewJob;
    vm.goToJobListView = goToJobListView;

    /* ======================================== Var ==================================================== */
    var dataObj = {};
    var currentDate = moment();
    var statusConfig = configHelper.statusCode;
    currentDate = currentDate.subtract(1, "day");
    vm.minDateTimeLimit = currentDate.toString();
    vm.permissions = {
      jobUpload: sessionService.userData.permissions["enforcement_backlog_generation"],
      jobCreate: sessionService.userData.permissions["manual_job_creation"]
    };

    vm.misc = {
      formData: {
        type: "job",
        id: "",
        jobDetails: {},
        calendarJobDetails: {}
      },
      priority: {}
    };

    vm.formObj = {
      type: "job",
      dataId: -1,
      isLoadingFromCalendar: false,
      isEdit: false,
      submitFormBtnLbl: "JOB_FORM.BUTTONS.CREATE_JOB",
      header: "JOB_FORM.MANUAL_JOB",
      permission: sessionService.userData.permissions["manual_job_creation"],
      addressObj: {},
      formList: [
        [
          {
            type: "text",
            label: "JOB_FORM.TEXT.NAME_LABEL",
            val: "",
            name: "name",
            placeholder: "JOB_FORM.TEXT.ENTER_JOB_NAME",
            isRequired: false,
            isMutable: true,
            tab: 1,
          },
          {
            type: "number",
            label: "JOB_FORM.TEXT.CODE_LABEL",
            val: "",
            name: "code",
            maxValue: "10",
            placeholder: "JOB_FORM.TEXT.ENTER_JOB_CODE",
            isRequired: false,
            isMutable: true,
            tab: 2
          },
          {
            type: "address",
            label: "JOB_FORM.TEXT.LOCATION_LABEL",
            val: "",
            locationObj: "",
            name: "location",
            isRequired: true,
            isMutable: true,
            isCreateNewAllowed: true,
            tab: 3
          },
          {
            type: "dropdown",
            label: "JOB_FORM.TEXT.PRIORITY_LABEL",
            name: "priority",
            list: [],
            selected: {},
            isRequired: true,
            isMutable: true,
            tab: 4
          },
          {
            type: "text",
            label: "JOB_FORM.TEXT.REMARK_LABEL",
            val: "",
            name: "remark",
            placeholder: "JOB_FORM.TEXT.ENTER_REMARK",
            isRequired: false,
            isMutable: true,
            tab: 5
          }
        ],
        [
          {
            type: "date",
            label: "JOB_FORM.TEXT.ENFORCEMENT_DATE_LABEL",
            name: "enforcementDate",
            minLimit: vm.minDateTimeLimit,
            maxLimit: "",
            val: "",
            isRequired: true,
            isMutable: true,
            tab: 6
          },
          {
            type: "time",
            label: "JOB_FORM.TEXT.ENFORCEMENT_START_TIME_LABEL",
            name: "enforcementStartTime",
            timeHr: "",
            timeMin: "",
            val: "",
            class: "timeSlot",
            isRequired: false,
            isMutable: true,
            tab: 7
          },
          {
            type: "time",
            label: "JOB_FORM.TEXT.ENFORCEMENT_END_TIME_LABEL",
            name: "enforcementEndTime",
            timeHr: "",
            timeMin: "",
            val: "",
            class: "timeSlot",
            isRequired: false,
            isMutable: true,
            originalTimeHr: "",
            originalTimeMin: "",
            tab: 9
          },
          {
            type: "time",
            label: "JOB_FORM.TEXT.DURATION_LABEL",
            name: "duration",
            timeHr: "",
            timeMin: "",
            val: "",
            class: "timeSlot",
            isRequired: true,
            isMutable: true,
            tab: 11
          }
        ],

        [
          /*Container for first time slot*/
        ],

        [
          /*Container for second time slot*/
        ]
      ]
    };

    /* ======================================== Services =============================================== */
    var svc = jobsService;
    var cmnSvc = commonService;
    var rootSvc = rootService;
    var stateParams = $stateParams;
    var evntSvc = eventsService;
    var newAssetFormDirectiveSvc = newAssetFormDirectiveService;
    $scope.newAssetFormDirectiveSvc = newAssetFormDirectiveSvc;

    /* ======================================== Public Methods ========================================= */

    /**
     * @ngdoc method
     * @name jobCreateController#createNewJob
     *
     * @param {Object} jobFormDirectiveObj Contains Job form object which holds job details
     *
     * @description
     * Creates a new job or updates an existing job depending on `isEdit` property.
     * It calls the `POST jobs/` API call to create a new job object, or `PUT jobs/:jobId` to update existing job.
     */
    function createNewJob(jobFormDirectiveObj) {
      var newJobData = {};

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.name)) {
        newJobData["name"] = jobFormDirectiveObj.name;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.code)) {
        newJobData["code"] = jobFormDirectiveObj.code;
      }

      if (
        cmnSvc.isObjPresent(jobFormDirectiveObj.location) &&
        cmnSvc.isObjPresent(jobFormDirectiveObj.location.locationId)
      ) {
        newJobData["location_id"] = jobFormDirectiveObj.location.locationId;
      }

      if (
        cmnSvc.isObjPresent(jobFormDirectiveObj.priority) &&
        cmnSvc.isObjPresent(jobFormDirectiveObj.priority.id)
      ) {
        newJobData["job_priority_id"] = jobFormDirectiveObj.priority.id;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementDate)) {
        newJobData["enforcement_date"] = jobFormDirectiveObj.enforcementDate;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime)) {
        newJobData["active_time_start1"] =
          jobFormDirectiveObj.enforcementStartTime;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime)) {
        newJobData["active_time_start1"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime)) {
        newJobData["active_time_end1"] = jobFormDirectiveObj.enforcementEndTime;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime)) {
        newJobData["active_time_end1"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime1)) {
        newJobData["active_time_start2"] =
          jobFormDirectiveObj.enforcementStartTime1;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime1)) {
        newJobData["active_time_start2"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime1)) {
        newJobData["active_time_end2"] =
          jobFormDirectiveObj.enforcementEndTime1;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime1)) {
        newJobData["active_time_end2"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime2)) {
        newJobData["active_time_start3"] =
          jobFormDirectiveObj.enforcementStartTime2;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementStartTime2)) {
        newJobData["active_time_start3"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime2)) {
        newJobData["active_time_end3"] =
          jobFormDirectiveObj.enforcementEndTime2;
      } else if (!cmnSvc.isObjPresent(jobFormDirectiveObj.enforcementEndTime2)) {
        newJobData["active_time_end3"] = null;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.duration)) {
        var durationArray = jobFormDirectiveObj.duration.split(":");
        var timeInMins =
          parseInt(durationArray[0]) * 60 + parseInt(durationArray[1]);
        newJobData["duration"] = timeInMins;
      }

      if (cmnSvc.isObjPresent(jobFormDirectiveObj.remark)) {
        newJobData["remark"] = jobFormDirectiveObj.remark;
      }

      /* If Job gets created from Calendar View, these following two fields will be available to us */
      if (cmnSvc.isObjPresent(vm.misc.formData.calendarJobDetails.resourceId)) {
        newJobData["pair_id"] =
          vm.misc.formData.calendarJobDetails.resourceId != 0 ?
          vm.misc.formData.calendarJobDetails.resourceId :
          null;
        newJobData["job_status_id"] =
          vm.misc.formData.calendarJobDetails.resourceId != 0 ?
          statusConfig.assigned :
          statusConfig.unassigned;
      }

      if (
        cmnSvc.isObjPresent(
          vm.misc.formData.calendarJobDetails.scheduledDateTime
        )
      ) {
        newJobData["scheduled_date_time"] =
          vm.misc.formData.calendarJobDetails.scheduledDateTime;
      }

      cmnSvc.loadingMode(true);
      if (!vm.formObj.isEdit) {
        //Create Job Flow
        svc.createNewJobSvc(newJobData).then(
          function (response) {
            cmnSvc.loadingMode(false);
            vm.formObj.dataId = response.data.id;
            dataObj = {
              msgList: [
                "Congratulations!",
                "JOB #" + response.data.id + " created successfully"
              ]
            };
            cmnSvc.openModal("success", undefined, dataObj);

            rootSvc.goToPage(
              "root.job_detail",
              1,
              stateParams.dataId,
              vm.formObj.dataId,
              true
            );
          },
          function (err) {
            cmnSvc.loadingMode(false);
            cmnSvc.processErrorAndShowModal(err);
          }
        );
      } else if (vm.formObj.isEdit) {
        //Update Job Flow
        svc.updateJobSvc(newJobData, vm.formObj.dataId).then(
          function (response) {
            //Deletes existing jobs data after update
            if (cmnSvc.isObjPresent(svc.jobs[stateParams.dataId]) == true) {
              delete svc.jobs[stateParams.dataId];
            }
            cmnSvc.loadingMode(false);
            vm.formObj.dataId = response.data.id;
            dataObj = {
              msgList: [
                "Congratulations!",
                "JOB #" + response.data.id + " updated successfully"
              ]
            };
            cmnSvc.openModal("success", undefined, dataObj);

            rootSvc.goToPage(
              "root.job_detail",
              1,
              stateParams.dataId,
              vm.formObj.dataId,
              true
            );
          },
          function (err) {
            cmnSvc.loadingMode(false);
            cmnSvc.processErrorAndShowModal(err);
          }
        );
      }
    }

    /**
     * @ngdoc method
     * @name jobCreateController#selectJobType
     *
     * @param {string} jobType Contains the jobType selected by the user
     *
     * @description
     * Updates selected job type value in controller
     */
    function selectJobType(jobType) {
      vm.misc.formData.type = jobType;
    }

    /**
     * @ngdoc method
     * @name jobCreateController#goToJobListView
     *
     * @description
     * Redirects to job list view.
     */
    function goToJobListView() {
      rootSvc.goToPage(
        "root.jobs",
        undefined,
        stateParams.dataId,
        undefined,
        undefined,
        true
      );
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name jobCreateController#processJobsForm
     *
     * @description
     * It formats the BE API response to be in sync with FE object mapping. It maps priority and job type details with FE object.
     */
    function processJobsForm() {
      var jobFormData = vm.misc.formData.jobDetails,
        durationInMins;

      for (var i = 0, len = vm.formObj.formList.length; i < len; i++) {
        var container = vm.formObj.formList[i];
        for (var j = 0, length = container.length; j < length; j++) {
          var e1 = container[j];

          if (e1.name == "priority") {
            e1.list = svc.priorities;
            if (cmnSvc.isObjPresent(jobFormData.priority)) {
              vm.misc.priority = {
                id: jobFormData.priority.id,
                name: jobFormData.priority.name
              };
              e1.selected = vm.misc.priority;
            }
          } else if (e1.type == "address") {
            if (cmnSvc.isObjPresent(jobFormData[e1.name])) {
              e1.locationObj = jobFormData[e1.name];
              vm.formObj.addressObj = jobFormData[e1.name];
            }
          } else if (e1.type == "time") {
            if (cmnSvc.isObjPresent(jobFormData[e1.name])) {
              if (e1.name == "duration") {
                durationInMins = jobFormData[e1.name];
                e1.timeHr = parseInt(durationInMins / 60, 0);
                e1.timeMin = durationInMins % 60;

                if (vm.formObj.isLoadingFromCalendar) {
                  //This will be useful if create job action is triggered from calendar
                  e1.originalTimeHr = parseInt(durationInMins / 60, 0);
                  e1.originalTimeMin = durationInMins % 60;

                  // Update the originalTimeHr & originalTimeMin with leading 0 if value is < 10. Ex: 1:5 will be 01:05
                  if (e1.originalTimeHr < 10) {
                    e1.originalTimeHr = '0' + e1.originalTimeHr
                  }

                  if (e1.originalTimeMin < 10) {
                    e1.originalTimeMin = '0' + e1.originalTimeMin
                  }
                }
              } else {
                var time = jobFormData[e1.name].split(":");
                e1.timeHr = parseInt(time[0]);
                e1.timeMin = parseInt(time[1]);
              }

              // Update the timeHr & timeMin with leading 0 if value is < 10. Ex: 1:5 will be 01:05
              if (e1.timeHr < 10) {
                e1.timeHr = '0' + e1.timeHr
              }

              if (e1.timeMin < 10) {
                e1.timeMin = '0' + e1.timeMin
              }
            }
          } else {
            e1.val = cmnSvc.isObjPresent(jobFormData[e1.name]) ?
              jobFormData[e1.name] :
              "";
          }
        }
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobCreateController#processNewTimeslots
     *
     * @description
     * Checks if the existing job has multiple time slots and accordingly updates the existing form data of controller
     */
    function processNewTimeslots() {
      if (
        cmnSvc.isObjPresent(
          vm.misc.formData.jobDetails.enforcementStartTime1
        ) &&
        cmnSvc.isObjPresent(vm.misc.formData.jobDetails.enforcementEndTime1) &&
        vm.formObj.formList[2].length == 0
      ) {
        vm.formObj.formList[2].push({
          type: "time",
          label: "JOB_FORM.TEXT.ENFORCEMENT_START_TIME_LABEL",
          name: "enforcementStartTime1",
          timeHr: "",
          timeMin: "",
          val: "",
          class: "timeSlot newFormItemContainer",
          isRequired: false,
          isMutable: true,
          additionalSlot: true
        });
        vm.formObj.formList[2].push({
          type: "time",
          label: "JOB_FORM.TEXT.ENFORCEMENT_END_TIME_LABEL",
          name: "enforcementEndTime1",
          timeHr: "",
          timeMin: "",
          val: "",
          class: "timeSlot",
          isRequired: false,
          isMutable: true,
          additionalSlot: true
        });
      }
      if (
        cmnSvc.isObjPresent(
          vm.misc.formData.jobDetails.enforcementStartTime2
        ) &&
        cmnSvc.isObjPresent(vm.misc.formData.jobDetails.enforcementEndTime2) &&
        vm.formObj.formList[2].length == 2 &&
        vm.formObj.formList[3].length == 0
      ) {
        vm.formObj.formList[3].push({
          type: "time",
          label: "JOB_FORM.TEXT.ENFORCEMENT_START_TIME_LABEL",
          name: "enforcementStartTime2",
          timeHr: "",
          timeMin: "",
          val: "",
          class: "timeSlot newFormItemContainer",
          isRequired: false,
          isMutable: true,
          additionalSlot: true
        });
        vm.formObj.formList[3].push({
          type: "time",
          label: "JOB_FORM.TEXT.ENFORCEMENT_END_TIME_LABEL",
          name: "enforcementEndTime2",
          timeHr: "",
          timeMin: "",
          val: "",
          class: "timeSlot",
          isRequired: false,
          isMutable: true,
          additionalSlot: true
        });
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobCreateController#checkJobStatus
     *
     * @description
     * Checks if the job status matches with any of the following status Driving, Arrived, Started, Completed
     * and prevents user from updating job.
     */
    function checkJobStatus() {
      var jobData = vm.misc.formData.jobDetails;
      if (
        cmnSvc.isObjPresent(jobData.jobStatus) &&
        svc.disableUpdateJobStatusIdList.indexOf(jobData.jobStatus.id) != -1
      ) {
        var dataObj = {
          msgList: [
            "As the job status is " +
              jobData.jobStatus.name +
              ", you can not edit this job"
          ]
        };
        cmnSvc.openModal("information", undefined, dataObj);
        vm.formObj.formList.forEach(function (container) {
          container.forEach(function (e1) {
            e1.isMutable = false;
          });
        });
        svc.disableUpdate = true;
      } else if (jobData.jobStatus.id == statusConfig.assigned) {
        vm.formObj.formList.forEach(function (container) {
          container.forEach(function (e1) {
            if (e1.name == "enforcementDate") {
              e1.isMutable = false;
            }
          });
        });
      }
    }

    /**
     * @private
     * @ngdoc method
     * @name jobCreateController#checkIfJobIsCreatedFromCalendar
     *
     * @description
     * Checks if the job is getting created from calendar view, and shows the enforcement date and duration as computed from calendar view in UI.
     */
    function checkIfJobIsCreatedFromCalendar() {
      if (
        cmnSvc.isObjPresent(localStorage.getItem("create_job_from_calendar")) &&
        localStorage.getItem("create_job_from_calendar") !== "undefined"
      ) {
        vm.formObj.isLoadingFromCalendar = true;
        var calendarJobDetails = JSON.parse(
          localStorage.getItem("create_job_from_calendar")
        );
        var jobData = vm.misc.formData.jobDetails;
        var calendarFormData = vm.misc.formData.calendarJobDetails;
        var duration = (calendarJobDetails.end - calendarJobDetails.start) / 60;

        calendarFormData.resourceId = calendarJobDetails.resourceId;
        calendarFormData.scheduledDateTime = moment(
          calendarJobDetails.start * 1000
        ).format("HH:mm");
        jobData.enforcementDate = moment(
          calendarJobDetails.enforcementDate
        ).format("YYYY-MM-DD");
        jobData.duration = duration;
        jobData.enforcementStartTime = moment(
          calendarJobDetails.start * 1000
        ).format("HH:mm");
        jobData.enforcementEndTime = moment(
          calendarJobDetails.end * 1000
        ).format("HH:mm");
      }
      localStorage.setItem("create_job_from_calendar", undefined);
    }

    /**
     * @private
     * @ngdoc method
     * @name jobCreateController#init
     *
     * @description
     * Initialization function for `jobCreateController`.
     * Populates the create job form with job type and priority details.
     */
    function init() {
      if (!cmnSvc.isObjPresent(svc.priorities)) {
        svc.getJobPrioritiesSvc();
      }
      var stateParamProcessed = stateParams.dataId;
      vm.formObj.dataId = stateParamProcessed;

      var isJobUploadPageToLoadFromNotification =
        localStorage.getItem("multiple_job_req_id") ||
        localStorage.getItem("multiple_job_template_req_id");

      if (
        isJobUploadPageToLoadFromNotification &&
        sessionService.userData.permissions["enforcement_backlog_generation"]
      ) {
        selectJobType("uploadJob");
      } else {
        if (sessionService.userData.permissions["manual_job_creation"]) {
          selectJobType("manual");
        } else {
          selectJobType("uploadJob");
        }
      }

      checkIfJobIsCreatedFromCalendar();
      processJobsForm();
      svc.disableUpdate = false;
      if (cmnSvc.isObjPresent(stateParams.isEdit)) {
        vm.mapMode = "job";
        vm.formObj.isEdit = stateParams.isEdit;
        vm.formObj.header = "JOB_FORM.UPDATE_MANUAL_JOB";
        vm.formObj.submitFormBtnLbl = "JOB_FORM.BUTTONS.UPDATE_JOB";

        cmnSvc.loadingMode(true);
        svc.getJobByIdSvc(stateParamProcessed).then(
          function (rs) {
            cmnSvc.loadingMode(false);
            vm.misc.formData.jobDetails = svc.jobs[stateParamProcessed];
            vm.mapData = {
              locations: [svc.jobs[stateParamProcessed].location]
            };
            vm.mapData.locations[0].iconType = "job";
            if (svc.jobs[stateParamProcessed].pair) {
              var asset = svc.jobs[stateParamProcessed].pair;
              asset["assetType"] = "pair";
              vm.mapData["asset"] = [asset];
            }
            svc.jobs[stateParamProcessed].isEdit = true;

            var obj = {
              lbl: cmnSvc.isObjPresent(vm.misc.formData.jobDetails.jobId) ?
                "JOB " + vm.misc.formData.jobDetails.jobId :
                "Edit Job",
              dataId: stateParamProcessed
            };
            evntSvc.event_stateModified(5, obj);

            processNewTimeslots();
            processJobsForm();
            checkJobStatus();
          },
          function (err) {
            cmnSvc.loadingMode(false);
            var dataObj = {
              msgList: [
                cmnSvc.isObjPresent(err.data)
                  ?
                err.data.join()
                  :
                JSON.parse(JSON.stringify(err.message))
              ],
              okBtn: function () {
                rootSvc.goToPage(
                  "root.jobs",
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
      } else {
        vm.mapMode = "location";
      }

      $scope.$watch(
        "newAssetFormDirectiveSvc.formDetails.job",
        function () {
          if (
            cmnSvc.isObjPresent(
              newAssetFormDirectiveSvc.formDetails.job[stateParamProcessed]
            ) &&
            newAssetFormDirectiveService.formDetails.job[stateParamProcessed]
            .misc &&
            newAssetFormDirectiveService.formDetails.job[stateParamProcessed]
            .misc.addressObj
          ) {
            vm.mapData = {
              locations: [
                newAssetFormDirectiveSvc.formDetails.job[stateParamProcessed]
                  .misc.addressObj
              ]
            };
            vm.mapData.locations[0].iconType = "job";
          }
        },
        true
      );
    }

    init();
  }
})();