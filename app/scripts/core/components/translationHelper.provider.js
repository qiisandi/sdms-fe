(function() {
  "use strict";

  angular
    .module("core")
    .provider("translationHelper", translationHelperProvider);

  translationHelperProvider.$inject = [];

  function translationHelperProvider() {
    this.$get = TranslationHelper;

    TranslationHelper.$inject = [];

    function TranslationHelper() {
      var service = {
        getTranslationType: getTranslationType
      };

      /* ======================================== Var ==================================================== */
      var translationObj = {
        en_uk: getEnUkObj()
      };

      /* ======================================== Public Methods ========================================= */
      function getTranslationType(type) {
        if (
          !(type === undefined || type === null) &&
          Object.prototype.toString.call(type) === "[object String]" &&
          type.length > 0 &&
          !(translationObj[type] === undefined || translationObj[type] === null)
        ) {
          return translationObj[type];
        } else {
          throw new Error(type + " is not an available language");
        }
      }

      /* ======================================== Private Methods ======================================== */
      function getEnUkObj() {
        return {
          ADD_BUTTON: {
            LABEL: "Add",
            HEADER: {
              ASSETS: "assets"
            },
            SUB_MENU: {
              JOB: "job",
              ASSET_MEV: "mev"
            }
          },
          NOTIFICATIONS: {
            INFORMATION_REQUIRED: "information required",
            INSUFFICIENT_DIGITS: "insufficient digits",
            INVALID_DATE_RANGE: "invalid date range",
            INVALID_DATE_FORMAT: "invalid date format",
            INVALID_DATE_OR_FORMAT: "invalid date or format",
            INVALID_TIME_FORMAT: "invalid time format",
            END_DATE_CANT_BE_EARLIER_THAN_START_DATE:
              "end date cannot be earlier than start date",
            TO_DATE_CANT_BE_EARLIER_THAN_FROM_DATE:
              "to date cannot be earlier than from date",
            PAST_DATE_SELECTION_NOT_ALLOWED:
              "date earlier than current date cannot be selected",
            NO_NEW_CHANGES_DETECTED: "no new changes detected",
            INVALID_TIME_RANGE: "invalid time range",
            INVALID_TIME_DURATION: "invalid time duration",
            TIME_CANNOT_BE_LESS_THAN_CURRENT_TIME:
              "time can not be less than current time",
            OVERLAPPED_TIME_WINDOWS: "overlapping time windows are not allowed",
            PAST_DATE_SELECTION: "date cannot be earlier than current date",
            PAST_DATE_SELECTION_SHORT_MSG: "past date selection is not allowed",
            FUTURE_DATE_SELECTION: "future date selection is not allowed",
            INVALID_INPUT: "invalid input",
            OUTSIDE_OF_ENFORCEMENT_TIME_WINDOW:
              "outside of enforcement time window",
            NO_NOTIFICATION_MSG: "no notifications to display",
            NOTIFICATIONS_LABEL: "notifications",
            ALERT_NOTIFICATIONS_LABEL: "alert notifications",
            PERMISSION_ACTION_MSG:
              "this action is not allowed as per your permission settings.",
            NO_DATA_TO_DOWNLOAD: "no data to download",
            PAST_TIME_NOT_ALLOWED: "past time not allowed",
            INVALID_FILETYPE: "invalid file type"
          },
          PROFILE: {
            VIEW_PROFILE_BUTTON: "view profile",
            LOGOUT: "logout",
            LOGOUT_CONFIRMATION_HEADER: "Confirm logout",
            LOGOUT_CONFIRMATION_MSG:
              "You are about to be logged out of this application. Please also logout from other ERP2 applications, if no longer in use."
          },
          JOB_UPDATES: {
            JOB_NEWSFEEDS: "job newsfeeds",
            SHOW_NEWSFEEDS: "show newsfeeds",
            HIDE_NEWSFEEDS: "hide newsfeeds",
            JOB_CREATED: "job created",
            JOB_UPDATED: "job updated"
          },
          JOB_DETAILS: {
            JOB_LABEL: "job",
            JOB_STATUS_LABEL: "status",
            JOB_PRIORITY_LABEL: "priority",
            JOB_TYPE_LABEL: "type",
            REAL_ENFORCEMENT_START_LABEL: "actual enforcement start",
            REAL_ENFORCEMENT_END_LABEL: "actual enforcement end",
            ENFORCEMENT_DETAILS_LABEL: "enforcement details",
            ASSET_DETAILS_LABEL: "asset details",
            OPERATION_DETAILS_LABEL: "operation details",
            LOCATION_LABEL: "location",
            START_LABEL: "start",
            END_LABEL: "end",
            DURATION_LABEL: "duration",
            ZONE_LABEL: "zone(s)",
            ENFORCEMENT_DATE_LABEL: "enforcement date",
            ENFORCEMENT_TIME_PERIOD_LABEL: "enforcement time period",
            SCHEDULED_TIME_LABEL: "scheduled time",
            START_DRIVE_TIME_LABEL: "start driving time",
            ARRIVED_AT_LABEL: "arrived at",
            ACTUAL_DURATION_LABEL: "actual duration",
            JOB_CANCELLATION_MESSAGE: "cancelled job cannot be re-opened",
            UNASSIGN_JOB_CONFIRMATION_MSG_PART1:
              "are you sure you want to unassign pair",
            UNASSIGN_JOB_MODAL_HEADER_MSG: "Unassign Job #",
            CANCEL_JOB_MODAL_HEADER_MSG: "Cancel Job #",
            SKIPPED_CONFIRMATION_MSG:
              "is the job being cancelled due to a special event?"
          },
          SETTINGS: {
            SUB_MENU: {
              PROFILE_LABEL: "profile",
              SYSTEM_LABEL: "system",
              PERMISSION_LABEL: "permissions",
              ALERTS_LABEL: "alerts",
              AUDIT_LOG_LABEL: "audit log"
            },
            NOTIFICATION: {
              UNSAVED_CHANGES_LOST_MSG:
                "any unsaved changes will be lost. Are you sure to continue?",
              FLOAT_TYPE_INVALID_MSG: "decimal values are not allowed",
              INVALID_INPUT_MSG: "invalid input",
              SYSTEM_SETTINGS_UPDATE_SUCCESS_MSG:
                "system settings updated successfully",
              PERMISSION_SETTINGS_UPDATE_SUCCESS_MSG:
                "permission settings updated successfully",
              SAVE_CONFIRMATION_MSG:
                "are you sure to continue with this change?",
              TOGGLE_STATE_MESSAGE: "are you sure to turn ",
              MINIMUM_VALUE: "the range should be between"
            },
            UNITS: {
              METRE_LABEL: "metres",
              SGD_LABEL: "SGD",
              SPEED_LABEL: "km/h",
              MINUTE_LABEL: "mins",
              MILEAGE_LABEL: "km",
              DISTANCE_LABEL: "mtr"
            },
            ALERT_TABLE_HEADERS: {
              ASSET_TYPE_LABEL: "asset type",
              ASSET_LABEL: "asset",
              MEV_LABEL: "mev",
              ACTIVE_DAYS_LABEL: "active days",
              TIME_PERIOD_LABEL: "time period",
              SPEED_LIMIT_LABEL: "speed limit",
              NOTIFICATION_METHOD_LABEL: "notification method",
              IDLING_TIME_THRESHOLD_LABEL: "idling time threshold",
              MILEAGE_THRESHOLD_LABEL: "mileage threshold",
              TIME_LIMIT_LABEL: "time limit",
              DURATION_LABEL: "duration",
              JOB_TYPE_LABEL: "job type",
              GEO_FENCE_LABEL: "geo fence",
              TIME_BUFFER_LABEL: "time buffer"
            },
            PERMISSION_HEADERS: {
              ROLES_LABEL: "roles",
              OPERATOR_LABEL: "operator",
              ADMIN_LABEL: "admin",
              JOBS_LABEL: "jobs",
              MEV_LABEL: "mev",
              EHT_LABEL: "eht",
              FO_LABEL: "fo",
              REPORTS_LABEL: "reports",
              TRACKING_LABEL: "tracking",
              JOB_LABEL: "job",
              ENFORCEMENT_LOCATION_LABEL: "enforcement location",
              RESPONSE_TIME_LABEL: "response time",
              SETTINGS_LABEL: "settings",
              SYSTEM_LABEL: "system",
              ALERTS_LABEL: "alerts",
              ASSETS_LABEL: "assets"
            },
            MISC: {
              NAME_LABEL: "name",
              EMAIL_LABEL: "email",
              ROLE_LABEL: "role",
              SCHEDULER_LABEL: "scheduler",
              SCHEDULER_DESC_MSG:
                "this section comprises the configurable parameters for the scheduling engine.",
              ITERATION_LABEL: "iterations limit",
              ITERATION_DESC_MSG:
                "the limit on the number of iterations affects the duration of the Scheduling Engine optimisation. More iterations will increase the processing time for scheduling.",
              ITERATION_DESC_QSTN:
                "what is the maximum number of iterations the engine is allowed to perform while optimising the schedule?",
              JOB_LABEL: "job",
              JOB_DESC_MSG:
                "this section comprises the configurable parameters for tracking the progress of job",
              ARRIVAL_DETECTION_LABEL: "arrival detection",
              ARRIVAL_DETECTION_DESC_MSG:
                "this determines the geo-fence used to detect the arrival of MEV at the job location",
              ARRIVAL_DETECTION_DESC_QSTN:
                "what is the geo-fence distance threshold that will detect the MEV arrival?",
              ROUTING_LABEL: "routing",
              ROUTING_DESC_MSG:
                "this section comprises the configurable parameters for routing",
              MODE_LABEL: "mode",
              MODE_DESC_QSTN:
                "what routing mode should the system use while optimising the schedule?",
              FASTEST_ROUTE_LABEL: "fastest route",
              SHORTEST_ROUTE_LABEL: "shortest route",
              SPEED_FACTOR_LABEL: "speed factor",
              SPEED_FACTOR_DESC_MSG:
                "this value will be used by the scheduler for estimating travel time. Lower the speed factor, longer the travel time.",
              SPEED_FACTOR_DESC_QSTN:
                "what is the speed factor to be assigned for MEVs?",
              COST_FACTOR_LABEL: "cost factor",
              COST_FACTOR_DESC_MSG:
                "this captures the costs of deploying an asset like MEV and will be used for optimising the number of assets used and the % of jobs assigned.",
              COST_FACTOR_DESC_QSTN:
                "what are the costs of deploying a MEV (in SGD)?",
              FIXED_COST_LABEL: "fixed cost",
              TRANSPORT_TIME_COST_LABEL: "transport time cost",
              DISTANCE_COST_LABEL: "distance cost",
              WAITING_TIME_LABEL: "waiting time cost",
              SERVICE_TIME_LABEL: "service time cost",
              NEW_ALERT_RULE_LABEL: "new alert rule",
              FAULTY_EQUIPMENT_LABEL: "faulty equipment",
              FAULTY_EQUIPMENT_DESC_MSG:
                "this will raise an alert if a MEV/EHT that was detected to be faulty is deployed.",
              OVER_SPEEDING_LABEL: "over speeding",
              OVER_SPEEDING_DESC_MSG:
                "this will raise an alert if any MEV is travelling above the specified threshold and duration",
              IDLING_LABEL: "idling",
              IDLING_DESC_MSG:
                "this will raise an alert if a MEV is idling beyond a specific time limit.",
              ENGINE_STATUS_LABEL: "engine status",
              ENGINE_STATUS_DESC_MSG:
                "this will raise an alert when the MEV engine status changes between ON or OFF.",
              PREVENTIVE_MAINTENANCE_LABEL: "preventive maintenance",
              PREVENTIVE_MAINTENANCE_DESC_MSG:
                "this will raise an alert if a MEV's mileage exceeds a pre-defined threshold. The mileage is captured from the position data sent by the vehicle, but the MEV scheduler allows the dispatcher to override this value to rectify any disparity between the MEV odometer and the GPS computed distance.",
              EMERGENCY_LABEL: "emergency",
              EMERGENCY_DESC_MSG:
                "this will allow the Field Operator to raise an emergency alert to inform Back End Operator of issues that may affect the route (like breakdown, traffic jam, road block, etc)",
              OUT_OF_RANGE_LABEL: "out of range",
              OUT_OF_RANGE_DESC_MSG:
                "this will raise an alert if any MEV/EHT has not reported any position status to the MEV scheduler for more than the specified duration",
              JOB_DELAY_LABEL: "job delay",
              JOB_DELAY_DESC_MSG:
                "this will raise an alert if MEV is predicted to arrive late at a job location. This delay is predicted based on an automatic geo-fence of a pre-defined distance and a specified time buffer against the estimated time of arrival.",
              JOB_MISSED_LABEL: "job missed",
              JOB_MISSED_DESC_MSG:
                "This will raise an alert if a MEV does not reach a job location and start the enforcement within job's time window.",
              RESPONSE_TIME_LABEL: "response time",
              RESPONSE_TIME_DESC_MSG:
                "(Only for urgent jobs) This will raise an alert if an urgent job is not served within the response time threshold.",
              NO_ALERTS_DEFINED: "no alerts rules exists",
              SELECT_ALL_LABEL: "select all",
              CREATE_JOB_FROM_JOB_TEMPLATE_LABEL: "Job Template Execution",
              CREATE_JOB_FROM_JOB_TEMPLATE_DESC_MSG: "This will enable the creation of the jobs from the latest Job template on daily basis."
            }
          },
          AUDIT_LOG: {
            FROM_DATE_LABEL: "from date",
            TO_DATE_LABEL: "to date",
            LOG_ID_LABEL: "log id",
            RECORD_ID_LABEL: "record id",
            JOB_ID_LABEL: "job id",
            UPDATED_BY_LABEL: "updated by",
            EVENT_TYPE_LABEL: "event type",
            LOAD_AUDIT_HISTORY_LABEL: "load audit logs",
            TABLE_NAME_LABEL: "table name",
            CREATED_DATE_LABEL: "date",
            CREATED_BY_LABEL: "created by",
            LOG_DETAILS_LABEL: "audit log details",
            FIELD_NAME_LABEL: "field name",
            PREV_VAL_NAME_LABEL: "previous value",
            NEW_VAL_NAME_LABEL: "new value",
            AUDIT_LOG_CHANGE_INFO_LABEL: "events",
            GO_BACK_LIST_VIEW_LABEL: "go back to list view",
            NO_LOG_AVAILABLE_MSG: "no logs are available for selected criteria"
          },
          STATUS_CODES: {
            JOB: {
              PENDING: "pending",
              ASSIGNED: "assigned",
              UNASSIGNED: "unassigned",
              COMPLETED: "completed",
              OPEN: "open",
              IN_PROGRESS: "in progress",
              CLOSED: "closed",
              CANCELLED: "cancelled",
              MISSED: "missed",
              EXPIRED: "expired",
              PROCESSING: "processing",
              PRIORITY: {
                HIGH: "high",
                MEDIUM: "medium",
                LOW: "low"
              },
              HEADERS: {
                PRIORITY: "priority",
                JOB_NO: "job no.",
                JOB_NAME: "job name",
                ZONE: "zone",
                LOCATION: "location",
                LOCATION_TYPE: "location type",
                ENFORCEMENT_PERIOD: "enforcement period",
                SCHEDULED_TIME: "scheduled time",
                PAIR: "pair",
                JOB_TYPE: "job type",
                START_TIME: "start time",
                JOB_STATUS: "status",
                DURATION: "duration",
                DRIVE_START: "drive start",
                ACTUAL_START: "actual start",
                ACTUAL_END: "actual end",
                JOB_ID: "job id",
                SCHEDULED_BY: "scheduled by",
                SCHEDULED_ON: "scheduled on",
                CANCELLED_BY: "cancelled by",
                CANCELLED_ON: "cancellled on",
                MISSED_ON: "missed on",
                EXPIRED_ON: "expired on"
              }
            },
            TASK: {}
          },
          MISC: {
            FIELD_OPERATOR_LABEL: "field operator",
            MEV_LABEL: "mev",
            EDIT: "edit",
            LAST_SEEN: "last seen",
            LAST_UPDATE: "last updated",
            CREATE: "create",
            UPDATE: "update",
            VIEW_ALL: "view all",
            VIEW_EVENT_LOG: "view event log",
            UNASSIGN_JOB: "unassign job",
            ASSIGN_JOB: "assign job",
            CANCEL_JOB: "cancel job",
            START_LABEL: "start",
            SAVE: "save",
            CANCEL: "cancel",
            CANCEL_OR_SKIP: "cancel or skip job",
            EVENT_LOG: "event log",
            DATE: "date",
            TIME: "time",
            EVENT: "event",
            SEARCH_WORKBENCH_PLACEHOLDER: "Search your workbench",
            START_DATE: "start date",
            MEV_NOTES: "mev notes",
            MAP_VIEW: "map view",
            SELECT: "select",
            TRIGGERED_BY: "triggered by",
            STATUS: "status",
            FIELD_OPERATOR: "field operator",
            SPEED: "speed (km/h)",
            SUBMIT: "submit",
            DELETE: "delete",
            LOAD_MORE: "load more",
            LOADING: "loading ...",
            DO_YOU_WANT_TO_CREATE_JOB_IN_THIS_LOCATION:
              "Do you want to create job in this location",
            DISABLE: "disable",
            ENABLE: "enable",
            CLOSE: "close",
            REMOVE: "remove",
            OK: "ok",
            PERMISSION_UPDATED_MSG:
              "your permission settings have been updated. Please re-login to continue browsing the application.",
            CREATE_JOB: "Create Job",
            GENERIC_ERROR_MESSAGE: "Unable to complete transaction. Please call Helpdesk.",
            DB_CONNECTION_ERROR_MESSAGE: "Unable to establish connection to database. Please call Helpdesk.",
            CLOSE_ALL: "close all"
          },
          SIDE_MENU: {
            USER: "users",
            DASHBOARD: "dashboard",
            REPORT: "reports",
            ASSET: "assets",
            ACTIVE_JOBS: "active jobs",
            CLOSED_JOBS: "closed jobs",
            SETTINGS: "settings",
            LIVEVIEW: "liveview",
            SPECIAL_EVENTS: "special events",
            HISTORY: "history",
            ENFORCEMENT_LOCATIONS: "visit frequency"
          },
          NON_JOB_FORM: {
            TEXT: {
              ASSET_TYPE_LABEL: "asset type",
              BRAND_LABEL: "brand",
              MODEL_LABEL: "model",
              COLOR_LABEL: "color",
              TRANSMISSION_TYPE_LABEL: "transmission type",
              MANUAL: "manual"
            },
            PICTURE: {
              LABEL: "profile picture",
              UPLOAD_LABEL: "upload picture",
              IDEAL_SIZE_LABEL: "Ideal size: 180 x 180 pixels",
              TYPE_LABEL: "JPG/JPEG only"
            },
            RADIO_BUTTONS: {
              STATUS_LABEL: "status",
              ACTIVE_LABEL: "Active",
              INACTIVE_LABEL: "Inactive"
            },
            NOTES: {
              MEV_LABEL: "mev notes",
              FIELD_OPERATOR_LABEL: "field operator notes",
              CANCEL_BUTTON: "cancel",
              ADD_NOTES: "add notes"
            }
          },
          JOB_FORM: {
            NEW_JOB: "new job",
            CREATE_JOB: "create job",
            UPLOAD_JOB: "upload",
            TRANSFER_JOB: "transfer",
            MANUAL_JOB: "manual",
            UPDATE_MANUAL_JOB: "edit manual job",
            DISPOSAL_JOB: "customer's disposal",
            MULTIPLE_JOB_TITLE: "multiple jobs",
            INDIVIDUAL_JOB_TITLE: "individual jobs",
            ENFORCEMENT_DETAILS: "enforcement details",
            CANCEL_CREATE_JOB_CONFIRMATION_MESSAGE:
              "are you sure you want to exit without creating job?",
            CANCEL_UPDATE_JOB_CONFIRMATION_MESSAGE:
              "are you sure you want to exit without updating job?",
            CONFIRM_TIMESLOT_DELETION_MESSAGE:
              "are you sure you want to delete this timeslot?",
            MAX_TIMESLOT_REACHED_MESSAGE:
              "you have reached maximum number of time slots",
            CANCEL_JOB_CREATION_MESSAGE:
              "are you sure you want to exit without creating job?",
            NO_NOTES_MESSAGE: "no notes to show",
            MAX_CHAR_LIMIT: "maximum character limit",
            DELETION_CONFIRMATION_MESSAGE:
              "are you sure you want to delete this note?",
            TEXT: {
              NAME_LABEL: "name",
              CODE_LABEL: "job code",
              DATE_LABEL: "date",
              TIME_LABEL: "time",
              JOB_NOTES_LABEL: "job notes",
              LOCATION_LABEL: "location",
              ENFORCEMENT_DATE_LABEL: "enforcement date",
              PRIORITY_LABEL: "priority",
              ENFORCEMENT_START_TIME_LABEL: "enforcement start time",
              ENFORCEMENT_END_TIME_LABEL: "enforcement end time",
              DURATION_LABEL: "duration",
              NEW_TIMEWINDOW: "new time window",
              ENTER_JOB_NAME: "enter job name",
              ENTER_JOB_CODE: "enter job code",
              REMARK_LABEL: "remark",
              ENTER_REMARK: "enter remark"
            },
            BUTTONS: {
              CREATE_JOB: "create job",
              UPDATE_JOB: "update job",
              NOTES: "notes"
            }
          },
          CALENDAR: {
            RESOURCE_LABEL: "resources",
            USAGE_LABEL: "usage",
            TOTAL_JOBS_LABEL: "total jobs",
            JOBS_LABEL: "job(s)",
            LOCK_LABEL: "lock?",
            UNASSIGNED_JOBS_LABEL: "unassigned jobs",
            SUMMARY_LABEL: "summary",
            NO_PAIRS_AVAILABLE_MESSAGE: "no pairs available",
            DRAG_DROP_ALLOWED_MESSAGE:
              "drag and drop unassigned jobs on field operator to assign them",
            MORE_LABEL: "more",
            MODE_LABEL: "mode",
            PLAN_LABEL: "plan",
            VIEW_LABEL: "view",
            UNDO_ALL: "undo all",
            CANCEL_AND_EXIT: "cancel and exit",
            SAVE: "save",
            LOCK_RESOURCE_TOOLTIP: "lock this resource",
            UNLOCK_RESOURCE_TOOLTIP: "unlock this resource",
            TOGGLE_MAP_VIEW: "toggle map view",
            TOGGLE_SUMMARY_VIEW: "toggle summary view",
            HINT_TEXT:
              "Click and drag at the pair's timeline to assign new job",
            MODAL: {
              EDIT_JOBS_CONFIRMATION_PART1:
                "we have detected that you tried to edit/create Jobs",
              EDIT_JOBS_CONFIRMATION_PART2:
                "you need to <strong>SWITCH TO PLAN MODE</strong> if you wish to make any edits",
              CREATE_JOB_CONFIRMATION: "do you want to create a new job?",
              CHANGE_MODE_CONFIRMATION_PART1:
                "we have detected that you tried to create Job by dragging",
              CHANGE_MODE_CONFIRMATION_PART2:
                "if you create one you will be <strong>SWITCH TO PLAN MODE</strong>",
              CANCEL_CONFIRMATION_PART1:
                "are you sure you want to exit Plan Mode without saving your changes?",
              CANCEL_CONFIRMATION_PART2:
                "Click on <strong>SWITCH TO VIEW MODE</strong> to proceed",
              UNDOALL_CONFIRMATION_MESSAGE:
                "Are you sure you want to undo all unsaved changes?",
              JOB_GET_LATEST_CONFIRMATION_PART:
                "There are some validation error do you want to reload the changes for those jobs?",
              CANT_CREATE_OR_ASSIGN_JOB_ON_PAST_DATE:
                "you can not create or assign job on past date",
              CANT_CREATE_OR_ASSIGN_JOB_ON_PAST_TIME:
                "this action is not allowed as it is before current time",
              CANT_CREATE_OR_ASSIGN_JOB_OUT_SIDE_OF_FO_WORKING_HOUR:
                "can not create or assign job outside of FO working hours",
              UNSAVED_CHANGES_LOST_MESSAGE:
                "all unsaved changes will be lost, are you sure to continue?",
              CANT_ASSIGN_JOB_OUTSIDE_ENFORCEMENT_WIN_OR_WORKING_HR:
                "You can't assign a job outside of enforcement window or FO working hours",
              CANT_ASSIGN_BREAK_OUTSIDE_WORKING_HR:
                "Break cannot be scheduled outside of the FO break window or working hours",
              CANT_DRAG_JOB_DIAGONALY: "you can't drag a job diagonally",
              RETURN_TO_PLAN_MODE_BTN_LABEL: "return to plan mode",
              SWITCH_TO_VIEW_MODE_BTN_LABEL: "switch to view mode",
              RETURN_TO_VIEW_MODE_BTN_LABEL: "return to view mode",
              CREATE_JOB_BTN_LABEL: "create job",
              BREAK_CANT_BE_REASSIGN_TO_ANOTHER_PAIR:
                "break time can't be reassign to another Pair",
              THERE_ARE_TIME_OVERLAPPED_JOBS: "There are time overlapped Jobs",
              JOBS_AND_MEV_ZONE_RESTRICTION:
                "this action is not allowed as the job does not belong to the pair zone",
              YOU_ARE_GOING_TO_REASSIGN_UNASSIGN_A_ASSIGNED_JOB:
                "You are going to Reassign / Unassign a Assigned Job",
              BREAK_DURATION_EDITED: "Break duration edited",
              JOB_TIMING_EDITED: "Job timing edited",
              THIS_JOB_HAS_BEEN_EDITED: "This Job has been edited",
              CLICK_TO_SEE_DETAILS: "Click to see details",
              SUCCESS_MODAL_MSG: "calendar updated successfully"
            },
            SUMMARY_FIELDS: {
              TOTAL_JOBS_LABEL: "total jobs",
              JOBS_UNSERVED_LABEL: "jobs unserved",
              SERVICE_TIME_COST_LABEL: "service time cost",
              JOBS_SCHEDULED_LABEL: "jobs scheduled",
              DRIVING_COST_LABEL: "driving cost",
              WAITING_COST_LABEL: "waiting cost",
              FIXED_COST_LABEL: "fixed cost",
              TOTAL_COST_LABEL: "total cost",
              TOTAL_DISTANCE_LABEL: "total distance",
              TOTAL_TIME_LABEL: "total time",
              TOTAL_NUMBER_OF_JOBS_LABEL: "total number of jobs",
              TOTAL_TRAVELLING_TIME_LABEL: "total travelling time",
              TOTAL_WAITING_TIME_LABEL: "total waiting time",
              TOTAL_USAGE_LABEL: "total usage"
            }
          },
          CREATE_LOCATION: {
            MODAL: {
              LOCATION_BOUNDARY_EXCEPTION_MSG:
                "you can not create location outside of singapore"
            }
          },
          OPTIMIZE_JOBS: {
            AUTO_SCHEDULED: "auto scheduled",
            OPTIMISE_JOBS_LABEL: "optimise jobs",
            OPTIMIZE_JOBS_TAB_LABEL: "perform optimisation",
            HISTORY_TAB_LABEL: "optimisation history",
            DATE_RANGE_LABEL: "select date range",
            TO_LABEL: "to",
            FROM_LABEL: "from",
            GET_FILTERED_RESOURCES_BUTTON: "go",
            PREV_LABEL: "prev",
            CHOOSE_DATE_RESOURCE_LABEL: "choose date and resource",
            AUTO_SCHEDULE_BTN_LABEL: "optimise",
            CHANGE_PRIORITY_LABEL: "change priority",
            LOCK_LABEL: "lock",
            UNLOCK_LABEL: "unlock",
            CANCEL_LABEL: "cancel",
            PRIORITY_HIGH_LABEL: "high",
            PRIORITY_MEDIUM_LABEL: "medium",
            PRIORITY_LOW_LABEL: "low",
            INVALID_DATE_RANGE: "the date range cannot not be greater than ",
            INVALID_DATE_FORMAT: "invalid date format",
            PAST_DATE_SELECTION_MSG:
              "only dates 48 hours from now can be selected",
            NEXT_LABEL: "next :",
            SELECT_JOBS_LABEL: "select jobs",
            NO_PAIRS_AVAIALBLE_MSG: "no available pairs in selected date range",
            NO_JOBS_AVAIALBLE_MSG:
              "there are no jobs for the selected date. Please create the jobs first before performing optimisation",
            PROCESSING_JOBS_LABEL: "currently processing jobs",
            PROCESSED_JOBS_LABEL: "processed jobs",
            ASSIGNED_JOBS_LABEL: "assigned jobs",
            UNASSIGNED_JOBS_LABEL: "unassigned jobs",
            FETCH_REASON_LABEL: "fetch reason",
            MODAL: {
              CHANGE_PRIORITY_HEADER: "change priority",
              CHANGE_LOCK_HEADER: "lock",
              CHANGE_UNLOCK_HEADER: "unlock",
              CHANGE_CANCEL_HEADER: "cancel",
              CHANGE_OPTIMIZE_HEADER: "optimise",
              CHANGE_PRIORITY_CONFIRMATION_PART1:
                "are you sure to change priority to",
              CHANGE_PRIORITY_CONFIRMATION_PART2: "for selected jobs?",
              LOCK_JOBS_CONFIRMATION_MSG:
                "are you sure to lock the selected jobs?",
              UNLOCK_JOBS_CONFIRMATION_MSG:
                "are you sure to unlock the selected jobs?",
              CANCEL_JOBS_CONFIRMATION_MSG:
                "are you sure to cancel the selected jobs?",
              AUTOSCHEDULE_WITH_SELECTED_JOBS_CONFIRMATION_MSG:
                "we have detected some selected jobs, do you want to perform any batch action?",
              AUTOSCHEDULE_CONFIRMATION_MSG:
                "all jobs will be sent for auto-scheduling, are you sure you want to continue?",
              JOBS_LOCKED_SUCCESS_MSG: "job(s) locked successfully",
              JOBS_UNLOCKED_SUCCESS_MSG: "job(s) unlocked successfully",
              JOBS_CANCELLED_SUCCESS_MSG: "job(s) cancelled successfully",
              SELECT_DATES_VALIDATION_MSG:
                "please select enforcement start and end dates",
              TOTAL_ERROR_JOBS_COUNT_MSG: "total error job count",
              TOTAL_SUCCESS_JOBS_COUNT_MSG: "total success job count",
              FOLLOWING_JOBS_HAVE_ERROR_MSG: "following job(s) have error :",
              PRIORITY_CHANGE_SUCCESS_MSG:
                "Job priority updated successfully to ",
              INVALID_SELECTION: "invalid selection",
              ALL_LOCKED_JOBS_MSG:
                "optimisation can't be performed as all the jobs are in locked status"
            },
            HEADERS: {
              PRIORITY: "priority",
              JOB_NO: "job no.",
              JOB_NAME: "job name",
              LOCATION: "location",
              ENFORCEMENT_PERIOD: "enforcement period",
              SCHEDULED_TIME: "scheduled time",
              PAIR: "pair",
              JOB_STATUS: "status",
              JOB_ID: "job id",
              LOCK_STATE: "lock state",
              ZONE: "zone",
              REQ_ID: "request id",
              LIST_OF_JOBS: "list of job ids",
              STATUS: "status",
              REASON: "reason"
            }
          },
          JOB_UPLOAD: {
            UNHANDLED_UPLOAD_JOBS_LABEL: "unhandled upload job request(s)",
            UNHANDLED_UPLOAD_JOB_TEMPLATE_LABEL:
              "unhandled upload job template request(s)",
            REQUEST_ID_LABEL: "request id",
            FILE_NAME_LABEL: "file name",
            TIMESTAMP_LABEL: "timestamp",
            NAME_LABEL: "name",
            ENFORCEMENT_DATE_LABEL: "enforcement date",
            ENFORCEMENT_PERIOD_SLOT_1_LABEL: "enforcement period 1",
            ENFORCEMENT_PERIOD_SLOT_2_LABEL: "enforcement period 2",
            ENFORCEMENT_PERIOD_SLOT_3_LABEL: "enforcement period 3",
            DURATION_LABEL: "duration",
            LOCATION_TYPE_LABEL: "location type",
            LOCATION_CODE_LABEL: "location code",
            LAT_LABEL: "latitude",
            LON_LABEL: "longitude",
            AGENCY_LABEL: "agency",
            JOBS_UPLOAD_TEXT: "upload jobs",
            MULTIPLE_JOB_CREATION_WARNING_MESSAGE:
              "Warning! Rows with missing or invalid data must be filled with valid inputs.",
            MULTIPLE_JOB_CREATION_ERRONOUS_COLUMNS_MESSAGE:
              "following columns have error(s)",
            UPLOAD_FILE_INCORRECT_FORMAT_ALERT_MESSAGE:
              "please try to upload only csv or excel files",
            UPLOAD_FILE_NO_DATA_MESSAGE: "uploaded file has no data to display",
            UPLOAD_FILE_FAILED_MESSAGE:
              "sorry, the file uploading failed! Please try again.",
            DOWNLOAD_TEMPLATE_FILE_FAILED_MESSAGE:
              "some error occured in downloading the template file",
            MULTIPLE_JOBS_CREATION_SUCCESS_MESSAGE:
              "jobs have been created successfully",
            MULTIPLE_JOBS_CREATION_ERROR_MESSAGE:
              "error occured while creating multiple jobs",
            DELETION_SUCCESS_MESSAGE:
              "are you sure you want to delete this job?",
            UPLOAD_FILE_NAME_LABEL: "selected file",
            LOCATION_LABEL: "location",
            PRIORITY_LABEL: "priority",
            SAVE_TEMPLATE: "save as template",
            UPLOAD_FILE_BUTTON: "upload",
            SUPPORTED_DATE_FORMAT_MSG:
              "supported date format is: YYYY-MM-DD, e.g - for 1st February 2018, use 2018-02-01",
            UPLOAD_MULTIPLE_JOBS_BUTTON: "confirm jobs creation",
            UPLOAD_JOBS_TEMPLATE_BUTTON: "upload job template",
            BROWSE_FILE_BUTTON: "browse",
            CLICK_HERE_TO_DOWNLOAD_LABEL: "click here to download a",
            MAX_JOB_NUMBER_LABEL: "Maximum number of jobs allowed is 500.",
            UPLOAD_JOBS_LABEL: "upload jobs",
            UPLOAD_JOB_TEMPLATE_LABEL: "upload job template",
            UNHANDLED_JOB_REQ_LABEL: "unhandled job requests",
            DELETION_UNHANDLED_REQ_CONFIRMATION_MESSAGE:
              "are you sure you want to delete this request?",
            ERROR_DELETION_UNHANDLED_MESSAGE:
              "error in deleting unhandled request",
            CLICK_HERE_TO_DOWNLOAD_EXISTING_LABEL:
              "click here to download existing template in ",
            LOCATION_TYPE_HEADER_HOVER_MSG:
              "<p>Please input Location Type if you are using the Location Code</p>",
            LATITUDE_HEADER_HOVER_MSG:
              "<p>Please input Latitude if you are using the Longitude</p>",
            MULTIPLE_JOB_UPLOAD_SCHEDULED:
              "your multiple job upload request is scheduled for processing. You will receive a notification once it's processed.",
            MULTIPLE_JOB_TEMPLATE_SCHEDULED:
              "your multiple job template upload request is scheduled for processing. You will receive a notification once it's processed.",
            FETCH_ERROR_MESSAGE: "unable to fetch info",
            VALIDATED_FILE_ERROR_MESSAGE:
              "sorry, following error(s) occured during uploaded file validation",
            FILE_UPLOAD_MESSAGE: "No file is selected to upload.",
            ERROR: {
              GENERIC_MSG: "<p>Please edit and fill a valid value</p>",
              DEPENDENT_FIELD_GENERIC_MSG:
                "<p>Either valid input of Location type, Location code or Latitude, Longitude is required</p><p>Latitude range: -90 to 90, Longitude range: -180 to 180</p>",
              TIMEFIELDS_MSG:
                "<p>Please edit and fill a valid enforcement period (Format is: HH:MM).</p><p> If enforcement date is today, please make sure time fields are greater than current time.</p>",
              ENFORCEMENT_DATE_FIELD_MSG:
                "<p>Please edit and fill a valid enforcement date, which is not earlier than current date.</p><p>Expected format is: YYYY-MM-DD</p>",
              DURATION_FIELD_MSG:
                "<p>Please edit and fill a valid duration.</p><p>Please make sure duration falls within enforcement period(S), if any</p>"
            }
          },
          ASSIGN_JOB_FORM: {
            ASSIGN_NOW_LABEL: "assign now",
            ASSIGN_PAIR_LABEL: "assign pair",
            ASSIGN_JOB_LABEL: "assign job",
            ENFORCEMENT_DATE_LABEL: "enforcement date",
            TIME_WINDOW_LABEL: "time window",
            JOB_PRIORITY_LABEL: "priority",
            DURATION_LABEL: "duration",
            STATUS_LABEL: "status",
            LOCATION_LABEL: "location",
            NOTES_LABEL: "notes",
            ASSIGNMENT_METHOD_LABEL: "assignment method",
            JOB_LABEL: "job",
            AUTOSCHEDULE_MODE_PREF_LABEL:
              "choose auto-schedule mode preference",
            AUTOSCHEDULE_RESULTS_LABEL: "auto-schedule results",
            NO_NEAREST_ASSET_RESULTS_LABEL:
              "sorry! No nearest asset found to complete this job in the provided time window(s).",
            NO_NEAREST_ASSET_RESULTS_BTN_LABEL: "go back",
            AUTOSCHEDULE_CONFLICT_LABEL: "conflicted jobs",
            NO_AVAILABLE_PAIRS: "no available pairs to auto-schedule",
            TEXT: {
              NAME_LABEL: "name",
              MANUAL_LABEL: "manual",
              AUTO_SCHEDULE_LABEL: "auto-schedule",
              SELECT_PAIR_LABEL: "select pair",
              AVAILABLE_PAIR_LABEL: "available pair",
              SCHEDULED_TIME_LABEL: "scheduled time",
              INVALID_TIME_FORMAT: "invalid time format",
              CANT_SCHEDULE_BEFORE_CURRENT_TIME:
                "can't schedule before current time",
              RESCHEDULE_LABEL: "reschedule",
              FIT_IN_EXISTING_LABEL: "fit in existing schedule",
              FIT_IN_ASSETS_LABEL: "fit in asset's schedule",
              FIND_NEAREST_ASSETS_LABEL: "find nearest assets"
            },
            ASSIGN_BTN_TEXT: "assign",
            CANCEL_BTN_TEXT: "cancel",
            AUTOSCHEDULE_BTN_TEXT: "auto-schedule",
            CANCEL_JOB_CONFIRMATION_MSG:
              "are you sure you want to cancel selected jobs?",
            UNASSIGN_JOB_CONFIRMATION_MSG:
              "are you sure you want to unassign selected jobs?",
            ID_NAME: "id",
            JOB_NAME: "name"
          },
          TAGS: {
            MANAGE_LABEL: "manage",
            SAVE_TAG_BUTTON: "save",
            CANCEL_EDIT_TAG_BUTTON: "cancel",
            ENTER_NAME_LABEL: "enter name",
            ADD_NEW_TAG_LABEL: "add",
            CANCEL_ADD_NEW_TAG_LABEL: "cancel",
            MANAGE_GROUP: "manage group"
          },
          LOCATION: {
            NEW_LOCATION_LABEL: "new location",
            NAME_LABEL: "name",
            LATITUDE_LABEL: "latitude",
            LONGITUDE_LABEL: "longitude",
            SHOW_ON_MAP_LABEL: "show on map",
            CREATE_LOCATION_LABEL: "create location"
          },
          DASHBOARD: {
            DASHBOARD: "dashboard",
            NO_DATA_PRESENT: "no data present",
            TODAYS_ENFORCEMENT_JOBS: "today's enforcement jobs",
            TODAYS_URGENT_JOBS: "today's urgent jobs",
            ASSIGNMENT: "assignment",
            OPERATION: "operation",
            TODAYS_SCHEDULE: "today's schedule",
            FLEET_STATUS: "fleet status",
            DRIVE_SUMMARY: "drive summary",
            FLEET_ALERTS: "alerts",
            RESPONSE_TIME: "response time",
            URGENT_JOBS: "urgent jobs",
            URGENT_JOB_LOCATIONS: "urgent job locations",
            DISTANCE: "Distance",
            TIME_TAKEN: "Time Spent",
            IDLING: "idling",
            OVERSPEEDING: "overspeeding",
            FAULTY_EQUIPMENT: "faulty equipment",
            EMERGENCY: "emergency",
            ENGINE_ON_OFF: "engine on/off",
            MAINTENANCE: "maintenance",
            OUT_OF_RANGE: "out of range"
          },
          JOBS_TABS: {
            LIST_VIEW: "list view",
            CALENDAR_VIEW: "calendar view",
            MAP_VIEW: "map view",
            OPTIMISE_JOBS_VIEW: "optimise jobs view"
          },
          REPORT: {
            HEADERS: {
              REPORTS: "reports",
              NAME_LABEL: "name",
              DATE_GENERATED_LABEL: "date generated",
              DATE_RANGE_LABEL: "date range",
              TYPE_LABEL: "type",
              FILE_SIZE_LABEL: "file size",
              SCOPE_LABEL: "scope"
            },
            STORED_REPORTS: {
              TITLE: "stored reports",
              DOWNLOAD_CSV_LABEL: "download in csv",
              VIEW_PDF_LABEL: "view in pdf",
              DELETE_REPORT_LABEL: "delete report",
              DELETE_REPORT_CONFIRMATION_MSG:
                "are you sure you want to delete this report?",
              DELETE_REPORT_SUCCESS_MSG: "report has been deleted successfully",
              BUTTONS: {
                GENERATE_NEW_REPORT: "generate new report"
              }
            },
            GENERATE_NEW_REPORT: {
              TITLE: "generate new report",
              REPORT_TYPE_LABEL: "report type",
              SELECTION_CRITERION_LABEL: "selection criterion",
              DATE_RANGE_LABEL: "date range",
              TO_LABEL: "to",
              SORTING_CRITERION_LABEL: "sorting criterion",
              ADDITIONAL_SELECTION_CRITERION_LABEL:
                "additional selection criterion",
              DROPDOWN: {
                REPORT_TYPE_MSG: "select report type",
                SELECTION_CRITERION_MSG: "select selection criterion",
                SORTING_CRITERION_MSG: "select sorting criterion",
                ADD_SELECTION_CRITERION_MSG:
                  "select additional selection criterion",
                SORT_TYPE_MSG: "select sort type"
              },
              BUTTONS: {
                GENERATE: "generate"
              }
            }
          },
          CASE_SENSITIVE_TEXT: {
            SELECT_FIELD_OPERATOR_AND_MEV_PAIR:
              "Select field operator & mev pair",
            THIS_DROPDOWN_LIST_IS_EMPTY: "This dropdown list is empty",
            CLICK_TO_SELECT: "Click to select",
            PLEASE_CHECK_YOUR_EMAIL_TO_RESET_YOUR_PASSWORD:
              "Please check your email to reset your password",
            INPUT_VALUE_DOES_NOT_EXIST: "Input value does not exist",
            INVALID_RESET_PASSWORD_TOKEN: "Invalid reset password token!",
            DATE_TIME_EITHER_INVALID_OR_EMPTY:
              "Date time either invalid or empty",
            CANCELLED_JOBS_CANNOT_BE_REOPEN:
              "Cancelled jobs cannot be re-opened"
          },
          LIVEVIEW: {
            DVPONLINE: "Online",
            DVPOFFLINE: "Offline",
            LAST_RECIVED: "Last received"
          },
          EVENT_LOG: {
            NO_LOCATION: "No location data received from device"
          },
          ASSETS: {
            MEV: {
              MEV_LABEL: "mev",
              PLATE_NUMBER_LABEL: "plate number",
              MILEAGE_LABEL: "mileage (km)",
              MEV_GROUPS_LABEL: "mev group(s)",
              CURRENT_SPEED_LABEL: "current speed",
              MAX_SPEED_LABEL: "max speed",
              BEARING_LABEL: "bearing",
              ENGINE_STATUS_LABEL: "engine status",
              VEHICLE_STATE_LABEL: "vehicle state",
              BRAND_LABEL: "brand",
              MODEL_LABEL: "model",
              MEV_POOLS_LABEL: "mev pool(s)",
              PAIRED_FIELD_OPERATORS_LABEL: "paired field operator(s)",
              FIXED_COST_LABEL: "fixed cost",
              HOURLY_COST_LABEL: "hourly cost",
              PER_KM_COST_LABEL: "per km. cost",
              UPDATE_MEV: "update mev",
              EDIT_MEV: "edit mev",
              SUBMIT_MEV: "submit mev"
            },
            FIELD_OPERATOR: {
              FIELD_OPERATOR_LABEL: "field operator",
              FIELD_OPERATOR_SHORT_LABEL: "fo",
              FIELD_OPERATOR_PLURAL_LABEL: "field operator(s)",
              LICENSE_NUMBER_LABEL: "licence number",
              ROLE_LABEL: "role",
              OPERATOR_LABEL: "operator",
              DRIVER_LABEL: "driver",
              WORKING_HOURS_LABEL: "Operating hours",
              PHONE_NUMBER_LABEL: "phone number",
              START_TIME_LABEL: "start time",
              END_TIME_LABEL: "end time",
              BREAK_START_LABEL: "break start",
              BREAK_END_LABEL: "break end",
              BREAK_DURATION_LABEL: "break duration",
              BREAK_DURATION_IN_MINS_LABEL: "break duration (in mins)",
              UPDATE_FIELD_OPERATOR: "update field operator",
              EDIT_FIELD_OPERATOR: "edit field operator",
              SUBMIT_FIELD_OPERATOR: "submit field operator",
              HOUR_LABEL: "(in 24H HH:MM)"
            },
            EHT: {
              EHT_LABEL: "eht",
              UPDATE_EHT: "update eht",
              EDIT_EHT: "edit eht",
              SUBMIT_EHT: "submit eht"
            },
            PAIR: {
              PAIR_LABEL: "pair",
              NEW_PAIR_LABEL: "new pair",
              EDIT_PAIR_LABEL: "edit pair",
              CONFLICTING_PAIRS_LABEL: "conflicting pairs",
              SELECT_MEV_FIELD_OPERATOR_TO_PAIR:
                "select mev and field operator to pair",
              SELECT_MEV_TO_VIEW_DETAILS: "select mev to view details",
              SELECT_FIELD_OPERATOR_TO_VIEW_DETAILS:
                "select field operator to view details",
              SELECT_MEV: "select mev to view details",
              SELECT_FIELD_OPERATOR: "select field operator to view details",
              DELETION_CONFIRMATION_MESSAGE:
                "are you sure you want to delete this pair?",
              DELETION_CONFIRMATION_SUB_MESSAGE:
                "this will unassign any jobs scheduled for this pair.",
              UPDATE_SUCCESS_MESSAGE: "pair updated successfully",
              DELETION_SUCCESS_MESSAGE: "the pair was successfully deleted",
              PAIR_DELETION_CONFIRMATION_MESSAGE:
                "are you sure you want to delete this pair?"
            },
            ZONES: {
              NEW_ZONE_LABEL: "new zone",
              NEW_ZONE: "+ new zone",
              UPDATE_ZONE: "update zone",
              ZONE_LABEL: "zone",
              NAME_LABEL: "name",
              DESCRIPTION_LABEL: "description",
              DRAW_ZONE_LABEL: "draw zone",
              ENTER_ZONE_NAME: "enter zone name",
              ENTER_ZONE_DESC: "enter zone description",
              DRAW_ZONE_SHAPE_ON_THE_MAP: "please draw zone shape on the map",
              SELECT_ZONE_LABEL: "select zone"
            },
            MISC: {
              ADD_NEW_NOTES_LABEL: "add new note",
              STATUS_LABEL: "status",
              NAME_LABEL: "name",
              BASE_LABEL: "base",
              ZONE_LABEL: "zone",
              BASE_LOCATION_LABEL: "base location",
              START_DATE_LABEL: "start date",
              END_DATE_LABEL: "end date",
              CREATION_DATE_LABEL: "creation date",
              HEALTH_STATUS_LABEL: "health status",
              CURRENT_POSITION_LABEL: "current position",
              LAST_ONLINE_LABEL: "last position received",
              NOTES_LABEL: "notes",
              VIEW_MORE: "view more",
              NEW_NOTES_LABEL: "new note",
              ADD_NOTE_LABEL: "add note",
              AVAILABLE_STATUS: "available",
              UNAVAILABLE_STATUS: "unavailable",
              OK_STATUS: "okay",
              NOK_STATUS: "not okay",
              IDLE_STATUS: "idle",
              ONLINE_STATUS: "online",
              OFFLINE_STATUS: "offline",
              UNAVAILABILITY_START_DATE_LABEL: "unavailability start date",
              UNAVAILABILITY_END_DATE_LABEL: "unavailability end date",
              AVAILABILITY_LABEL: "effective period",
              CONTRACTOR_LABEL: "contractor",
              CONTRACTOR_NUMBER_LABEL: "contractor no.",
              CONTRACT_START_LABEL: "contract start",
              CONTRACT_END_LABEL: "contract end",
              CONTRACT_PERIOD_LABEL: "contract period",
              CONTRACT_SUPERVISOR_LABEL: "contract supervisor",
              CONTRACT_SUPERVISOR_PHONE_NUMBER_LABEL: "contract supervisor no.",
              PICTURE_LABEL: "picture",
              BASE_LOCATION_INPUT_PLACEHOLDER: "enter base location",
              SEARCH_LOCATION_PLACEHOLDER: "search location",
              CANCEL_LABEL: "cancel",
              FORM_CANCELLATION_CONFIRMATION_MESSAGE:
                "all unsaved changes will be lost. Are you sure you want to exit this form?",
              CONFIRMATION_MSG: "are you sure you want to continue?",
              TAB_CANCELLATION_CONFIRMATION_MESSAGE:
                "all unsaved changes will be lost. Are you sure you want to exit this tab?",
              ERROR_MSG: "following error(s) have occured :",
              NEW_LOCATION: "+ new location",
              NEW: "new"
            },
            TAGS: {
              MEV_GROUPS_LABEL: "mev groups",
              EHT_GROUPS_LABEL: "eht groups"
            }
          },
          HISTORY: {
            TRACKING: {
              TRACKING_HISTORY: "tracking history",
              TRACKING_HISTORY_DETAILS_LABEL: "tracking history details",
              TOGGLE_TRACKING_SUMMARY_LABEL: "toggle summary view",
              TRACKING_LABEL: "tracking",
              DATE_LABEL: "date",
              ASSET_TYPE_LABEL: "asset type",
              GROUP_LABEL: "group",
              ASSET_LABEL: "assets",
              ASSET_TRACK_START_TIME_LABEL: "asset track start time",
              ASSET_TRACK_END_TIME_LABEL: "asset track end time",
              TOTAL_EFFECTIVE_DURATION_LABEL: "total effective duration",
              EFFECTIVE_TRACK_SUMMARY_LABEL: "effective track summary",
              TOTAL_DISTANCE_LABEL: "total distance",
              SPEED_LABEL: "speed",
              ALERTS_GENERATED_LABEL: "alerts generated",
              MEV_LABEL: "MEV",
              JOBS_SUMMARY_LABEL: "jobs summary",
              FO_LISTS_LABEL: "FO Lists",
              TOTAL_JOBS_LABEL: "total jobs",
              IN_PROGRESS_JOBS_LABEL: "in progress jobs",
              COMPLETED_JOBS_LABEL: "completed jobs",
              MISSED_JOBS_LABEL: "missed jobs",
              VIEW_JOBS_LIST: "view jobs list",
              VIEW_ALERT_LIST: "view alert list",
              TRACK_DETAILS_LABEL: "track details",
              TRACK_ID_LABEL: "track ID",
              START_LABEL: "start",
              END_LABEL: "end",
              DURATION_LABEL: "duration",
              DISTANCE_LABEL: "distance",
              FIELD_OFFICER_LABEL: "field officer",
              LOAD_HISTORY: "Load History",
              EXPORT_HISTORY: "export history",
              TIME_LABEL: "time",
              LAT_LABEL: "lat",
              LON_LABEL: "lon",
              SLOWEST_LABEL: "slow",
              MEDIUM_LABEL: "medium",
              FASTEST_LABEL: "fast",
              TRACK_DETAILS_INFO_MSG:
                "select a track from the map to view details",
              UNPAIRED_FO_LABEL: "unpaired FO"
            },
            JOBS: {
              JOB_HISTORY: "job history",
              JOBS_LABEL: "jobs",
              JOB_HISTORY_DETAILS_LABEL: "job history details",
              STATUS_LABEL: "status",
              DURATION_LABEL: "duration",
              DISTANCE_LABEL: "distance",
              LOCATION_LABEL: "location",
              DRIVER_START_LABEL: "driver start",
              DRIVER_ARRIVED_LABEL: "driver arrived",
              ENFORCEMENT_PERIOD_LABEL: "enforcement period",
              ENFORCEMENT_START_LABEL: "enforcement start",
              ENFORCEMENT_END_LABEL: "enforcement end",
              MEV_LABEL: "mev",
              FIELD_OFFICER_LABEL: "field officer",
              START_DATE_LABEL: "start date",
              END_DATE_LABEL: "end date",
              JOB_TYPE_LABEL: "job type",
              VIOLATION_SEVERITY_LABEL: "violation severity",
              VIOLATION_TYPE_LABEL: "violation Type",
              LOCATION_TYPE_LABEL: "location Type",
              ASSET_TYPE_LABEL: "asset type",
              ASSET_LABEL: "asset",
              LOAD_JOBS: "load jobs"
            },
            JOB_LIST: {
              JOB_LIST: "job list",
              JOB_ID_LABEL: "job id",
              JOB_NAME_LABEL: "job name",
              LOCATION_LABEL: "location"
            }
          },
          SPECIAL_EVENTS: {
            SPECIAL_EVENTS_LABEL: "special events",
            CREATE_SPECIAL_EVENT_LABEL: "create special event",
            SPECIAL_EVENT_LABEL: "special event",
            NEW_SPECIAL_EVENT: "new special event",
            EDIT_SPECIAL_EVENT: "edit special event",
            EVENT_ID_LABEL: "event id",
            EVENT_NAME_LABEL: "event name",
            EVENT_TYPE_LABEL: "event type",
            ADDRESS_LABEL: "address",
            ACTIVE_PERIOD_LABEL: "active period",
            ACTIVE_PERIOD_TIME_LABEL: "active time",
            START_DATE_LABEL: "start date",
            END_DATE_LABEL: "end date",
            START_TIME_LABEL: "start time",
            END_TIME_LABEL: "end time",
            REMARKS_LABEL: "remarks",
            ACTIVE_DAYS_LABEL: "active days",
            GEOMETRY_REQUIRED_NOTIFICATION: "geometry required",
            DELETION_CONFIRMATION_MESSAGE:
              "are you sure you want to delete this special event?",
            DELETION_SUCCESS_MESSAGE:
              "the special event was deleted successfully",
            FORM_CANCELLATION_CONFIRMATION_MESSAGE:
              "are you sure you want to exit this form?",
            ACTIVE_DAYS_DOES_NOT_BELONG_TO_SELECTED_DATE_RANGE:
              "active days does not belong to selected date range",
            CLEAR: "clear"
          },
          ENFORCEMENT_LOCATIONS: {
            ENFORCEMENT_LOCATIONS_HEADER: "enforcement locations",
            LOCATION_ID_LABEL: "location id",
            ADDRESS_LABEL: "address",
            NAME_LABEL: "name",
            LOCATION_TYPE_LABEL: "location type",
            LATITUDE_LABEL: "latitude",
            LONGITUDE_LABEL: "longitude",
            CARPARK_CODE_LABEL: "code",
            VISIT_SLOT_1_LABEL: "visit slot 1 (frequency)",
            VISIT_SLOT_2_LABEL: "visit slot 2 (frequency)",
            VISIT_SLOT_3_LABEL: "visit slot 3 (frequency)",
            ENFORCEMENT_DAYS_LABEL: "enforcement days",
            CARPARK_ENF_WINDOWS_LABEL: "car park enforcement windows",
            VISIT_WINDOW_LABEL: "visit windows",
            VISIT_FREQ_LABEL: "visit frequency",
            UPDATE_REGULAR_ENF_LOCATION_HEADER: "update regular job car parks",
            REP_AUTOMATIC_JOB_CONFIGURATION: "REP automatic job configuration",
            CONFIRMATION_MODAL_MSG:
              "all selected car parks will be updated. Are you sure you want to continue?",
            SUCCESS_MODAL_MSG: "car parks list updated successfully",
            EEP_CARPARK_CONFIRMATION_MSG: "is this an EEP Carpark ?",
            EEP_CARPARK_DISPLAY_TEXT: 'EEP Car Park',
            EEP_CARPARK_CODE_INPUT_PLACEHOLDER: 'Enter EEP Car Park Code between 1 and 65,535 *',
            EEP_CODE_ERROR_MSG: "Enter a Valid EEP Car Park Code between 1 and 65,535"
          },
          SSO_LOGIN: {
            AUTHENTICATING: "authenticating",
            AUTHENTICATED: "authenticated !"
          },
          COMMON: {
            TODAY_LABEL: "today",
            DAY_LABEL: "day",
            DAYS: {
              MONDAY_SHORT_LABEL: "mon",
              MONDAY_FULL_LABEL: "monday",
              TUESDAY_SHORT_LABEL: "tue",
              TUESDAY_FULL_LABEL: "tuesday",
              WEDNESDAY_SHORT_LABEL: "wed",
              WEDNESDAY_FULL_LABEL: "wednesday",
              THURSDAY_SHORT_LABEL: "thu",
              THURSDAY_FULL_LABEL: "thursday",
              FRIDAY_SHORT_LABEL: "fri",
              FRIDAY_FULL_LABEL: "friday",
              SATURDAY_SHORT_LABEL: "sat",
              SATURDAY_FULL_LABEL: "saturday",
              SUNDAY_SHORT_LABEL: "sun",
              SUNDAY_FULL_LABEL: "sunday"
            },
            ACTIONS: {
              ACTIONS: "actions",
              NEW: "new",
              CREATE: "create",
              EDIT: "edit",
              UPDATE: "update",
              SUBMIT: "submit",
              VIEW: "view",
              PAIR: "pair",
              CONFIRM_AND_SAVE: "confirm and save",
              CANCEL: "cancel",
              CREATE_NEW: "create new",
              RESET: "reset",
              YES: "yes",
              NO: "no",
              SAVE: "save"
            }
          }
        };
      }

      return service;
    }
  }
})();
