/**
 * @ngdoc service
 * @name reportService
 * @module report
 *
 * @requires httpRequestService
 * @requires commonService
 *
 * @description
 * Defines the service factory function for `report` module
 */
(function () {
  "use strict";

  angular.module("report").service("reportService", reportService);

  reportService.$inject = ["httpRequestService", "commonService"];

  /**
   * @ngdoc method
   * @name reportService#reportService
   *
   * @param {service} httpRequestService Service that facilitates API interactions
   * @param {service} commonService Contains common utility service functions.
   *
   * @description
   * Defines service functions that invoke the APIs needed to support the reports page functionality
   */
  function reportService(httpRequestService, commonService) {
    var service = this;
    service.getStoredReportsSvc = getStoredReportsSvc;
    service.deleteReportSvc = deleteReportSvc;
    service.generateReportSvc = generateReportSvc;
    service.getNewReportConfigSvc = getNewReportConfigSvc;

    /* ======================================== Var ==================================================== */

    /* ======================================== Services =============================================== */
    var cmnSvc = commonService;
    var httpSvc = httpRequestService;

    /* ======================================== Public Methods ========================================= */
    /**
     * @ngdoc method
     * @name reportService#getStoredReportsSvc
     *
     * @param {Object} offset Contains offset object to support pagination
     *
     * @description
     * Invokes `http` function to make `GET /reports` API call to fetch list of reports
     *
     * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
     */
    function getStoredReportsSvc(offset) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_stored_reports", undefined, offset, true).then(
        function (rs) {
          deferred.resolve(processReportList(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name reportService#deleteReportSvc
     *
     * @param {Number} reportId Contains report id selected by user
     *
     * @description
     * Invokes `http` function to make `DELETE /reports/:reportId` API call to delete selected report
     *
     * @returns {promise} Promise object containing the resolved success response or rejected error object
     */
    function deleteReportSvc(reportId) {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("delete_report", undefined, undefined, true, reportId).then(
        function (rs) {
          deferred.resolve(rs);
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /**
     * @ngdoc method
     * @name reportService#generateReportSvc
     *
     * @param {Object} generateReportDataObj Contains new report object
     *
     * @description
     * Invokes `http` function to make `POST /reports` API call to create new report
     *
     * @returns {promise} Promise object containing the resolved success response or rejected error object
     */
    function generateReportSvc(generateReportDataObj) {
      var deferred = cmnSvc.$q.defer();
      httpSvc
        .http(
          "generate_report",
          undefined,
          generateReportDataObj,
          true,
          undefined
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

    /**
     * @ngdoc method
     * @name reportService#getNewReportConfigSvc
     *
     * @description
     * Invokes `http` function to make `GET /reports/new` API call to fetch configuration details to generate new report
     *
     * @returns {promise} Promise object containing the resolved and processed success response or rejected error object
     */
    function getNewReportConfigSvc() {
      var deferred = cmnSvc.$q.defer();
      httpSvc.http("get_generate_report_info", undefined, undefined, true).then(
        function (rs) {
          deferred.resolve(processNewReportInfo(rs.data));
        },
        function (err) {
          deferred.reject(err);
        }
      );
      return deferred.promise;
    }

    /* ======================================== Private Methods ======================================== */
    /**
     * @private
     * @ngdoc method
     * @name reportService#processNewReportInfo
     *
     * @param {Object} reportInfo Response object returned by `GET /reports/new` API call
     *
     * @description
     * Process the configuration to create new report to populate the corresponding front-end object
     *
     * @returns {Array} Object containing the processed config data to generate new report
     */
    function processNewReportInfo(reportInfo) {
      var reportConfig = [];
      for (var index = 0, len = reportInfo.length; index < len; index++) {
        var element = reportInfo[index];
        reportConfig.push({
          id: element.id,
          name: element.name,
          sortingCriterion: element.sorting_criterion,
          selectionCriterion: element.selection_criterion,
          additionalSelectionCriterions: element.additional_selection_criterion,
        });
      }
      return reportConfig;
    }

    /**
     * @private
     * @ngdoc method
     * @name reportService#processReportList
     *
     * @param {Object} response Response object returned by `GET /reports` API call
     *
     * @description
     * Process the list of reports to populate the corresponding front-end object
     *
     * @returns {Array} Object containing the processed list of reports
     */
    function processReportList(response) {
      var reportList = [];
      for (var index = 0, len = response.reports.length; index < len; index++) {
        var elem = response.reports[index];
        reportList.push({
          id: elem.id,
          reportFor: elem.report_for,
          name: elem.name,
          fromDate: elem.from_date,
          toDate: elem.to_date,
          generatedOn: cmnSvc.getEpochTimeInMs(elem.created_at),
          downloadUrl: elem.csv_file_path
            ? SDMS.apiBaseUrl + elem.csv_file_path
            : "",
          viewInPDFUrl: elem.pdf_file_path
            ? SDMS.apiBaseUrl + elem.pdf_file_path
            : "",
          fileSize: elem.csv_file_size,
          reportType: elem.report_type,
          isDeletable: elem.isDeletable,
        });
      }

      return {
        offsetId: response.offset_id,
        reports: reportList,
      };
    }
  }
})();
