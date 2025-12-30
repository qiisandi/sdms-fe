(function () {
  "use strict";

  angular.module("core").service("httpRequestService", httpRequestService);

  httpRequestService.$inject = [
    "logHelper",
    "Upload",
    "$timeout",
    "$state",
    "$http",
    "$cookies",
    "commonService",
    "sessionService",
    "translationHelper",
    "$translate"
  ];

  function httpRequestService(
    logHelper,
    Upload,
    $timeout,
    $state,
    $http,
    $cookies,
    commonService,
    sessionService,
    translationHelper,
    $translate
  ) {
    var service = this;
    service.http = http;

    /* ======================================== Var ==================================================== */
    service.misc = {};
    service.apiBaseUrl = SDMS.apiBaseUrl + "/api/v1/";
    var logSvc = logHelper;

    var apiObj = {
      create_tag: {
        verb: "POST",
        url: "tags"
      },
      update_tag: {
        verb: "PUT",
        url: "tags"
      },
      delete_tag: {
        verb: "DELETE",
        url: "tags"
      },
      get_tags: {
        verb: "GET",
        url: "tags"
      },
      add_note: {
        verb: "POST",
        url: "notes"
      },
      update_note: {
        verb: "PUT",
        url: "notes"
      },
      delete_note: {
        verb: "DELETE",
        url: "notes"
      },
      get_field_operators: {
        verb: "GET",
        url: "field_operators"
      },
      get_this_field_operator: {
        verb: "GET",
        url: "field_operators"
      },
      get_this_field_operator_jobs: {
        verb: "GET",
        url: "field_operators",
        nextUrlPart: "all_jobs"
      },
      update_field_operator: {
        verb: "PUT",
        url: "field_operators"
      },
      get_mevs: {
        verb: "GET",
        url: "mevs"
      },
      get_this_mev: {
        verb: "GET",
        url: "mevs"
      },
      get_this_mev_jobs: {
        verb: "GET",
        url: "mevs",
        nextUrlPart: "all_jobs"
      },
      update_mev: {
        verb: "PUT",
        url: "mevs"
      },
      get_ehts: {
        verb: "GET",
        url: "ehts"
      },
      get_this_eht: {
        verb: "GET",
        url: "ehts"
      },
      get_this_eht_jobs: {
        verb: "GET",
        url: "ehts",
        nextUrlPart: "all_jobs"
      },
      update_eht: {
        verb: "PUT",
        url: "ehts"
      },
      get_pairs: {
        verb: "GET",
        url: "pairs"
      },
      get_this_pair: {
        verb: "GET",
        url: "pairs"
      },
      create_pair: {
        verb: "POST",
        url: "pairs"
      },
      delete_pair: {
        verb: "DELETE",
        url: "pairs"
      },
      update_pair: {
        verb: "PUT",
        url: "pairs"
      },
      check_pair_conflict: {
        verb: "POST",
        url: "pairs/check_conflict"
      },
      pair_batch_update: {
        verb: "PUT",
        url: "pairs/batch_update"
      },
      get_special_events: {
        verb: "GET",
        url: "special_events"
      },
      get_this_special_event: {
        verb: "GET",
        url: "special_events"
      },
      create_special_event: {
        verb: "POST",
        url: "special_events"
      },
      update_special_event: {
        verb: "PUT",
        url: "special_events"
      },
      delete_special_event: {
        verb: "DELETE",
        url: "special_events"
      },
      get_jobs: {
        verb: "GET",
        url: "jobs"
      },
      get_unassign_jobs_calendar_view: {
        verb: "GET",
        url: "jobs/calendar_view/unassigned"
      },
      get_calendar_resources: {
        verb: "GET",
        url: "pairs/calendar_view"
      },
      get_this_job: {
        verb: "GET",
        url: "jobs"
      },
      update_job_status: {
        verb: "PUT",
        url: "jobs"
      },
      create_new_job: {
        verb: "POST",
        url: "jobs"
      },
      update_job: {
        verb: "PUT",
        url: "jobs"
      },
      get_jobs_count: {
        verb: "GET",
        url: "jobs/count"
      },
      get_paired_mevs: {
        verb: "GET",
        url: "field_operators",
        nextUrlPart: "get_paired_mevs"
      },
      get_positions: {
        verb: "GET",
        url: "positions"
      },
      get_current_positions: {
        verb: "GET",
        url: "current_positions/multiple_assets"
      },
      get_week_positions: {
        verb: "GET",
        url: "week_positions"
      },
      get_tracks: {
        verb: "GET",
        url: "tracks"
      },
      get_generate_report_info: {
        verb: "GET",
        url: "reports/new"
      },
      get_stored_reports: {
        verb: "GET",
        url: "reports"
      },
      email_report: {
        verb: "GET",
        url: "reports",
        nextUrlPart: "email_report"
      },
      download_report: {
        verb: "GET",
        url: "reports"
      },
      delete_report: {
        verb: "DELETE",
        url: "reports"
      },
      generate_report: {
        verb: "POST",
        url: "reports"
      },
      get_job_updates: {
        verb: "GET",
        url: "job_updates"
      },
      get_event_logs: {
        verb: "GET",
        url: "jobs",
        nextUrlPart: "job_events"
      },
      bulk_job_update: {
        verb: "PUT",
        url: "jobs/batch_update"
      },
      get_jobs_time_intervals: {
        verb: "POST",
        url: "jobs/distance_and_duration"
      },
      get_zones: {
        verb: "GET",
        url: "zones"
      },
      create_new_zone: {
        verb: "POST",
        url: "zones"
      },
      get_location_types: {
        verb: "GET",
        url: "locations/types"
      },
      get_locations: {
        verb: "GET",
        url: "locations"
      },
      add_location: {
        verb: "POST",
        url: "locations"
      },
      update_zone: {
        verb: "PUT",
        url: "zones"
      },
      delete_zone: {
        verb: "DELETE",
        url: "zones"
      },
      get_job_priorities: {
        verb: "GET",
        url: "static_resources/job_priorities"
      },
      get_job_types: {
        verb: "GET",
        url: "static_resources/job_types"
      },
      batch_jobs_update: {
        verb: "PUT",
        url: "jobs/batch_update"
      },
      autoschedule_jobs: {
        verb: "POST",
        url: "jobs/autoschedule"
      },
      is_all_jobs_locked: {
        verb: "GET",
        url: "jobs/all_jobs_locked"
      },
      adhoc_autoschedule_jobs: {
        verb: "POST",
        url: "jobs/ad_hoc_autoschedule"
      },
      get_job_statuses: {
        verb: "GET",
        url: "static_resources/job_statuses"
      },
      get_static_resources: {
        verb: "GET",
        url: "static_resources"
      },
      get_fee: {
        verb: "GET",
        url: "fee"
      },
      get_fee_types: {
        verb: "GET",
        url: "fee/types"
      },
      get_hotspots: {
        verb: "GET",
        url: "hotspots"
      },
      get_csv_jobs_sample: {
        verb: "GET",
        url: "jobs/",
        nextUrlPart: "download/csv/template"
      },
      get_xlsx_jobs_sample: {
        verb: "GET",
        url: "jobs/",
        nextUrlPart: "download/excel/template"
      },
      jobs_validate: {
        verb: "POST",
        url: "jobs/",
        nextUrlPart: "batch_validate"
      },
      create_multiple_jobs: {
        verb: "POST",
        url: "jobs/",
        nextUrlPart: "batch_create"
      },
      get_validated_jobs_from_scheduler: {
        verb: "GET",
        url: "jobs/uploads"
      },
      get_system_settings: {
        verb: "GET",
        url: "settings/system"
      },
      update_system_settings: {
        verb: "PUT",
        url: "settings",
        nextUrlPart: "update_system"
      },
      get_track_history: {
        verb: "GET",
        url: "tracks"
      },
      get_mev_routes: {
        verb: "GET",
        url: "routes/mevs"
      },
      get_eht_routes: {
        verb: "GET",
        url: "routes/ehts"
      },
      get_fo_routes: {
        verb: "GET",
        url: "routes/field_operators"
      },
      get_pair_routes: {
        verb: "GET",
        url: "routes/pairs"
      },
      get_job_history: {
        verb: "GET",
        url: "jobs",
        nextUrlPart: "history"
      },
      get_permission_settings: {
        verb: "GET",
        url: "company_roles"
      },
      update_permission_settings: {
        verb: "PUT",
        url: "company_roles/batch_update"
      },
      get_alerts_settings: {
        verb: "GET",
        url: "settings/alert"
      },
      create_alert_settings: {
        verb: "POST",
        url: "settings/create_alert"
      },
      update_alert_settings: {
        verb: "PUT",
        url: "settings",
        nextUrlPart: "update_alert"
      },
      delete_alert_settings: {
        verb: "DELETE",
        url: "settings",
        nextUrlPart: "delete_alert"
      },
      check_jobs_template_availability: {
        verb: "GET",
        url: "job_templates/check_existing"
      },
      get_jobs_template: {
        verb: "GET",
        url: "job_templates/download"
      },
      jobs_template_validate: {
        verb: "POST",
        url: "job_templates/validate"
      },
      create_jobs_template: {
        verb: "POST",
        url: "job_templates/batch_create"
      },
      delete_unhandled_jobs: {
        verb: "DELETE",
        url: "jobs/uploads",
        nextUrlPart: "delete_request"
      },
      get_alerts: {
        verb: "GET",
        url: "alerts"
      },
      update_existing_carparks: {
        verb: "POST",
        url: "locations/update_automatic_job_carparks"
      },
      get_urgent_job_response_time: {
        verb: "GET",
        url: "dashboard/urgent_job_response_time"
      },
      get_dashboard_pairs: {
        verb: "GET",
        url: "dashboard/pairs"
      },
      alert_counts_by_types: {
        verb: "GET",
        url: "dashboard/alert_counts_by_types"
      },
      job_counts_by_status: {
        verb: "GET",
        url: "dashboard/job_counts_by_status"
      },
      assigned_jobs_by_interval: {
        verb: "GET",
        url: "dashboard/assigned_jobs_by_interval"
      },
      hitmap_view: {
        verb: "GET",
        url: "dashboard/hitmap_view"
      },
      get_scheduled_jobs: {
        verb: "GET",
        url: "autoschedule_statuses"
      },
      get_non_alerts_notifications: {
        verb: "GET",
        url: "notifications"
      },
      get_polled_notifications: {
        verb: "GET",
        url: "notifications",
        nextUrlPart: "poll"
      },
      get_schedule_reason_jobs: {
        verb: "GET",
        url: "autoschedule_statuses",
        nextUrlPart: "job_failure_reasons"
      },
      get_audit_logs: {
        verb: "GET",
        url: "audit_logs"
      },
      get_users: {
        verb: "GET",
        url: "users"
      }
    };
    var currentLangObj = translationHelper.getTranslationType($translate.use());

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var sessionSvc = sessionService;

    /* ======================================== Public Methods ========================================= */
    // Take note to check the way your auth token is being passed in the header (if its in the header at all)
    function http(
      apiObjKey,
      headerObj,
      dataObj,
      authToken,
      idOnUrl,
      idOnUrlNext
    ) {
      var deferred = cmnSvc.$q.defer();
      var headerObject = cmnSvc.isObjPresent(headerObj) ? headerObj : {};
      var dataObj = cmnSvc.isObjPresent(dataObj) ? dataObj : {};

      if (authToken == true) {
        headerObject["Access-Token"] = sessionSvc.userData.accessToken;
        headerObject["CompanyRoleID"] = sessionSvc.userData.roleId;
      }

      if (cmnSvc.isObjPresent(idOnUrl)) {
        idOnUrl = "/" + idOnUrl;
      } else {
        idOnUrl = "";
      }

      var nextUrl = "";
      if (cmnSvc.isObjPresent(apiObj[apiObjKey].nextUrlPart)) {
        if (cmnSvc.isObjPresent(idOnUrl)) {
          nextUrl = "/" + apiObj[apiObjKey].nextUrlPart;
        } else {
          nextUrl = "" + apiObj[apiObjKey].nextUrlPart;
        }
      }

      if (cmnSvc.isObjPresent(idOnUrlNext)) {
        nextUrl = nextUrl + "" + idOnUrlNext;
      }

      if (
        cmnSvc.isObjPresent(dataObj) &&
        cmnSvc.isObjPresent(dataObj.job_data) &&
        cmnSvc.isObjPresent(dataObj.job_data.name)
      ) {
        Upload.base64DataUrl(dataObj.job_data).then(function (url) {
          dataObj.job_data = url;
          dataObj.job_data = dataObj.job_data.substring(
            dataObj.job_data.indexOf(",") + 1
          );
          nextPhaseExecution();
        });
      } else if (
        cmnSvc.isObjPresent(dataObj) &&
        cmnSvc.isObjPresent(dataObj.image_url)
      ) {
        if (cmnSvc.getObjType(dataObj.image_url) == "string") {
          dataObj.image_url = dataObj.image_url;
          nextPhaseExecution();
        } else {
          Upload.base64DataUrl(dataObj.image_url).then(function (url) {
            dataObj.image_url = url;
            dataObj.image_url = dataObj.image_url.substring(
              dataObj.image_url.indexOf(",") + 1
            );
            nextPhaseExecution();
          });
        }
      } else {
        nextPhaseExecution();
      }

      function nextPhaseExecution() {
        // If HTTP GET request, API params to be set to "params" key in $http request object
        // If HTTP POST/PUT request, API params to be set to "data" key in $http request object
        if (
          apiObj[apiObjKey].verb.toLowerCase() == "get" ||
          apiObj[apiObjKey].verb.toLowerCase() == "delete"
        ) {
          dataObj["unique_ts"] = new Date().getTime();
          $http({
            method: apiObj[apiObjKey].verb,
            url: service.apiBaseUrl + apiObj[apiObjKey].url + idOnUrl + nextUrl,
            headers: headerObject,
            params: {
              encoded_query: btoa(cmnSvc.convertToQueryParam(dataObj))
            },
            cancel: deferred,
            timeout: deferred.promise
          }).then(
            function (rs) {
              if (rs.status == 200 || rs.status == 201) {
                deferred.resolve(rs.data);
              } else {
                logIssue(rs.data);
                rs.data = formatErrorMessage(rs.data);
                deferred.reject(rs.data);
              }
            },
            function (err) {
              if (err.status == 401) {
                $timeout(function () {
                  $cookies.remove("sdms.loginId");
                  localStorage.clear();
                  sessionSvc.redirectToSsoLogin();
                }, 1000);
              } else if (err.status == 400) {
                $timeout(function () {
                  if (cmnSvc.getOpenedModalCount("error") == 0) {
                    //This assumes no other error modal is open
                    var errorModalDataObj = {
                      msgList: [
                        "400 Bad Request - Malformed Syntax",
                        err.data.message
                      ],
                      okBtn: function () { }
                    };
                    var errorModal = cmnSvc.openModal(
                      "error",
                      undefined,
                      dataObj
                    );
                    errorModal.activate();
                  }
                }, 100);
              } else if (err.status == 422) {
                $timeout(function () {
                  if (cmnSvc.getOpenedModalCount("error") == 0) {
                    //This assumes no other error modal is open
                    var errorModalDataObj = {
                      msgList: ["422 Unprocessable Entity", err.data.message],
                      okBtn: function () { }
                    };
                    var errorModal = cmnSvc.openModal(
                      "error",
                      undefined,
                      dataObj
                    );
                    errorModal.activate();
                  }
                }, 100);
              }
              logIssue(err.data);
              err.data = formatErrorMessage(err.data);
              deferred.reject(err.data);
            }
          );
        } else {
          $http({
            method: apiObj[apiObjKey].verb,
            url: service.apiBaseUrl + apiObj[apiObjKey].url + idOnUrl + nextUrl,
            headers: headerObject,
            data: {
              data: dataObj
            },
            cancel: deferred,
            timeout: deferred.promise
          }).then(
            function (rs) {
              if (rs.status == 200 || rs.status == 201) {
                deferred.resolve(rs.data);
              } else {
                logIssue(rs.data);
                rs.data = formatErrorMessage(rs.data);
                deferred.reject(rs.data);
              }
            },
            function (err) {
              if (err.status == 401) {
                $timeout(function () {
                  $cookies.remove("sdms.loginId");
                  localStorage.clear();
                  sessionSvc.redirectToSsoLogin();
                }, 1000);
              } else if (err.status == 400) {
                $timeout(function () {
                  if (cmnSvc.getOpenedModalCount("error") == 0) {
                    //This assumes no other error modal is open
                    var errorModalDataObj = {
                      msgList: [
                        "400 Bad Request - Malformed Syntax",
                        err.data.message
                      ],
                      okBtn: function () { }
                    };
                    var errorModal = cmnSvc.openModal(
                      "error",
                      undefined,
                      errorModalDataObj
                    );
                    errorModal.activate();
                  }
                }, 100);
              } else if (err.status == 422) {
                $timeout(function () {
                  if (cmnSvc.getOpenedModalCount("error") == 0) {
                    //This assumes no other error modal is open
                    var errorModalDataObj = {
                      msgList: ["422 Unprocessable Entity", err.data.message],
                      okBtn: function () { }
                    };
                    var errorModal = cmnSvc.openModal(
                      "error",
                      undefined,
                      dataObj
                    );
                    errorModal.activate();
                  }
                }, 100);
              }
              logIssue(err.data);
              err.data = formatErrorMessage(err.data);
              deferred.reject(err.data);
            }
          );
        }
      }

      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */

    function logIssue(err) {
      var param = "Param:";
      var requestUrl = "Request Url:";
      var msg = "JS: HTTP Error - Message:";
      var requestParams = {};
      var requestUrlClean = "";

      try {
        if (err.config) {
          param += JSON.stringify(err.config.params);
          requestUrl += err.config.url;
          // Extract clean values for backend logging
          requestParams = err.config.params || {};
          requestUrlClean = err.config.url || "";
        }
      } catch (e) { }

      try {
        if (err.data.status) {
          msg += err.data.status.toString();
        } else {
          msg += "Not found";
        }
      } catch (e) { }

      // Log to console (existing behavior)
      logSvc.logErrorToConsole(
        msg,
        location.href,
        param,
        requestUrl,
        "No stack"
      );

      // Send error to backend API
      logSvc.logErrorToBackend(
        msg,
        location.href,
        requestParams,
        requestUrlClean
      );
    }

    function formatErrorMessage(err) {
      //If error type is not object, create an object with generic message
      if (err !== Object(err) || !cmnSvc.isObjPresent(err.message)) {
        return {
          message: currentLangObj.MISC.GENERIC_ERROR_MESSAGE
        };
      }
      return err;
    }
  }
})();
