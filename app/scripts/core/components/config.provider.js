(function() {
  "use strict";

  angular.module("core").provider("configHelper", configHelperProvider);

  configHelperProvider.$inject = [];

  function configHelperProvider() {
    this.$get = ConfigHelper;

    ConfigHelper.$inject = [];

    function ConfigHelper() {
      var config = getConfig();

      /* ======================================== Public Methods ========================================= */

      /* ======================================== Private Methods ======================================== */
      function getConfig() {
        return {
          defaultSessionTimeoutValue: 900 * 1000, //value to be in miliseconds, defailt:900ms #68254
          defaultWidthOfTab: 163,
          calendarConfig: {
            stopDraggingDiagonal: false,
            resourceLabelText: "FieldOperator Mev Pair",
            slotLabelInterval: "01:00:00",
            slotDuration: "00:15:00",
            snapDuration: "00:15:00",
            cssSelector: {
              resourceBody: ".fc-body .fc-resource-area table tbody",
              timeareaBody: ".fc-body .fc-time-area table tbody",
              scrollBody:
                ".fc-body .fc-time-area .fc-scroller-clip .fc-scroller",
              canvasBody:
                ".fc-body .fc-time-area .fc-scroller-clip .fc-scroller .fc-scroller-canvas",
              dvpHeader: ".fc-head .fc-resource-area .fc-cell-text"
            },
            delayProbPercentage: {
              high: 80,
              normal: 90
            },
            showDelayAndActualTime: true,
            newJobDuration: 15,
            isApplyChangesFromPrevState: false
          },
          statusCode: {
            //Populates Job Status Codes
            //Keys are: arrived,assigned,cancelled,completed,driving,missed,pending,started,unassigned,skipped,scheduled,expired
          },
          jobTypeCode: {
            //Populates Job Type Codes
            //Keys are:regular, planned, ad hoc, urgent
          },
          jobPriorityCode: {
            //Populates Job Priorities Codes
            //Keys are:high, medium, low
          },
          roadCategoriesCode: {
            //Populates Road Categories Codes
            //Keys are: expressway,local_access,major_arterial,minor_arterial,primary_access
          },
          locationTypeCode: {
            //Populates Location Type Codes
            //Keys are: base_depot, hot_spot, misc_locations, off_road_car_park, road, road_side_car_park, eep
          },
          fixedEnfEqpTypeCode: {
            //Populates fixed enforcement equipment types Codes
            //Keys are: pes, res
          },
          tagType: {
            //Populates tag ids
            //Keys are : mev, eht
          },
          autoscheduleTypes: {
            //Populates adhoc job autoschedule types
            //Keys are : reschedule, fit_in_existing_schedule, fit_in_asset_schedule
          },
          violationTypeCode: {
            //Populates adhoc job violation types
            //Keys are : "Illegal Parking", "Tampered OBU"
          },
          violationSeverityCode: {
            //Populates adhoc job violation severities
            //Keys are : High, Medium, Low
          },
          limitPerPage: {
            //This stores the pagination offset limit
          },
          map: {
            layer: "MEV", //OSM,MEV
            mevLayerUrlDay: SDMS.mapUrlDay + "/{z}/{y}/{x}.jpg?q=" + new Date().getTime(),
            minZoom: 0,
            maxZoom: 7,
            extent: [-4200, 22554, 55901.3707, 60151.5413],
            resolutions: [
              52.916772500211671,
              39.687579375158755,
              19.843789687579378,
              10.583354500042335,
              5.2916772500211673,
              2.6458386250105836,
              0.92604351875370428,
              0.26458386250105836
            ]
          }
        };
      }

      return config;
    }
  }
})();
